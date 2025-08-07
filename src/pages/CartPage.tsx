// src/pages/CartPage.tsx
import React, { useEffect, useState, useRef } from 'react'; // Importar useRef
import { useCartStore } from '../store/cartStore';
import { useAuthStore } from '../store/authStore';
import { Link } from 'react-router-dom';
import { MinusCircle, PlusCircle, Trash2 } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';

const CartPage: React.FC = () => {
  const { items, getCartTotal, getCartItemCount, updateItemQuantity, removeFromCart, clearCart, fetchCart, syncLocalCart, loadProductDetailsForLocalItems, loading: cartLoading } = useCartStore();
  const { user, loading: authLoading } = useAuthStore();
  const [isClientReady, setIsClientReady] = useState(false); // Nuevo estado para controlar la rehidratación

  // Usar useRef para una bandera que persista entre renders sin causar re-renders
  const hasSynced = useRef(false); 

  console.log("CartPage: Component rendering. Current items:", items, "Auth loading:", authLoading, "Cart loading:", cartLoading, "Client ready:", isClientReady);

  // Efecto para manejar la carga inicial y la sincronización del carrito
  useEffect(() => {
    console.log("CartPage useEffect: Triggered. user:", user, "authLoading:", authLoading, "hasSynced.current:", hasSynced.current);

    // Solo procede si el estado de autenticación ya se ha determinado y no se ha sincronizado ya
    if (!authLoading && !hasSynced.current) {
      if (user) {
        // Si el usuario está logueado, sincroniza el carrito local con la DB
        console.log("CartPage useEffect: User logged in. Initiating sync.");
        syncLocalCart(user.id).then(() => {
          hasSynced.current = true; // Marca como sincronizado después de la operación
          setIsClientReady(true); // Marca el cliente como listo
        });
      } else {
        // Si no hay usuario logueado, y el carrito tiene ítems persistidos,
        // carga los detalles de esos productos si aún no los tiene.
        console.log("CartPage useEffect: User not logged in. Checking for local items to load details.");
        // Solo llama a loadProductDetailsForLocalItems si hay items y alguno de ellos no tiene el objeto 'product' cargado
        if (getCartItemCount() > 0 && items.some(item => !item.product)) { 
          loadProductDetailsForLocalItems().then(() => {
            hasSynced.current = true; // Marca como sincronizado después de la operación
            setIsClientReady(true); // Marca el cliente como listo
          });
        } else {
          // Si no hay items en el carrito local o ya tienen los detalles cargados,
          // simplemente marca el cliente como listo.
          hasSynced.current = true;
          setIsClientReady(true);
        }
      }
    } else if (authLoading) {
      // Si la autenticación está cargando, resetea hasSynced para que se dispare cuando termine
      hasSynced.current = false;
      setIsClientReady(false); // Mantén el cliente no listo mientras carga la autenticación
    }
  }, [user, authLoading]); // Dependencias: user y authLoading (para reaccionar a cambios de autenticación)

  const handleUpdateQuantity = (itemId: string, currentQuantity: number, delta: number) => {
    updateItemQuantity(itemId, currentQuantity + delta);
    // La sincronización se maneja dentro de updateItemQuantity en el store
  };

  const handleRemoveItem = (itemId: string) => {
    removeFromCart(itemId);
    // La sincronización se maneja dentro de removeFromCart en el store
  };

  const handleClearCart = () => {
    clearCart();
    // La sincronización se maneja dentro de clearCart en el store
  };

  const cartTotal = getCartTotal();
  const cartItemCount = getCartItemCount();

  // Muestra un estado de carga si el store no está listo o está cargando datos
  if (!isClientReady || cartLoading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <p className="text-lg text-gray-700">Cargando carrito...</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 sm:p-8 bg-gray-50 min-h-screen">
      <h1 className="text-4xl font-extrabold text-gray-900 mb-8 text-center">Your Shopping Cart</h1>

      {cartItemCount === 0 ? (
        <Card className="p-8 text-center bg-white shadow-lg rounded-lg">
          <p className="text-xl text-gray-600 mb-6">Your cart is empty.</p>
          <Link to="/products">
            <Button className="px-6 py-3 bg-indigo-600 text-white font-bold rounded-lg shadow-md hover:bg-indigo-700 transition-all duration-300">
              Start Shopping
            </Button>
          </Link>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            {items.map((item) => (
              // Asegúrate de que item.product exista antes de renderizar
              item.product ? (
                <Card key={item.id} className="flex flex-col sm:flex-row items-center p-4 bg-white shadow-md rounded-lg">
                  <img
                    src={item.product.images?.[0]?.url || 'https://placehold.co/100x100/E0E0E0/333333?text=No+Image'}
                    alt={item.product.name || 'Product Image'}
                    className="w-24 h-24 object-cover rounded-md mr-4 mb-4 sm:mb-0"
                  />
                  <div className="flex-grow text-center sm:text-left">
                    <h3 className="text-lg font-semibold text-gray-800">{item.product.name}</h3>
                    {item.variant && (
                      <p className="text-sm text-gray-500">Variant: {item.variant.name}</p>
                    )}
                    <p className="text-md text-gray-700 mt-1">${((item.product.price || 0) + (item.variant?.price_adjustment || 0)).toFixed(2)}</p>
                  </div>
                  <div className="flex items-center space-x-2 mt-4 sm:mt-0">
                    <Button
                      variant="ghost"
                      onClick={() => handleUpdateQuantity(item.id, item.quantity, -1)}
                      disabled={item.quantity <= 1}
                      className="text-gray-600 hover:text-red-500"
                    >
                      <MinusCircle size={20} />
                    </Button>
                    <span className="text-lg font-medium text-gray-800">{item.quantity}</span>
                    <Button
                      variant="ghost"
                      onClick={() => handleUpdateQuantity(item.id, item.quantity, 1)}
                      className="text-gray-600 hover:text-green-500"
                    >
                      <PlusCircle size={20} />
                    </Button>
                    <Button
                      variant="ghost"
                      onClick={() => handleRemoveItem(item.id)}
                      className="text-gray-600 hover:text-red-600 ml-4"
                    >
                      <Trash2 size={20} />
                    </Button>
                  </div>
                </Card>
              ) : (
                // Opcional: Mostrar un placeholder o un mensaje de carga si el producto no está disponible
                <Card key={item.id} className="flex items-center p-4 bg-white shadow-md rounded-lg animate-pulse">
                  <div className="w-24 h-24 bg-gray-200 rounded-md mr-4"></div>
                  <div className="flex-grow space-y-2">
                    <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                    <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                  </div>
                </Card>
              )
            ))}
          </div>

          <div className="lg:col-span-1 space-y-4">
            <Card className="p-6 bg-white shadow-md rounded-lg">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Order Summary</h2>
              <div className="flex justify-between text-gray-700 mb-2">
                <span>Items ({cartItemCount})</span>
                <span>${cartTotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-gray-700 mb-4 font-semibold">
                <span>Shipping</span>
                <span>Free</span>
              </div>
              <div className="border-t border-gray-200 pt-4 flex justify-between text-xl font-bold text-gray-900">
                <span>Total</span>
                <span>${cartTotal.toFixed(2)}</span>
              </div>
              {/* CAMBIO CLAVE AQUÍ: Botón para navegar a la página de checkout */}
              <Link to="/checkout" className="block w-full">
                <Button className="w-full mt-6 px-6 py-3 bg-indigo-600 text-white font-bold rounded-lg shadow-md hover:bg-indigo-700 transition-all duration-300">
                  Proceed to Checkout
                </Button>
              </Link>
              <Button 
                variant="outline"
                className="w-full mt-3 px-6 py-3 border-red-500 text-red-500 font-bold rounded-lg hover:bg-red-50 transition-all duration-300"
                onClick={handleClearCart}
              >
                Clear Cart
              </Button>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
};

export default CartPage;
