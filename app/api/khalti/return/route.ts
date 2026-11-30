import { NextRequest, NextResponse } from "next/server";
import { getKhaltiConfiguration, isRecord, readJsonResponse } from "@/lib/khalti";
import { getSupabaseAdminClient } from "@/lib/supabase-server";

type LookupResult = {
  pidx?: unknown;
  status?: unknown;
  total_amount?: unknown;
  transaction_id?: unknown;
};

function redirectToResult(
  siteUrl: string,
  result: "success" | "failed" | "pending",
  pidx?: string,
) {
  const destination = new URL("/", siteUrl);
  destination.searchParams.set("payment", result);
  if (result === "pending" && pidx) destination.searchParams.set("pidx", pidx);
  return NextResponse.redirect(destination);
}

export async function GET(request: NextRequest) {
  const config = getKhaltiConfiguration();
  const admin = getSupabaseAdminClient();
  if (!admin || "error" in config) {
    return NextResponse.json(
      { error: "Payment verification is not configured on this server." },
      { status: 500 },
    );
  }

  const pidx = request.nextUrl.searchParams.get("pidx") ?? "";
  if (!/^[A-Za-z0-9_-]{1,128}$/.test(pidx)) {
    return redirectToResult(config.siteUrl, "failed");
  }

  const { data: order, error: orderError } = await admin
    .from("orders")
    .select("id,total,payment_status,khalti_pidx")
    .eq("khalti_pidx", pidx)
    .maybeSingle();
  if (orderError || !order) return redirectToResult(config.siteUrl, "failed");

  const callbackOrderId = request.nextUrl.searchParams.get("purchase_order_id");
  if (callbackOrderId && callbackOrderId !== order.id) {
    return redirectToResult(config.siteUrl, "failed");
  }
  if (order.payment_status === "paid") return redirectToResult(config.siteUrl, "success");
  if (order.payment_status !== "pending") return redirectToResult(config.siteUrl, "failed");

  let lookupResponse: Response;
  try {
    lookupResponse = await fetch(`${config.apiBaseUrl}/epayment/lookup/`, {
      method: "POST",
      headers: {
        Authorization: `Key ${config.secretKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ pidx }),
      cache: "no-store",
    });
  } catch {
    return redirectToResult(config.siteUrl, "pending", pidx);
  }

  const lookupData = await readJsonResponse(lookupResponse);
  if (!isRecord(lookupData)) {
    return redirectToResult(config.siteUrl, "pending", pidx);
  }
  const result = lookupData as LookupResult;
  if (result.pidx !== pidx) return redirectToResult(config.siteUrl, "failed");
  if (
    !lookupResponse.ok &&
    !["Expired", "User canceled"].includes(String(result.status))
  ) {
    return redirectToResult(config.siteUrl, "pending", pidx);
  }

  const expectedAmount = Math.round(Number(order.total) * 100);
  if (result.status === "Completed") {
    if (
      result.total_amount !== expectedAmount ||
      typeof result.transaction_id !== "string" ||
      !result.transaction_id
    ) {
      await admin
        .from("orders")
        .update({ payment_status: "failed" })
        .eq("id", order.id)
        .eq("payment_status", "pending");
      return redirectToResult(config.siteUrl, "failed");
    }

    const { data: paidOrder, error: paymentUpdateError } = await admin
      .from("orders")
      .update({
        payment_status: "paid",
        khalti_transaction_id: result.transaction_id,
        paid_at: new Date().toISOString(),
      })
      .eq("id", order.id)
      .eq("khalti_pidx", pidx)
      .eq("payment_status", "pending")
      .select("id")
      .maybeSingle();
    if (paymentUpdateError) return redirectToResult(config.siteUrl, "pending", pidx);
    if (paidOrder) return redirectToResult(config.siteUrl, "success");

    const { data: currentOrder } = await admin
      .from("orders")
      .select("payment_status")
      .eq("id", order.id)
      .maybeSingle();
    return redirectToResult(
      config.siteUrl,
      currentOrder?.payment_status === "paid" ? "success" : "pending",
      pidx,
    );
  }

  if (["Expired", "User canceled", "Refunded", "Partially Refunded"].includes(String(result.status))) {
    const { error } = await admin
      .from("orders")
      .update({ payment_status: "failed" })
      .eq("id", order.id)
      .eq("khalti_pidx", pidx)
      .eq("payment_status", "pending");
    if (error) return redirectToResult(config.siteUrl, "pending", pidx);
    return redirectToResult(config.siteUrl, "failed");
  }

  return redirectToResult(config.siteUrl, "pending", pidx);
}
