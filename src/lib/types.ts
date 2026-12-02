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
  qr_url?: string | null;
  bank_name?: string | null;
  bank_account_no?: string | null;
  bank_account_name?: string | null;
  published: boolean;
  points_rate: number;
  redeem_points_per_rm?: number;
  min_redeem_points?: number;
  option_templates?: ProductOptionGroup[] | null;
};

export type Category = {
  id: string;
  business_id: string;
  name: string;
  sort_order: number;
};

export type ProductOptionChoice = {
  id: string;
  name: string;
  priceModifier: number;
  isDefault?: boolean;
};

export type ProductOptionGroup = {
  id: string;
  name: string;
  type: "radio" | "checkbox";
  required: boolean;
  choices: ProductOptionChoice[];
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
  option_groups?: ProductOptionGroup[] | null;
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
  points_redeemed?: number;
  discount_amount?: number;
  payment_receipt_url?: string | null;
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
  products?: { image_url: string | null } | null;
};

export type CustomerMember = {
  id: string;
  business_id: string;
  user_id: string;
  points_balance: number;
};

export type SelectedProductOption = {
  groupId: string;
  groupName: string;
  choiceId: string;
  choiceName: string;
  priceModifier: number;
};

export type CartItem = {
  cartKey: string;
  productId: string;
  name: string;
  basePrice: number;
  price: number;
  unit: string;
  quantity: number;
  imageUrl?: string | null;
  selectedOptions?: SelectedProductOption[];
};
