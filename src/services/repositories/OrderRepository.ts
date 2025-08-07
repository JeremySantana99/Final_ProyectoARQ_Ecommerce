// src/services/repositories/OrderRepository.ts
import { supabase } from '../../lib/supabase';
// Importar Order, OrderRow, OrderItem (OrderItemRow ya no es necesario)
import { CartItem, Order, OrderRow, OrderItem } from '../../types/product'; 
import { PostgrestError } from '@supabase/supabase-js';

export class OrderRepository {

  private handleError(error: PostgrestError | null, message: string): never {
    if (error) {
      console.error(`${message}:`, error);
      throw new Error(error.message || message);
    }
    throw new Error(message);
  }

  /**
   * Crea una nueva orden y sus ítems asociados en la base de datos.
   * @param orderData Los datos para la fila de la orden (sin id, created_at, updated_at).
   * @param cartItems Los ítems del carrito para crear los ítems de la orden.
   * @returns La orden creada con sus ítems.
   */
  async createOrder(orderData: Omit<OrderRow, "id" | "created_at" | "updated_at">, cartItems: CartItem[]): Promise<Order> {
    try {
      // 1. Insertar la orden principal
      // Castear orderData a 'any' para permitir el tipo AddressDetails en shipping_address
      const { data: orderResponse, error: orderError } = await supabase
        .from('orders')
        .insert(orderData as any) 
        .select('*')
        .single();

      if (orderError) {
        throw new Error('Failed to create order: ' + orderError.message);
      }

      if (!orderResponse) {
        throw new Error('Order creation returned no data.');
      }

      // 2. Crear los ítems de la orden a partir de los ítems del carrito
      const orderItemsToInsert = cartItems.map(item => {
        if (!item.product) {
          throw new Error(`Product details missing for cart item ${item.id}. Cannot create order item.`);
        }
        const itemPrice = (item.product.price || 0) + (item.variant?.price_adjustment || 0);
        
        return {
          order_id: orderResponse.id,
          product_id: item.product.id,
          variant_id: item.variant?.id || null,
          quantity: item.quantity,
          price: itemPrice,
          total: itemPrice * item.quantity,
        };
      });

      const { data: orderItemsResponse, error: orderItemsError } = await supabase
        .from('order_items')
        .insert(orderItemsToInsert)
        .select(`
          id,
          order_id,
          product_id,
          variant_id,
          quantity,
          price,
          total,
          product:products(id, name, image_url), 
          variant:product_variants(id, name)
        `);

      if (orderItemsError) {
        console.error('Failed to create order items, check the database schema for `products` table.', orderItemsError.message);
        throw new Error('Failed to create order items: ' + orderItemsError.message);
      }

      // 3. Devolver la orden completa con sus ítems
      // Asegurarse de que las direcciones se conviertan a AddressDetails si vienen como string de la DB
      const createdOrder: Order = {
        ...orderResponse,
        shipping_address: typeof orderResponse.shipping_address === 'string' 
                          ? JSON.parse(orderResponse.shipping_address) 
                          : orderResponse.shipping_address,
        billing_address: typeof orderResponse.billing_address === 'string' 
                         ? JSON.parse(orderResponse.billing_address) 
                         : orderResponse.billing_address,
        order_items: orderItemsResponse || [],
      };

      return createdOrder;

    } catch (error) {
      console.error('Error in createOrder:', error);
      throw error;
    }
  }

  /**
   * Obtiene una orden por su ID, incluyendo los detalles de sus ítems y productos.
   * @param orderId El ID de la orden.
   * @returns La orden encontrada o null si no existe.
   */
  async getOrderById(orderId: string): Promise<Order | null> {
    try {
      const { data: orderData, error } = await supabase
        .from('orders')
        .select(`
          *,
          order_items:order_items(
            id,
            product_id,
            quantity,
            price,
            total,
            product:products(id, name, image_url), 
            variant:product_variants(id, name)
          )
        `)
        .eq('id', orderId)
        .single();

      if (error && error.code !== 'PGRST116') {
        throw new Error('Error fetching order: ' + error.message);
      }

      if (!orderData) {
        return null;
      }

      // Asegurarse de que shipping_address y billing_address se conviertan a AddressDetails
      const order: Order = {
        ...orderData,
        shipping_address: typeof orderData.shipping_address === 'string' 
                          ? JSON.parse(orderData.shipping_address) 
                          : orderData.shipping_address,
        billing_address: typeof orderData.billing_address === 'string' 
                         ? JSON.parse(orderData.billing_address) 
                         : orderData.billing_address,
        order_items: orderData.order_items || [],
      };

      return order;

    } catch (error) {
      console.error('Error in getOrderById:', error);
      return null;
    }
  }
}
