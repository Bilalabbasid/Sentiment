-- Aura AI Customer Feedback Analyst - Database Schema
-- PostgreSQL Database Schema for managing users, projects, data sources, feedback, and AI analysis

-- Drop tables if they exist (for clean reinstallation)
DROP TABLE IF EXISTS feedback_analysis CASCADE;
DROP TABLE IF EXISTS feedback CASCADE;
DROP TABLE IF EXISTS sources CASCADE;
DROP TABLE IF EXISTS projects CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- Users table: Store Firebase authenticated users
CREATE TABLE users (
    id TEXT PRIMARY KEY,  -- Firebase UID
    email TEXT UNIQUE NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Projects table: Allow users to manage multiple businesses/projects
CREATE TABLE projects (
    id SERIAL PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Sources table: Store credentials and configuration for data sources
CREATE TABLE sources (
    id SERIAL PRIMARY KEY,
    project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    type TEXT NOT NULL,  -- e.g., 'google_reviews', 'twitter', 'instagram', 'zendesk'
    credentials JSONB NOT NULL,  -- Store API keys, tokens, etc. securely (encrypt in production!)
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Feedback table: Store raw customer feedback from all sources
CREATE TABLE feedback (
    id SERIAL PRIMARY KEY,
    source_id INTEGER NOT NULL REFERENCES sources(id) ON DELETE CASCADE,
    raw_content TEXT NOT NULL,  -- The actual feedback text
    author TEXT,  -- Username or customer name
    timestamp TIMESTAMPTZ DEFAULT NOW(),  -- When the feedback was posted
    status TEXT DEFAULT 'pending',  -- 'pending', 'processed', 'failed'
    external_id TEXT,  -- Original ID from the source platform (for deduplication)
    UNIQUE(source_id, external_id)  -- Prevent duplicate imports
);

-- Feedback Analysis table: Store AI-generated insights
CREATE TABLE feedback_analysis (
    id SERIAL PRIMARY KEY,
    feedback_id INTEGER NOT NULL UNIQUE REFERENCES feedback(id) ON DELETE CASCADE,
    sentiment TEXT,  -- 'positive', 'negative', 'neutral', 'mixed'
    summary TEXT,  -- AI-generated summary
    tags TEXT[],  -- Array of tags/categories
    issues JSONB,  -- Structured issues: [{"category": "bug", "severity": "high", "description": "..."}]
    processed_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for better query performance
CREATE INDEX idx_projects_user_id ON projects(user_id);
CREATE INDEX idx_sources_project_id ON sources(project_id);
CREATE INDEX idx_feedback_source_id ON feedback(source_id);
CREATE INDEX idx_feedback_status ON feedback(status);
CREATE INDEX idx_feedback_timestamp ON feedback(timestamp);
CREATE INDEX idx_feedback_analysis_feedback_id ON feedback_analysis(feedback_id);
CREATE INDEX idx_feedback_analysis_sentiment ON feedback_analysis(sentiment);

-- Create a view for easy dashboard queries
CREATE VIEW dashboard_feedback AS
SELECT 
    f.id,
    f.raw_content,
    f.author,
    f.timestamp,
    f.status,
    fa.sentiment,
    fa.summary,
    fa.tags,
    fa.issues,
    s.type as source_type,
    s.project_id
FROM feedback f
LEFT JOIN feedback_analysis fa ON f.id = fa.feedback_id
JOIN sources s ON f.source_id = s.id;

-- Comment on tables for documentation
COMMENT ON TABLE users IS 'Stores Firebase authenticated user information';
COMMENT ON TABLE projects IS 'Allows users to manage multiple businesses or products';
COMMENT ON TABLE sources IS 'Configuration for each data source (Google Reviews, Twitter, etc.)';
COMMENT ON TABLE feedback IS 'Raw customer feedback ingested from all sources';
COMMENT ON TABLE feedback_analysis IS 'AI-generated analysis and insights for each feedback item';
