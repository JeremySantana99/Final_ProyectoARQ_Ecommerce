import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { CartItem, Product, ProductVariantRow } from '../types/product'; 
import { CartRepository } from '../services/repositories/CartRepository';
import { ProductRepository } from '../services/repositories/ProductRepository'; 
import toast from 'react-hot-toast';
import { useAuthStore } from './authStore'; 

// Inicializar repositorios
const cartRepository = new CartRepository();
const productRepository = new ProductRepository(); 

// Definir la interfaz de estado para el store del carrito
interface CartState {
  items: CartItem[]; 
  loading: boolean;
  error: string | null;
  
  fetchCart: (userId: string) => Promise<void>;
  addToCart: (product: Product, quantity?: number, variantId?: string | null) => void; 
  removeFromCart: (itemId: string) => void;
  updateItemQuantity: (itemId: string, quantity: number) => void;
  clearCart: () => void;
  syncLocalCart: (userId: string) => Promise<void>;
  loadProductDetailsForLocalItems: () => Promise<void>; 
  
  getCartTotal: () => number;
  getCartItemCount: () => number;
  getCartItem: (productId: string, variantId?: string | null) => CartItem | undefined; 
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      loading: false,
      error: null,

      /**
       * Añade un producto al carrito en el estado local.
       * Incluye el objeto Product completo para visualización inmediata.
       * @param product El objeto Product a añadir.
       * @param quantity La cantidad (por defecto 1).
       * @param variantId El ID de la variante (opcional).
       */
      addToCart: (product, quantity = 1, variantId = null) => { 
        set((state) => {
          // Asegurarse de que el product.id sea válido
          if (!product || !product.id) {
            console.error("addToCart: Product or product ID is missing.", product);
            toast.error("Cannot add item: Product details incomplete.");
            return state; 
          }

          // Normalizar variantId a null si es undefined o cadena vacía para una comparación consistente
          const normalizedVariantId = variantId === undefined || variantId === '' ? null : variantId;

          const existingItemIndex = state.items.findIndex(
            (item) => 
              item.product_id === product.id && 
              item.variant_id === normalizedVariantId // Usar normalizedVariantId para la comparación
          );

          let newItems;
          if (existingItemIndex > -1) {
            // Si el elemento ya existe, actualiza su cantidad
            newItems = state.items.map((item, index) =>
              index === existingItemIndex ? { ...item, quantity: item.quantity + quantity } : item
            );
            console.log("addToCart: Updated existing item. New items:", newItems);
          } else {
            // Si es un nuevo elemento, lo añade
            const newItem: CartItem = {
              id: crypto.randomUUID(), // Genera un ID único para el elemento local
              product_id: product.id,
              variant_id: normalizedVariantId, 
              quantity,
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
              user_id: '', // Placeholder, se actualizará en la sincronización
              product: product, // Almacenar el objeto Product completo para visualización
              variant: product.variants?.find(v => v.id === normalizedVariantId) || undefined, // Almacenar el objeto ProductVariantRow si existe
            };
            newItems = [...state.items, newItem];
            console.log("addToCart: Added new item. New items:", newItems);
          }
          toast.success(`${product.name} added to cart!`);
          return { items: newItems };
        });
      },

      removeFromCart: (itemId) => {
        set((state) => {
          const newItems = state.items.filter((item) => item.id !== itemId);
          toast.success('Item removed from cart!');
          return { items: newItems };
        });
        // Si el usuario está logueado, sincroniza inmediatamente después de la eliminación local
        const { user } = useAuthStore.getState();
        if (user) {
          get().syncLocalCart(user.id);
        }
      },

      updateItemQuantity: (itemId, quantity) => {
        set((state) => {
          if (quantity <= 0) {
            return { items: state.items.filter(item => item.id !== itemId) };
          }
          const newItems = state.items.map((item) =>
            item.id === itemId ? { ...item, quantity } : item
          );
          return { items: newItems };
        });
        // Si el usuario está logueado, sincroniza inmediatamente después de la actualización local
        const { user } = useAuthStore.getState();
        if (user) {
          get().syncLocalCart(user.id);
        }
      },

      clearCart: () => {
        set({ items: [] });
        toast.success('Cart cleared!');
        // Si el usuario está logueado, sincroniza inmediatamente después de limpiar localmente
        const { user } = useAuthStore.getState();
        if (user) {
          get().syncLocalCart(user.id);
        }
      },

      fetchCart: async (userId) => {
        set({ loading: true, error: null });
        try {
          console.log("fetchCart: Fetching cart items for user:", userId);
          const fetchedItems = await cartRepository.getCartItems(userId); 
          console.log("fetchCart: Fetched items from DB:", fetchedItems);
          set({ items: fetchedItems, loading: false });
        } catch (err: any) {
          set({ error: err.message, loading: false });
          toast.error('Failed to load cart.');
        }
      },

      // loadProductDetailsForLocalItems ya no debería ser necesario si partialize guarda el producto completo
      // Sin embargo, lo mantenemos como un fallback si por alguna razón el producto no se carga.
      loadProductDetailsForLocalItems: async () => {
        const currentItems = get().items;
        if (currentItems.length === 0) return;

        set({ loading: true, error: null });
        try {
          const productIds = Array.from(new Set(currentItems.map(item => item.product_id)));
          console.log("loadProductDetailsForLocalItems: Fetching details for product IDs:", productIds);
          const fetchedProducts = await productRepository.findByIdsWithRelations(productIds); 
          console.log("loadProductDetailsForLocalItems: Fetched products:", fetchedProducts);

          const updatedItems = currentItems.map(item => {
            const product = fetchedProducts.find(p => p.id === item.product_id);
            let variant: ProductVariantRow | undefined; 
            if (item.variant_id && product?.variants) {
              variant = product.variants.find(v => v.id === item.variant_id);
            }
            return {
              ...item,
              product: product,
              variant: variant,
            } as CartItem; 
          });
          set({ items: updatedItems, loading: false });
          console.log("loadProductDetailsForLocalItems: Updated items with details:", updatedItems);
        } catch (err: any) {
          set({ error: err.message, loading: false });
          toast.error('Failed to load product details for cart.');
        }
      },

      syncLocalCart: async (userId) => {
        const localItems = get().items; 
        console.log("syncLocalCart: Starting sync. Local items:", localItems);
        if (localItems.length === 0) {
          // Si el carrito local está vacío, pero hay items en la DB, limpiarlos de la DB
          const dbItems = await cartRepository.getCartItems(userId);
          if (dbItems.length > 0) {
            console.log("syncLocalCart: Local cart empty, but DB has items. Clearing DB cart.");
            await cartRepository.clearUserCart(userId);
            await get().fetchCart(userId); // Refrescar el estado después de limpiar la DB
            toast.success('Cart synced and cleared from DB!');
          }
          return; 
        }

        set({ loading: true, error: null });
        try {
          const dbItems = await cartRepository.getCartItems(userId); 
          console.log("syncLocalCart: DB items:", dbItems);
          const itemsToUpsert: Partial<CartItem>[] = [];
          const itemIdsToDelete: string[] = [];

          // Identificar elementos a insertar/actualizar
          for (const localItem of localItems) {
            const existingDbItem = dbItems.find(
              (dbItem) => dbItem.product_id === localItem.product_id && dbItem.variant_id === localItem.variant_id
            );

            if (existingDbItem) {
              // Si el elemento existe en la DB y la cantidad es diferente, actualiza
              if (existingDbItem.quantity !== localItem.quantity) {
                itemsToUpsert.push({ ...existingDbItem, quantity: localItem.quantity, user_id: userId });
                console.log("syncLocalCart: Item to update:", existingDbItem.id, "new quantity:", localItem.quantity);
              }
            } else {
              // Si no existe en la DB, lo inserta (asegurando un user_id y un nuevo ID para la DB)
              // Aquí, NO se pasa el ID local, Supabase asignará uno nuevo.
              itemsToUpsert.push({ 
                product_id: localItem.product_id,
                variant_id: localItem.variant_id,
                quantity: localItem.quantity,
                user_id: userId,
                // No se pasa el ID local aquí, Supabase asignará uno nuevo
              }); 
              console.log("syncLocalCart: Item to insert:", localItem.product?.name, "quantity:", localItem.quantity);
            }
          }

          // Identificar elementos en DB que no están en el carrito local (para eliminar)
          for (const dbItem of dbItems) {
            const existsInLocal = localItems.some(
              (localItem) => localItem.product_id === dbItem.product_id && localItem.variant_id === dbItem.variant_id
            );
            if (!existsInLocal) {
              itemIdsToDelete.push(dbItem.id);
              console.log("syncLocalCart: Item to delete from DB:", dbItem.id, dbItem.product?.name);
            }
          }
          
          // Ejecutar operaciones de upsert y delete
          if (itemsToUpsert.length > 0) {
            console.log("syncLocalCart: Upserting items:", itemsToUpsert);
            await cartRepository.upsertCartItems(itemsToUpsert); 
          }
          if (itemIdsToDelete.length > 0) {
            console.log("syncLocalCart: Deleting items:", itemIdsToDelete);
            for (const itemId of itemIdsToDelete) {
              await cartRepository.removeItem(itemId);
            }
          }
          
          // Después de sincronizar, obtener el estado definitivo del carrito desde la DB
          console.log("syncLocalCart: Sync complete. Fetching updated cart from DB.");
          await get().fetchCart(userId);
          toast.success('Cart synced successfully!');
        } catch (err: any) {
          set({ error: err.message, loading: false });
          toast.error('Failed to sync cart.');
        }
      },

      getCartTotal: () => {
        return get().items.reduce((total, item) => {
          const productPrice = item.product?.price || 0;
          const variantAdjustment = item.variant?.price_adjustment || 0;
          return total + (productPrice + variantAdjustment) * item.quantity;
        }, 0);
      },

      getCartItemCount: () => {
        return get().items.reduce((count, item) => count + item.quantity, 0);
      },

      getCartItem: (productId: string, variantId?: string | null) => { 
        const { items } = get();
        return items.find(
          item => item.product_id === productId && item.variant_id === variantId
        );
      },
    }),
    {
      name: 'cart-storage',
      storage: createJSONStorage(() => localStorage),
      // CAMBIO CLAVE: partialize ahora guarda el product y variant completos
      partialize: (state) => state.items.map(item => ({
        id: item.id,
        product_id: item.product_id,
        variant_id: item.variant_id,
        quantity: item.quantity,
        user_id: item.user_id,
        created_at: item.created_at,
        updated_at: item.updated_at,
        product: item.product, // <--- Incluir el objeto product completo aquí
        variant: item.variant, // <--- Incluir el objeto variant completo aquí
      })),
      onRehydrateStorage: (state) => {
        return (state, error) => {
          if (error) {
            console.error('Error rehydrating cart store:', error);
            toast.error('Failed to load cart from local storage.');
          } else if (state) {
            // No es necesario llamar a loadProductDetailsForLocalItems aquí
            // porque product y variant ya están en el estado rehidratado por partialize.
            // La lógica de carga de detalles solo es un respaldo si la persistencia falla.
            console.log("onRehydrateStorage: Cart state rehydrated. Items:", state.items);
          }
        };
      },
    }
  )
);
