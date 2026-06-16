import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FileText, Layers, X } from 'lucide-react';
import { useNotes } from '../store/NoteContext';

const NewNoteModal = ({ onClose, onCreate }) => {
  const { addNote } = useNotes();

  const handleCreate = async (type) => {
    const newId = await addNote(type);
    onCreate(newId);
  };

  return (
    <AnimatePresence>
      <div style={{
        position: 'fixed',
        top: 0, left: 0, width: '100vw', height: '100vh',
        backgroundColor: 'var(--modal-overlay)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 50
      }}>
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          className="glass-panel"
          style={{
            width: '400px',
            padding: '2rem',
            borderRadius: 'var(--radius-lg)',
            position: 'relative'
          }}
        >
          <button 
            onClick={onClose}
            className="btn-icon"
            style={{ position: 'absolute', top: '1rem', right: '1rem' }}
          >
            <X size={20} />
          </button>
          
          <h2 style={{ marginBottom: '1.5rem', textAlign: 'center' }}>Create New Note</h2>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <button
              onClick={() => handleCreate('general')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '1rem',
                padding: '1.5rem',
                backgroundColor: 'transparent',
                border: '1px solid var(--border-light)',
                borderRadius: 'var(--radius-md)',
                cursor: 'pointer',
                textAlign: 'left',
                transition: 'var(--transition)'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = 'var(--accent-primary)';
                e.currentTarget.style.backgroundColor = 'rgba(139, 92, 246, 0.1)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'var(--border-light)';
                e.currentTarget.style.backgroundColor = 'transparent';
              }}
            >
              <FileText size={32} color="var(--accent-primary)" />
              <div>
                <h3 style={{ fontSize: '1.1rem', marginBottom: '0' }}>General Note</h3>
              </div>
            </button>

            <button
              onClick={() => handleCreate('advanced')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '1rem',
                padding: '1.5rem',
                backgroundColor: 'transparent',
                border: '1px solid var(--border-light)',
                borderRadius: 'var(--radius-md)',
                cursor: 'pointer',
                textAlign: 'left',
                transition: 'var(--transition)'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = 'var(--accent-secondary)';
                e.currentTarget.style.backgroundColor = 'rgba(59, 130, 246, 0.1)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'var(--border-light)';
                e.currentTarget.style.backgroundColor = 'transparent';
              }}
            >
              <Layers size={32} style={{ color: 'var(--accent-secondary)' }} />
              <div>
                <h3 style={{ fontSize: '1.1rem', marginBottom: '0' }}>Advanced Note</h3>
              </div>
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default NewNoteModal;
