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

type Database = {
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
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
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
