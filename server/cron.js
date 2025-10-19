// Background Data Fetcher - Cron Jobs
import cron from 'node-cron';
import db from './db.js';
import { analyzeFeedback } from './geminiService.js';

/**
 * Background job to fetch new feedback from all sources and analyze it with AI
 * Runs every hour by default (can be configured via environment variable)
 */

const CRON_SCHEDULE = process.env.CRON_SCHEDULE || '0 * * * *'; // Every hour at minute 0

console.log(`⏰ Initializing background data fetcher (schedule: ${CRON_SCHEDULE})`);

// Main cron job
cron.schedule(CRON_SCHEDULE, async () => {
    console.log('🔄 Starting scheduled feedback fetch and analysis...');
    
    try {
        await fetchAndAnalyzeAllSources();
        console.log('✅ Scheduled job completed successfully');
    } catch (error) {
        console.error('❌ Scheduled job failed:', error);
    }
});

/**
 * Fetch and analyze feedback from all active sources
 */
async function fetchAndAnalyzeAllSources() {
    try {
        // Get all active sources
        const sourcesResult = await db.query(
            `SELECT s.id, s.type, s.credentials, s.project_id, p.name as project_name
             FROM sources s
             JOIN projects p ON s.project_id = p.id
             ORDER BY s.created_at`
        );

        const sources = sourcesResult.rows;
        console.log(`📊 Found ${sources.length} data sources to process`);

        if (sources.length === 0) {
            console.log('No sources configured. Skipping data fetch.');
            return;
        }

        let totalNewFeedback = 0;
        let totalAnalyzed = 0;

        // Process each source
        for (const source of sources) {
            try {
                console.log(`\n🔍 Processing ${source.type} for project: ${source.project_name}`);
                
                // Fetch new feedback based on source type
                const newFeedback = await fetchFeedbackFromSource(source);
                
                if (newFeedback.length === 0) {
                    console.log(`  No new feedback found for ${source.type}`);
                    continue;
                }

                console.log(`  📥 Found ${newFeedback.length} new feedback items`);
                totalNewFeedback += newFeedback.length;

                // Save feedback and analyze with AI
                for (const item of newFeedback) {
                    try {
                        // Insert feedback
                        const feedbackResult = await db.query(
                            `INSERT INTO feedback (source_id, raw_content, author, timestamp, status, external_id)
                             VALUES ($1, $2, $3, $4, 'pending', $5)
                             ON CONFLICT (source_id, external_id) DO NOTHING
                             RETURNING id`,
                            [source.id, item.content, item.author, item.timestamp, item.externalId]
                        );

                        if (feedbackResult.rows.length === 0) {
                            console.log(`  ⏭️  Skipped duplicate feedback: ${item.externalId}`);
                            continue;
                        }

                        const feedbackId = feedbackResult.rows[0].id;

                        // Analyze with AI
                        console.log(`  🤖 Analyzing feedback ID: ${feedbackId}...`);
                        const analysis = await analyzeFeedback(item.content);

                        // Save analysis
                        await db.query(
                            `INSERT INTO feedback_analysis (feedback_id, sentiment, summary, tags, issues, processed_at)
                             VALUES ($1, $2, $3, $4, $5, NOW())`,
                            [
                                feedbackId,
                                analysis.sentiment,
                                analysis.summary,
                                analysis.tags,
                                JSON.stringify(analysis.issues)
                            ]
                        );

                        // Update feedback status
                        await db.query(
                            `UPDATE feedback SET status = 'processed' WHERE id = $1`,
                            [feedbackId]
                        );

                        totalAnalyzed++;
                        console.log(`  ✅ Analyzed and saved feedback ID: ${feedbackId}`);

                        // Rate limiting: wait 2 seconds between AI calls
                        await new Promise(resolve => setTimeout(resolve, 2000));

                    } catch (itemError) {
                        console.error(`  ❌ Error processing feedback item:`, itemError.message);
                        
                        // Mark as failed if feedback was inserted
                        if (feedbackResult?.rows[0]?.id) {
                            await db.query(
                                `UPDATE feedback SET status = 'failed' WHERE id = $1`,
                                [feedbackResult.rows[0].id]
                            );
                        }
                    }
                }

            } catch (sourceError) {
                console.error(`❌ Error processing source ${source.type}:`, sourceError.message);
            }
        }

        console.log(`\n📈 Summary: ${totalNewFeedback} new feedback items, ${totalAnalyzed} analyzed`);

    } catch (error) {
        console.error('❌ Error in fetchAndAnalyzeAllSources:', error);
        throw error;
    }
}

/**
 * Fetch feedback from a specific source based on its type
 * @param {Object} source - Source object with type and credentials
 * @returns {Promise<Array>} Array of feedback items
 */
async function fetchFeedbackFromSource(source) {
    const { type, credentials } = source;
    
    try {
        const creds = typeof credentials === 'string' ? JSON.parse(credentials) : credentials;

        switch (type) {
            case 'google_reviews':
                return await fetchGoogleReviews(creds);
            
            case 'twitter':
                return await fetchTwitterMentions(creds);
            
            case 'instagram':
                return await fetchInstagramComments(creds);
            
            case 'facebook':
                return await fetchFacebookReviews(creds);
            
            case 'zendesk':
                return await fetchZendeskTickets(creds);
            
            case 'intercom':
                return await fetchIntercomConversations(creds);
            
            default:
                console.warn(`⚠️  Unknown source type: ${type}`);
                return [];
        }
    } catch (error) {
        console.error(`Error fetching from ${type}:`, error.message);
        return [];
    }
}

// ===== Platform-Specific Fetchers =====
// NOTE: These are placeholder implementations. In production, implement actual API calls.

async function fetchGoogleReviews(credentials) {
    // TODO: Implement Google My Business API integration
    // Requires: Place ID, API Key
    console.log('  ℹ️  Google Reviews fetcher not yet implemented');
    return [];
}

async function fetchTwitterMentions(credentials) {
    // TODO: Implement Twitter API v2 integration
    // Requires: Bearer Token, Search Query
    console.log('  ℹ️  Twitter fetcher not yet implemented');
    return [];
}

async function fetchInstagramComments(credentials) {
    // TODO: Implement Instagram Graph API integration
    // Requires: Access Token, Business Account ID
    console.log('  ℹ️  Instagram fetcher not yet implemented');
    return [];
}

async function fetchFacebookReviews(credentials) {
    // TODO: Implement Facebook Graph API integration
    // Requires: Access Token, Page ID
    console.log('  ℹ️  Facebook fetcher not yet implemented');
    return [];
}

async function fetchZendeskTickets(credentials) {
    // TODO: Implement Zendesk API integration
    // Requires: API Token, Subdomain
    console.log('  ℹ️  Zendesk fetcher not yet implemented');
    return [];
}

async function fetchIntercomConversations(credentials) {
    // TODO: Implement Intercom API integration
    // Requires: Access Token
    console.log('  ℹ️  Intercom fetcher not yet implemented');
    return [];
}

// Manual trigger endpoint (optional - for testing)
export { fetchAndAnalyzeAllSources };

console.log('✅ Background data fetcher initialized');
