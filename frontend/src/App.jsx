import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import FloatingButton from './components/FloatingButton';
import NewNoteModal from './components/NewNoteModal';
import GeneralNote from './components/GeneralNote';
import AdvancedNote from './components/AdvancedNote';
import HomeScreen from './components/HomeScreen';
import RecycleScreen from './components/RecycleScreen';
import SettingsView from './components/SettingsView';
import Navbar from './components/Navbar';
import PasswordPromptModal from './components/PasswordPromptModal';
import { useNotes } from './store/NoteContext';

function App() {
  const { notes, loading, moveToRecycleBin, updateNote } = useNotes();
  const [activeView, setActiveView] = useState('home'); // 'home', 'note', 'settings', 'recycle-bin-note'
  const [activeNoteId, setActiveNoteId] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [passwordPrompt, setPasswordPrompt] = useState(null); // { type: 'open'|'delete'|'unlock', noteId, isRecycleBin? }

  const activeNote = notes.find(n => n.id === activeNoteId);

  const handleSelectNote = (id, isRecycleBin = false, isLocked = false) => {
    if (isLocked) {
      setPasswordPrompt({ type: 'open', noteId: id, isRecycleBin });
    } else {
      setActiveNoteId(id);
      setActiveView(isRecycleBin ? 'recycle-bin-note' : 'note');
    }
  };

  const handleLockedAction = (actionType, noteId) => {
    setPasswordPrompt({ type: actionType, noteId });
  };

  const handlePasswordSuccess = () => {
    if (!passwordPrompt) return;
    switch (passwordPrompt.type) {
      case 'open':
        setActiveNoteId(passwordPrompt.noteId);
        setActiveView(passwordPrompt.isRecycleBin ? 'recycle-bin-note' : 'note');
        break;
      case 'delete':
        moveToRecycleBin(passwordPrompt.noteId);
        break;
      case 'unlock':
        updateNote(passwordPrompt.noteId, { isLocked: false });
        break;
    }
    setPasswordPrompt(null);
  };

  const handleCreateNote = (id) => {
    setActiveNoteId(id);
    setActiveView('note');
    setIsModalOpen(false);
  };

  if (loading) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-main text-primary">
        <div className="animate-pulse text-2xl font-semibold text-gradient">Loading GamePad...</div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', width: '100vw', overflow: 'hidden' }}>
      <Navbar activeView={activeView} onNewNote={() => setIsModalOpen(true)} />
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        <Sidebar 
          activeNoteId={activeNoteId} 
          onSelectNote={handleSelectNote}
          onSelectHome={() => {
            setActiveView('home');
            setActiveNoteId(null);
          }}
          onSelectRecycleBin={() => {
            setActiveView('recycle-bin');
            setActiveNoteId(null);
          }}
          onSelectSettings={() => {
            setActiveView('settings');
            setActiveNoteId(null);
          }}
          activeView={activeView}
          onLockedAction={handleLockedAction}
        />
        
        <main style={{ flex: 1, position: 'relative', overflow: 'hidden', display: 'flex', flexDirection: 'column' }} className="glass">
          <div style={{ flex: 1, overflowY: 'auto', width: '100%', height: '100%' }}>
            {activeView === 'home' && (
              <HomeScreen onSelectNote={handleSelectNote} />
            )}

            {activeView === 'recycle-bin' && (
              <RecycleScreen onSelectNote={handleSelectNote} />
            )}

            {activeView === 'settings' && (
              <SettingsView />
            )}

            {(activeView === 'note' || activeView === 'recycle-bin-note') && activeNote && (
              activeNote.type === 'general' 
                ? <GeneralNote note={activeNote} /> 
                : <AdvancedNote note={activeNote} />
            )}

            {(activeView === 'note' || activeView === 'recycle-bin-note') && !activeNote && (
              <div style={{ display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center' }}>
                <p style={{ color: 'var(--text-muted)' }}>Note not found or deleted.</p>
              </div>
            )}
          </div>
        </main>
      </div>

      {(activeView === 'home' || activeView === 'note') && (
        <FloatingButton onClick={() => setIsModalOpen(true)} />
      )}

      {isModalOpen && (
        <NewNoteModal 
          onClose={() => setIsModalOpen(false)} 
          onCreate={handleCreateNote} 
        />
      )}

      {passwordPrompt && (
        <PasswordPromptModal 
          onClose={() => setPasswordPrompt(null)}
          onSuccess={handlePasswordSuccess}
        />
      )}
    </div>
  );
}

export default App;
