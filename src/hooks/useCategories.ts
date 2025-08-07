import { useState, useEffect } from 'react';
import { Category } from '../types/product';
import { CategoryRepository } from '../services/repositories/CategoryRepository';


const categoryRepository = new CategoryRepository();

export function useCategories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      setError(null);
      const result = await categoryRepository.findActive();
      setCategories(result);
    } catch (err: any) {
      setError(err.message);
      console.error('Failed to fetch categories:', err);
    } finally {
      setLoading(false);
    }
  };

  const refetch = () => {
    fetchCategories();
  };

  return {
    categories,
    loading,
    error,
    refetch,
  };
}

export function useCategory(id?: string, slug?: string) {
  const [category, setCategory] = useState<Category | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (id || slug) {
      fetchCategory();
    }
  }, [id, slug]);

  const fetchCategory = async () => {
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
  };

  return {
    category,
    loading,
    error,
    refetch: fetchCategory,
  };
}