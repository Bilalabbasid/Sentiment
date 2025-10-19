// Gemini AI Service for Feedback Analysis
import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

dotenv.config();

// Initialize Gemini API
const genAI = process.env.GEMINI_API_KEY 
    ? new GoogleGenerativeAI(process.env.GEMINI_API_KEY)
    : null;

/**
 * Analyze customer feedback using Google's Gemini AI
 * @param {string} feedbackText - The raw customer feedback text
 * @returns {Promise<Object>} Analysis result with sentiment, summary, tags, and issues
 */
export async function analyzeFeedback(feedbackText) {
    if (!genAI) {
        throw new Error('Gemini API not configured. Please set GEMINI_API_KEY environment variable.');
    }

    try {
        // Get the Gemini Pro model
        const model = genAI.getGenerativeModel({ model: 'gemini-pro' });

        // Construct the detailed analysis prompt
        const prompt = `You are an expert customer feedback analyst. Analyze the following customer feedback and provide a structured JSON response.

Customer Feedback:
"""
${feedbackText}
"""

Analyze this feedback and return ONLY a valid JSON object (no markdown, no code blocks) with this exact structure:
{
  "sentiment": "positive" | "negative" | "neutral" | "mixed",
  "summary": "A concise 1-2 sentence summary of the feedback",
  "tags": ["tag1", "tag2", "tag3"],
  "issues": [
    {
      "category": "bug" | "feature_request" | "usability" | "performance" | "support" | "other",
      "severity": "low" | "medium" | "high" | "critical",
      "description": "Brief description of the specific issue"
    }
  ]
}

Rules:
1. sentiment: Determine the overall emotional tone
2. summary: Capture the main point in 1-2 sentences
3. tags: Extract 3-5 relevant keywords or themes
4. issues: Identify specific problems, requests, or concerns. If feedback is purely positive with no issues, return an empty array.
5. Return ONLY the JSON object, no additional text or formatting.`;

        // Generate content
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        // Parse the JSON response
        let analysis;
        try {
            // Remove markdown code blocks if present
            const cleanedText = text
                .replace(/```json\n?/g, '')
                .replace(/```\n?/g, '')
                .trim();
            
            analysis = JSON.parse(cleanedText);
        } catch (parseError) {
            console.error('Failed to parse AI response:', text);
            throw new Error('AI returned invalid JSON format');
        }

        // Validate the response structure
        if (!analysis.sentiment || !analysis.summary || !Array.isArray(analysis.tags) || !Array.isArray(analysis.issues)) {
            throw new Error('AI response missing required fields');
        }

        // Ensure sentiment is valid
        const validSentiments = ['positive', 'negative', 'neutral', 'mixed'];
        if (!validSentiments.includes(analysis.sentiment)) {
            analysis.sentiment = 'neutral';
        }

        // Validate issues structure
        analysis.issues = analysis.issues.filter(issue => 
            issue.category && issue.severity && issue.description
        );

        console.log('✅ AI analysis completed successfully');
        return analysis;

    } catch (error) {
        console.error('❌ Gemini AI analysis error:', error.message);
        
        // Return a fallback analysis if AI fails
        return {
            sentiment: 'neutral',
            summary: 'Unable to analyze feedback automatically. Manual review required.',
            tags: ['unprocessed'],
            issues: [{
                category: 'other',
                severity: 'low',
                description: 'AI analysis failed: ' + error.message
            }]
        };
    }
}

/**
 * Batch analyze multiple feedback items
 * @param {Array<string>} feedbackTexts - Array of feedback texts
 * @returns {Promise<Array<Object>>} Array of analysis results
 */
export async function batchAnalyzeFeedback(feedbackTexts) {
    const results = [];
    
    for (const text of feedbackTexts) {
        try {
            const analysis = await analyzeFeedback(text);
            results.push(analysis);
            
            // Rate limiting: wait 1 second between requests to avoid API limits
            await new Promise(resolve => setTimeout(resolve, 1000));
        } catch (error) {
            console.error('Batch analysis error for feedback:', error.message);
            results.push(null);
        }
    }
    
    return results;
}

export default {
    analyzeFeedback,
    batchAnalyzeFeedback
};
