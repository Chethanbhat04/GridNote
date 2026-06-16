import React, { useState, useEffect, useCallback } from 'react';
import ReactQuill from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css';
import { useNotes } from '../store/NoteContext';
import { Trash2, Pin, Lock, Unlock, Hash, Save, Check } from 'lucide-react';

const GeneralNote = ({ note }) => {
  const { updateNote, moveToRecycleBin, restoreFromRecycleBin, deletePermanently } = useNotes();
  const [title, setTitle] = useState(note.title);
  const [content, setContent] = useState(note.content || '');
  const [tag, setTag] = useState(note.tag || '');
  const [isPinned, setIsPinned] = useState(note.isPinned || false);
  const [isLocked, setIsLocked] = useState(note.isLocked || false);
  const [saveState, setSaveState] = useState('idle'); // 'idle', 'saving', 'saved'

  useEffect(() => {
    setTitle(note.title);
    setContent(note.content || '');
    setTag(note.tag || '');
    setIsPinned(note.isPinned || false);
    setIsLocked(note.isLocked || false);
  }, [note.id]);

  useEffect(() => {
    const handler = setTimeout(() => {
      if (title !== note.title || content !== note.content || tag !== note.tag || isPinned !== note.isPinned || isLocked !== note.isLocked) {
        updateNote(note.id, { title, content, tag, isPinned, isLocked });
      }
    }, 1000);
    return () => clearTimeout(handler);
  }, [title, content, tag, isPinned, isLocked, note.id, updateNote]);

  const togglePin = () => setIsPinned(!isPinned);
  const toggleLock = () => setIsLocked(!isLocked);

  const handleManualSave = () => {
    setSaveState('saving');
    updateNote(note.id, { title, content, tag, isPinned, isLocked });
    setTimeout(() => setSaveState('saved'), 500);
    setTimeout(() => setSaveState('idle'), 2000);
  };

  const modules = {
    toolbar: [
      [{ 'header': [1, 2, 3, false] }],
      ['bold', 'italic', 'underline', 'strike'],
      [{ 'list': 'ordered'}, { 'list': 'bullet' }],
      ['link', 'image'],
      ['clean']
    ],
  };

  return (
    <div style={{ padding: '2rem', maxWidth: '800px', margin: '0 auto', height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <input 
          type="text" 
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Note Title"
          style={{ 
            fontSize: '2rem', 
            fontWeight: 'bold', 
            background: 'transparent', 
            border: 'none', 
            outline: 'none',
            flex: 1
          }}
        />
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', background: 'var(--input-bg)', borderRadius: 'var(--radius-sm)', padding: '0 0.5rem' }}>
            <Hash size={16} color="var(--text-muted)" />
            <input 
              type="text" 
              value={tag} 
              onChange={(e) => setTag(e.target.value)}
              placeholder="Tag (e.g. Work)"
              style={{ background: 'transparent', border: 'none', width: '120px' }}
            />
          </div>
          {note.deletedAt ? (
            <>
              <button onClick={() => restoreFromRecycleBin(note.id)} className="btn-secondary" style={{ padding: '0.3rem 0.8rem', fontSize: '0.85rem' }}>
                Restore
              </button>
              <button onClick={() => deletePermanently(note.id)} className="btn-icon" style={{ color: 'var(--accent-danger)' }} title="Delete Permanently">
                <Trash2 size={20} />
              </button>
            </>
          ) : (
            <>
              <button onClick={handleManualSave} className="btn-primary" style={{ padding: '0.4rem 1rem', fontSize: '0.9rem', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                {saveState === 'saved' ? <Check size={16} color="white" /> : <Save size={16} />}
                <span>{saveState === 'saved' ? 'Saved' : 'Save'}</span>
              </button>
              <button onClick={togglePin} className="btn-icon" style={{ color: isPinned ? 'var(--accent-primary)' : 'var(--text-secondary)' }} title="Pin Note">
                <Pin size={20} />
              </button>
              <button onClick={toggleLock} className="btn-icon" style={{ color: isLocked ? 'var(--accent-danger)' : 'var(--text-secondary)' }} title="Lock Note">
                {isLocked ? <Lock size={20} /> : <Unlock size={20} />}
              </button>
              <button onClick={() => moveToRecycleBin(note.id)} className="btn-icon" title="Delete Note">
                <Trash2 size={20} />
              </button>
            </>
          )}
        </div>
      </div>
      
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <ReactQuill 
          theme="snow" 
          value={content} 
          onChange={setContent} 
          modules={modules}
          style={{ flex: 1, display: 'flex', flexDirection: 'column' }}
        />
      </div>
    </div>
  );
};

export default GeneralNote;
