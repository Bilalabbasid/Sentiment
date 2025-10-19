// Authentication Middleware
import { auth } from './firebase.js';
import db from './db.js';

/**
 * Middleware to verify Firebase ID token and authenticate requests
 * Adds user information to req.user if authentication succeeds
 */
export const authMiddleware = async (req, res, next) => {
    try {
        // Extract token from Authorization header
        const authHeader = req.headers.authorization;
        
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ 
                error: 'Unauthorized', 
                message: 'No token provided' 
            });
        }

        const token = authHeader.split('Bearer ')[1];

        // Verify the Firebase ID token
        if (!auth) {
            return res.status(500).json({ 
                error: 'Server configuration error', 
                message: 'Firebase not initialized' 
            });
        }

        const decodedToken = await auth.verifyIdToken(token);
        
        // Add user info to request object
        req.user = {
            uid: decodedToken.uid,
            email: decodedToken.email,
            emailVerified: decodedToken.email_verified
        };

        // Ensure user exists in our database
        await ensureUserExists(req.user);

        next();
    } catch (error) {
        console.error('Authentication error:', error.message);
        
        if (error.code === 'auth/id-token-expired') {
            return res.status(401).json({ 
                error: 'Token expired', 
                message: 'Please sign in again' 
            });
        }
        
        if (error.code === 'auth/argument-error') {
            return res.status(401).json({ 
                error: 'Invalid token', 
                message: 'Authentication token is malformed' 
            });
        }

        return res.status(401).json({ 
            error: 'Authentication failed', 
            message: error.message 
        });
    }
};

/**
 * Ensure user exists in our database (create if not exists)
 * @param {Object} user - User object from Firebase token
 */
async function ensureUserExists(user) {
    try {
        // Check if user exists
        const result = await db.query(
            'SELECT id FROM users WHERE id = $1',
            [user.uid]
        );

        // If user doesn't exist, create them
        if (result.rows.length === 0) {
            await db.query(
                'INSERT INTO users (id, email, created_at) VALUES ($1, $2, NOW()) ON CONFLICT (id) DO NOTHING',
                [user.uid, user.email]
            );
            console.log(`✅ New user created: ${user.email}`);
        }
    } catch (error) {
        console.error('Error ensuring user exists:', error);
        // Don't throw - allow request to continue even if user creation fails
    }
}

export default authMiddleware;
