// src/App.tsx
import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import { HomePage } from './pages/HomePage';
import { ProductsPage } from './pages/ProductsPage';
import ProductDetailPage from './pages/ProductDetailPage'; 
import { LoginPage } from './pages/LoginPage'; 
import { RegisterPage } from './pages/RegisterPage'; 
import CartPage from './pages/CartPage'; 
import CheckoutPage from './pages/CheckoutPage'; 
import OrderConfirmationPage from './pages/OrderConfirmationPage'; 
// import OrdersPage from './pages/OrdersPage'; // ¡COMENTADO/ELIMINADO!

import { useAuthStore } from './store/authStore';
import { useCartStore } from './store/cartStore';
import { initializeDatabase } from './lib/supabase'; // Asegúrate de que esta ruta sea correcta

function App() {
  const { user } = useAuthStore(); 
  const { fetchCart, syncLocalCart, loadProductDetailsForLocalItems } = useCartStore();
  const checkAuth = useAuthStore.getState().checkAuth; 

  useEffect(() => {
    const init = async () => {
      await initializeDatabase();
      checkAuth(); 
    };
    init();
  }, []); 

  useEffect(() => {
    if (user) {
      console.log('User detected, syncing and fetching cart...');
      syncLocalCart(user.id);
      fetchCart(user.id);
    } else {
      console.log('No user, loading product details for local cart items...');
      loadProductDetailsForLocalItems();
    }
  }, [user, fetchCart, syncLocalCart, loadProductDetailsForLocalItems]); 

  return (
    <Router>
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <Header />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/products" element={<ProductsPage />} />
            <Route path="/products/:id" element={<ProductDetailPage />} /> 
            <Route path="/login" element={<LoginPage />} /> 
            <Route path="/register" element={<RegisterPage />} /> 
            <Route path="/cart" element={<CartPage />} /> 
            <Route path="/checkout" element={<CheckoutPage />} /> 
            <Route path="/order-confirmation/:orderId" element={<OrderConfirmationPage />} /> 
            {/* <Route path="/orders" element={<OrdersPage />} />  ¡RUTA COMENTADA/ELIMINADA! */}
          </Routes>
        </main>
        <Footer />
        <Toaster
          position="bottom-right"
          toastOptions={{
            duration: 3000,
            style: {
              background: '#363636',
              color: '#fff',
            },
          }}
        />
      </div>
    </Router>
  );
}

export default App;
