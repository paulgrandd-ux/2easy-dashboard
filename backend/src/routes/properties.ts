import { Router, Response, NextFunction } from 'express';
import { propertyService } from '../services/propertyService.js';
import { AppError } from '../middleware/errorHandler.js';
import { authenticate, AuthRequest } from '../middleware/auth.js';

const router = Router();

// All routes require authentication
router.use(authenticate);

/**
 * POST /api/v1/properties
 * Create a new property
 */
router.post('/', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      throw new AppError('User not authenticated', 401);
    }

    const {
      address,
      property_type,
      bedrooms,
      bathrooms,
      usable_area_sqm,
      construction_year,
      purchase_price,
      purchase_date,
      is_rented,
      monthly_rent,
    } = req.body;

    // Validation
    if (!address || !address.street || !address.city || !address.postal_code || !address.country) {
      throw new AppError('Address is required with street, city, postal_code, and country', 400);
    }

    if (!property_type || !['apartment', 'house', 'commercial'].includes(property_type)) {
      throw new AppError('Valid property_type is required (apartment, house, commercial)', 400);
    }

    if (!usable_area_sqm || usable_area_sqm <= 0) {
      throw new AppError('usable_area_sqm is required and must be positive', 400);
    }

    if (!construction_year || construction_year < 1800 || construction_year > new Date().getFullYear() + 2) {
      throw new AppError('Valid construction_year is required', 400);
    }

    // Create property with metrics
    const property = await propertyService.createProperty({
      user_id: req.user.id,
      address,
      property_type,
      bedrooms,
      bathrooms,
      usable_area_sqm: parseFloat(usable_area_sqm),
      construction_year: parseInt(construction_year),
      purchase_price: purchase_price ? parseFloat(purchase_price) : undefined,
      purchase_date,
      is_rented: is_rented || false,
      monthly_rent: monthly_rent ? parseFloat(monthly_rent) : undefined,
    });

    res.status(201).json({
      success: true,
      message: 'Property created successfully',
      data: property,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/v1/properties
 * Get all properties for current user
 */
router.get('/', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      throw new AppError('User not authenticated', 401);
    }

    const properties = await propertyService.getUserProperties(req.user.id);

    res.json({
      success: true,
      data: properties,
      count: properties.length,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/v1/properties/:id
 * Get property by ID
 */
router.get('/:id', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      throw new AppError('User not authenticated', 401);
    }

    const property = await propertyService.getPropertyById(req.params.id, req.user.id);

    res.json({
      success: true,
      data: property,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * PATCH /api/v1/properties/:id
 * Update property
 */
router.patch('/:id', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      throw new AppError('User not authenticated', 401);
    }

    const {
      address,
      property_type,
      bedrooms,
      bathrooms,
      usable_area_sqm,
      construction_year,
      purchase_price,
      purchase_date,
      is_rented,
      monthly_rent,
    } = req.body;

    const updateData: any = {};

    if (address) updateData.address = address;
    if (property_type) updateData.property_type = property_type;
    if (bedrooms !== undefined) updateData.bedrooms = bedrooms;
    if (bathrooms !== undefined) updateData.bathrooms = bathrooms;
    if (usable_area_sqm) updateData.usable_area_sqm = parseFloat(usable_area_sqm);
    if (construction_year) updateData.construction_year = parseInt(construction_year);
    if (purchase_price !== undefined) updateData.purchase_price = purchase_price ? parseFloat(purchase_price) : null;
    if (purchase_date !== undefined) updateData.purchase_date = purchase_date;
    if (is_rented !== undefined) updateData.is_rented = is_rented;
    if (monthly_rent !== undefined) updateData.monthly_rent = monthly_rent ? parseFloat(monthly_rent) : null;

    const property = await propertyService.updateProperty(
      req.params.id,
      req.user.id,
      updateData
    );

    res.json({
      success: true,
      message: 'Property updated successfully',
      data: property,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * DELETE /api/v1/properties/:id
 * Delete property
 */
router.delete('/:id', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      throw new AppError('User not authenticated', 401);
    }

    await propertyService.deleteProperty(req.params.id, req.user.id);

    res.json({
      success: true,
      message: 'Property deleted successfully',
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/v1/properties/check/has-properties
 * Check if user has any properties
 */
router.get('/check/has-properties', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      throw new AppError('User not authenticated', 401);
    }

    const hasProperties = await propertyService.hasProperties(req.user.id);

    res.json({
      success: true,
      data: { hasProperties },
    });
  } catch (error) {
    next(error);
  }
});

export default router;
