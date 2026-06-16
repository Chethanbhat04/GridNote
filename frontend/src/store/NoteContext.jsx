import React, { createContext, useContext, useState, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';

const NoteContext = createContext();

export const useNotes = () => useContext(NoteContext);

const AUTO_DELETE_DAYS = 30;
const API_URL = import.meta.env.VITE_API_URL;

export const NoteProvider = ({ children }) => {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [hasMasterPassword, setHasMasterPassword] = useState(false);
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [theme, setTheme] = useState(localStorage.getItem('gamepad_theme') || 'dark');
  const [activePalette, setActivePalette] = useState(localStorage.getItem('gamepad_palette') || 'default');

  useEffect(() => {
    if (theme === 'light') {
      document.body.classList.add('light');
    } else {
      document.body.classList.remove('light');
    }
    document.body.dataset.theme = `${theme}-${activePalette}`;

    localStorage.setItem('gamepad_theme', theme);
    localStorage.setItem('gamepad_palette', activePalette);
  }, [theme, activePalette]);

  const fetchNotesAndSettings = async () => {
    try {
      // Fetch password status
      const pwRes = await fetch(`${API_URL}/settings/password`);
      const pwData = await pwRes.json();
      setHasMasterPassword(pwData.hasPassword);

      // Fetch notes
      const response = await fetch(`${API_URL}/notes`);
      let fetchedNotes = await response.json();

      const now = Date.now();
      const msInDay = 24 * 60 * 60 * 1000;
      const filteredNotes = [];

      for (const n of fetchedNotes) {
        if (!n.deletedAt) {
          filteredNotes.push(n);
        } else {
          const daysDeleted = (now - n.deletedAt) / msInDay;
          if (daysDeleted > AUTO_DELETE_DAYS) {
            await fetch(`${API_URL}/notes/${n.id}`, { method: 'DELETE' });
          } else {
            filteredNotes.push(n);
          }
        }
      }

      // Sort by updatedAt descending
      filteredNotes.sort((a, b) => b.updatedAt - a.updatedAt);
      setNotes(filteredNotes);
    } catch (error) {
      console.error('Error fetching data from backend:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotesAndSettings();
  }, []);

  const addNote = async (noteType) => {
    const newNote = {
      id: uuidv4(),
      type: noteType,
      title: 'Untitled Note',
      content: '',
      tag: '',
      materials: {},
      isPinned: false,
      isLocked: false,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      deletedAt: null
    };

    try {
      const response = await fetch(`${API_URL}/notes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newNote)
      });
      if (response.ok) {
        setNotes([newNote, ...notes]);
      }
    } catch (error) {
      console.error('Error creating note:', error);
    }
    return newNote.id;
  };

  const updateNote = async (id, updates) => {
    const updatedNote = { ...notes.find(n => n.id === id), ...updates, updatedAt: Date.now() };

    const updatedNotes = notes.map(n => n.id === id ? updatedNote : n);
    const noteIndex = updatedNotes.findIndex(n => n.id === id);
    if (noteIndex > 0) {
      const [note] = updatedNotes.splice(noteIndex, 1);
      updatedNotes.unshift(note);
    }
    setNotes(updatedNotes);

    try {
      await fetch(`${API_URL}/notes/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedNote)
      });
    } catch (error) {
      console.error('Error updating note:', error);
    }
  };

  const moveToRecycleBin = async (id) => {
    await updateNote(id, { deletedAt: Date.now() });
  };

  const restoreFromRecycleBin = async (id) => {
    await updateNote(id, { deletedAt: null });
  };

  const deletePermanently = async (id) => {
    setNotes(notes.filter(n => n.id !== id));
    try {
      await fetch(`${API_URL}/notes/${id}`, { method: 'DELETE' });
    } catch (error) {
      console.error('Error permanently deleting note:', error);
    }
  };

  const batchMoveToRecycleBin = async (ids) => {
    const deletedTime = Date.now();
    setNotes(prev => prev.map(n => ids.includes(n.id) ? { ...n, deletedAt: deletedTime } : n));
    try {
      await Promise.all(ids.map(id => fetch(`${API_URL}/notes/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ deletedAt: deletedTime })
      })));
    } catch (error) {
      console.error('Error batch moving to recycle bin:', error);
    }
  };

  const batchRestoreFromRecycleBin = async (ids) => {
    setNotes(prev => prev.map(n => ids.includes(n.id) ? { ...n, deletedAt: null } : n));
    try {
      await Promise.all(ids.map(id => fetch(`${API_URL}/notes/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ deletedAt: null })
      })));
    } catch (error) {
      console.error('Error batch restoring notes:', error);
    }
  };

  const batchDeletePermanently = async (ids) => {
    setNotes(prev => prev.filter(n => !ids.includes(n.id)));
    try {
      await Promise.all(ids.map(id => fetch(`${API_URL}/notes/${id}`, { method: 'DELETE' })));
    } catch (error) {
      console.error('Error batch permanently deleting notes:', error);
    }
  };

  const setPassword = async (password) => {
    try {
      await fetch(`${API_URL}/settings/password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password })
      });
      setHasMasterPassword(true);
      setIsUnlocked(true); // Automatically unlock after setting
      return true;
    } catch (e) {
      return false;
    }
  };

  const verifyPassword = async (password) => {
    try {
      const res = await fetch(`${API_URL}/settings/verify-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password })
      });
      const data = await res.json();
      if (data.success) {
        setIsUnlocked(true);
        return true;
      }
      return false;
    } catch (e) {
      return false;
    }
  };

  // Verify password without changing global unlock state (for per-note actions)
  const checkPassword = async (password) => {
    try {
      const res = await fetch(`${API_URL}/settings/verify-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password })
      });
      const data = await res.json();
      return data.success || false;
    } catch (e) {
      return false;
    }
  };

  const lockSession = () => setIsUnlocked(false);

  return (
    <NoteContext.Provider value={{
      notes,
      loading,
      hasMasterPassword,
      isUnlocked,
      addNote,
      updateNote,
      moveToRecycleBin,
      restoreFromRecycleBin,
      deletePermanently,
      batchMoveToRecycleBin,
      batchRestoreFromRecycleBin,
      batchDeletePermanently,
      setPassword,
      verifyPassword,
      checkPassword,
      lockSession,
      theme,
      setTheme,
      activePalette,
      setActivePalette
    }}>
      {children}
    </NoteContext.Provider>
  );
};
