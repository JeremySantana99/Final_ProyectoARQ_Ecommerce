import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Filter, SlidersHorizontal, X } from 'lucide-react';
import { useProducts } from '../hooks/useProducts'; // Este hook necesita ser actualizado para filtrar por categoryId
import { useCategories } from '../hooks/useCategories';
import { ProductRepository } from '../services/repositories/ProductRepository';
import { ProductGrid } from '../components/products/ProductGrid';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Card } from '../components/ui/Card';
import { FilterOptions } from '../types/product';


// Instancia del repositorio de productos
const productRepository = new ProductRepository();

export function ProductsPage() {
  // Hook para gestionar los parámetros de búsqueda de la URL
  const [searchParams, setSearchParams] = useSearchParams();
  // Estado para controlar la visibilidad del sidebar de filtros en móvil
  const [showFilters, setShowFilters] = useState(false);
  // Estado para almacenar los filtros seleccionados
  const [filters, setFilters] = useState<Partial<FilterOptions>>({
    categories: [], // Inicializado como array vacío para evitar 'undefined.length'
    priceRange: [0, 1000],
    brands: [],     // Inicializado como array vacío para evitar 'undefined.length'
    inStock: false,
    featured: false,
  });

  // Estados para datos de filtros disponibles (marcas, rango de precios)
  const [availableBrands, setAvailableBrands] = useState<string[]>([]);
  const [priceRange, setPriceRange] = useState<{ min: number; max: number }>({ min: 0, max: 1000 });

  // Hooks para obtener productos y categorías
  const { categories } = useCategories(); // Obtiene la lista de categorías
  const { products, loading, searchProducts } = useProducts(filters); // Pasa los filtros al hook de productos

  // Efecto para inicializar los filtros desde los parámetros de la URL
  useEffect(() => {
    const categorySlugParam = searchParams.get('category'); // Obtener el slug de la categoría de la URL
    const featuredParam = searchParams.get('featured');
    const searchQuery = searchParams.get('q');

    const newFilters: Partial<FilterOptions> = {
      // Si hay un slug de categoría en la URL y las categorías ya se han cargado,
      // busca el ID de la categoría correspondiente para inicializar el filtro.
      categories: categorySlugParam && categories.length > 0
        ? [categories.find(cat => cat.slug === categorySlugParam)?.id || ''] // Busca el ID por slug
        : [],
      priceRange: [0, 1000], // Se reajustará con los datos reales de priceRange
      brands: [],
      inStock: false,
      featured: featuredParam === 'true',
    };

    // Actualiza el estado de los filtros, manteniendo los valores existentes si no se sobrescriben
    setFilters(prev => ({
      ...prev,
      ...newFilters,
      // Asegura que priceRange se inicialice con los valores reales si ya se han cargado
      priceRange: [priceRange.min, priceRange.max], 
    }));

    // Si hay un parámetro de búsqueda 'q' en la URL, realiza la búsqueda
    if (searchQuery) {
      searchProducts(searchQuery);
    }
  }, [searchParams, categories, priceRange, searchProducts]); // Dependencias: searchParams, categories (para buscar el ID), priceRange (para inicializar el rango de precios), searchProducts (para evitar warnings)

  // Efecto para obtener las marcas disponibles y el rango de precios
  useEffect(() => {
    const fetchFilterData = async () => {
      try {
        const [brands, priceData] = await Promise.all([
          productRepository.getBrands(),
          productRepository.getPriceRange(),
        ]);
        setAvailableBrands(brands);
        setPriceRange(priceData);
        // Actualiza el rango de precios en los filtros con los datos obtenidos
        setFilters(prev => ({
          ...prev,
          priceRange: [priceData.min, priceData.max],
        }));
      } catch (error) {
        console.error('Failed to fetch filter data:', error);
      }
    };

    fetchFilterData();
  }, []); // Se ejecuta una vez al montar el componente

  // Manejador de cambios en los filtros
  const handleFilterChange = (key: keyof FilterOptions, value: any) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);

    // Actualiza los parámetros de la URL
    const newParams = new URLSearchParams(searchParams);
    
    if (key === 'categories' && value.length > 0) {
      // Si se selecciona una categoría, usa su slug para la URL
      const selectedCategory = categories.find(cat => cat.id === value[0]);
      if (selectedCategory) {
        newParams.set('category', selectedCategory.slug);
      }
    } else if (key === 'categories') {
      newParams.delete('category');
    }
    
    if (key === 'featured' && value) {
      newParams.set('featured', 'true');
    } else if (key === 'featured') {
      newParams.delete('featured');
    }

    // CORRECCIÓN CLAVE AQUÍ: Elimina el parámetro 'q' si hay otros filtros activos
    // Esto resuelve el error de TypeScript y mantiene la lógica deseada
    if (newParams.has('q')) { 
      newParams.delete('q');
    }

    setSearchParams(newParams);
  };

  // Función para limpiar todos los filtros
  const clearFilters = () => {
    const newFilters: Partial<FilterOptions> = {
      categories: [],
      priceRange: [priceRange.min, priceRange.max], // Restablece al rango completo
      brands: [],
      inStock: false,
      featured: false,
    };
    setFilters(newFilters);
    setSearchParams({}); // Limpia todos los parámetros de la URL
  };

  // Determina si hay filtros activos para mostrar el botón "Clear Filters"
  // Corrección para los errores de TypeScript: usar optional chaining y nullish coalescing
  const hasActiveFilters = 
    (filters.categories?.length || 0) > 0 || // Asegura que .length se acceda en un array
    (filters.brands?.length || 0) > 0 ||     // Asegura que .length se acceda en un array
    filters.inStock ||
    filters.featured;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Encabezado de la página de productos */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Products</h1>
            <p className="text-gray-600">
              Discover our complete collection of fashion items
            </p>
          </div>
          
          <div className="flex items-center space-x-4 mt-4 sm:mt-0">
            {/* Botón para mostrar/ocultar filtros en móvil */}
            <Button
              variant="outline"
              onClick={() => setShowFilters(!showFilters)}
              className="sm:hidden"
            >
              <Filter className="h-4 w-4 mr-2" />
              Filters
            </Button>
            
            {/* Botón para limpiar filtros si hay alguno activo */}
            {hasActiveFilters && (
              <Button variant="ghost" onClick={clearFilters}>
                Clear Filters
              </Button>
            )}
          </div>
        </div>

        {/* Contenido principal: filtros y cuadrícula de productos */}
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar de filtros */}
          <div className={`lg:w-80 ${showFilters ? 'block' : 'hidden lg:block'}`}>
            <Card>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold flex items-center">
                  <SlidersHorizontal className="h-5 w-5 mr-2" />
                  Filters
                </h2>
                {/* Botón para cerrar filtros en móvil */}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowFilters(false)}
                  className="lg:hidden"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>

              <div className="space-y-6">
                {/* Filtro por Categorías */}
                <div>
                  <h3 className="font-medium text-gray-900 mb-3">Categories</h3>
                  <div className="space-y-2">
                    {categories.map((category) => (
                      <label key={category.id} className="flex items-center">
                        <input
                          type="checkbox"
                          className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                          // Comprueba si el ID de la categoría está incluido en los filtros
                          checked={filters.categories?.includes(category.id) || false}
                          onChange={(e) => {
                            const currentCategories = filters.categories || [];
                            const newCategories = e.target.checked
                              ? [...currentCategories, category.id]
                              : currentCategories.filter(id => id !== category.id);
                            handleFilterChange('categories', newCategories);
                          }}
                        />
                        <span className="ml-3 text-sm text-gray-700">
                          {category.name}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Filtro por Rango de Precios */}
                <div>
                  <h3 className="font-medium text-gray-900 mb-3">Price Range</h3>
                  <div className="space-y-3">
                    <div className="flex items-center space-x-3">
                      <Input
                        type="number"
                        placeholder="Min"
                        value={filters.priceRange?.[0] || ''}
                        onChange={(e) => {
                          const value = parseFloat(e.target.value) || 0;
                          handleFilterChange('priceRange', [value, filters.priceRange?.[1] || 1000]);
                        }}
                        className="w-20"
                      />
                      <span className="text-gray-500">to</span>
                      <Input
                        type="number"
                        placeholder="Max"
                        value={filters.priceRange?.[1] || ''}
                        onChange={(e) => {
                          const value = parseFloat(e.target.value) || 1000;
                          handleFilterChange('priceRange', [filters.priceRange?.[0] || 0, value]);
                        }}
                        className="w-20"
                      />
                    </div>
                    <input
                      type="range"
                      min={priceRange.min}
                      max={priceRange.max}
                      value={filters.priceRange?.[1] || priceRange.max}
                      onChange={(e) => {
                        const value = parseFloat(e.target.value);
                        handleFilterChange('priceRange', [filters.priceRange?.[0] || 0, value]);
                      }}
                      className="w-full"
                    />
                  </div>
                </div>

                {/* Filtro por Marcas */}
                {(availableBrands?.length || 0) > 0 && ( // Muestra este div solo si hay marcas disponibles
                  <div>
                    <h3 className="font-medium text-gray-900 mb-3">Brands</h3>
                    <div className="space-y-2 max-h-48 overflow-y-auto">
                      {availableBrands.map((brand) => (
                        <label key={brand} className="flex items-center">
                          <input
                            type="checkbox"
                            className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                            checked={filters.brands?.includes(brand) || false}
                            onChange={(e) => {
                              const currentBrands = filters.brands || [];
                              const newBrands = e.target.checked
                                ? [...currentBrands, brand]
                                : currentBrands.filter(b => b !== brand);
                              handleFilterChange('brands', newBrands);
                            }}
                          />
                          <span className="ml-3 text-sm text-gray-700">
                            {brand}
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>
                )}

                {/* Otros Filtros (En Stock, Destacados) */}
                <div>
                  <h3 className="font-medium text-gray-900 mb-3">Availability</h3>
                  <div className="space-y-2">
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        checked={filters.inStock || false}
                        onChange={(e) => handleFilterChange('inStock', e.target.checked)}
                      />
                      <span className="ml-3 text-sm text-gray-700">
                        In Stock Only
                      </span>
                    </label>
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        checked={filters.featured || false}
                        onChange={(e) => handleFilterChange('featured', e.target.checked)}
                      />
                      <span className="ml-3 text-sm text-gray-700">
                        Featured Only
                      </span>
                    </label>
                  </div>
                </div>
              </div>
            </Card>
          </div>

          {/* Cuadrícula de Productos */}
          <div className="flex-1">
            <div className="mb-6">
              <p className="text-sm text-gray-600">
                {loading ? 'Loading...' : `${products.length} products found`}
              </p>
            </div>
            
            <ProductGrid products={products} loading={loading} />
          </div>
        </div>
      </div>
    </div>
  );
}
