import { supabase } from '../config/database.js';
import { AppError } from '../middleware/errorHandler.js';

export interface PropertyAddress {
  street: string;
  city: string;
  postal_code: string;
  country: string;
  latitude?: number;
  longitude?: number;
}

export interface CreatePropertyData {
  user_id: string;
  address: PropertyAddress;
  property_type: 'apartment' | 'house' | 'commercial';
  bedrooms?: number;
  bathrooms?: number;
  usable_area_sqm: number;
  construction_year: number;
  purchase_price?: number;
  purchase_date?: string;
  is_rented?: boolean;
  monthly_rent?: number;
}

export interface Property extends CreatePropertyData {
  id: string;
  created_at: string;
  updated_at: string;
}

export const propertyRepository = {
  /**
   * Create a new property
   */
  async create(data: CreatePropertyData): Promise<Property> {
    const { data: property, error } = await supabase
      .from('properties')
      .insert(data)
      .select()
      .single();

    if (error) {
      throw new AppError(error.message, 400);
    }

    return property;
  },

  /**
   * Get property by ID
   */
  async findById(id: string): Promise<Property | null> {
    const { data: property, error } = await supabase
      .from('properties')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return null; // Not found
      }
      throw new AppError(error.message, 400);
    }

    return property;
  },

  /**
   * Get all properties for a user
   */
  async findByUserId(userId: string): Promise<Property[]> {
    const { data: properties, error } = await supabase
      .from('properties')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) {
      throw new AppError(error.message, 400);
    }

    return properties || [];
  },

  /**
   * Update property
   */
  async update(id: string, data: Partial<CreatePropertyData>): Promise<Property> {
    const { data: property, error } = await supabase
      .from('properties')
      .update(data)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      throw new AppError(error.message, 400);
    }

    return property;
  },

  /**
   * Delete property
   */
  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('properties')
      .delete()
      .eq('id', id);

    if (error) {
      throw new AppError(error.message, 400);
    }
  },

  /**
   * Count properties for a user
   */
  async countByUserId(userId: string): Promise<number> {
    const { count, error } = await supabase
      .from('properties')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId);

    if (error) {
      throw new AppError(error.message, 400);
    }

    return count || 0;
  },
};
