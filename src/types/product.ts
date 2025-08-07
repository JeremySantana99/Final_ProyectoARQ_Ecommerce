// src/types/product.ts

// Interfaz para un Producto, basada en la tabla 'products' de tu database.ts
export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  short_description: string | null;
  price: number;
  compare_price: number | null;
  cost_price: number | null;
  sku: string | null;
  barcode: string | null;
  track_quantity: boolean;
  quantity: number; // Cantidad en stock del producto
  category_id: string | null; // ID de la categoría a la que pertenece
  brand: string | null;
  tags: string[] | null;
  is_active: boolean;
  is_featured: boolean;
  meta_title: string | null;
  meta_description: string | null;
  created_at: string;
  updated_at: string;
  images?: ProductImage[]; // Array de imágenes del producto
  category?: Category; // Objeto de categoría (si se hace un JOIN)
  variants?: ProductVariant[]; // Array de variantes del producto
}

// Interfaz para las imágenes del producto (basada en tu tabla product_images)
export interface ProductImage {
  id: string;
  product_id: string;
  url: string;
  alt_text: string | null;
  position: number;
  created_at: string;
}

// Interfaz para las variantes del producto (basada en tu tabla product_variants)
export interface ProductVariant {
  id: string;
  product_id: string;
  name: string;
  value: string;
  price_adjustment: number;
  sku: string | null;
  quantity: number;
  created_at: string;
}

// Interfaz para la categoría (basada en tu tabla categories)
export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

// Interfaz para un elemento del carrito, basada en la tabla 'cart_items' de tu database.ts
export interface CartItem {
  id: string; // ID único del elemento en el carrito
  user_id: string; // ID del usuario al que pertenece el carrito
  product_id: string; // ID del producto en el carrito
  variant_id: string | null; // ID de la variante del producto (si aplica)
  quantity: number; // Cantidad de este producto/variante en el carrito
  created_at: string;
  updated_at: string;
  product?: Product; // El signo '?' lo hace opcional, ya que no siempre se carga con el item
  variant?: ProductVariant; // Objeto de variante (si se hace un JOIN)
}

// Interfaz para los detalles de la dirección (usado en shipping_address y billing_address)
export interface AddressDetails {
  address: string;
  city: string;
  postalCode: string;
  country: string;
}

// Interfaz para una fila de la tabla 'orders' (útil para el repositorio)
// Esta es la estructura exacta de la fila en la base de datos
export interface OrderRow {
  id: string;
  user_id: string;
  order_number: string | null;
  email: string | null; 
  subtotal: number;
  tax_amount: number;
  shipping_amount: number;
  discount_amount: number;
  total: number; 
  currency: string;
  status: string;
  payment_status: string; 
  shipping_address: AddressDetails; // ¡Ahora es un objeto!
  billing_address: AddressDetails;  // ¡Ahora es un objeto!
  notes: string | null;
  created_at: string;
  updated_at: string;
}

// Interfaz para una fila de la tabla 'order_items' (útil para el repositorio)
// Esta es la estructura exacta de la fila en la base de datos
export interface OrderItemRow {
  id: string;
  order_id: string;
  product_id: string;
  variant_id: string | null;
  quantity: number;
  price: number; // Precio unitario del producto/variante al momento de la compra
  total: number; // Total para este ítem (price * quantity)
  created_at: string;
}

// Interfaz para el objeto Order completo que se usa en el frontend (incluye order_items relacionados)
// Extiende OrderRow y añade la relación con OrderItem
export interface Order extends OrderRow {
  order_items: OrderItem[]; 
}

// Interfaz para un OrderItem completo que se usa en el frontend (incluye product y variant relacionados)
// Extiende OrderItemRow y añade las relaciones
export interface OrderItem extends OrderItemRow {
  product?: Product; 
  variant?: ProductVariant; 
}

// Interfaz para las filas de la tabla 'profiles' (si la usas para datos de usuario extendidos)
export interface ProfileRow {
  id: string; // user_id
  first_name: string | null;
  last_name: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

// Interfaz para las opciones de filtro
export interface FilterOptions {
  categories?: string[]; // Array de IDs de categoría
  priceRange?: [number, number]; // [min, max]
  priceMin?: number; 
  priceMax?: number; 
  brands?: string[]; 
  inStock?: boolean;
  featured?: boolean;
  searchQuery?: string; 
}
