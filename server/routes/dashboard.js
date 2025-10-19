// Dashboard API Routes - Main data endpoint with KPIs and analytics
import express from 'express';
import db from '../db.js';
import authMiddleware from '../authMiddleware.js';

const router = express.Router();

// Apply authentication to all routes
router.use(authMiddleware);

/**
 * GET /api/dashboard/:projectId
 * Get comprehensive dashboard data for a project
 * Returns: KPIs, sentiment trends, top issues, and recent feedback
 */
router.get('/:projectId', async (req, res, next) => {
    try {
        const { uid } = req.user;
        const { projectId } = req.params;
        
        // Optional query parameters for date filtering
        const { startDate, endDate, limit = 50 } = req.query;

        // Verify user owns the project
        const projectCheck = await db.query(
            'SELECT id, name FROM projects WHERE id = $1 AND user_id = $2',
            [projectId, uid]
        );

        if (projectCheck.rows.length === 0) {
            return res.status(404).json({
                error: 'Not found',
                message: 'Project not found or access denied'
            });
        }

        const project = projectCheck.rows[0];

        // Build date filter for queries
        let dateFilter = '';
        let dateParams = [projectId];
        if (startDate && endDate) {
            dateFilter = 'AND f.timestamp BETWEEN $2 AND $3';
            dateParams = [projectId, startDate, endDate];
        }

        // ===== Query 1: KPIs (Key Performance Indicators) =====
        const kpisQuery = `
            SELECT 
                COUNT(DISTINCT f.id) as total_feedback,
                COUNT(DISTINCT CASE WHEN f.status = 'processed' THEN f.id END) as processed_count,
                COUNT(DISTINCT CASE WHEN f.status = 'pending' THEN f.id END) as pending_count,
                COUNT(DISTINCT f.source_id) as active_sources,
                ROUND(AVG(
                    CASE fa.sentiment 
                        WHEN 'positive' THEN 100
                        WHEN 'mixed' THEN 50
                        WHEN 'neutral' THEN 50
                        WHEN 'negative' THEN 0
                        ELSE 50
                    END
                ), 1) as sentiment_score,
                COUNT(DISTINCT CASE WHEN fa.sentiment = 'positive' THEN f.id END) as positive_count,
                COUNT(DISTINCT CASE WHEN fa.sentiment = 'negative' THEN f.id END) as negative_count,
                COUNT(DISTINCT CASE WHEN fa.sentiment = 'neutral' THEN f.id END) as neutral_count,
                COUNT(DISTINCT CASE WHEN fa.sentiment = 'mixed' THEN f.id END) as mixed_count
            FROM sources s
            LEFT JOIN feedback f ON s.id = f.source_id ${dateFilter}
            LEFT JOIN feedback_analysis fa ON f.id = fa.feedback_id
            WHERE s.project_id = $1
        `;

        const kpisResult = await db.query(kpisQuery, dateParams);
        const kpis = kpisResult.rows[0];

        // ===== Query 2: Sentiment Trends Over Time =====
        // Group feedback by day and calculate sentiment distribution
        const trendsQuery = `
            SELECT 
                DATE(f.timestamp) as date,
                COUNT(DISTINCT f.id) as total,
                COUNT(DISTINCT CASE WHEN fa.sentiment = 'positive' THEN f.id END) as positive,
                COUNT(DISTINCT CASE WHEN fa.sentiment = 'negative' THEN f.id END) as negative,
                COUNT(DISTINCT CASE WHEN fa.sentiment = 'neutral' THEN f.id END) as neutral,
                COUNT(DISTINCT CASE WHEN fa.sentiment = 'mixed' THEN f.id END) as mixed
            FROM sources s
            JOIN feedback f ON s.id = f.source_id
            LEFT JOIN feedback_analysis fa ON f.id = fa.feedback_id
            WHERE s.project_id = $1 ${dateFilter}
            GROUP BY DATE(f.timestamp)
            ORDER BY DATE(f.timestamp) DESC
            LIMIT 30
        `;

        const trendsResult = await db.query(trendsQuery, dateParams);
        const sentimentTrends = trendsResult.rows.reverse(); // Oldest to newest

        // ===== Query 3: Top Issues =====
        // Extract and count issues from the feedback_analysis JSONB column
        const issuesQuery = `
            WITH issue_extraction AS (
                SELECT 
                    jsonb_array_elements(fa.issues) as issue
                FROM sources s
                JOIN feedback f ON s.id = f.source_id
                JOIN feedback_analysis fa ON f.id = fa.feedback_id
                WHERE s.project_id = $1 ${dateFilter}
                AND fa.issues IS NOT NULL
                AND jsonb_array_length(fa.issues) > 0
            )
            SELECT 
                issue->>'category' as category,
                issue->>'severity' as severity,
                issue->>'description' as description,
                COUNT(*) as count
            FROM issue_extraction
            GROUP BY issue->>'category', issue->>'severity', issue->>'description'
            ORDER BY COUNT(*) DESC, 
                     CASE issue->>'severity'
                         WHEN 'critical' THEN 1
                         WHEN 'high' THEN 2
                         WHEN 'medium' THEN 3
                         WHEN 'low' THEN 4
                         ELSE 5
                     END
            LIMIT 20
        `;

        const issuesResult = await db.query(issuesQuery, dateParams);
        const topIssues = issuesResult.rows;

        // ===== Query 4: Recent Feedback Feed =====
        const feedQuery = `
            SELECT 
                f.id,
                f.raw_content,
                f.author,
                f.timestamp,
                f.status,
                s.type as source_type,
                fa.sentiment,
                fa.summary,
                fa.tags
            FROM sources s
            JOIN feedback f ON s.id = f.source_id
            LEFT JOIN feedback_analysis fa ON f.id = fa.feedback_id
            WHERE s.project_id = $1 ${dateFilter}
            ORDER BY f.timestamp DESC
            LIMIT $${dateParams.length + 1}
        `;

        const feedResult = await db.query(feedQuery, [...dateParams, parseInt(limit)]);
        const recentFeedback = feedResult.rows;

        // ===== Query 5: Tag Cloud =====
        // Extract most common tags across all feedback
        const tagsQuery = `
            SELECT 
                unnest(fa.tags) as tag,
                COUNT(*) as count
            FROM sources s
            JOIN feedback f ON s.id = f.source_id
            JOIN feedback_analysis fa ON f.id = fa.feedback_id
            WHERE s.project_id = $1 ${dateFilter}
            AND fa.tags IS NOT NULL
            AND array_length(fa.tags, 1) > 0
            GROUP BY tag
            ORDER BY COUNT(*) DESC
            LIMIT 30
        `;

        const tagsResult = await db.query(tagsQuery, dateParams);
        const topTags = tagsResult.rows;

        // ===== Compile complete dashboard response =====
        res.json({
            success: true,
            project: {
                id: project.id,
                name: project.name
            },
            kpis: {
                totalFeedback: parseInt(kpis.total_feedback) || 0,
                processedCount: parseInt(kpis.processed_count) || 0,
                pendingCount: parseInt(kpis.pending_count) || 0,
                activeSources: parseInt(kpis.active_sources) || 0,
                sentimentScore: parseFloat(kpis.sentiment_score) || 50,
                sentimentDistribution: {
                    positive: parseInt(kpis.positive_count) || 0,
                    negative: parseInt(kpis.negative_count) || 0,
                    neutral: parseInt(kpis.neutral_count) || 0,
                    mixed: parseInt(kpis.mixed_count) || 0
                }
            },
            sentimentTrends,
            topIssues,
            topTags,
            recentFeedback,
            timestamp: new Date().toISOString()
        });

    } catch (error) {
        console.error('Dashboard error:', error);
        next(error);
    }
});

export default router;
