const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json({ limit: '50mb' }));

// ─── MongoDB Connection ──────────────────────────────────────
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/CsNoteDB';

mongoose.connect(MONGODB_URI)
  .then(() => console.log('Connected to MongoDB successfully'))
  .catch((err) => console.error('Failed to connect to MongoDB:', err));

// ─── Mongoose Models ─────────────────────────────────────────

const settingSchema = new mongoose.Schema({
  setting_key: { type: String, required: true, unique: true },
  setting_value: { type: String }
});
const Setting = mongoose.model('Setting', settingSchema);

const noteSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  type: { type: String, required: true },
  title: { type: String, required: true },
  content: { type: String, default: '' },
  tag: { type: String, default: '' },
  materials: { type: mongoose.Schema.Types.Mixed, default: null },
  isPinned: { type: Boolean, default: false },
  isLocked: { type: Boolean, default: false },
  createdAt: { type: Number, required: true },
  updatedAt: { type: Number, required: true },
  deletedAt: { type: Number, default: null }
});
// Create a unique index on 'id' so that it functions like our primary key
const Note = mongoose.model('Note', noteSchema);

// ─── Routes ──────────────────────────────────────────────────────

app.get('/api/settings/password', async (req, res) => {
  try {
    const setting = await Setting.findOne({ setting_key: 'master_password' });
    if (setting && setting.setting_value) {
      res.json({ hasPassword: true });
    } else {
      res.json({ hasPassword: false });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/settings/password', async (req, res) => {
  try {
    const { password } = req.body;
    await Setting.findOneAndUpdate(
      { setting_key: 'master_password' },
      { setting_value: password },
      { upsert: true, new: true }
    );
    res.json({ message: 'Password set' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/settings/verify-password', async (req, res) => {
  try {
    const { password } = req.body;
    const setting = await Setting.findOne({ setting_key: 'master_password' });
    if (setting && setting.setting_value === password) {
      res.json({ success: true });
    } else {
      res.json({ success: false });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/notes', async (req, res) => {
  try {
    const notes = await Note.find();
    // In Mongoose, you don't need to manually parse the 'materials' JSON
    // because it handles Schema.Types.Mixed correctly.
    // However, if the old format returned them with specific keys,
    // Note that MongoDB automatically generates an _id field, but our frontend uses the 'id' field.
    // The frontend should correctly read the 'id' field.
    res.json(notes);
  } catch (error) {
    console.error('Error fetching notes:', error);
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/notes', async (req, res) => {
  try {
    const noteData = req.body;
    const newNote = new Note(noteData);
    await newNote.save();
    res.status(201).json({ message: 'Note created' });
  } catch (error) {
    console.error('Error creating note:', error);
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/notes/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    await Note.findOneAndUpdate({ id }, updateData);
    res.json({ message: 'Note updated' });
  } catch (error) {
    console.error('Error updating note:', error);
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/notes/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await Note.findOneAndDelete({ id });
    res.json({ message: 'Note deleted permanently' });
  } catch (error) {
    console.error('Error deleting note:', error);
    res.status(500).json({ error: error.message });
  }
});

const PORT = process.env.PORT || 5018;
app.listen(PORT, () => console.log(`Backend running on port ${PORT}`));
