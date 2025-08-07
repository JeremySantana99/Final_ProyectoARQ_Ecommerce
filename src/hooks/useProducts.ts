import { useState, useEffect, useCallback, useMemo } from 'react';
import { Product, FilterOptions, Category } from '../types/product'; // Asegúrate de que Category se importa de aquí
import { ProductRepository } from '../services/repositories/ProductRepository';
import { CategoryRepository } from '../services/repositories/CategoryRepository'; // Importar CategoryRepository

const productRepository = new ProductRepository();
const categoryRepository = new CategoryRepository();

export function useProducts(filters?: Partial<FilterOptions>) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const memoizedFilters = useMemo(() => filters, [filters]);

  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      let result: Product[];
      
      // La lógica de filtrado se basa en memoizedFilters
      if (memoizedFilters && Object.keys(memoizedFilters).length > 0 && 
          ((memoizedFilters.categories?.length || 0) > 0 || 
          (memoizedFilters.brands?.length || 0) > 0 || 
          memoizedFilters.inStock || 
          memoizedFilters.featured ||
          // Verifica si priceMin o priceMax están definidos y no son los valores por defecto
          (memoizedFilters.priceMin !== undefined && memoizedFilters.priceMin !== 0) ||
          (memoizedFilters.priceMax !== undefined && memoizedFilters.priceMax !== 1000)
          )) 
      {
        result = await productRepository.findWithFilters({
          categories: memoizedFilters.categories,
          priceMin: memoizedFilters.priceMin, // Acceder directamente a priceMin
          priceMax: memoizedFilters.priceMax, // Acceder directamente a priceMax
          brands: memoizedFilters.brands,
          inStock: memoizedFilters.inStock,
          featured: memoizedFilters.featured,
        });
      } else {
        result = await productRepository.findAllWithRelations();
      }
      
      setProducts(result);
    } catch (err: any) {
      setError(err.message);
      console.error('Failed to fetch products:', err);
    } finally {
      setLoading(false);
    }
  }, [memoizedFilters]);

  const searchProducts = useCallback(async (query: string) => {
    try {
      setLoading(true);
      setError(null);
      const result = await productRepository.search(query);
      setProducts(result);
    } catch (err: any) {
      setError(err.message);
      console.error('Failed to search products:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const refetch = useCallback(() => {
    fetchProducts();
  }, [fetchProducts]);

  return {
    products,
    loading,
    error,
    searchProducts,
    refetch,
  };
}

// También necesitas asegurar que useProduct y useFeaturedProducts no causen bucles
// ya que no tienen dependencias de estado complejas como 'filters',
// es menos probable que causen bucles, pero es buena práctica usar useCallback.

export function useCategory(id?: string, slug?: string) {
  const [category, setCategory] = useState<Category | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCategory = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      let result: Category | null;
      
      if (slug) {
        result = await categoryRepository.findBySlug(slug);
      } else if (id) {
        result = await categoryRepository.findById(id);
      } else {
        result = null;
      }
      
      setCategory(result);
    } catch (err: any) {
      setError(err.message);
      console.error('Failed to fetch category:', err);
    } finally {
      setLoading(false);
    }
  }, [id, slug]); // Dependencias: id y slug

  useEffect(() => {
    if (id || slug) {
      fetchCategory();
    }
  }, [id, slug, fetchCategory]); // Añadir fetchCategory como dependencia

  return {
    category,
    loading,
    error,
    refetch: fetchCategory,
  };
}

export function useFeaturedProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchFeaturedProducts = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const result = await productRepository.findFeatured();
      setProducts(result);
    } catch (err: any) {
      setError(err.message);
      console.error('Failed to fetch featured products:', err);
    } finally {
      setLoading(false);
    }
  }, []); // Sin dependencias, solo se ejecuta una vez

  useEffect(() => {
    fetchFeaturedProducts();
  }, [fetchFeaturedProducts]); // Añadir fetchFeaturedProducts como dependencia

  return {
    products,
    loading,
    error,
    refetch: fetchFeaturedProducts,
  };
}
