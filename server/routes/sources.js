// Data Sources API Routes
import express from 'express';
import db from '../db.js';
import authMiddleware from '../authMiddleware.js';

const router = express.Router();

// Apply authentication to all routes
router.use(authMiddleware);

/**
 * GET /api/sources/:projectId
 * Get all data sources for a specific project
 */
router.get('/:projectId', async (req, res, next) => {
    try {
        const { uid } = req.user;
        const { projectId } = req.params;

        // Verify user owns the project
        const projectCheck = await db.query(
            'SELECT id FROM projects WHERE id = $1 AND user_id = $2',
            [projectId, uid]
        );

        if (projectCheck.rows.length === 0) {
            return res.status(404).json({
                error: 'Not found',
                message: 'Project not found or access denied'
            });
        }

        // Get all sources for this project
        // Note: credentials are sensitive, we'll mask them in the response
        const result = await db.query(
            `SELECT id, project_id, type, created_at,
                    CASE 
                        WHEN credentials IS NOT NULL THEN 'configured'
                        ELSE 'not_configured'
                    END as status
             FROM sources 
             WHERE project_id = $1 
             ORDER BY created_at DESC`,
            [projectId]
        );

        res.json({
            success: true,
            sources: result.rows
        });
    } catch (error) {
        next(error);
    }
});

/**
 * POST /api/sources
 * Add a new data source to a project
 * Body: { projectId: number, type: string, credentials: object }
 */
router.post('/', async (req, res, next) => {
    try {
        const { uid } = req.user;
        const { projectId, type, credentials } = req.body;

        // Validation
        if (!projectId || !type || !credentials) {
            return res.status(400).json({
                error: 'Validation error',
                message: 'projectId, type, and credentials are required'
            });
        }

        // Validate source type
        const validTypes = ['google_reviews', 'twitter', 'instagram', 'facebook', 'zendesk', 'intercom', 'custom'];
        if (!validTypes.includes(type)) {
            return res.status(400).json({
                error: 'Validation error',
                message: `Invalid source type. Must be one of: ${validTypes.join(', ')}`
            });
        }

        // Verify user owns the project
        const projectCheck = await db.query(
            'SELECT id FROM projects WHERE id = $1 AND user_id = $2',
            [projectId, uid]
        );

        if (projectCheck.rows.length === 0) {
            return res.status(404).json({
                error: 'Not found',
                message: 'Project not found or access denied'
            });
        }

        // Check if source type already exists for this project
        const existingSource = await db.query(
            'SELECT id FROM sources WHERE project_id = $1 AND type = $2',
            [projectId, type]
        );

        if (existingSource.rows.length > 0) {
            return res.status(409).json({
                error: 'Conflict',
                message: `A ${type} source already exists for this project`
            });
        }

        // Create source
        // NOTE: In production, encrypt credentials before storing!
        const result = await db.query(
            `INSERT INTO sources (project_id, type, credentials, created_at) 
             VALUES ($1, $2, $3, NOW()) 
             RETURNING id, project_id, type, created_at`,
            [projectId, type, JSON.stringify(credentials)]
        );

        res.status(201).json({
            success: true,
            message: 'Data source added successfully',
            source: {
                ...result.rows[0],
                status: 'configured'
            }
        });
    } catch (error) {
        next(error);
    }
});

/**
 * DELETE /api/sources/:id
 * Delete a data source
 */
router.delete('/:id', async (req, res, next) => {
    try {
        const { uid } = req.user;
        const { id } = req.params;

        // Verify user owns the project that owns this source
        const result = await db.query(
            `DELETE FROM sources 
             WHERE id = $1 
             AND project_id IN (
                 SELECT id FROM projects WHERE user_id = $2
             )
             RETURNING id`,
            [id, uid]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                error: 'Not found',
                message: 'Source not found or access denied'
            });
        }

        res.json({
            success: true,
            message: 'Data source deleted successfully'
        });
    } catch (error) {
        next(error);
    }
});

/**
 * PUT /api/sources/:id
 * Update source credentials
 * Body: { credentials: object }
 */
router.put('/:id', async (req, res, next) => {
    try {
        const { uid } = req.user;
        const { id } = req.params;
        const { credentials } = req.body;

        if (!credentials) {
            return res.status(400).json({
                error: 'Validation error',
                message: 'credentials are required'
            });
        }

        // Update credentials (verify ownership through join)
        const result = await db.query(
            `UPDATE sources 
             SET credentials = $1 
             WHERE id = $2 
             AND project_id IN (
                 SELECT id FROM projects WHERE user_id = $3
             )
             RETURNING id, project_id, type, created_at`,
            [JSON.stringify(credentials), id, uid]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                error: 'Not found',
                message: 'Source not found or access denied'
            });
        }

        res.json({
            success: true,
            message: 'Source credentials updated successfully',
            source: {
                ...result.rows[0],
                status: 'configured'
            }
        });
    } catch (error) {
        next(error);
    }
});

export default router;
