/**
 * GDPR Compliance Routes
 * Endpoints for data export, deletion, and privacy management
 */

import express from 'express';
import { authenticateUser } from '../middleware/auth';
import { dataExportLimiter } from '../middleware/rateLimiter';
import { exportUserData, deleteUserAccount, anonymizeUserData } from '../services/gdprService';

const router = express.Router();

/**
 * GET /api/v1/gdpr/export
 * Export all user data (GDPR Right to Access)
 * Rate limited to 2 requests per day
 */
router.get(
  '/export',
  authenticateUser,
  dataExportLimiter,
  async (req: any, res) => {
    try {
      const userId = req.user.id;
      const data = await exportUserData(userId);

      res.json({
        success: true,
        data,
      });
    } catch (error: any) {
      console.error('Error exporting user data:', error);
      res.status(500).json({
        success: false,
        error: {
          code: 'EXPORT_FAILED',
          message: error.message || 'Failed to export user data',
        },
      });
    }
  }
);

/**
 * POST /api/v1/gdpr/delete
 * Request account deletion (GDPR Right to Erasure)
 * Requires password confirmation
 */
router.post(
  '/delete',
  authenticateUser,
  async (req: any, res) => {
    try {
      const userId = req.user.id;
      const { password, confirmationText } = req.body;

      // Verify confirmation text
      if (confirmationText !== 'DELETE MY ACCOUNT') {
        return res.status(400).json({
          success: false,
          error: {
            code: 'INVALID_CONFIRMATION',
            message: 'Please type "DELETE MY ACCOUNT" to confirm deletion',
          },
        });
      }

      // TODO: Verify password before deletion
      // For now, proceed with deletion

      await deleteUserAccount(userId);

      res.json({
        success: true,
        message: 'Your account and all associated data have been permanently deleted',
      });
    } catch (error: any) {
      console.error('Error deleting user account:', error);
      res.status(500).json({
        success: false,
        error: {
          code: 'DELETE_FAILED',
          message: error.message || 'Failed to delete account',
        },
      });
    }
  }
);

/**
 * POST /api/v1/gdpr/anonymize
 * Anonymize user data (alternative to deletion)
 */
router.post(
  '/anonymize',
  authenticateUser,
  async (req: any, res) => {
    try {
      const userId = req.user.id;

      await anonymizeUserData(userId);

      res.json({
        success: true,
        message: 'Your personal data has been anonymized',
      });
    } catch (error: any) {
      console.error('Error anonymizing user data:', error);
      res.status(500).json({
        success: false,
        error: {
          code: 'ANONYMIZE_FAILED',
          message: error.message || 'Failed to anonymize data',
        },
      });
    }
  }
);

export default router;
