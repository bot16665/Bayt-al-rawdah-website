export type User = {
  id: string; email: string; firstName: string; lastName: string; phone?: string | null; avatarUrl?: string | null; createdAt: string;
};
export type Category = { id: string; name: string; slug: string; description?: string | null; icon?: string | null; imageUrl?: string | null };
export type Product = {
  id: string; name: string; slug: string; description?: string | null; shortDescription?: string | null;
  categoryId: string; concentration: string; gender: string; scentFamily: string; notes: string;
  volume: number; unit: string; price: number; compareAtPrice?: number | null; discountPercent?: number | null;
  imageUrl: string; images: string[]; rating: number; reviewCount: number; badge?: string | null; inStock: boolean;
  category?: Category;
};
export type CartItem = { id: string; cartId: string; productId: string; quantity: number; product: Product };
export type Cart = { id: string; userId: string; items: CartItem[] };
export type WishlistItem = { id: string; userId: string; productId: string; product: Product; createdAt: string };
export type Address = { id: string; userId: string; label: string; fullName: string; phone: string; house: string; street: string; landmark?: string | null; city: string; state: string; pincode: string; isDefault: boolean };
export type OrderItem = { id: string; orderId: string; productId: string; productName: string; productImage: string; concentration: string; volume: number; price: number; quantity: number; product?: Product };
export type Order = { id: string; userId: string; addressId: string; status: string; paymentMethod: string; paymentStatus: string; subtotal: number; discount: number; shippingCost: number; total: number; trackingId?: string | null; estimatedDelivery?: string | null; createdAt: string; address: Address; items: OrderItem[] };
