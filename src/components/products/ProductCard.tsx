import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingCart } from 'lucide-react';
import { Product } from '../../types/product'; // Asegúrate de que la importación sea desde 'product'
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { useCartStore } from '../../store/cartStore';
import { useAuthStore } from '../../store/authStore';
import { toast } from 'react-hot-toast'; // Importar toast para notificaciones

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { addToCart } = useCartStore();
  const { user } = useAuthStore();

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault(); // Evita que el clic en el botón active el enlace del producto
    e.stopPropagation(); // Detiene la propagación del evento para que no afecte el Link
    
    // Si el usuario no está logueado, muestra un mensaje y no añade al carrito
    if (!user) {
      toast.error('Please log in to add items to your cart.');
      return;
    }
    
    // CORRECCIÓN CLAVE AQUÍ: Pasar el objeto 'product' directamente
    // La firma de addToCart es: (product: Product, quantity?: number, variantId?: string | null)
    addToCart(product, 1, null); // Pasamos el objeto product, 1 como cantidad por defecto, y null para variantId
    toast.success(`${product.name} added to cart!`);
  };

  const handleToggleFavorite = (e: React.MouseEvent) => {
    e.preventDefault(); // Evita que el clic active el enlace del producto
    e.stopPropagation(); // Detiene la propagación del evento
    
    if (!user) {
      toast.error('Please log in to add to favorites.');
      return;
    }
    // Aquí iría la lógica para agregar/eliminar de favoritos
    toast(`Favorite functionality for ${product.name} is not yet implemented.`); 
    // En el futuro, llamarías a una función como:
    // toggleFavorite(user.id, product.id);
  };

  const primaryImage = product.images?.[0]?.url || 'https://placehold.co/400x400/E0E0E0/333333?text=No+Image';
  const hasDiscount = product.compare_price && product.compare_price > product.price;
  const discountPercentage = hasDiscount 
    ? Math.round(((product.compare_price! - product.price) / product.compare_price!) * 100)
    : 0;

  return (
    <Card padding="none" hover className="group relative overflow-hidden">
      {/* CAMBIO CLAVE AQUÍ: Usar /products/:id en lugar de /product/:slug */}
      <Link to={`/products/${product.id}`}> {/* Usamos product.id para la ruta */}
        {/* Image */}
        <div className="relative aspect-[4/5] overflow-hidden">
          <img
            src={primaryImage}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
          
          {/* Badges */}
          <div className="absolute top-3 left-3 flex flex-col gap-2">
            {product.is_featured && (
              <Badge variant="info" size="sm">
                Featured
              </Badge>
            )}
            {hasDiscount && (
              <Badge variant="error" size="sm">
                -{discountPercentage}%
              </Badge>
            )}
            {product.quantity <= 5 && product.quantity > 0 && (
              <Badge variant="warning" size="sm">
                Low Stock
              </Badge>
            )}
            {product.quantity === 0 && (
              <Badge variant="default" size="sm">
                Out of Stock
              </Badge>
            )}
          </div>

          {/* Wishlist Button */}
          <button 
            onClick={handleToggleFavorite} // Añadimos el manejador de evento
            className="absolute top-3 right-3 p-2 bg-white/80 backdrop-blur-sm rounded-full hover:bg-white transition-colors opacity-0 group-hover:opacity-100"
          >
            {/* Aquí podrías cambiar el color del corazón si el producto ya está en favoritos */}
            <Heart className="h-4 w-4 text-gray-600 hover:text-red-500" />
          </button>

          {/* Quick Add to Cart */}
          <div className="absolute bottom-3 left-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
            <Button
              onClick={handleAddToCart}
              className="w-full"
              size="sm"
              disabled={product.quantity === 0}
            >
              <ShoppingCart className="h-4 w-4 mr-2" />
              Add to Cart
            </Button>
          </div>
        </div>

        {/* Content */}
        <div className="p-4">
          {/* Category */}
          {product.category && (
            <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">
              {product.category.name}
            </p>
          )}

          {/* Title */}
          <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2 group-hover:text-blue-600 transition-colors">
            {product.name}
          </h3>

          {/* Brand */}
          {product.brand && (
            <p className="text-sm text-gray-600 mb-2">
              {product.brand}
            </p>
          )}

          {/* Price */}
          <div className="flex items-center space-x-2 mb-3">
            <span className="text-lg font-bold text-gray-900">
              ${product.price.toFixed(2)}
            </span>
            {hasDiscount && (
              <span className="text-sm text-gray-500 line-through">
                ${product.compare_price!.toFixed(2)}
              </span>
            )}
          </div>

          {/* Short Description */}
          {product.short_description && (
            <p className="text-sm text-gray-600 line-clamp-2">
              {product.short_description}
            </p>
          )}

          {/* Variants Preview */}
          {product.variants && product.variants.length > 0 && (
            <div className="mt-3">
              <div className="flex flex-wrap gap-1">
                {product.variants.slice(0, 5).map((variant) => (
                  <span
                    key={variant.id}
                    className="px-2 py-1 text-xs bg-gray-100 text-gray-700 rounded"
                  >
                    {variant.value}
                  </span>
                ))}
                {product.variants.length > 5 && (
                  <span className="px-2 py-1 text-xs bg-gray-100 text-gray-700 rounded">
                    +{product.variants.length - 5} more
                  </span>
                )}
              </div>
            </div>
          )}
        </div>
      </Link>
    </Card>
  );
}
