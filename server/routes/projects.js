// Projects API Routes
import express from 'express';
import db from '../db.js';
import authMiddleware from '../authMiddleware.js';

const router = express.Router();

// Apply authentication to all routes
router.use(authMiddleware);

/**
 * GET /api/projects
 * List all projects for the authenticated user
 */
router.get('/', async (req, res, next) => {
    try {
        const { uid } = req.user;

        const result = await db.query(
            `SELECT id, name, created_at 
             FROM projects 
             WHERE user_id = $1 
             ORDER BY created_at DESC`,
            [uid]
        );

        res.json({
            success: true,
            projects: result.rows
        });
    } catch (error) {
        next(error);
    }
});

/**
 * POST /api/projects
 * Create a new project for the authenticated user
 * Body: { name: string }
 */
router.post('/', async (req, res, next) => {
    try {
        const { uid } = req.user;
        const { name } = req.body;

        // Validation
        if (!name || name.trim().length === 0) {
            return res.status(400).json({
                error: 'Validation error',
                message: 'Project name is required'
            });
        }

        if (name.length > 100) {
            return res.status(400).json({
                error: 'Validation error',
                message: 'Project name must be less than 100 characters'
            });
        }

        // Create project
        const result = await db.query(
            `INSERT INTO projects (user_id, name, created_at) 
             VALUES ($1, $2, NOW()) 
             RETURNING id, name, created_at`,
            [uid, name.trim()]
        );

        res.status(201).json({
            success: true,
            message: 'Project created successfully',
            project: result.rows[0]
        });
    } catch (error) {
        next(error);
    }
});

/**
 * GET /api/projects/:id
 * Get a specific project by ID
 */
router.get('/:id', async (req, res, next) => {
    try {
        const { uid } = req.user;
        const { id } = req.params;

        const result = await db.query(
            `SELECT id, name, created_at 
             FROM projects 
             WHERE id = $1 AND user_id = $2`,
            [id, uid]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                error: 'Not found',
                message: 'Project not found or access denied'
            });
        }

        res.json({
            success: true,
            project: result.rows[0]
        });
    } catch (error) {
        next(error);
    }
});

/**
 * DELETE /api/projects/:id
 * Delete a project (cascades to sources, feedback, and analysis)
 */
router.delete('/:id', async (req, res, next) => {
    try {
        const { uid } = req.user;
        const { id } = req.params;

        const result = await db.query(
            `DELETE FROM projects 
             WHERE id = $1 AND user_id = $2 
             RETURNING id`,
            [id, uid]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                error: 'Not found',
                message: 'Project not found or access denied'
            });
        }

        res.json({
            success: true,
            message: 'Project deleted successfully'
        });
    } catch (error) {
        next(error);
    }
});

export default router;
