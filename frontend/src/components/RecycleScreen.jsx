import React, { useState, useEffect } from 'react';
import { useNotes } from '../store/NoteContext';
import { FileText, Layers, Pin, Hash, Trash2, CheckSquare, Square, RotateCcw } from 'lucide-react';
import ExpandableFloatingButton from './ExpandableFloatingButton';

const RecycleScreen = ({ onSelectNote }) => {
  const { notes, isUnlocked, batchRestoreFromRecycleBin, batchDeletePermanently } = useNotes();
  const deletedNotes = notes.filter(n => n.deletedAt && (!n.isLocked || isUnlocked));

  const [isSelectionMode, setIsSelectionMode] = useState(false);
  const [selectedNoteIds, setSelectedNoteIds] = useState(new Set());

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isSelectionMode) {
        setIsSelectionMode(false);
        setSelectedNoteIds(new Set());
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isSelectionMode]);

  const toggleSelection = (e, id) => {
    e.stopPropagation();
    const newSet = new Set(selectedNoteIds);
    if (newSet.has(id)) {
      newSet.delete(id);
    } else {
      newSet.add(id);
    }
    setSelectedNoteIds(newSet);
  };

  const handleNoteClick = (id) => {
    if (isSelectionMode) {
      toggleSelection({ stopPropagation: () => {} }, id);
    } else {
      onSelectNote(id, true);
    }
  };

  const handleRestoreSelected = () => {
    if (selectedNoteIds.size === 0) return;
    batchRestoreFromRecycleBin(Array.from(selectedNoteIds));
    setSelectedNoteIds(new Set());
    setIsSelectionMode(false);
  };

  const handleDeleteSelected = () => {
    if (selectedNoteIds.size === 0) return;
    if (window.confirm('Are you sure you want to permanently delete these notes? This cannot be undone.')) {
      batchDeletePermanently(Array.from(selectedNoteIds));
      setSelectedNoteIds(new Set());
      setIsSelectionMode(false);
    }
  };

  // Group stats
  const groupStats = {};
  deletedNotes.forEach(n => {
    const tag = n.tag ? n.tag.toLowerCase() : 'uncategorized';
    if (!groupStats[tag]) groupStats[tag] = 0;
    groupStats[tag]++;
  });

  const pinnedNotes = deletedNotes.filter(n => n.isPinned);
  const recentNotes = deletedNotes.slice(0, 5); // top 5 most recently deleted

  return (
    <div style={{ padding: '2rem', maxWidth: '1000px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1 className="text-gradient" style={{ fontSize: '2.5rem', fontWeight: 700, margin: 0, display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <Trash2 size={36} /> Recycle Bin
        </h1>
        <button 
          onClick={() => {
            setIsSelectionMode(!isSelectionMode);
            if (isSelectionMode) setSelectedNoteIds(new Set());
          }} 
          className="btn-icon" 
          title="Select Notes"
          style={{ 
            color: isSelectionMode ? 'var(--accent-primary)' : 'var(--text-secondary)',
            background: isSelectionMode ? 'rgba(139, 92, 246, 0.1)' : 'transparent',
            padding: '0.5rem',
            borderRadius: 'var(--radius-sm)'
          }}
        >
          <CheckSquare size={24} />
        </button>
      </div>

      {/* Tag Groups Grid */}
      <h2 style={{ fontSize: '1.2rem', marginBottom: '1rem', color: 'var(--text-secondary)' }}>Deleted Tags</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem', marginBottom: '3rem' }}>
        {Object.entries(groupStats).map(([tag, count]) => (
          <div key={tag} className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem', borderRadius: 'var(--radius-md)' }}>
            <div style={{ background: 'rgba(139, 92, 246, 0.1)', padding: '0.8rem', borderRadius: 'var(--radius-sm)' }}>
              <Hash size={24} style={{ color: 'var(--accent-primary)' }} />
            </div>
            <div>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 600, textTransform: 'capitalize' }}>{tag === 'uncategorized' ? 'Uncategorized' : `#${tag}`}</h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{count} Note{count !== 1 && 's'}</p>
            </div>
          </div>
        ))}
        {Object.keys(groupStats).length === 0 && (
          <p style={{ color: 'var(--text-muted)' }}>No deleted notes in the recycle bin.</p>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
        {/* Pinned Notes */}
        <div>
          <h2 style={{ fontSize: '1.2rem', marginBottom: '1rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Pin size={18} /> Pinned (Deleted)
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
            {pinnedNotes.length === 0 ? (
              <p style={{ color: 'var(--text-muted)' }}>No pinned notes.</p>
            ) : (
              pinnedNotes.map(n => (
                <div key={n.id} onClick={() => handleNoteClick(n.id)} className="glass" style={{ padding: '1rem', borderRadius: 'var(--radius-sm)', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center', transition: 'var(--transition)' }} onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-card-hover)'} onMouseLeave={e => e.currentTarget.style.background = 'var(--bg-card)'}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                    {isSelectionMode && (
                      <div onClick={(e) => toggleSelection(e, n.id)} style={{ color: selectedNoteIds.has(n.id) ? 'var(--accent-primary)' : 'var(--text-muted)' }}>
                        {selectedNoteIds.has(n.id) ? <CheckSquare size={18} /> : <Square size={18} />}
                      </div>
                    )}
                    {n.type === 'general' ? <FileText size={18} color="var(--accent-primary)" /> : <Layers size={18} color="var(--accent-secondary)" />}
                    <span style={{ fontWeight: 500 }}>{n.title || 'Untitled'}</span>
                  </div>
                  {n.tag && <span style={{ fontSize: '0.7rem', background: 'rgba(255,255,255,0.1)', padding: '0.2rem 0.5rem', borderRadius: '4px' }}>#{n.tag}</span>}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Notes */}
        <div>
          <h2 style={{ fontSize: '1.2rem', marginBottom: '1rem', color: 'var(--text-secondary)' }}>Recently Deleted</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
            {recentNotes.length === 0 ? (
              <p style={{ color: 'var(--text-muted)' }}>No recent notes.</p>
            ) : (
              recentNotes.map(n => (
                <div key={n.id} onClick={() => handleNoteClick(n.id)} className="glass" style={{ padding: '1rem', borderRadius: 'var(--radius-sm)', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center', transition: 'var(--transition)' }} onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-card-hover)'} onMouseLeave={e => e.currentTarget.style.background = 'var(--bg-card)'}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                    {isSelectionMode && (
                      <div onClick={(e) => toggleSelection(e, n.id)} style={{ color: selectedNoteIds.has(n.id) ? 'var(--accent-primary)' : 'var(--text-muted)' }}>
                        {selectedNoteIds.has(n.id) ? <CheckSquare size={18} /> : <Square size={18} />}
                      </div>
                    )}
                    {n.type === 'general' ? <FileText size={18} color="var(--accent-primary)" /> : <Layers size={18} color="var(--accent-secondary)" />}
                    <span style={{ fontWeight: 500 }}>{n.title || 'Untitled'}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Floating Buttons */}
      <div style={{ position: 'absolute', bottom: '4rem', right: '2rem', display: 'flex', gap: '1rem', zIndex: 10, flexDirection: 'row-reverse' }}>
        {isSelectionMode ? (
          <>
            <ExpandableFloatingButton 
              onClick={handleDeleteSelected}
              disabled={selectedNoteIds.size === 0}
              icon={Trash2}
              text="Delete"
              title="Delete Selected Permanently"
              color={selectedNoteIds.size > 0 ? '#EF4444' : 'rgba(239, 68, 68, 0.5)'}
              size={24}
            />
            <ExpandableFloatingButton 
              onClick={handleRestoreSelected}
              disabled={selectedNoteIds.size === 0}
              icon={RotateCcw}
              text="Restore"
              title="Restore Selected"
              color={selectedNoteIds.size > 0 ? 'var(--accent-primary)' : 'rgba(139, 92, 246, 0.5)'}
              size={24}
            />
          </>
        ) : (
          <>
            <ExpandableFloatingButton 
              onClick={() => {
                if (window.confirm('Are you sure you want to permanently delete all notes in the recycle bin?')) {
                  batchDeletePermanently(deletedNotes.map(n => n.id));
                }
              }}
              disabled={deletedNotes.length === 0}
              icon={Trash2}
              text="Empty Bin"
              title="Empty Recycle Bin"
              color={deletedNotes.length > 0 ? '#EF4444' : 'rgba(239, 68, 68, 0.5)'}
              size={24}
            />
            <ExpandableFloatingButton 
              onClick={() => {
                if (window.confirm('Are you sure you want to restore all notes in the recycle bin?')) {
                  batchRestoreFromRecycleBin(deletedNotes.map(n => n.id));
                }
              }}
              disabled={deletedNotes.length === 0}
              icon={RotateCcw}
              text="Restore All"
              title="Restore All"
              color={deletedNotes.length > 0 ? 'var(--accent-primary)' : 'rgba(139, 92, 246, 0.5)'}
              size={24}
            />
          </>
        )}
      </div>
    </div>
  );
};

export default RecycleScreen;
