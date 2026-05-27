import express from 'express';
import path from 'path';
import cors from 'cors';
import dotenv from 'dotenv';
import fs from 'fs';
import { initializeApp, cert, getApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';

dotenv.config();

// Read databaseId from config
let firestoreDatabaseId: string | undefined = undefined;
try {
  const configRaw = fs.readFileSync('./firebase-applet-config.json', 'utf8');
  const firebaseConfig = JSON.parse(configRaw);
  firestoreDatabaseId = firebaseConfig.firestoreDatabaseId;
} catch (e) {
  console.warn("Could not read firebase-applet-config.json");
}

// Initialize Firebase Admin securely
try {
  if (process.env.FIREBASE_SERVICE_ACCOUNT_KEY) {
    const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY);
    initializeApp({
      credential: cert(serviceAccount)
    });
  } else {
    // Attempt default initialization 
    initializeApp();
  }
} catch (error) {
  console.warn("Firebase Admin couldn't be initialized fully. You need to set FIREBASE_SERVICE_ACCOUNT_KEY in .env");
}

// Helper to get correct firestore instance
function getAdminFirestore() {
  if (firestoreDatabaseId) {
    // some versions of firebase-admin require (app, dbId), some accept (dbId). We use (app, dbId) for safety.
    return getFirestore(getApp(), firestoreDatabaseId);
  }
  return getFirestore();
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(express.json());

  // API Routes
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', organization: 'Young Engineers Organization' });
  });

  // Certificate Verification API
  app.get('/api/verify/:certId', (req, res) => {
    const { certId } = req.params;
    res.json({ id: certId, status: 'valid', message: 'Certificate verification pending database sync' });
  });

  // Backend Admin Delete User Route
  app.delete('/api/admin/users/:uid', async (req, res) => {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        res.status(401).json({ error: 'Unauthorized: No token provided' });
        return;
      }

      const idToken = authHeader.split('Bearer ')[1];
      const decodedToken = await getAuth().verifyIdToken(idToken);
      const requesterUid = decodedToken.uid;

      // Verify the requester is an admin
      const userDoc = await getAdminFirestore().collection('users').doc(requesterUid).get();
      if (!userDoc.exists || userDoc.data()?.role !== 'admin') {
        res.status(403).json({ error: 'Forbidden: Admin privileges required' });
        return;
      }

      const uidToDelete = req.params.uid;

      // Delete from Firestore
      await getAdminFirestore().collection('users').doc(uidToDelete).delete();
      await getAdminFirestore().collection('deleted_users').doc(uidToDelete).set({
        deletedAt: FieldValue.serverTimestamp(),
        deletedBy: requesterUid
      });

      // Delete from Firebase Auth
      await getAuth().deleteUser(uidToDelete);

      res.json({ success: true, message: 'User and Auth account completely deleted' });
      return;
    } catch (error: any) {
      console.error("Error deleting user account:", error);
      res.status(500).json({ error: error.message || 'Internal server error deleting user.' });
      return;
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
