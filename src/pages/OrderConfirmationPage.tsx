// src/pages/OrderConfirmationPage.tsx
import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { OrderRepository } from '../services/repositories/OrderRepository';
import { Order, AddressDetails } from '../types/product'; // Importar Order y AddressDetails
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { CheckCircle } from 'lucide-react';

const orderRepository = new OrderRepository();

const OrderConfirmationPage: React.FC = () => {
  const { orderId } = useParams<{ orderId: string }>();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // shippingAddressParsed ya no es necesario si shipping_address es tipo AddressDetails
  // const [shippingAddressParsed, setShippingAddressParsed] = useState<AddressDetails | null>(null);

  useEffect(() => {
    const fetchOrder = async () => {
      if (!orderId) {
        setError('Order ID is missing.');
        setLoading(false);
        return;
      }
      try {
        const fetchedOrder = await orderRepository.getOrderById(orderId);
        if (fetchedOrder) {
          setOrder(fetchedOrder);
          // Si shipping_address ya es un objeto, no necesitamos parsearlo aquí.
          // Si Supabase devuelve un string JSON, necesitarías JSON.parse(fetchedOrder.shipping_address as string)
          // Pero con la corrección en product.ts y CheckoutPage.tsx, debería ser un objeto.
        } else {
          setError('Order not found.');
        }
      } catch (err: any) {
        setError(err.message);
        console.error('Failed to fetch order:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [orderId]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <p className="text-lg text-gray-700">Cargando confirmación de orden...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col justify-center items-center h-screen text-red-600">
        <p className="text-xl font-bold">Error:</p>
        <p className="text-lg">{error}</p>
        <Link to="/">
          <Button className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors">
            Go to Homepage
          </Button>
        </Link>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="flex flex-col justify-center items-center h-screen text-gray-700">
        <p className="text-xl font-bold">Order not found.</p>
        <Link to="/">
          <Button className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors">
            Go to Homepage
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 sm:p-8 bg-gray-50 min-h-screen">
      <Card className="max-w-3xl mx-auto p-8 bg-white shadow-lg rounded-lg text-center">
        <CheckCircle className="h-20 w-20 text-green-500 mx-auto mb-6" />
        <h1 className="text-4xl font-extrabold text-gray-900 mb-4">Order Confirmed!</h1>
        <p className="text-xl text-gray-700 mb-2">Thank you for your purchase!</p>
        <p className="text-lg text-gray-600 mb-6">Your order #{order.order_number || order.id.substring(0, 8)} has been placed successfully.</p>

        <div className="text-left border-t border-gray-200 pt-6 mt-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Order Details</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div>
              <p className="font-semibold text-gray-800">Order ID:</p>
              <p className="text-gray-600">{order.id}</p>
            </div>
            <div>
              <p className="font-semibold text-gray-800">Order Date:</p>
              <p className="text-gray-600">{order.created_at ? new Date(order.created_at).toLocaleDateString() : 'Sin fecha'}</p>
            </div>
            <div>
              <p className="font-semibold text-gray-800">Total Amount:</p>
              <p className="text-gray-600">${order.total.toFixed(2)}</p> 
            </div>
            <div>
              <p className="font-semibold text-gray-800">Status:</p>
              <p className="text-gray-600 capitalize">{order.status}</p>
            </div>
            <div>
              <p className="font-semibold text-gray-800">Payment Status:</p>
              <p className="text-gray-600 capitalize">{order.payment_status}</p> 
            </div>
          </div>

          <h3 className="text-xl font-bold text-gray-900 mb-3">Shipping Address</h3>
          {/* Acceder directamente a las propiedades del objeto shipping_address */}
          {order.shipping_address ? (
            <>
              <p>{order.shipping_address.address}</p>
              <p>{order.shipping_address.city}, {order.shipping_address.postalCode}</p>
              <p>{order.shipping_address.country}</p>
            </>
          ) : (
            <p className="text-gray-500">Address details not available.</p>
          )}

          <h3 className="text-xl font-bold text-gray-900 mt-6 mb-3">Items Ordered</h3>
          <div className="space-y-4">
            {order.order_items?.map(item => (
              <div key={item.id} className="flex items-center border-b border-gray-100 pb-3 last:border-b-0">
                <img
                  src={item.product?.images?.[0]?.url || 'https://placehold.co/60x60/E0E0E0/333333?text=No+Image'}
                  alt={item.product?.name || 'Product Image'}
                  className="w-16 h-16 object-cover rounded-md mr-4"
                />
                <div className="flex-grow">
                  <p className="font-semibold text-gray-800">{item.product?.name}</p>
                  {item.variant && <p className="text-sm text-gray-500">Variant: {item.variant.name}</p>}
                  <p className="text-sm text-gray-600">${item.price.toFixed(2)} x {item.quantity}</p>
                </div>
                <p className="font-bold text-gray-900">${(item.price * item.quantity).toFixed(2)}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-8 flex justify-center space-x-4">
          <Link to="/">
            <Button className="px-6 py-3 bg-indigo-600 text-white font-bold rounded-lg shadow-md hover:bg-indigo-700 transition-all duration-300">
              Continue Shopping
            </Button>
          </Link>
        </div>
      </Card>
    </div>
  );
};

export default OrderConfirmationPage;
