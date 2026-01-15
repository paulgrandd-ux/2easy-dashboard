import { Router, Response, NextFunction } from 'express';
import { supabase } from '../config/database.js';
import { AppError } from '../middleware/errorHandler.js';
import { authenticate, AuthRequest } from '../middleware/auth.js';

const router = Router();

// All routes require authentication
router.use(authenticate);

/**
 * GET /api/v1/dashboard/quick-stats
 * Get portfolio quick stats for the top bar
 */
router.get('/quick-stats', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      throw new AppError('User not authenticated', 401);
    }

    const userId = req.user.id;

    // Get portfolio metrics
    const { data: portfolioMetrics, error: portfolioError } = await supabase
      .from('portfolio_metrics')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(1)
      .single();

    // Get property count
    const { count: propertyCount, error: countError } = await supabase
      .from('properties')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId);

    if (countError) {
      throw new AppError(countError.message, 400);
    }

    // If no portfolio metrics exist, return defaults
    if (portfolioError || !portfolioMetrics) {
      return res.json({
        success: true,
        data: {
          total_portfolio_value: 0,
          monthly_rental_income: 0,
          property_count: propertyCount || 0,
          avg_occupancy_rate: 0,
          total_annual_return_percent: 0,
        },
      });
    }

    res.json({
      success: true,
      data: {
        total_portfolio_value: portfolioMetrics.total_portfolio_value,
        monthly_rental_income: portfolioMetrics.monthly_rental_income,
        property_count: propertyCount || 0,
        avg_occupancy_rate: portfolioMetrics.avg_occupancy_rate,
        total_annual_return_percent: portfolioMetrics.total_annual_return_percent,
      },
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/v1/dashboard/property/:id/metrics
 * Get all metrics for a specific property
 */
router.get('/property/:id/metrics', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      throw new AppError('User not authenticated', 401);
    }

    const propertyId = req.params.id;

    // Verify ownership
    const { data: property, error: propError } = await supabase
      .from('properties')
      .select('id, user_id')
      .eq('id', propertyId)
      .single();

    if (propError || !property) {
      throw new AppError('Property not found', 404);
    }

    if (property.user_id !== req.user.id) {
      throw new AppError('Unauthorized', 403);
    }

    // Get all metrics in parallel
    const [valuationResult, rentalResult, financialResult, healthResult] = await Promise.all([
      supabase
        .from('property_valuations')
        .select('*')
        .eq('property_id', propertyId)
        .order('created_at', { ascending: false })
        .limit(1)
        .single(),
      supabase
        .from('rental_metrics')
        .select('*')
        .eq('property_id', propertyId)
        .order('created_at', { ascending: false })
        .limit(1)
        .single(),
      supabase
        .from('financial_metrics')
        .select('*')
        .eq('property_id', propertyId)
        .order('created_at', { ascending: false })
        .limit(1)
        .single(),
      supabase
        .from('property_health_scores')
        .select('*')
        .eq('property_id', propertyId)
        .order('created_at', { ascending: false })
        .limit(1)
        .single(),
    ]);

    res.json({
      success: true,
      data: {
        valuation: valuationResult.data || null,
        rental: rentalResult.data || null,
        financial: financialResult.data || null,
        health: healthResult.data || null,
      },
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/v1/dashboard/property/:id/full
 * Get property with all its metrics
 */
router.get('/property/:id/full', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      throw new AppError('User not authenticated', 401);
    }

    const propertyId = req.params.id;

    // Get property
    const { data: property, error: propError } = await supabase
      .from('properties')
      .select('*')
      .eq('id', propertyId)
      .single();

    if (propError || !property) {
      throw new AppError('Property not found', 404);
    }

    if (property.user_id !== req.user.id) {
      throw new AppError('Unauthorized', 403);
    }

    // Get all metrics
    const [valuationResult, rentalResult, financialResult, healthResult, marketResult] =
      await Promise.all([
        supabase
          .from('property_valuations')
          .select('*')
          .eq('property_id', propertyId)
          .order('created_at', { ascending: false })
          .limit(1)
          .single(),
        supabase
          .from('rental_metrics')
          .select('*')
          .eq('property_id', propertyId)
          .order('created_at', { ascending: false })
          .limit(1)
          .single(),
        supabase
          .from('financial_metrics')
          .select('*')
          .eq('property_id', propertyId)
          .order('created_at', { ascending: false })
          .limit(1)
          .single(),
        supabase
          .from('property_health_scores')
          .select('*')
          .eq('property_id', propertyId)
          .order('created_at', { ascending: false })
          .limit(1)
          .single(),
        supabase
          .from('market_insights')
          .select('*')
          .eq('postal_code', property.address.postal_code)
          .order('created_at', { ascending: false })
          .limit(1)
          .single(),
      ]);

    res.json({
      success: true,
      data: {
        property,
        metrics: {
          valuation: valuationResult.data || null,
          rental: rentalResult.data || null,
          financial: financialResult.data || null,
          health: healthResult.data || null,
          market: marketResult.data || null,
        },
      },
    });
  } catch (error) {
    next(error);
  }
});

export default router;
