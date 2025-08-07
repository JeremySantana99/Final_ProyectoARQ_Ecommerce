// src/services/repositories/ProductRepository.ts
import { supabase } from '../../lib/supabase';
import { Product, FilterOptions, ProductVariant } from '../../types/product'; 
import { PostgrestError } from '@supabase/supabase-js'; 

export class ProductRepository {
  private handleError(error: PostgrestError | null, message: string): never {
    if (error) {
      console.error(`${message}:`, error);
      throw new Error(error.message || message);
    }
    throw new Error(message); 
  }

  async findAllWithRelations(): Promise<Product[]> {
    const { data, error } = await supabase
      .from('products')
      .select('*, images:product_images(*), category:categories(*), variants:product_variants(*)')
      .eq('is_active', true);

    if (error) this.handleError(error, 'Failed to fetch all products with relations');
    
    return (data || []) as Product[]; 
  }

  async findByIdWithRelations(id: string): Promise<Product | null> {
    const { data, error } = await supabase
      .from('products')
      .select('*, images:product_images(*), category:categories(*), variants:product_variants(*)')
      .eq('id', id)
      .single();

    if (error && error.code !== 'PGRST116') this.handleError(error, `Failed to fetch product with ID: ${id}`);
    
    return data ? (data as Product) : null;
  }

  /**
   * Nuevo método: Obtiene múltiples productos por sus IDs, con todas sus relaciones.
   * @param ids Array de IDs de productos.
   * @returns Una promesa que resuelve con un array de objetos Product.
   */
  async findByIdsWithRelations(ids: string[]): Promise<Product[]> {
    if (ids.length === 0) {
      return [];
    }
    const { data, error } = await supabase
      .from('products')
      .select('*, images:product_images(*), category:categories(*), variants:product_variants(*)')
      .in('id', ids)
      .eq('is_active', true);

    if (error) this.handleError(error, `Failed to fetch products with IDs: ${ids.join(', ')}`);
    
    return (data || []) as Product[];
  }

  async findBySlug(slug: string): Promise<Product | null> {
    const { data, error } = await supabase
      .from('products')
      .select('*, images:product_images(*), category:categories(*), variants:product_variants(*)')
      .eq('slug', slug)
      .eq('is_active', true)
      .single();

    if (error && error.code !== 'PGRST116') this.handleError(error, `Failed to fetch product with slug: ${slug}`);
    
    return data ? (data as Product) : null;
  }

  async findFeatured(): Promise<Product[]> {
    const { data, error } = await supabase
      .from('products')
      .select('*, images:product_images(*), category:categories(*), variants:product_variants(*)')
      .eq('is_featured', true)
      .eq('is_active', true)
      .limit(8);

    if (error) this.handleError(error, 'Failed to fetch featured products');
    
    return (data || []) as Product[];
  }

  async search(query: string): Promise<Product[]> {
    const { data, error } = await supabase
      .from('products')
      .select('*, images:product_images(*), category:categories(*), variants:product_variants(*)')
      .ilike('name', `%${query}%`)
      .eq('is_active', true);

    if (error) this.handleError(error, `Failed to search products for query: ${query}`);
    
    return (data || []) as Product[];
  }

  async findWithFilters(filters: Partial<FilterOptions>): Promise<Product[]> {
    let query = supabase
      .from('products')
      .select('*, images:product_images(*), category:categories(*), variants:product_variants(*)')
      .eq('is_active', true);

    if (filters.categories && filters.categories.length > 0) {
      query = query.in('category_id', filters.categories);
    }
    if (filters.priceRange && filters.priceRange[0] !== undefined && filters.priceRange[0] !== null) {
      query = query.gte('price', filters.priceRange[0]);
    }
    if (filters.priceRange && filters.priceRange[1] !== undefined && filters.priceRange[1] !== null) {
      query = query.lte('price', filters.priceRange[1]);
    }
    if (filters.brands && filters.brands.length > 0) {
      query = query.in('brand', filters.brands);
    }
    if (filters.inStock) {
      query = query.gt('quantity', 0);
    }
    if (filters.featured) {
      query = query.eq('is_featured', true);
    }

    const { data, error } = await query;

    if (error) this.handleError(error, 'Failed to fetch products with filters');
    
    return (data || []) as Product[];
  }

  async getBrands(): Promise<string[]> {
    const { data, error } = await supabase
      .from('products')
      .select('brand') 
      .not('brand', 'is', null)
      .eq('is_active', true);

    if (error) this.handleError(error, 'Failed to fetch brands');
    
    const brands = new Set((data || []).map((row: { brand: string | null }) => row.brand).filter((brand): brand is string => brand !== null));
    return Array.from(brands); 
  }

  async getPriceRange(): Promise<{ min: number; max: number }> {
    const { data, error } = await supabase
      .from('products')
      .select('price')
      .eq('is_active', true);

    if (error) this.handleError(error, 'Failed to fetch price range');

    const prices = (data || []).map(p => p.price);
    const min = prices.length > 0 ? Math.min(...prices) : 0;
    const max = prices.length > 0 ? Math.max(...prices) : 1000; 

    return { min, max };
  }
}
