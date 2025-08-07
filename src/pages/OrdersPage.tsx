// src/pages/OrdersPage.tsx
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { OrderRepository } from '../services/repositories/OrderRepository';
import { useAuthStore } from '../store/authStore';
import { Order } from '../types/product';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';

const orderRepository = new OrderRepository();

const OrdersPage: React.FC = () => {
  const { user, loading: authLoading } = useAuthStore();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchUserOrders = async () => {
      if (authLoading) {
        return; // Esperar a que la autenticación termine de cargar
      }

      if (!user) {
        setError('You must be logged in to view your orders.');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const fetchedOrders = await orderRepository.getOrdersByUserId(user.id);
        setOrders(fetchedOrders);
      } catch (err: any) {
        setError(err.message || 'Failed to fetch your orders.');
        console.error('Error fetching user orders:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchUserOrders();
  }, [user, authLoading]); // Dependencias: user y authLoading

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <p className="text-lg text-gray-700">Cargando historial de pedidos...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col justify-center items-center h-screen text-red-600">
        <p className="text-xl font-bold">Error:</p>
        <p className="text-lg">{error}</p>
        {!user && (
          <Link to="/login">
            <Button className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors">
              Log In
            </Button>
          </Link>
        )}
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 sm:p-8 bg-gray-50 min-h-screen">
      <h1 className="text-4xl font-extrabold text-gray-900 mb-8 text-center">Your Order History</h1>

      {orders.length === 0 ? (
        <Card className="p-8 text-center bg-white shadow-lg rounded-lg">
          <p className="text-xl text-gray-600 mb-6">You haven't placed any orders yet.</p>
          <Link to="/products">
            <Button className="px-6 py-3 bg-indigo-600 text-white font-bold rounded-lg shadow-md hover:bg-indigo-700 transition-all duration-300">
              Start Shopping
            </Button>
          </Link>
        </Card>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => (
            <Card key={order.id} className="p-6 bg-white shadow-lg rounded-lg">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 border-b pb-4">
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">Order #{order.order_number || order.id.substring(0, 8)}</h2>
                  <p className="text-gray-600 text-sm">
                    Date: {order.created_at ? new Date(order.created_at).toLocaleDateString() : 'Sin fecha'}
                  </p>
                </div>
                <div className="mt-2 sm:mt-0 text-right">
                  <p className="text-lg font-bold text-indigo-600">Total: ${order.total.toFixed(2)}</p>
                  <span className={`text-sm font-medium px-2.5 py-0.5 rounded-full ${
                    order.status === 'completed' ? 'bg-green-100 text-green-800' :
                    order.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {order.status}
                  </span>
                  {order.payment_status && (
                    <span className={`ml-2 text-sm font-medium px-2.5 py-0.5 rounded-full ${
                      order.payment_status === 'paid' ? 'bg-blue-100 text-blue-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {order.payment_status}
                    </span>
                  )}
                </div>
              </div>
              
              <div className="space-y-3">
                <h3 className="text-md font-semibold text-gray-800 mb-2">Items:</h3>
                {order.order_items?.map(item => (
                  <div key={item.id} className="flex items-center space-x-4">
                    <img
                      src={item.product?.images?.[0]?.url || 'https://placehold.co/60x60/E0E0E0/333333?text=No+Image'}
                      alt={item.product?.name || 'Product Image'}
                      className="w-16 h-16 object-cover rounded-md"
                    />
                    <div className="flex-1">
                      <p className="font-medium text-gray-800">{item.product?.name}</p>
                      {item.variant && (
                        <p className="text-sm text-gray-500">Variant: {item.variant.name}</p>
                      )}
                      <p className="text-sm text-gray-600">${item.price.toFixed(2)} x {item.quantity}</p>
                    </div>
                    <p className="font-bold text-gray-900">${(item.price * item.quantity).toFixed(2)}</p>
                  </div>
                ))}
              </div>
              <div className="mt-6 text-right">
                <Link to={`/order-confirmation/${order.id}`}>
                  <Button variant="outline" className="text-indigo-600 border-indigo-600 hover:bg-indigo-50">
                    View Details
                  </Button>
                </Link>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default OrdersPage;
