import { BaseRepository } from './BaseRepository';
import { CartItem } from '../../types/product'; 
import { supabase } from '../../lib/supabase';
import { PostgrestError } from '@supabase/supabase-js';

export class CartRepository extends BaseRepository<CartItem> {
  constructor() {
    super('cart_items'); // 'cart_items' es el nombre de tu tabla en Supabase
  }

  // Helper para manejar errores de Supabase de forma consistente
  protected handleError(error: PostgrestError | null, message: string): never {
    if (error) {
      console.error(`${message}:`, error);
      throw new Error(error.message || message);
    }
    throw new Error(message);
  }

  /**
   * Obtiene todos los elementos del carrito para un usuario específico,
   * incluyendo los detalles completos del producto y la variante.
   * @param userId El ID del usuario.
   * @returns Una promesa que resuelve con un array de CartItem.
   */
  async getCartItems(userId: string): Promise<CartItem[]> {
    const { data, error } = await supabase
      .from('cart_items')
      .select('*, product:products(*), variant:product_variants(*)') // Obtener producto y variante relacionados
      .eq('user_id', userId)
      .order('created_at', { ascending: true });

    if (error) this.handleError(error, `Failed to fetch cart items for user ${userId}`);
    
    // Asegurar que los datos se conviertan a CartItem[]
    return (data || []) as CartItem[];
  }

  /**
   * Añade un elemento al carrito o actualiza su cantidad si ya existe.
   * Esta función es para interacción directa con la DB, no para el estado local.
   * @param userId El ID del usuario.
   * @param productId El ID del producto.
   * @param variantId El ID de la variante (opcional, puede ser null).
   * @param quantity La cantidad a añadir/establecer.
   * @returns Una promesa que resuelve con el CartItem actualizado/creado.
   */
  async addItem(userId: string, productId: string, variantId: string | null = null, quantity: number = 1): Promise<CartItem> {
    // Buscar si el elemento ya existe en el carrito del usuario
    const { data: existingItem, error: fetchError } = await supabase
      .from('cart_items')
      .select('*')
      .eq('user_id', userId)
      .eq('product_id', productId)
      .eq('variant_id', variantId) // Compara con null si variantId es null
      .single();

    if (fetchError && fetchError.code !== 'PGRST116') { // PGRST116 significa "no rows found"
      this.handleError(fetchError, 'Failed to check existing cart item');
    }

    let result: CartItem;
    if (existingItem) {
      // Si el elemento existe, actualiza la cantidad
      const newQuantity = existingItem.quantity + quantity;
      const { data, error } = await supabase
        .from('cart_items')
        .update({ quantity: newQuantity, updated_at: new Date().toISOString() })
        .eq('id', existingItem.id)
        .select('*, product:products(*), variant:product_variants(*)') // Selecciona con relaciones
        .single();
      if (error) this.handleError(error, 'Failed to update cart item quantity');
      result = data as CartItem;
    } else {
      // Si el elemento no existe, crea uno nuevo
      const { data, error } = await supabase
        .from('cart_items')
        .insert({ 
          user_id: userId, 
          product_id: productId, 
          variant_id: variantId, 
          quantity: quantity 
        })
        .select('*, product:products(*), variant:product_variants(*)') // Selecciona con relaciones
        .single();
      if (error) this.handleError(error, 'Failed to add new cart item');
      result = data as CartItem;
    }
    return result;
  }

  /**
   * Actualiza la cantidad de un elemento del carrito por su ID de elemento del carrito.
   * @param itemId El ID del elemento del carrito.
   * @param quantity La nueva cantidad.
   * @returns Una promesa que resuelve con el CartItem actualizado.
   */
  async updateItemQuantity(itemId: string, quantity: number): Promise<CartItem> {
    const { data, error } = await supabase
      .from('cart_items')
      .update({ quantity: quantity, updated_at: new Date().toISOString() })
      .eq('id', itemId)
      .select('*, product:products(*), variant:product_variants(*)') // Selecciona con relaciones
      .single();

    if (error) this.handleError(error, `Failed to update cart item quantity for ID: ${itemId}`);
    return data as CartItem;
  }

  /**
   * Elimina un elemento específico del carrito por su ID de elemento del carrito.
   * @param itemId El ID del elemento del carrito a eliminar.
   * @returns Una promesa que resuelve cuando el elemento es eliminado.
   */
  async removeItem(itemId: string): Promise<void> {
    const { error } = await supabase
      .from('cart_items')
      .delete()
      .eq('id', itemId);

    if (error) this.handleError(error, `Failed to remove cart item with ID: ${itemId}`);
  }

  /**
   * Upsert (inserta o actualiza) elementos del carrito.
   * Útil para sincronizar el carrito local con la base de datos.
   * @param items Un array de CartItem parciales a upsert.
   * @returns Una promesa que resuelve con los CartItem insertados/actualizados.
   */
  async upsertCartItems(items: Partial<CartItem>[]): Promise<CartItem[]> {
    // Filtrar elementos que no tienen user_id, ya que es requerido para operaciones de DB
    const itemsToUpsert = items.filter(item => item.user_id);

    if (itemsToUpsert.length === 0) {
      return []; // No hay elementos para upsert
    }

    const { data, error } = await supabase
      .from('cart_items')
      // onConflict especifica las columnas que identifican un conflicto para realizar un UPDATE en lugar de un INSERT
      .upsert(itemsToUpsert as any, { onConflict: 'user_id,product_id,variant_id' }) 
      .select('*, product:products(*), variant:product_variants(*)') // Selecciona elementos insertados/actualizados con relaciones
      .order('created_at', { ascending: true }); // Ordena para consistencia

    if (error) this.handleError(error, 'Failed to upsert cart items');
    
    return (data || []) as CartItem[];
  }

  /**
   * Limpia todos los elementos del carrito para un usuario.
   * @param userId El ID del usuario.
   * @returns Una promesa que resuelve cuando el carrito es limpiado.
   */
  async clearUserCart(userId: string): Promise<void> {
    const { error } = await supabase
      .from('cart_items')
      .delete()
      .eq('user_id', userId);

    if (error) this.handleError(error, `Failed to clear cart for user ${userId}`);
  }
}
