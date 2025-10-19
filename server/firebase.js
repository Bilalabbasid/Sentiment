// Firebase Admin SDK Initialization
import admin from 'firebase-admin';
import dotenv from 'dotenv';

dotenv.config();

/**
 * Initialize Firebase Admin SDK
 * Expects FIREBASE_SERVICE_ACCOUNT environment variable with JSON credentials
 * OR individual environment variables for project configuration
 */
let firebaseApp;

try {
    // Option 1: Using service account JSON (recommended for production)
    if (process.env.FIREBASE_SERVICE_ACCOUNT) {
        const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
        firebaseApp = admin.initializeApp({
            credential: admin.credential.cert(serviceAccount)
        });
        console.log('✅ Firebase Admin initialized with service account');
    } 
    // Option 2: Using Application Default Credentials (for local development)
    else if (process.env.FIREBASE_PROJECT_ID) {
        firebaseApp = admin.initializeApp({
            projectId: process.env.FIREBASE_PROJECT_ID
        });
        console.log('✅ Firebase Admin initialized with project ID');
    } 
    // Option 3: Manual configuration
    else {
        console.warn('⚠️  Firebase credentials not found. Authentication will not work.');
        console.warn('Please set FIREBASE_SERVICE_ACCOUNT or FIREBASE_PROJECT_ID environment variable.');
    }
} catch (error) {
    console.error('❌ Failed to initialize Firebase Admin:', error.message);
}

export const auth = firebaseApp ? admin.auth() : null;
export const firestore = firebaseApp ? admin.firestore() : null;

export default admin;
