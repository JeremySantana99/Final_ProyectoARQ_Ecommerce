// src/pages/ProductDetailPage.tsx
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase'; // Asegúrate de que la ruta sea correcta
import { Product } from '../types/product'; // Importamos la interfaz Product desde src/types/product.ts
import { useCartStore } from '../store/cartStore'; // Para el botón de agregar al carrito
import { useAuthStore } from '../store/authStore'; // Para obtener el userId
import { toast } from 'react-hot-toast'; // Para notificaciones

const ProductDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>(); // Obtiene el ID del producto de la URL
  const navigate = useNavigate();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const { addToCart } = useCartStore(); // Función para agregar al carrito
  const { user } = useAuthStore(); // Obtenemos el usuario actual para el userId

  useEffect(() => {
    const fetchProduct = async () => {
      if (!id) {
        setError('Product ID is missing.');
        setLoading(false);
        return;
      }

      try {
        const { data, error } = await supabase
          .from('products') // Nombre de tu tabla de productos en Supabase
          // CAMBIO CLAVE AQUÍ: Seleccionar también las imágenes relacionadas
          .select('*, images:product_images(*)') // 'images' es un alias para la relación con product_images
          .eq('id', id) // Filtra por el ID del producto
          .single(); // Espera un solo resultado

        if (error) {
          if (error.code === 'PGRST116') { // Código de error para "no rows found"
            setError('Product not found.');
          } else {
            setError(`Error fetching product: ${error.message}`);
          }
          console.error('Error fetching product:', error);
          setProduct(null);
        } else if (data) {
          setProduct(data as Product); // Asigna los datos del producto
        } else {
          setError('Product not found.');
        }
      } catch (err) {
        console.error('Unexpected error:', err);
        setError('An unexpected error occurred.');
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]); // Vuelve a ejecutar cuando el ID de la URL cambie

  const handleAddToCart = () => {
    if (!user) {
      toast.error('Please log in to add items to your cart.');
      navigate('/login'); // Redirige al usuario a la página de login si no está autenticado
      return;
    }

    if (product) {
      // CORRECCIÓN CLAVE AQUÍ: Pasar el objeto 'product' directamente
      // La firma de addToCart es: (product: Product, quantity?: number, variantId?: string | null)
      addToCart(product, 1, null); // Pasamos el objeto product, 1 como cantidad por defecto, y null para variantId
      toast.success(`${product.name} added to cart!`); // Notificación de éxito
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <p className="text-lg text-gray-700">Cargando producto...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col justify-center items-center h-screen text-red-600">
        <p className="text-xl font-bold">Error:</p>
        <p className="text-lg">{error}</p>
        <button
          onClick={() => navigate('/products')}
          className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
        >
          Volver al catálogo
        </button>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="flex flex-col justify-center items-center h-screen text-gray-700">
        <p className="text-xl font-bold">Producto no encontrado.</p>
        <button
          onClick={() => navigate('/products')}
          className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
        >
          Volver al catálogo
        </button>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-8 flex flex-col md:flex-row items-center md:items-start gap-8 bg-white shadow-lg rounded-lg my-8">
      <div className="md:w-1/2 flex justify-center">
        {/* CAMBIO CLAVE AQUÍ: Acceder a la imagen desde product.images */}
        <img
          src={product.images?.[0]?.url || 'https://placehold.co/400x400/E0E0E0/333333?text=No+Image'}
          alt={product.name}
          className="w-full max-w-md h-auto rounded-lg shadow-md object-cover"
        />
      </div>
      <div className="md:w-1/2 text-center md:text-left">
        <h1 className="text-4xl font-extrabold text-gray-900 mb-4">{product.name}</h1>
        <p className="text-2xl font-semibold text-gray-700 mb-6">${product.price.toFixed(2)}</p>
        <p className="text-gray-600 leading-relaxed mb-8">{product.description}</p>
        <button
          onClick={handleAddToCart}
          className="w-full md:w-auto px-8 py-3 bg-indigo-600 text-white font-bold rounded-lg shadow-md hover:bg-indigo-700 transition-all duration-300 transform hover:scale-105"
        >
          Agregar al carrito
        </button>
      </div>
    </div>
  );
};

export default ProductDetailPage;
