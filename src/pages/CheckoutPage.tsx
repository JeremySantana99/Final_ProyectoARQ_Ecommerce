// src/pages/CheckoutPage.tsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCartStore } from '../store/cartStore';
import { useAuthStore } from '../store/authStore'; 
import { OrderRepository } from '../services/repositories/OrderRepository'; 
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Card } from '../components/ui/Card';
import toast from 'react-hot-toast';
import { Order, AddressDetails } from '../types/product'; // Importa Order y AddressDetails

const orderRepository = new OrderRepository();

const CheckoutPage: React.FC = () => {
  const { items, getCartTotal, clearCart } = useCartStore();
  const { user } = useAuthStore();
  const navigate = useNavigate();

  const [shippingAddress, setShippingAddress] = useState<AddressDetails>({
    address: '',
    city: '',
    postalCode: '',
    country: '',
  });
  const [paymentDetails, setPaymentDetails] = useState({
    cardNumber: '',
    expiryDate: '',
    cvv: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (items.length === 0) {
      toast.error('Your cart is empty. Please add items before checking out.');
      navigate('/cart');
    }
    if (!user) {
      toast.error('Please log in to proceed with checkout.');
      navigate('/login');
    }
  }, [items, navigate, user]);

  const handleShippingChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setShippingAddress((prev) => ({ ...prev, [name]: value }));
  };

  const handlePaymentChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setPaymentDetails((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (!user) {
      setError('User not authenticated. Please log in.');
      setLoading(false);
      return;
    }

    if (items.length === 0) {
      setError('Your cart is empty.');
      setLoading(false);
      return;
    }

    toast.loading('Processing payment...');
    await new Promise((resolve) => setTimeout(resolve, 2000)); 

    try {
      // Crear la orden en la base de datos
      const orderData: Omit<Order, "id" | "created_at" | "updated_at" | "order_items"> = {
        user_id: user.id,
        total: getCartTotal(),
        status: 'pending', 
        payment_status: 'paid', // ¡CORRECCIÓN: Añadido payment_status!
        shipping_address: shippingAddress, // CORRECCIÓN: Pasar como objeto
        billing_address: shippingAddress, // Para simplificar, usamos la misma
        subtotal: getCartTotal(),
        tax_amount: 0, 
        shipping_amount: 0, 
        discount_amount: 0, 
        currency: 'USD', 
        order_number: `ORD-${Date.now()}-${Math.floor(Math.random() * 1000)}`, 
        notes: null,
        email: user.email || 'no-email@example.com', // Asegúrate de que 'email' esté en tu tabla 'orders'
      };

      const newOrder = await orderRepository.createOrder(orderData, items);

      clearCart(); 
      toast.dismiss(); 
      toast.success('Payment successful! Order confirmed.');
      navigate(`/order-confirmation/${newOrder.id}`); 
    } catch (err: any) {
      toast.dismiss();
      setError(err.message || 'Payment failed. Please try again.');
      toast.error(err.message || 'Payment failed.');
      console.error('Checkout error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto p-4 sm:p-8 bg-gray-50 min-h-screen">
      <h1 className="text-4xl font-extrabold text-gray-900 mb-8 text-center">Checkout</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Order Summary */}
        <Card className="p-6 bg-white shadow-md rounded-lg">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Order Summary</h2>
          <ul className="space-y-3 mb-4 border-b pb-4">
            {items.map((item) => (
              <li key={item.id} className="flex justify-between text-gray-700 text-sm">
                <span>{item.product?.name} {item.variant ? `(${item.variant.name})` : ''} x {item.quantity}</span>
                <span>${(((item.product?.price || 0) + (item.variant?.price_adjustment || 0)) * item.quantity).toFixed(2)}</span>
              </li>
            ))}
          </ul>
          <div className="flex justify-between text-gray-700 mb-2">
            <span>Subtotal</span>
            <span>${getCartTotal().toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-gray-700 mb-4 font-semibold">
            <span>Shipping</span>
            <span>Free</span> 
          </div>
          <div className="border-t border-gray-200 pt-4 flex justify-between text-xl font-bold text-gray-900">
            <span>Total</span>
            <span>${getCartTotal().toFixed(2)}</span>
          </div>
        </Card>

        {/* Shipping and Payment Form */}
        <Card className="p-6 bg-white shadow-md rounded-lg">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Shipping & Payment</h2>
          {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4" role="alert">{error}</div>}
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Shipping Address */}
            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-3">Shipping Address</h3>
              <Input
                name="address"
                placeholder="Street Address"
                value={shippingAddress.address}
                onChange={handleShippingChange}
                required
                className="mb-3"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
                <Input
                  name="city"
                  placeholder="City"
                  value={shippingAddress.city}
                  onChange={handleShippingChange}
                  required
                />
                <Input
                  name="postalCode"
                  placeholder="Postal Code"
                  value={shippingAddress.postalCode}
                  onChange={handleShippingChange}
                  required
                />
              </div>
              <Input
                name="country"
                placeholder="Country"
                value={shippingAddress.country}
                onChange={handleShippingChange}
                required
              />
            </div>

            {/* Payment Details (Simulated) */}
            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-3">Payment Details (Simulated)</h3>
              <Input
                name="cardNumber"
                placeholder="Card Number"
                value={paymentDetails.cardNumber}
                onChange={handlePaymentChange}
                required
                className="mb-3"
                type="text"
                pattern="\d{16}"
                title="Card number must be 16 digits"
                maxLength={16}
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Input
                  name="expiryDate"
                  placeholder="MM/YY"
                  value={paymentDetails.expiryDate}
                  onChange={handlePaymentChange}
                  required
                  type="text"
                  pattern="(0[1-9]|1[0-2])\/?([0-9]{2})"
                  title="Expiry date must be in MM/YY format"
                  maxLength={5}
                />
                <Input
                  name="cvv"
                  placeholder="CVV"
                  value={paymentDetails.cvv}
                  onChange={handlePaymentChange}
                  required
                  type="text"
                  pattern="\d{3,4}"
                  title="CVV must be 3 or 4 digits"
                  maxLength={4}
                />
              </div>
            </div>

            <Button
              type="submit"
              className="w-full px-6 py-3 bg-indigo-600 text-white font-bold rounded-lg shadow-md hover:bg-indigo-700 transition-all duration-300"
              disabled={loading}
            >
              {loading ? 'Processing...' : 'Place Order'}
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
};

export default CheckoutPage;
