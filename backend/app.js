// Import Express to create the HTTP API server
const express = require('express');
// Allow the React dev server (port 5173) to call this API (port 5000)
const cors = require('cors');
// Load FIREBASE_* and PORT from backend/.env
require('dotenv').config();
// Firestore database connection (see firebase.js)
const db = require('./firebase');
// Firestore helpers for CRUD and time-based queries
const {
  collection,
  doc,
  getDocs,
  getDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  Timestamp,
} = require('firebase/firestore');

// Create the Express application
const app = express();
// Read PORT from .env; default 5001 (macOS often uses 5000 for AirPlay)
const port = process.env.PORT || 5001;
// Name of the Firestore collection where messages are stored
const MESSAGES_COLLECTION = 'messages';

// Let React frontend on a different port talk to this API
app.use(cors());
// Parse JSON bodies on POST and PUT requests
app.use(express.json());

// Build a Firestore Timestamp for "messages since X" filters
function getSinceCutoff(since) {
  // Current time in milliseconds
  const now = Date.now();
  // Map query param values to milliseconds ago
  const ranges = {
    hour: 60 * 60 * 1000,
    day: 24 * 60 * 60 * 1000,
    week: 7 * 24 * 60 * 60 * 1000,
  };
  // Look up how far back to search
  const ms = ranges[since];
  // If since is not hour/day/week, return null (no filter)
  if (!ms) return null;
  // Firestore needs a Timestamp, not a plain Date
  return Timestamp.fromMillis(now - ms);
}

// GET /messages — all messages, or filtered by ?since=hour|day|week
app.get('/messages', async (req, res) => {
  try {
    // Optional filter from query string, e.g. /messages?since=day
    const since = req.query.since;
    // Reference to the messages collection in Firestore
    const messagesRef = collection(db, MESSAGES_COLLECTION);
    // Firestore query: start with the collection
    let messagesQuery = query(messagesRef, orderBy('createdAt', 'desc'));
    // If client asked for recent messages only, add a where clause
    const cutoff = getSinceCutoff(since);
    if (cutoff) {
      messagesQuery = query(
        messagesRef,
        where('createdAt', '>=', cutoff),
        orderBy('createdAt', 'desc')
      );
    }
    // Run the query and get all matching documents
    const snapshot = await getDocs(messagesQuery);
    // Convert Firestore docs to plain objects with id + fields
    const messages = snapshot.docs.map((document) => ({
      id: document.id,
      ...document.data(),
    }));
    // Send JSON array to the frontend
    res.status(200).json(messages);
  } catch (error) {
    // Log server-side for debugging
    console.error('Error getting messages:', error);
    // Tell the client something went wrong
    res.status(500).json({ message: 'Error getting messages' });
  }
});

// GET /messages/:id — one message by Firestore document id
app.get('/messages/:id', async (req, res) => {
  try {
    // req.params.id comes from the URL
    const messageDoc = await getDoc(doc(db, MESSAGES_COLLECTION, req.params.id));
    // If no document exists, return 404
    if (!messageDoc.exists()) {
      return res.status(404).json({ message: 'Message not found' });
    }
    // Return id plus stored fields (username, text, createdAt, etc.)
    res.status(200).json({
      id: messageDoc.id,
      ...messageDoc.data(),
    });
  } catch (error) {
    console.error('Error getting message:', error);
    res.status(500).json({ message: 'Error getting message' });
  }
});

// POST /messages — create a new message
app.post('/messages', async (req, res) => {
  try {
    // Body sent from React form: { username, text }
    const { username, text } = req.body;
    // Require both fields
    if (!username || !text) {
      return res.status(400).json({ message: 'Username and text are required' });
    }
    // Document to save in Firestore
    const newMessage = {
      username: username.trim(),
      text: text.trim(),
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    };
    // addDoc creates a document with an auto-generated id
    const docRef = await addDoc(collection(db, MESSAGES_COLLECTION), newMessage);
    // Respond with the new message including its id
    res.status(201).json({
      id: docRef.id,
      ...newMessage,
    });
  } catch (error) {
    console.error('Error creating message:', error);
    res.status(500).json({ message: 'Error creating message' });
  }
});

// PUT /messages/:id — update username and/or text
app.put('/messages/:id', async (req, res) => {
  try {
    const { username, text } = req.body;
    if (!username || !text) {
      return res.status(400).json({ message: 'Username and text are required' });
    }
    // Reference to the existing document
    const messageRef = doc(db, MESSAGES_COLLECTION, req.params.id);
    const messageDoc = await getDoc(messageRef);
    if (!messageDoc.exists()) {
      return res.status(404).json({ message: 'Message not found' });
    }
    // Fields to update
    const updates = {
      username: username.trim(),
      text: text.trim(),
      updatedAt: Timestamp.now(),
    };
    await updateDoc(messageRef, updates);
    // Read back the document after update
    const updatedDoc = await getDoc(messageRef);
    res.status(200).json({
      id: updatedDoc.id,
      ...updatedDoc.data(),
    });
  } catch (error) {
    console.error('Error updating message:', error);
    res.status(500).json({ message: 'Error updating message' });
  }
});

// DELETE /messages/:id — remove one message
app.delete('/messages/:id', async (req, res) => {
  try {
    const messageRef = doc(db, MESSAGES_COLLECTION, req.params.id);
    const messageDoc = await getDoc(messageRef);
    if (!messageDoc.exists()) {
      return res.status(404).json({ message: 'Message not found' });
    }
    await deleteDoc(messageRef);
    res.status(200).json({ message: 'Message deleted' });
  } catch (error) {
    console.error('Error deleting message:', error);
    res.status(500).json({ message: 'Error deleting message' });
  }
});

// Start listening — must be AFTER middleware and routes
const server = app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});

// If the port is already in use (common on Mac: 5000 = AirPlay), show a clear error
server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`Port ${port} is already in use. Set PORT=5001 in backend/.env`);
  } else {
    console.error('Server failed to start:', err.message);
  }
  process.exit(1);
});
