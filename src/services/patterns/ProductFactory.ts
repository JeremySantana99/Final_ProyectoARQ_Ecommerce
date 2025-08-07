// Factory Method Pattern Implementation
import { Product } from '../../types';

export interface ProductData {
  name: string;
  price: number;
  category_id: string;
  brand?: string;
  description?: string;
  [key: string]: any;
}

abstract class ProductCreator {
  abstract createProduct(data: ProductData): Product;

  // Template method that uses the factory method
  public processProduct(data: ProductData): Product {
    const product = this.createProduct(data);
    this.setupDefaultValues(product);
    return product;
  }

  private setupDefaultValues(product: Product): void {
    if (!product.slug) {
      product.slug = this.generateSlug(product.name);
    }
    if (!product.sku) {
      product.sku = this.generateSKU(product);
    }
  }

  private generateSlug(name: string): string {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  }

  private generateSKU(product: Product): string {
    const categoryCode = product.category_id?.slice(0, 3).toUpperCase() || 'GEN';
    const productCode = product.name.slice(0, 3).toUpperCase();
    const timestamp = Date.now().toString().slice(-4);
    return `${categoryCode}-${productCode}-${timestamp}`;
  }
}

class ClothingProductCreator extends ProductCreator {
  createProduct(data: ProductData): Product {
    return {
      id: '',
      name: data.name,
      slug: '',
      price: data.price,
      category_id: data.category_id,
      brand: data.brand || 'StyleHub',
      description: data.description || 'High-quality clothing item',
      short_description: data.short_description || data.name,
      track_quantity: true,
      quantity: data.quantity || 100,
      is_active: true,
      is_featured: false,
      tags: ['clothing', 'fashion'],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    } as Product;
  }
}

class AccessoryProductCreator extends ProductCreator {
  createProduct(data: ProductData): Product {
    return {
      id: '',
      name: data.name,
      slug: '',
      price: data.price,
      category_id: data.category_id,
      brand: data.brand || 'StyleHub Accessories',
      description: data.description || 'Premium accessory item',
      short_description: data.short_description || data.name,
      track_quantity: true,
      quantity: data.quantity || 50,
      is_active: true,
      is_featured: false,
      tags: ['accessory', 'fashion'],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    } as Product;
  }
}

class ShoeProductCreator extends ProductCreator {
  createProduct(data: ProductData): Product {
    return {
      id: '',
      name: data.name,
      slug: '',
      price: data.price,
      category_id: data.category_id,
      brand: data.brand || 'StyleHub Footwear',
      description: data.description || 'Comfortable and stylish footwear',
      short_description: data.short_description || data.name,
      track_quantity: true,
      quantity: data.quantity || 75,
      is_active: true,
      is_featured: false,
      tags: ['shoes', 'footwear'],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    } as Product;
  }
}

// Factory class that determines which creator to use
export class ProductFactory {
  private creators: Map<string, ProductCreator>;

  constructor() {
    this.creators = new Map();
    this.creators.set('clothing', new ClothingProductCreator());
    this.creators.set('accessory', new AccessoryProductCreator());
    this.creators.set('shoes', new ShoeProductCreator());
  }

  createProduct(type: string, data: ProductData): Product {
    const creator = this.creators.get(type.toLowerCase());
    if (!creator) {
      // Default to clothing creator
      return new ClothingProductCreator().processProduct(data);
    }
    return creator.processProduct(data);
  }

  getSupportedTypes(): string[] {
    return Array.from(this.creators.keys());
  }
}