import { BaseRepository } from './BaseRepository';
import { Category } from '../../types/product'; // CORRECTED: Import Category from '../../types/product'
import { supabase } from '../../lib/supabase';
import { PostgrestError } from '@supabase/supabase-js';

export class CategoryRepository extends BaseRepository<Category> {
  constructor() {
    super('categories');
  }

  // Get all active categories
  async findActive(): Promise<Category[]> {
    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .eq('is_active', true);

    if (error) this.handleError(error, 'Failed to fetch active categories');
    
    // Convert data type to the frontend Category[] type
    return (data || []) as Category[];
  }

  // Find a category by ID
  async findById(id: string): Promise<Category | null> {
    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .eq('id', id)
      .single();

    if (error && error.code !== 'PGRST116') this.handleError(error, `Failed to fetch category with ID: ${id}`);
    
    // Convert data type to the frontend Category type
    return data ? (data as Category) : null;
  }

  // Find a category by slug
  async findBySlug(slug: string): Promise<Category | null> {
    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .eq('slug', slug)
      .eq('is_active', true)
      .single();

    if (error && error.code !== 'PGRST116') this.handleError(error, `Failed to fetch category with slug: ${slug}`);
    
    // Convert data type to the frontend Category type
    return data ? (data as Category) : null;
  }
}
