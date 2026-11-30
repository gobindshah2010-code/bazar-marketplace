import { createClient, type SupabaseClient } from "@supabase/supabase-js";

type ProfileRow = {
  id: string;
  full_name: string;
  role: "buyer" | "seller";
  created_at: string;
};

type ProductRow = {
  id: string;
  seller_id: string;
  name: string;
  category: "Home & Living" | "Fashion" | "Electronics" | "Beauty";
  price: number;
  image_url: string;
  active: boolean;
  created_at: string;
};

type OrderRow = {
  id: string;
  buyer_id: string;
  buyer_name: string;
  buyer_email: string;
  delivery_phone: string;
  address_line: string;
  city: string;
  region: string;
  postal_code: string;
  total: number;
  status: "new" | "processing" | "shipped" | "complete" | "cancelled";
  payment_status: "unpaid" | "initiating" | "pending" | "paid" | "failed";
  khalti_pidx: string | null;
  khalti_transaction_id: string | null;
  paid_at: string | null;
  created_at: string;
};

type OrderItemRow = {
  id: string;
  order_id: string;
  product_id: string;
  seller_id: string;
  product_name: string;
  unit_price: number;
  quantity: number;
};

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: ProfileRow;
        Insert: Pick<ProfileRow, "id" | "full_name" | "role">;
        Update: never;
        Relationships: [];
      };
      products: {
        Row: ProductRow;
        Insert: Pick<ProductRow, "seller_id" | "name" | "category" | "price"> &
          Partial<Pick<ProductRow, "image_url" | "active">>;
        Update: Partial<
          Pick<ProductRow, "name" | "category" | "price" | "image_url" | "active">
        >;
        Relationships: [];
      };
      orders: {
        Row: OrderRow;
        Insert: never;
        Update: Partial<
          Pick<OrderRow, "payment_status" | "khalti_pidx" | "khalti_transaction_id" | "paid_at">
        >;
        Relationships: [];
      };
      order_items: {
        Row: OrderItemRow;
        Insert: never;
        Update: never;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      create_order: {
        Args: {
          p_buyer_name: string;
          p_buyer_email: string;
          p_delivery_phone: string;
          p_address_line: string;
          p_city: string;
          p_region: string;
          p_postal_code: string;
          p_items: { product_id: string; quantity: number }[];
        };
        Returns: string;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};

let browserClient: SupabaseClient<Database> | null = null;

export function getSupabaseBrowserClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) return null;

  browserClient ??= createClient(url, key);
  return browserClient;
}
