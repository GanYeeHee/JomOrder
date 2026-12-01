export type Profile = {
  id: string;
  role: "merchant" | "customer";
  full_name: string | null;
  whatsapp_phone: string | null;
};

export type Business = {
  id: string;
  owner_id: string;
  name: string;
  slug: string;
  description: string | null;
  whatsapp_phone: string;
  logo_url: string | null;
  cover_url: string | null;
  published: boolean;
  points_rate: number;
};

export type Category = {
  id: string;
  business_id: string;
  name: string;
  sort_order: number;
};

export type Product = {
  id: string;
  business_id: string;
  category_id: string | null;
  name: string;
  description: string | null;
  price: number;
  unit: string;
  image_url: string | null;
  is_available: boolean;
};

export type Order = {
  id: string;
  business_id: string;
  customer_id: string | null;
  user_id: string | null;
  order_number: string;
  customer_name: string;
  customer_phone: string;
  order_type: "pickup" | "delivery";
  pickup_date: string | null;
  pickup_time: string | null;
  notes: string | null;
  total_amount: number;
  status: "pending" | "confirmed" | "preparing" | "ready" | "completed" | "cancelled";
  payment_status: "unpaid" | "paid";
  points_earned: number;
  created_at: string;
};

export type OrderItem = {
  id: string;
  order_id: string;
  product_id: string | null;
  product_name: string;
  unit_price: number;
  quantity: number;
  line_total: number;
};

export type CustomerMember = {
  id: string;
  business_id: string;
  user_id: string;
  points_balance: number;
};

export type CartItem = {
  productId: string;
  name: string;
  price: number;
  unit: string;
  quantity: number;
  imageUrl?: string | null;
};
