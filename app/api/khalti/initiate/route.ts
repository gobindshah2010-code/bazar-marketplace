import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { getKhaltiConfiguration, isRecord, readJsonResponse } from "@/lib/khalti";
import { getSupabaseAdminClient } from "@/lib/supabase-server";
import type { Database } from "@/lib/supabase";

function providerMessage(value: unknown) {
  if (!isRecord(value)) return null;
  if (typeof value.detail === "string") return value.detail;
  if (typeof value.error_key === "string") return value.error_key;
  return null;
}

async function releasePaymentAttempt(
  admin: NonNullable<ReturnType<typeof getSupabaseAdminClient>>,
  orderId: string,
) {
  const { error } = await admin
    .from("orders")
    .update({ payment_status: "unpaid", khalti_pidx: null })
    .eq("id", orderId)
    .eq("payment_status", "initiating");
  return error?.message ?? null;
}

export async function POST(request: Request) {
  const authorization = request.headers.get("authorization");
  const tokenMatch = authorization?.match(/^Bearer\s+(.+)$/i);
  if (!tokenMatch) {
    return NextResponse.json({ error: "Sign in before starting payment." }, { status: 401 });
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const config = getKhaltiConfiguration();
  const admin = getSupabaseAdminClient();
  if (!supabaseUrl || !anonKey || !admin) {
    return NextResponse.json(
      { error: "Supabase server credentials are not configured." },
      { status: 500 },
    );
  }
  if ("error" in config) {
    return NextResponse.json({ error: config.error }, { status: 500 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }
  const orderId =
    isRecord(body) && typeof body.orderId === "string" ? body.orderId : "";
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(orderId)) {
    return NextResponse.json({ error: "A valid order ID is required." }, { status: 400 });
  }

  const userClient = createClient<Database>(supabaseUrl, anonKey, {
    global: { headers: { Authorization: `Bearer ${tokenMatch[1]}` } },
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const {
    data: { user },
    error: authError,
  } = await userClient.auth.getUser(tokenMatch[1]);
  if (authError || !user) {
    return NextResponse.json({ error: "Your session is invalid. Please sign in again." }, { status: 401 });
  }

  const { data: order, error: orderError } = await userClient
    .from("orders")
    .select("id,buyer_id,buyer_name,buyer_email,delivery_phone,total,payment_status")
    .eq("id", orderId)
    .single();
  if (orderError || !order || order.buyer_id !== user.id) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  const amountPaisa = Math.round(Number(order.total) * 100);
  if (!Number.isSafeInteger(amountPaisa) || amountPaisa < 1000) {
    return NextResponse.json({ error: "Khalti payments must be at least Rs. 10." }, { status: 400 });
  }

  const { data: claimedOrder, error: claimError } = await admin
    .from("orders")
    .update({
      payment_status: "initiating",
      khalti_pidx: null,
      khalti_transaction_id: null,
      paid_at: null,
    })
    .eq("id", order.id)
    .eq("buyer_id", user.id)
    .in("payment_status", ["unpaid", "failed"])
    .select("id,total,buyer_name,buyer_email,delivery_phone")
    .maybeSingle();
  if (claimError) {
    return NextResponse.json({ error: "Could not prepare this order for payment." }, { status: 500 });
  }
  if (!claimedOrder) {
    return NextResponse.json(
      { error: "This order is already being paid or has already been paid." },
      { status: 409 },
    );
  }

  const amount = Math.round(Number(claimedOrder.total) * 100);
  let khaltiResponse: Response;
  try {
    khaltiResponse = await fetch(`${config.apiBaseUrl}/epayment/initiate/`, {
      method: "POST",
      headers: {
        Authorization: `Key ${config.secretKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        return_url: new URL("/api/khalti/return", config.siteUrl).toString(),
        website_url: config.siteUrl,
        amount,
        purchase_order_id: claimedOrder.id,
        purchase_order_name: `Bazar order ${claimedOrder.id.slice(0, 8)}`,
        customer_info: {
          name: claimedOrder.buyer_name,
          email: claimedOrder.buyer_email,
          phone: claimedOrder.delivery_phone,
        },
      }),
      cache: "no-store",
    });
  } catch {
    const cleanupError = await releasePaymentAttempt(admin, claimedOrder.id);
    return NextResponse.json(
      {
        error: cleanupError
          ? `Could not connect to Khalti. Payment retry needs support: ${cleanupError}`
          : "Could not connect to Khalti. Please try again.",
      },
      { status: 502 },
    );
  }

  const khaltiData = await readJsonResponse(khaltiResponse);
  if (!khaltiResponse.ok) {
    const cleanupError = await releasePaymentAttempt(admin, claimedOrder.id);
    const message = providerMessage(khaltiData) ?? "Khalti could not start the payment.";
    return NextResponse.json(
      { error: cleanupError ? `${message} Payment retry needs support: ${cleanupError}` : message },
      { status: 502 },
    );
  }

  const pidx = isRecord(khaltiData) && typeof khaltiData.pidx === "string" ? khaltiData.pidx : "";
  const paymentUrl =
    isRecord(khaltiData) && typeof khaltiData.payment_url === "string"
      ? khaltiData.payment_url
      : "";
  let paymentHost = "";
  try {
    const parsedUrl = new URL(paymentUrl);
    if (parsedUrl.protocol === "https:") paymentHost = parsedUrl.hostname;
  } catch {
    paymentHost = "";
  }
  if (
    !pidx ||
    !["pay.khalti.com", "test-pay.khalti.com"].includes(paymentHost)
  ) {
    const cleanupError = await releasePaymentAttempt(admin, claimedOrder.id);
    return NextResponse.json(
      {
        error: cleanupError
          ? `Khalti returned an invalid payment session. Payment retry needs support: ${cleanupError}`
          : "Khalti returned an invalid payment session. Please try again.",
      },
      { status: 502 },
    );
  }

  const { data: savedOrder, error: saveError } = await admin
    .from("orders")
    .update({ payment_status: "pending", khalti_pidx: pidx })
    .eq("id", claimedOrder.id)
    .eq("payment_status", "initiating")
    .select("id")
    .maybeSingle();
  if (saveError || !savedOrder) {
    const cleanupError = await releasePaymentAttempt(admin, claimedOrder.id);
    const message = saveError?.message ?? "The payment attempt is no longer active.";
    return NextResponse.json(
      {
        error: cleanupError
          ? `Could not save the Khalti session: ${message}; cleanup failed: ${cleanupError}`
          : `Could not save the Khalti session: ${message}`,
      },
      { status: 500 },
    );
  }

  return NextResponse.json({ paymentUrl });
}
