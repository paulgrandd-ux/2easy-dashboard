import { Router, Response, NextFunction } from 'express';
import { supabase } from '../config/database.js';
import { AppError } from '../middleware/errorHandler.js';
import { authenticate, AuthRequest } from '../middleware/auth.js';

const router = Router();

// All routes require authentication
router.use(authenticate);

/**
 * GET /api/v1/users/profile
 * Get current user's profile
 */
router.get('/profile', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      throw new AppError('User not authenticated', 401);
    }

    // Get user details from Supabase Auth
    const { data: { user }, error } = await supabase.auth.admin.getUserById(
      req.user.id
    );

    if (error || !user) {
      throw new AppError('User not found', 404);
    }

    res.json({
      success: true,
      data: {
        id: user.id,
        email: user.email,
        firstName: user.user_metadata?.first_name,
        lastName: user.user_metadata?.last_name,
        createdAt: user.created_at,
        updatedAt: user.updated_at,
      },
    });
  } catch (error) {
    next(error);
  }
});

/**
 * PATCH /api/v1/users/profile
 * Update current user's profile
 */
router.patch('/profile', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      throw new AppError('User not authenticated', 401);
    }

    const { firstName, lastName, email } = req.body;

    const updates: {
      email?: string;
      data?: {
        first_name?: string;
        last_name?: string;
      };
    } = {};

    // Update email if provided
    if (email) {
      updates.email = email;
    }

    // Update metadata if provided
    if (firstName || lastName) {
      updates.data = {};
      if (firstName) updates.data.first_name = firstName;
      if (lastName) updates.data.last_name = lastName;
    }

    const { data, error } = await supabase.auth.admin.updateUserById(
      req.user.id,
      updates
    );

    if (error) {
      throw new AppError(error.message, 400);
    }

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: {
        id: data.user.id,
        email: data.user.email,
        firstName: data.user.user_metadata?.first_name,
        lastName: data.user.user_metadata?.last_name,
        updatedAt: data.user.updated_at,
      },
    });
  } catch (error) {
    next(error);
  }
});

/**
 * DELETE /api/v1/users/profile
 * Delete current user's account
 */
router.delete('/profile', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      throw new AppError('User not authenticated', 401);
    }

    const { error } = await supabase.auth.admin.deleteUser(req.user.id);

    if (error) {
      throw new AppError(error.message, 400);
    }

    res.json({
      success: true,
      message: 'Account deleted successfully',
    });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/v1/users/change-password
 * Change user's password
 */
router.post('/change-password', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      throw new AppError('User not authenticated', 401);
    }

    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      throw new AppError('Current password and new password are required', 400);
    }

    if (newPassword.length < 8) {
      throw new AppError('New password must be at least 8 characters', 400);
    }

    // Verify current password by attempting to sign in
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: req.user.email,
      password: currentPassword,
    });

    if (signInError) {
      throw new AppError('Current password is incorrect', 401);
    }

    // Update password
    const { error } = await supabase.auth.updateUser({
      password: newPassword,
    });

    if (error) {
      throw new AppError(error.message, 400);
    }

    res.json({
      success: true,
      message: 'Password changed successfully',
    });
  } catch (error) {
    next(error);
  }
});

export default router;
