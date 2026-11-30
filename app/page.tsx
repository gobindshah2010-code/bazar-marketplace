"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { getSupabaseBrowserClient } from "@/lib/supabase";

const productCategories = ["Home & Living", "Fashion", "Electronics", "Beauty"] as const;
type ProductCategory = (typeof productCategories)[number];

type Product = {
  id: string | number;
  name: string;
  category: ProductCategory;
  price: number;
  oldPrice?: number;
  rating: number;
  reviews: number;
  image: string;
  badge?: string;
  color: string;
};

type Account = { id: string; name: string; email: string; role: "buyer" | "seller" };
type SellerListing = {
  id: string;
  name: string;
  category: ProductCategory;
  price: number;
  image_url: string;
  active: boolean;
};
type SellerOrder = {
  id: string;
  buyer_name: string;
  buyer_email: string;
  delivery_phone: string;
  address_line: string;
  city: string;
  region: string;
  postal_code: string;
  total: number;
  status: string;
  payment_status: string;
  created_at: string;
  items: { product_name: string; quantity: number; unit_price: number }[];
};

const initialProducts: Product[] = [
  {
    id: 1,
    name: "Everyday Wireless Headphones",
    category: "Electronics",
    price: 2499,
    oldPrice: 3999,
    rating: 4.8,
    reviews: 128,
    image:
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=700&q=85",
    badge: "BESTSELLER",
    color: "#f4e5d7",
  },
  {
    id: 2,
    name: "The Weekend Carry-all Tote",
    category: "Fashion",
    price: 1850,
    oldPrice: 2500,
    rating: 4.9,
    reviews: 86,
    image:
      "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=700&q=85",
    badge: "−26%",
    color: "#e9e1d7",
  },
  {
    id: 3,
    name: "Daily Glow Skincare Set",
    category: "Beauty",
    price: 1299,
    oldPrice: 1799,
    rating: 4.7,
    reviews: 214,
    image:
      "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=700&q=85",
    badge: "POPULAR",
    color: "#f5e4dc",
  },
  {
    id: 4,
    name: "Soft-knit Home Throw",
    category: "Home & Living",
    price: 2200,
    rating: 4.6,
    reviews: 52,
    image:
      "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=700&q=85",
    color: "#e3e7df",
  },
  {
    id: 5,
    name: "Retro Film Instant Camera",
    category: "Electronics",
    price: 7499,
    oldPrice: 8999,
    rating: 4.9,
    reviews: 73,
    image:
      "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=700&q=85",
    badge: "LIMITED DEAL",
    color: "#e9e4dc",
  },
  {
    id: 6,
    name: "Handmade Ceramic Mug Set",
    category: "Home & Living",
    price: 1450,
    rating: 4.8,
    reviews: 39,
    image:
      "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=700&q=85",
    color: "#e6e2d9",
  },
  {
    id: 7,
    name: "Classic Everyday Sneakers",
    category: "Fashion",
    price: 3299,
    oldPrice: 4200,
    rating: 4.7,
    reviews: 105,
    image:
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=700&q=85",
    badge: "−21%",
    color: "#f1e2db",
  },
  {
    id: 8,
    name: "Pocket-size Bluetooth Speaker",
    category: "Electronics",
    price: 1999,
    rating: 4.6,
    reviews: 91,
    image:
      "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=700&q=85",
    color: "#e1e6e2",
  },
];

const categories = [
  { name: "All finds", icon: "✳", tint: "#f8e9df" },
  { name: "Electronics", icon: "⌁", tint: "#e7edf5" },
  { name: "Fashion", icon: "◈", tint: "#f4e5ea" },
  { name: "Home & Living", icon: "⌂", tint: "#e7eee5" },
  { name: "Beauty", icon: "✿", tint: "#f6e8df" },
];

function isProductCategory(value: string): value is ProductCategory {
  return productCategories.some((category) => category === value);
}

const money = (amount: number) => `Rs. ${amount.toLocaleString("en-IN")}`;

function Icon({
  name,
  size = 20,
}: {
  name: "search" | "bag" | "user" | "heart" | "close" | "plus" | "minus" | "arrow" | "check";
  size?: number;
}) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true as const,
  };
  const paths = {
    search: <><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4.2 4.2" /></>,
    bag: <><path d="M5 8h14l1 12H4L5 8Z" /><path d="M9 9V6a3 3 0 0 1 6 0v3" /></>,
    user: <><circle cx="12" cy="8" r="3.5" /><path d="M5 20a7 7 0 0 1 14 0" /></>,
    heart: <path d="M20.8 8.7c0 5-8.8 10-8.8 10s-8.8-5-8.8-10a4.7 4.7 0 0 1 8.8-2.2 4.7 4.7 0 0 1 8.8 2.2Z" />,
    close: <><path d="m18 6-12 12M6 6l12 12" /></>,
    plus: <><path d="M12 5v14M5 12h14" /></>,
    minus: <path d="M5 12h14" />,
    arrow: <><path d="M5 12h14M13 6l6 6-6 6" /></>,
    check: <path d="m5 12 4 4L19 6" />,
  };

  return <svg {...common}>{paths[name]}</svg>;
}

export default function Home() {
  const supabase = getSupabaseBrowserClient();
  const [products, setProducts] = useState(initialProducts);
  const [activeCategory, setActiveCategory] = useState("All finds");
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState<Record<string, number>>({});
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [account, setAccount] = useState<Account | null>(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"register" | "login">("register");
  const [role, setRole] = useState<"buyer" | "seller">("buyer");
  const [cartOpen, setCartOpen] = useState(false);
  const [sellerOpen, setSellerOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [checkoutError, setCheckoutError] = useState("");
  const [checkoutOrderId, setCheckoutOrderId] = useState<string | null>(null);
  const [paymentCheckPidx, setPaymentCheckPidx] = useState<string | null>(null);
  const [ordersOpen, setOrdersOpen] = useState(false);
  const [sellerOrders, setSellerOrders] = useState<SellerOrder[]>([]);
  const [ordersError, setOrdersError] = useState("");
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [listingsOpen, setListingsOpen] = useState(false);
  const [sellerListings, setSellerListings] = useState<SellerListing[]>([]);
  const [listingsError, setListingsError] = useState("");
  const [listingsLoading, setListingsLoading] = useState(false);
  const [listingActionId, setListingActionId] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const [authError, setAuthError] = useState("");
  const [sellerError, setSellerError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!supabase) return;

    let active = true;
    const setAccountFromUser = (user: {
      id: string;
      email?: string;
      user_metadata: Record<string, unknown>;
    } | null) => {
      if (!active) return;
      if (!user) {
        setAccount(null);
        return;
      }

      const metadataRole = user.user_metadata.role;
      setAccount({
        id: user.id,
        name:
          typeof user.user_metadata.full_name === "string"
            ? user.user_metadata.full_name
            : user.email?.split("@")[0] ?? "Shopper",
        email: user.email ?? "",
        role: metadataRole === "seller" ? "seller" : "buyer",
      });
    };

    void supabase.auth.getSession().then(({ data, error }) => {
      if (error) {
        setNotice("Could not restore your sign-in. Please log in again.");
        return;
      }
      setAccountFromUser(data.session?.user ?? null);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setAccountFromUser(session?.user ?? null);
    });

    void supabase
      .from("products")
      .select("id,name,category,price,image_url")
      .eq("active", true)
      .order("created_at", { ascending: false })
      .then(({ data, error }) => {
        if (!active) return;
        if (error) {
          setNotice("Could not load live seller listings. Please refresh to try again.");
          return;
        }
        if (data?.length) {
          const liveProducts: Product[] = data.map((product) => ({
            id: product.id,
            name: product.name,
            category: product.category,
            price: Number(product.price),
            rating: 0,
            reviews: 0,
            image: product.image_url,
            badge: "LOCAL SELLER",
            color: "#e9e4dc",
          }));
          setProducts((current) => [...liveProducts, ...current]);
        }
      });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [supabase]);

  useEffect(() => {
    const result = new URLSearchParams(window.location.search).get("payment");
    if (!result) return;

    if (result === "success") {
      setPaymentCheckPidx(null);
      setNotice("Khalti payment confirmed. The seller can now see your order.");
    } else if (result === "pending") {
      setPaymentCheckPidx(new URLSearchParams(window.location.search).get("pidx"));
      setNotice("Khalti is still confirming your payment. The seller cannot see this order yet.");
    } else {
      setPaymentCheckPidx(null);
      setNotice("Khalti payment was not completed. You can try placing the order again.");
    }
    window.history.replaceState({}, "", window.location.pathname);
  }, []);

  const visibleProducts = useMemo(() => {
    const query = search.trim().toLowerCase();
    return products.filter((product) => {
      const matchesCategory =
        activeCategory === "All finds" || product.category === activeCategory;
      const matchesSearch =
        !query ||
        product.name.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query);
      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, products, search]);

  const cartItems = products.filter((product) => cart[String(product.id)]);
  const cartCount = Object.values(cart).reduce((sum, quantity) => sum + quantity, 0);
  const cartTotal = cartItems.reduce(
    (sum, product) => sum + product.price * cart[String(product.id)],
    0,
  );

  function addToCart(productId: string | number) {
    const key = String(productId);
    setCart((current) => ({ ...current, [key]: (current[key] ?? 0) + 1 }));
    setNotice("Added to your bag");
    window.setTimeout(() => setNotice(""), 2200);
  }

  function updateQuantity(productId: string | number, change: number) {
    const key = String(productId);
    setCart((current) => {
      const next = (current[key] ?? 0) + change;
      if (next <= 0) {
        const { [key]: _removed, ...rest } = current;
        return rest;
      }
      return { ...current, [key]: next };
    });
  }

  async function handleAuth(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAuthError("");
    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("name") || "").trim();
    const email = String(formData.get("email") || "").trim();
    const password = String(formData.get("password") || "");

    if (!supabase) {
      setAuthError("Account sign-in is not configured yet. Add the Supabase environment variables to Vercel.");
      return;
    }

    setIsSubmitting(true);
    const result =
      authMode === "register"
        ? await supabase.auth.signUp({
            email,
            password,
            options: { data: { full_name: name, role } },
          })
        : await supabase.auth.signInWithPassword({ email, password });
    setIsSubmitting(false);

    if (result.error) {
      setAuthError(result.error.message);
      return;
    }

    if (!result.data.session) {
      setAuthOpen(false);
      setNotice("Check your email to confirm your account, then log in.");
      return;
    }

    const user = result.data.session.user;
    const accountRole = user.user_metadata.role === "seller" ? "seller" : "buyer";
    setAccount({
      id: user.id,
      name:
        typeof user.user_metadata.full_name === "string"
          ? user.user_metadata.full_name
          : email.split("@")[0],
      email,
      role: accountRole,
    });
    setAuthOpen(false);
    if (accountRole === "seller") setSellerOpen(true);
    else if (checkoutOpen) setCartOpen(true);
  }

  async function handleAddProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSellerError("");
    const form = event.currentTarget;
    const formData = new FormData(form);
    const name = String(formData.get("productName") || "").trim();
    const price = Number(formData.get("price"));
    const categoryValue = String(formData.get("category") || "");
    const imageFile = formData.get("imageFile");
    if (!name || !Number.isFinite(price) || price <= 0) {
      setSellerError("Enter a product name and a valid price.");
      return;
    }
    if (!isProductCategory(categoryValue)) {
      setSellerError("Choose a valid product category.");
      return;
    }
    const category: ProductCategory = categoryValue;
    if (!supabase || !account || account.role !== "seller") {
      setSellerError("Sign in with a seller account and configure Supabase before listing products.");
      return;
    }
    if (imageFile instanceof File && imageFile.size > 5 * 1024 * 1024) {
      setSellerError("Product images must be 5 MB or smaller.");
      return;
    }
    if (imageFile instanceof File && imageFile.size > 0 && !imageFile.type.startsWith("image/")) {
      setSellerError("Choose an image file.");
      return;
    }

    setIsSubmitting(true);
    let imageUrl =
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=700&q=85";
    let uploadedImagePath: string | null = null;
    if (imageFile instanceof File && imageFile.size > 0) {
      const safeName = imageFile.name.replace(/[^a-zA-Z0-9._-]/g, "-");
      uploadedImagePath = `${account.id}/${crypto.randomUUID()}-${safeName}`;
      const { data: uploaded, error: uploadError } = await supabase.storage
        .from("product-images")
        .upload(uploadedImagePath, imageFile, { cacheControl: "3600", upsert: false });
      if (uploadError) {
        setIsSubmitting(false);
        setSellerError(`Image upload failed: ${uploadError.message}`);
        return;
      }
      imageUrl = supabase.storage.from("product-images").getPublicUrl(uploaded.path).data.publicUrl;
    }

    const { data, error } = await supabase
      .from("products")
      .insert({
        seller_id: account.id,
        name,
        category,
        price,
        image_url: imageUrl,
      })
      .select("id,name,category,price,image_url")
      .single();
    setIsSubmitting(false);

    if (error) {
      if (uploadedImagePath) {
        const { error: cleanupError } = await supabase.storage
          .from("product-images")
          .remove([uploadedImagePath]);
        setSellerError(
          cleanupError
            ? `${error.message} The uploaded image could not be removed: ${cleanupError.message}`
            : error.message,
        );
      } else {
        setSellerError(error.message);
      }
      return;
    }

    const newProduct: Product = {
      id: data.id,
      name: data.name,
      category: data.category,
      price: Number(data.price),
      rating: 0,
      reviews: 0,
      image: data.image_url,
      badge: "LOCAL SELLER",
      color: "#f1e2db",
    };
    setProducts((current) => [newProduct, ...current]);
    setActiveCategory("All finds");
    setSellerOpen(false);
    setNotice("Your listing is live");
    window.setTimeout(() => setNotice(""), 2500);
    form.reset();
  }

  function startCheckout() {
    setCheckoutError("");
    if (account?.role === "seller") {
      setCheckoutError("Sign in with a buyer account to place an order.");
      return;
    }
    setCheckoutOpen(true);
    if (!account) {
      setCartOpen(false);
      openAuth("register", "buyer");
    }
  }

  async function handlePlaceOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setCheckoutError("");
    if (!supabase || !account || account.role !== "buyer") {
      setCheckoutError("Sign in with a buyer account before placing an order.");
      return;
    }
    if (cartItems.some((product) => typeof product.id !== "string")) {
      setCheckoutError("Sample items cannot be ordered. Remove them and choose a live seller listing.");
      return;
    }

    setIsSubmitting(true);
    let orderId = checkoutOrderId;
    if (!orderId) {
      const formData = new FormData(event.currentTarget);
      const details = {
        p_buyer_name: String(formData.get("buyerName") || "").trim(),
        p_buyer_email: String(formData.get("buyerEmail") || "").trim(),
        p_delivery_phone: String(formData.get("deliveryPhone") || "").trim(),
        p_address_line: String(formData.get("addressLine") || "").trim(),
        p_city: String(formData.get("city") || "").trim(),
        p_region: String(formData.get("region") || "").trim(),
        p_postal_code: String(formData.get("postalCode") || "").trim(),
        p_items: cartItems.map((product) => ({
          product_id: String(product.id),
          quantity: cart[String(product.id)],
        })),
      };
      if (Object.values(details).some((value) => typeof value === "string" && !value)) {
        setIsSubmitting(false);
        setCheckoutError("Complete all delivery details before placing your order.");
        return;
      }

      const { data: createdOrderId, error: orderError } = await supabase.rpc("create_order", details);
      if (orderError || !createdOrderId) {
        setIsSubmitting(false);
        setCheckoutError(orderError?.message ?? "Could not create your order.");
        return;
      }
      orderId = createdOrderId;
      setCheckoutOrderId(orderId);
    }

    const {
      data: { session },
      error: sessionError,
    } = await supabase.auth.getSession();
    if (sessionError || !session) {
      setIsSubmitting(false);
      setCheckoutError("Your sign-in session expired. Please sign in again before paying.");
      return;
    }

    try {
      const response = await fetch("/api/khalti/initiate", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${session.access_token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ orderId }),
      });
      let payload: unknown;
      try {
        payload = await response.json();
      } catch {
        setIsSubmitting(false);
        setCheckoutError("Khalti returned an invalid response. Please retry payment.");
        return;
      }
      if (!response.ok || !payload || typeof payload !== "object" || !("paymentUrl" in payload)) {
        const message =
          payload && typeof payload === "object" && "error" in payload && typeof payload.error === "string"
            ? payload.error
            : "Could not start Khalti payment. Please retry.";
        setIsSubmitting(false);
        setCheckoutError(message);
        return;
      }

      const paymentUrl = payload.paymentUrl;
      if (typeof paymentUrl !== "string") {
        setIsSubmitting(false);
        setCheckoutError("Khalti returned an invalid payment link. Please retry.");
        return;
      }
      setIsSubmitting(false);
      window.location.assign(paymentUrl);
    } catch (error) {
      setIsSubmitting(false);
      setCheckoutError(
        error instanceof Error
          ? `Could not connect to the payment service: ${error.message}`
          : "Could not connect to the payment service. Please retry.",
      );
    }
  }

  async function openSellerOrders() {
    if (!supabase || !account || account.role !== "seller") return;
    setOrdersOpen(true);
    setOrdersLoading(true);
    setOrdersError("");
    const { data: orders, error } = await supabase
      .from("orders")
      .select("id,buyer_name,buyer_email,delivery_phone,address_line,city,region,postal_code,total,status,payment_status,created_at")
      .order("created_at", { ascending: false });
    if (error) {
      setOrdersLoading(false);
      setOrdersError(error.message);
      return;
    }
    if (!orders.length) {
      setSellerOrders([]);
      setOrdersLoading(false);
      return;
    }

    const { data: items, error: itemsError } = await supabase
      .from("order_items")
      .select("order_id,product_name,quantity,unit_price")
      .in("order_id", orders.map((order) => order.id));
    setOrdersLoading(false);
    if (itemsError) {
      setOrdersError(itemsError.message);
      return;
    }
    setSellerOrders(
      orders.map((order) => ({
        ...order,
        total: Number(order.total),
        items: items
          .filter((item) => item.order_id === order.id)
          .map((item) => ({
            ...item,
            unit_price: Number(item.unit_price),
          })),
      })),
    );
  }

  async function openSellerListings() {
    if (!supabase || !account || account.role !== "seller") return;
    setListingsOpen(true);
    setListingsLoading(true);
    setListingsError("");
    const { data, error } = await supabase
      .from("products")
      .select("id,name,category,price,image_url,active,created_at")
      .eq("seller_id", account.id)
      .order("created_at", { ascending: false });
    setListingsLoading(false);
    if (error) {
      setListingsError(error.message);
      return;
    }
    setSellerListings(
      data.map((listing) => ({
        ...listing,
        price: Number(listing.price),
      })),
    );
  }

  async function toggleSellerListing(listing: SellerListing) {
    if (!supabase || !account || account.role !== "seller") return;
    setListingActionId(listing.id);
    setListingsError("");
    const { data, error } = await supabase
      .from("products")
      .update({ active: !listing.active })
      .eq("id", listing.id)
      .eq("seller_id", account.id)
      .select("id,active")
      .single();
    setListingActionId(null);
    if (error) {
      setListingsError(error.message);
      return;
    }

    setSellerListings((current) =>
      current.map((item) => (item.id === data.id ? { ...item, active: data.active } : item)),
    );
    if (data.active) {
      setProducts((current) => [
        {
          id: listing.id,
          name: listing.name,
          category: listing.category,
          price: listing.price,
          rating: 0,
          reviews: 0,
          image: listing.image_url,
          badge: "LOCAL SELLER",
          color: "#e9e4dc",
        },
        ...current.filter((product) => String(product.id) !== listing.id),
      ]);
      setNotice("Your listing is published again");
    } else {
      setProducts((current) => current.filter((product) => String(product.id) !== listing.id));
      setNotice("Your listing is now hidden from shoppers");
    }
  }

  async function deleteSellerListing(listing: SellerListing) {
    if (!supabase || !account || account.role !== "seller") return;
    if (!window.confirm(`Permanently delete "${listing.name}"?`)) return;

    setListingActionId(listing.id);
    setListingsError("");
    const { error } = await supabase
      .from("products")
      .delete()
      .eq("id", listing.id)
      .eq("seller_id", account.id)
      .select("id")
      .single();
    setListingActionId(null);
    if (error) {
      setListingsError(
        error.code === "23503"
          ? "This listing is linked to an order and cannot be permanently deleted. Unpublish it instead."
          : error.message,
      );
      return;
    }

    setSellerListings((current) => current.filter((item) => item.id !== listing.id));
    setProducts((current) => current.filter((product) => String(product.id) !== listing.id));
    setCart((current) => {
      const { [listing.id]: _removed, ...remaining } = current;
      return remaining;
    });
    setWishlist((current) => current.filter((id) => id !== listing.id));

    const storageMarker = "/storage/v1/object/public/product-images/";
    const imagePath = listing.image_url.split(storageMarker)[1];
    const ownedImagePath = imagePath?.startsWith(`${account.id}/`) ? imagePath : null;
    if (ownedImagePath) {
      const { error: imageError } = await supabase.storage
        .from("product-images")
        .remove([ownedImagePath]);
      setNotice(
        imageError
          ? `Listing deleted, but its image could not be removed: ${imageError.message}`
          : "Listing deleted",
      );
      return;
    }
    setNotice("Listing deleted");
  }

  async function handleSignOut() {
    if (!supabase) return;
    const { error } = await supabase.auth.signOut();
    if (error) {
      setNotice("Could not sign out. Please try again.");
      return;
    }
    setNotice("You’ve been signed out.");
  }

  function openAuth(mode: "register" | "login", initialRole: "buyer" | "seller" = "buyer") {
    setAuthError("");
    setAuthMode(mode);
    setRole(initialRole);
    setAuthOpen(true);
  }

  return (
    <main>
      <div className="announcement">
        <span>Good things, delivered all over Nepal.</span>
        <span className="announcement-right">Free delivery on orders over Rs. 2,500 <b>↗</b></span>
      </div>
      <header className="site-header">
        <a className="brand" href="#" aria-label="Bazar home">
          <span className="brand-mark">b</span>
          <span>bazar<span className="brand-dot">.</span></span>
        </a>
        <div className="search-wrap">
          <Icon name="search" size={19} />
          <input
            aria-label="Search products"
            placeholder="Search for something lovely..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <span className="search-shortcut">⌘ K</span>
        </div>
        <nav className="header-actions" aria-label="Main navigation">
          <button className="icon-button wishlist-header" onClick={() => setNotice("Your saved finds are marked with hearts")}>
            <Icon name="heart" />
          </button>
          <button className="icon-button bag-button" aria-label={`Shopping bag, ${cartCount} items`} onClick={() => setCartOpen(true)}>
            <Icon name="bag" />
            {cartCount > 0 && <span className="bag-count">{cartCount}</span>}
          </button>
          {account ? (
            <button className="account-button" title="Sign out" onClick={handleSignOut}>
              <span className="avatar">{account.name.slice(0, 1).toUpperCase()}</span>
              <span>{account.name.split(" ")[0]}</span>
            </button>
          ) : (
            <button className="login-button" onClick={() => openAuth("login")}>Log in</button>
          )}
          <button className="sell-button" onClick={() => {
            if (account?.role === "seller") setSellerOpen(true);
            else if (account) setNotice("Sign out, then create a seller account to start listing.");
            else openAuth("register", "seller");
          }}>
            Start selling <Icon name="arrow" size={16} />
          </button>
          {account?.role === "seller" && (
            <>
              <button className="orders-button" onClick={openSellerOrders}>Orders</button>
              <button className="orders-button" onClick={openSellerListings}>My listings</button>
            </>
          )}
        </nav>
      </header>

      <section className="hero">
        <div className="hero-content">
          <div className="eyebrow"><span className="eyebrow-line" /> A LITTLE MORE JOY, EVERY DAY</div>
          <h1>Find your kind<br />of <em>good.</em></h1>
          <p>Thoughtful finds from local makers and<br className="desktop-break" /> brands you&apos;ll love coming back to.</p>
          <a className="hero-cta" href="#discover">Explore the edit <Icon name="arrow" size={17} /></a>
          <div className="hero-proof"><span className="proof-avatars"><i>☺</i><i>✿</i><i>◈</i></span><span>Loved by <b>12,000+</b> happy shoppers</span></div>
        </div>
        <div className="hero-art" aria-label="A curated collection of home and lifestyle products">
          <div className="art-sun" />
          <div className="hero-photo hero-photo-main" />
          <div className="hero-photo hero-photo-side" />
          <div className="hero-sticker"><span>made for</span><strong>your<br />everyday</strong><i>✳</i></div>
          <div className="hero-caption"><span className="caption-dot" /> THE SLOW LIVING EDIT <span>01 / 04</span></div>
        </div>
        <div className="hero-side-note">NEPAL, WITH LOVE <span>✳</span> 2025</div>
      </section>

      <section className="benefit-strip" aria-label="Shopping benefits">
        <div><span className="benefit-icon">↗</span><span><b>Made for your everyday</b><small>Little things, picked with care</small></span></div>
        <div><span className="benefit-icon">⌂</span><span><b>Local sellers, big heart</b><small>Support a small business today</small></span></div>
        <div><span className="benefit-icon">♡</span><span><b>Easy, happy delivery</b><small>To your door, across Nepal</small></span></div>
        <div><span className="benefit-icon">↺</span><span><b>Shopping, made simple</b><small>Easy returns, always</small></span></div>
      </section>

      <section className="discover section-shell" id="discover">
        <div className="section-heading">
          <div>
            <div className="eyebrow"><span className="eyebrow-line" /> THE GOOD STUFF</div>
            <h2>A few things we <em>love.</em></h2>
          </div>
          <a className="text-link" href="#all-finds">See the whole shop <Icon name="arrow" size={16} /></a>
        </div>
        <div className="category-row" aria-label="Product categories">
          {categories.map((category) => (
            <button
              key={category.name}
              className={`category-pill ${activeCategory === category.name ? "active" : ""}`}
              onClick={() => setActiveCategory(category.name)}
            >
              <span className="category-icon" style={{ backgroundColor: category.tint }}>{category.icon}</span>
              {category.name}
            </button>
          ))}
        </div>
        <div className="product-grid" id="all-finds">
          {visibleProducts.length ? visibleProducts.map((product) => (
            <article className="product-card" key={product.id}>
              <div className="product-image" style={{ backgroundColor: product.color }}>
                <img src={product.image} alt={product.name} />
                {product.badge && <span className="product-badge">{product.badge}</span>}
                <button
                  className={`heart-button ${wishlist.includes(String(product.id)) ? "is-saved" : ""}`}
                  aria-label={wishlist.includes(String(product.id)) ? "Remove from saved items" : "Save item"}
                  onClick={() => setWishlist((current) => current.includes(String(product.id)) ? current.filter((id) => id !== String(product.id)) : [...current, String(product.id)])}
                >
                  <Icon name="heart" size={18} />
                </button>
                <button className="quick-add" onClick={() => addToCart(product.id)}>Add to bag <Icon name="plus" size={16} /></button>
              </div>
              <div className="product-info">
                <div className="product-category">{product.category}</div>
                <h3>{product.name}</h3>
                <div className="product-bottom">
                  <div className="price-line"><b>{money(product.price)}</b>{product.oldPrice && <del>{money(product.oldPrice)}</del>}</div>
                  {product.reviews > 0 && <span className="rating"><span>★</span> {product.rating} <small>({product.reviews})</small></span>}
                </div>
              </div>
            </article>
          )) : (
            <div className="empty-results">
              <span>✳</span>
              <h3>No finds just yet</h3>
              <p>Try a different search or explore another category.</p>
              <button onClick={() => { setSearch(""); setActiveCategory("All finds"); }}>Show me everything</button>
            </div>
          )}
        </div>
        <button className="load-more" onClick={() => { setActiveCategory("All finds"); setSearch(""); }}>That&apos;s the good stuff <span>✳</span></button>
      </section>

      <section className="seller-banner">
        <div className="seller-banner-art"><span>✳</span><i>made<br />with love</i><b>♡</b></div>
        <div className="seller-banner-copy">
          <div className="eyebrow"><span className="eyebrow-line" /> FOR THE MAKERS & DOERS</div>
          <h2>Your little shop<br />could be <em>here.</em></h2>
          <p>Meet your next customers. Share what you make with a community that cares about shopping small.</p>
          <button className="dark-cta" onClick={() => {
            if (account?.role === "seller") setSellerOpen(true);
            else if (account) setNotice("Sign out, then create a seller account to start listing.");
            else openAuth("register", "seller");
          }}>Open your shop <Icon name="arrow" size={17} /></button>
        </div>
        <div className="seller-note">GOOD THINGS GROW HERE <span>✳</span></div>
      </section>

      <section className="newsletter">
        <span className="newsletter-flower">✳</span>
        <div><div className="eyebrow">A NOTE FROM US</div><h2>A little joy in your inbox.</h2><p>New finds, kind stories and the occasional very good deal.</p></div>
        <form className="newsletter-form" onSubmit={(event) => { event.preventDefault(); setNotice("You’re on the list. See you in your inbox!"); event.currentTarget.reset(); window.setTimeout(() => setNotice(""), 2800); }}>
          <label className="sr-only" htmlFor="newsletter-email">Your email address</label>
          <input id="newsletter-email" type="email" placeholder="Your email address" required />
          <button aria-label="Subscribe"><Icon name="arrow" size={19} /></button>
        </form>
      </section>
      <footer className="site-footer">
        <a className="brand footer-brand" href="#"><span className="brand-mark">b</span><span>bazar<span className="brand-dot">.</span></span></a>
        <span>Good things, from Nepal with love. © 2025 Bazar</span>
        <div><a href="#discover">Shop</a><button onClick={() => openAuth("register", "seller")}>Sell on Bazar</button><a href="mailto:hello@bazar.example">Say hello</a></div>
      </footer>

      {notice && <div className="toast"><span className="toast-check"><Icon name="check" size={15} /></span>{notice}{paymentCheckPidx && <button className="payment-check-button" onClick={() => window.location.assign(`/api/khalti/return?pidx=${encodeURIComponent(paymentCheckPidx)}`)}>Check status</button>}</div>}

      {authOpen && (
        <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setAuthOpen(false); }}>
          <section className="modal auth-modal" role="dialog" aria-modal="true" aria-labelledby="auth-title">
            <button className="modal-close" aria-label="Close" onClick={() => setAuthOpen(false)}><Icon name="close" /></button>
            <div className="modal-mark">✳</div>
            <div className="eyebrow">YOUR LITTLE CORNER OF BAZAR</div>
            <h2 id="auth-title">{authMode === "register" ? "Come on in." : "Lovely to see you."}</h2>
            <p className="modal-subtitle">{authMode === "register" ? "First, tell us how you’d like to join." : "Sign in to your Bazar account."}</p>
            {authMode === "register" && <div className="role-picker" aria-label="Choose account type">
              <button className={role === "buyer" ? "selected" : ""} onClick={() => setRole("buyer")}><span>♡</span><b>I’m here to shop</b><small>Discover your next favourite</small></button>
              <button className={role === "seller" ? "selected" : ""} onClick={() => setRole("seller")}><span>✿</span><b>I’m here to sell</b><small>Share what I make</small></button>
            </div>}
            <form className="auth-form" onSubmit={handleAuth}>
              {authMode === "register" && <label>Your name<input name="name" placeholder="e.g. Samira Rai" required /></label>}
              <label>Email address<input name="email" type="email" placeholder="you@example.com" required /></label>
              <label>Password<input name="password" type="password" placeholder="At least 8 characters" minLength={8} required /></label>
              {authError && <p className="form-error" role="alert">{authError}</p>}
              <button className="form-submit" type="submit" disabled={isSubmitting}>{isSubmitting ? "Please wait..." : authMode === "register" ? "Create my account" : "Sign in"} <Icon name="arrow" size={17} /></button>
            </form>
            <p className="demo-disclaimer">{supabase ? "Your account is securely managed by Supabase." : "Account access is unavailable until Supabase is configured."}</p>
            <button className="mode-toggle" onClick={() => setAuthMode(authMode === "register" ? "login" : "register")}>{authMode === "register" ? "Already have an account? Log in" : "New to Bazar? Create an account"}</button>
          </section>
        </div>
      )}

      {cartOpen && (
        <div className="drawer-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setCartOpen(false); }}>
          <aside className="cart-drawer" role="dialog" aria-modal="true" aria-label="Your shopping bag">
            <div className="drawer-heading"><div><div className="eyebrow">THE GOOD STUFF</div><h2>Your bag <span>({cartCount})</span></h2></div><button className="modal-close" aria-label="Close bag" onClick={() => setCartOpen(false)}><Icon name="close" /></button></div>
            {cartItems.length ? checkoutOpen ? <>
              <form className="auth-form checkout-form" onSubmit={handlePlaceOrder}>
                <p className="modal-subtitle">Your address and contact details will be shared with the seller for delivery.</p>
                <fieldset className="checkout-details" disabled={Boolean(checkoutOrderId)}>
                  <label>Your name<input name="buyerName" defaultValue={account?.name ?? ""} autoComplete="name" required /></label>
                  <label>Email address<input name="buyerEmail" type="email" defaultValue={account?.email ?? ""} autoComplete="email" required /></label>
                  <label>Phone number<input name="deliveryPhone" type="tel" autoComplete="tel" required /></label>
                  <label>Street address<input name="addressLine" autoComplete="street-address" required /></label>
                  <div className="form-row">
                    <label>City<input name="city" autoComplete="address-level2" required /></label>
                    <label>Province / region<input name="region" autoComplete="address-level1" required /></label>
                  </div>
                  <label>Postal code<input name="postalCode" autoComplete="postal-code" required /></label>
                </fieldset>
                {checkoutError && <p className="form-error" role="alert">{checkoutError}</p>}
                <button className="form-submit" type="submit" disabled={isSubmitting}>
                  {isSubmitting ? "Connecting to Khalti..." : checkoutOrderId ? "Retry Khalti payment" : "Pay securely with Khalti"} <Icon name="arrow" size={17} />
                </button>
                <button className="mode-toggle" type="button" onClick={() => { setCheckoutOpen(false); setCheckoutError(""); setCheckoutOrderId(null); }}>Back to your bag</button>
              </form>
              <div className="cart-summary"><div><span>Order total</span><b>{money(cartTotal)}</b></div><small>You’ll be redirected to Khalti to complete payment.</small></div>
            </> : <>
              <div className="cart-items">{cartItems.map((product) => (
                <div className="cart-item" key={product.id}>
                  <div className="cart-thumb" style={{ backgroundColor: product.color }}><img src={product.image} alt="" /></div>
                  <div className="cart-item-copy"><span>{product.category}</span><b>{product.name}</b><strong>{money(product.price)}</strong><div className="quantity-control"><button aria-label="Decrease quantity" onClick={() => updateQuantity(product.id, -1)}><Icon name="minus" size={14} /></button><span>{cart[String(product.id)]}</span><button aria-label="Increase quantity" onClick={() => updateQuantity(product.id, 1)}><Icon name="plus" size={14} /></button></div></div>
                </div>
              ))}</div>
              <div className="cart-summary"><div><span>Subtotal</span><b>{money(cartTotal)}</b></div><small>Delivery details are collected at checkout.</small><button className="form-submit" onClick={startCheckout}>Continue to checkout <Icon name="arrow" size={17} /></button><p className="demo-disclaimer">Khalti checkout is available for live seller listings only.</p></div>
            </> : <div className="empty-cart"><span>♡</span><h3>Your bag is taking a breather.</h3><p>Find something lovely and it’ll show up here.</p><button className="dark-cta" onClick={() => setCartOpen(false)}>Keep exploring <Icon name="arrow" size={16} /></button></div>}
          </aside>
        </div>
      )}

      {sellerOpen && (
        <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setSellerOpen(false); }}>
          <section className="modal seller-modal" role="dialog" aria-modal="true" aria-labelledby="seller-title">
            <button className="modal-close" aria-label="Close seller panel" onClick={() => setSellerOpen(false)}><Icon name="close" /></button>
            <div className="modal-mark">✿</div>
            <div className="eyebrow">YOUR SELLER SHOP</div>
            <h2 id="seller-title">A good place to start.</h2>
            <p className="modal-subtitle">Add a product listing for shoppers to discover.</p>
            <form className="auth-form" onSubmit={handleAddProduct}>
              <label>Product name<input name="productName" placeholder="What are you making?" required /></label>
              <div className="form-row">
                <label>Price (Rs.)<input name="price" type="number" min="1" placeholder="1500" required /></label>
                <label>Category<select name="category" defaultValue="Home & Living"><option>Home & Living</option><option>Fashion</option><option>Electronics</option><option>Beauty</option></select></label>
              </div>
              <label>Product photo (optional, max 5 MB)<input name="imageFile" type="file" accept="image/jpeg,image/png,image/webp,image/gif" /></label>
              {sellerError && <p className="form-error" role="alert">{sellerError}</p>}
              <button className="form-submit" type="submit" disabled={isSubmitting}>{isSubmitting ? "Saving..." : "Publish listing"} <Icon name="arrow" size={17} /></button>
            </form>
            <p className="demo-disclaimer">Product photos are stored in Supabase Storage. New orders appear in your seller dashboard.</p>
          </section>
        </div>
      )}

      {listingsOpen && (
        <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setListingsOpen(false); }}>
          <section className="modal listings-modal" role="dialog" aria-modal="true" aria-labelledby="listings-title">
            <button className="modal-close" aria-label="Close listings" onClick={() => setListingsOpen(false)}><Icon name="close" /></button>
            <div className="modal-mark">✿</div>
            <div className="eyebrow">YOUR SELLER SHOP</div>
            <h2 id="listings-title">Your listings.</h2>
            <p className="modal-subtitle">Unpublish listings to hide them, or permanently delete listings with no order history.</p>
            {listingsError && <p className="form-error listing-error" role="alert">{listingsError}</p>}
            {listingsLoading ? <p className="orders-empty">Loading your listings...</p> : sellerListings.length ? (
              <div className="seller-listing-list">
                {sellerListings.map((listing) => (
                  <article className="seller-listing" key={listing.id}>
                    <img src={listing.image_url} alt="" />
                    <div className="seller-listing-copy">
                      <b>{listing.name}</b>
                      <span>{listing.category} · {money(listing.price)}</span>
                      <small>{listing.active ? "Published" : "Hidden from shoppers"}</small>
                    </div>
                    <div className="seller-listing-actions">
                      <button
                        className="listing-action"
                        disabled={listingActionId === listing.id}
                        onClick={() => toggleSellerListing(listing)}
                      >
                        {listing.active ? "Unpublish" : "Republish"}
                      </button>
                      <button
                        className="listing-action delete-listing"
                        disabled={listingActionId === listing.id}
                        onClick={() => deleteSellerListing(listing)}
                      >
                        Delete
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            ) : <p className="orders-empty">You haven’t published any listings yet.</p>}
          </section>
        </div>
      )}

      {ordersOpen && (
        <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setOrdersOpen(false); }}>
          <section className="modal orders-modal" role="dialog" aria-modal="true" aria-labelledby="orders-title">
            <button className="modal-close" aria-label="Close orders" onClick={() => setOrdersOpen(false)}><Icon name="close" /></button>
            <div className="modal-mark">✿</div>
            <div className="eyebrow">YOUR SELLER SHOP</div>
            <h2 id="orders-title">Recent orders.</h2>
            <p className="modal-subtitle">Orders containing your products, with buyer delivery details.</p>
            {ordersLoading ? <p className="orders-empty">Loading orders...</p> : ordersError ? <p className="form-error" role="alert">{ordersError}</p> : sellerOrders.length ? (
              <div className="seller-order-list">
                {sellerOrders.map((order) => (
                  <article className="seller-order" key={order.id}>
                    <div className="seller-order-heading"><b>Order {order.id.slice(0, 8)}</b><span>{new Date(order.created_at).toLocaleDateString()}</span></div>
                    <p>{order.items.map((item) => `${item.product_name} × ${item.quantity}`).join(", ")}</p>
                    <div className="seller-order-total">Order total: {money(order.total)} · Payment {order.payment_status} · {order.status}</div>
                    <address>
                      <b>{order.buyer_name}</b><br />
                      {order.delivery_phone}<br />
                      {order.address_line}, {order.city}, {order.region} {order.postal_code}<br />
                      <a href={`mailto:${order.buyer_email}`}>{order.buyer_email}</a>
                    </address>
                  </article>
                ))}
              </div>
            ) : <p className="orders-empty">No orders yet. Orders containing your listings will appear here.</p>}
          </section>
        </div>
      )}
    </main>
  );
}
