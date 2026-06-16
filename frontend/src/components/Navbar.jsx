import React from 'react';
import { useNotes } from '../store/NoteContext';
import { Moon, Sun, Plus } from 'lucide-react';

const Navbar = ({ activeView, onNewNote }) => {
  const showNewNoteNav = activeView === 'recycle-bin' || activeView === 'settings' || activeView === 'recycle-bin-note';
  const { theme, setTheme } = useNotes();

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };

  return (
    <nav style={{ 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'space-between', 
      padding: '0.8rem 2rem', 
      borderBottom: '1px solid var(--border-light)',
      backgroundColor: 'var(--bg-sidebar)'
    }}>
      <h2 className="text-gradient" style={{ fontSize: '1.5rem', fontWeight: 800, margin: 0 }}>GamePad</h2>
      
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        {showNewNoteNav && (
          <button onClick={onNewNote} className="btn-primary" style={{ padding: '0.6rem 1.5rem', fontSize: '1.05rem', fontWeight: 600 }} title="New Note">
            <Plus size={20} /> New Note
          </button>
        )}
        <button 
          onClick={toggleTheme} 
          className="btn-icon" 
          style={{ 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center', 
            padding: '0.5rem',
            backgroundColor: 'rgba(255, 255, 255, 0.05)',
            borderRadius: '50%'
          }}
          title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        >
          {theme === 'dark' ? <Moon size={20} color="var(--accent-primary)" /> : <Sun size={20} color="var(--accent-primary)" />}
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
