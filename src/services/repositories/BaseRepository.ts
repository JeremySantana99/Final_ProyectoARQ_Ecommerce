import { supabase } from '../../lib/supabase';
import { PostgrestError } from '@supabase/supabase-js';
// CORRECTED: Import all specific entity types from '../../types/product'
import { Product, Category, ProductImage, ProductVariant, CartItem, ProfileRow, Order, OrderItem } from '../../types/product'; 

// Define a generic type for the repository entities
// This helps to ensure type safety across different repositories
export type RepositoryEntity = Product | Category | ProductImage | ProductVariant | CartItem | ProfileRow | Order | OrderItem;

export abstract class BaseRepository<T extends RepositoryEntity> {
  protected tableName: string;

  constructor(tableName: string) {
    this.tableName = tableName;
  }

  protected handleError(error: PostgrestError | null, message: string): never {
    if (error) {
      console.error(`${message}:`, error);
      throw new Error(error.message || message);
    }
    throw new Error(message);
  }

  async findAll(): Promise<T[]> {
    const { data, error } = await supabase
      .from(this.tableName)
      .select('*');

    if (error) this.handleError(error, `Failed to fetch all from ${this.tableName}`);
    return (data || []) as T[];
  }

  async findById(id: string): Promise<T | null> {
    const { data, error } = await supabase
      .from(this.tableName)
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') { // Error code for "no rows found"
        return null; 
      }
      this.handleError(error, `Failed to find ${this.tableName} with ID: ${id}`);
    }

    return data ? (data as T) : null; // Ensure explicit casting
  }

  async create(item: Partial<T>): Promise<T> {
    const { data: result, error } = await supabase
      .from(this.tableName)
      .insert(item)
      .select()
      .single();

    if (error) this.handleError(error, `Failed to create ${this.tableName}`);
    return result as T;
  }

  async update(id: string, item: Partial<T>): Promise<T> {
    const { data: result, error } = await supabase
      .from(this.tableName)
      .update(item)
      .eq('id', id)
      .select()
      .single();

    if (error) this.handleError(error, `Failed to update ${this.tableName} with ID: ${id}`);
    return result as T;
  }

  async delete(id: string): Promise<boolean> {
    const { error } = await supabase
      .from(this.tableName)
      .delete()
      .eq('id', id);

    if (error) this.handleError(error, `Failed to delete ${this.tableName} with ID: ${id}`);
    return true;
  }

  // Additional helper methods
  async findByField(field: string, value: any): Promise<T[]> {
    const { data, error } = await supabase
      .from(this.tableName)
      .select('*')
      .eq(field, value);

    if (error) this.handleError(error, `Failed to fetch ${this.tableName}: ${error.message}`);
    return (data || []) as T[];
  }

  async count(): Promise<number> {
    const { count, error } = await supabase
      .from(this.tableName)
      .select('*', { count: 'exact', head: true });

    if (error) this.handleError(error, `Failed to count ${this.tableName}: ${error.message}`);
    return count || 0;
  }
}
