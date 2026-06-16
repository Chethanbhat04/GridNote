import React, { useState, useEffect, useCallback } from 'react';
import { useNotes } from '../store/NoteContext';
import { FileText, Layers, Trash2, Home, Settings, Pin, Lock, Unlock, ChevronDown, ChevronRight, Menu, RefreshCw, CheckSquare, Square } from 'lucide-react';

const Sidebar = ({ activeNoteId, onSelectNote, onSelectHome, onSelectRecycleBin, onSelectSettings, activeView, onLockedAction }) => {
  const { notes, isUnlocked, updateNote, moveToRecycleBin, restoreFromRecycleBin, deletePermanently, batchMoveToRecycleBin, batchRestoreFromRecycleBin, batchDeletePermanently } = useNotes();
  const [expandedHome, setExpandedHome] = useState(true);
  const [expandedRecycle, setExpandedRecycle] = useState(false);
  const [expandedHomeTags, setExpandedHomeTags] = useState({});
  const [expandedRecycleTags, setExpandedRecycleTags] = useState({});
  const [hoveredNoteId, setHoveredNoteId] = useState(null);
  
  const [isSelectionMode, setIsSelectionMode] = useState(false);
  const [selectedNoteIds, setSelectedNoteIds] = useState(new Set());

  const [width, setWidth] = useState(() => parseInt(localStorage.getItem('gamepad_sidebar_width')) || 280);
  const [isResizing, setIsResizing] = useState(false);

  const startResizing = useCallback((e) => {
    setIsResizing(true);
    e.preventDefault();
  }, []);

  const stopResizing = useCallback(() => {
    setIsResizing(false);
  }, []);

  const resize = useCallback((e) => {
    if (isResizing) {
      const newWidth = Math.max(200, Math.min(800, e.clientX));
      setWidth(newWidth);
      localStorage.setItem('gamepad_sidebar_width', newWidth.toString());
    }
  }, [isResizing]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isSelectionMode) {
        setIsSelectionMode(false);
        setSelectedNoteIds(new Set());
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSelectionMode]);

  useEffect(() => {
    if (isResizing) {
      document.body.style.cursor = 'col-resize';
      document.body.style.userSelect = 'none';
      window.addEventListener('mousemove', resize);
      window.addEventListener('mouseup', stopResizing);
    } else {
      document.body.style.cursor = 'default';
      document.body.style.userSelect = 'auto';
    }
    return () => {
      window.removeEventListener('mousemove', resize);
      window.removeEventListener('mouseup', stopResizing);
    };
  }, [isResizing, resize, stopResizing]);

  const activeNotes = notes.filter(n => !n.deletedAt);
  const deletedNotes = notes.filter(n => n.deletedAt);

  const groupNotes = (noteList) => {
    const grouped = {};
    noteList.forEach(n => {
      const tag = n.tag ? n.tag.toLowerCase() : 'uncategorized';
      if (!grouped[tag]) grouped[tag] = [];
      grouped[tag].push(n);
    });
    // Sort notes inside groups
    Object.values(grouped).forEach(list => {
      list.sort((a, b) => {
        if (a.isPinned && !b.isPinned) return -1;
        if (!a.isPinned && b.isPinned) return 1;
        return b.updatedAt - a.updatedAt;
      });
    });
    return grouped;
  };

  const homeGroups = groupNotes(activeNotes);
  const recycleGroups = groupNotes(deletedNotes);

  const toggleHomeTag = (tag) => setExpandedHomeTags(p => ({ ...p, [tag]: !p[tag] }));
  const toggleRecycleTag = (tag) => setExpandedRecycleTags(p => ({ ...p, [tag]: !p[tag] }));

  const toggleSelectionMode = () => {
    setIsSelectionMode(!isSelectionMode);
    setSelectedNoteIds(new Set());
  };

  const toggleNoteSelection = (e, id) => {
    e.stopPropagation();
    const newSet = new Set(selectedNoteIds);
    if (newSet.has(id)) newSet.delete(id);
    else newSet.add(id);
    setSelectedNoteIds(newSet);
  };

  const NavItem = ({ icon: Icon, label, onClick, isActive, colorClass, hasChildren, isExpanded, onToggleExpand }) => (
    <div
      style={{
        display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.6rem',
        borderRadius: 'var(--radius-sm)', cursor: 'pointer',
        backgroundColor: isActive ? 'rgba(139, 92, 246, 0.1)' : 'transparent',
        color: isActive ? 'var(--accent-primary)' : 'var(--text-secondary)'
      }}
      className={colorClass}
    >
      <div onClick={(e) => { 
        if (onClick) onClick(); 
        if (onToggleExpand && !isExpanded) onToggleExpand(); 
      }} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flex: 1 }}>
        <Icon size={18} />
        <span style={{ fontSize: '0.95rem', fontWeight: isActive ? 600 : 500, flex: 1 }}>{label}</span>
      </div>
      {hasChildren && (
        <div onClick={(e) => { e.stopPropagation(); onToggleExpand(); }} style={{ padding: '0.2rem', display: 'flex', alignItems: 'center' }}>
          {isExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
        </div>
      )}
    </div>
  );

  const renderNoteItem = (note, isRecycleBin) => {
    const isLocked = note.isLocked && !isRecycleBin;
    const isHovered = hoveredNoteId === note.id;
    return (
      <div
        key={note.id}
        onClick={(e) => {
          if (isSelectionMode) {
            toggleNoteSelection(e, note.id);
            return;
          }
          if (!isLocked) onSelectNote(note.id, isRecycleBin);
          else onSelectNote(note.id, isRecycleBin, true); 
        }}
        onMouseEnter={() => setHoveredNoteId(note.id)}
        onMouseLeave={() => setHoveredNoteId(null)}
        style={{
          display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.4rem 0.6rem', paddingLeft: '1.5rem',
          borderRadius: 'var(--radius-sm)', cursor: 'pointer', marginTop: '0.1rem',
          backgroundColor: activeNoteId === note.id ? 'rgba(255,255,255,0.08)' : 'transparent',
          color: activeNoteId === note.id ? 'var(--text-primary)' : 'var(--text-secondary)'
        }}
      >
        {isSelectionMode ? (
          <div style={{ color: selectedNoteIds.has(note.id) ? 'var(--accent-primary)' : 'var(--text-muted)' }}>
            {selectedNoteIds.has(note.id) ? <CheckSquare size={16} /> : <Square size={16} />}
          </div>
        ) : (
          note.isLocked ? <Lock size={14} color="var(--accent-danger)" /> : (note.isPinned ? <Pin size={14} color="var(--accent-primary)" /> : (note.type === 'general' ? <FileText size={14} color="var(--accent-primary)" /> : <Layers size={14} color="var(--accent-secondary)" />))
        )}
        <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', fontSize: '0.85rem', flex: 1 }}>
          {note.title || 'Untitled'}
        </span>
        
        {/* Hover Actions */}
        {isHovered && !isSelectionMode && (
          <div style={{ display: 'flex', gap: '0.2rem', alignItems: 'center' }}>
            {!isRecycleBin ? (
              <>
                <div className="btn-icon" style={{ padding: '0.2rem' }} onClick={(e) => { e.stopPropagation(); updateNote(note.id, { isPinned: !note.isPinned }); }}>
                  <Pin size={16} color={note.isPinned ? 'var(--accent-primary)' : 'currentColor'} />
                </div>
                {note.isLocked ? (
                  <div className="btn-icon" style={{ padding: '0.2rem' }} onClick={(e) => { e.stopPropagation(); if (isLocked && onLockedAction) { onLockedAction('unlock', note.id); } else { updateNote(note.id, { isLocked: false }); } }}>
                    <Lock size={16} color="var(--accent-danger)" />
                  </div>
                ) : (
                  <div className="btn-icon" style={{ padding: '0.2rem' }} onClick={(e) => { e.stopPropagation(); updateNote(note.id, { isLocked: true }); }}>
                    <Unlock size={16} />
                  </div>
                )}
                <div className="btn-icon" style={{ padding: '0.2rem' }} onClick={(e) => { e.stopPropagation(); if (isLocked && onLockedAction) { onLockedAction('delete', note.id); } else { moveToRecycleBin(note.id); } }}>
                  <Trash2 size={16} color="var(--accent-danger)" />
                </div>
              </>
            ) : (
              <>
                <div className="btn-icon" style={{ padding: '0.2rem' }} onClick={(e) => { e.stopPropagation(); restoreFromRecycleBin(note.id); }}>
                  <RefreshCw size={16} color="var(--accent-success)" />
                </div>
                <div className="btn-icon" style={{ padding: '0.2rem' }} onClick={(e) => { e.stopPropagation(); deletePermanently(note.id); }}>
                  <Trash2 size={16} color="var(--accent-danger)" />
                </div>
              </>
            )}
          </div>
        )}
      </div>
    );
  };

  const renderTagGroup = (tag, notesInGroup, isExpanded, onToggle, isRecycleBin) => (
    <div key={tag} style={{ paddingLeft: '1.5rem', marginTop: '0.2rem' }}>
      <div 
        onClick={() => onToggle(tag)}
        style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.4rem', cursor: 'pointer', color: 'var(--text-muted)' }}
      >
        {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
        <span style={{ fontSize: '0.8rem', textTransform: 'uppercase', fontWeight: 600, flex: 1 }}>{tag === 'uncategorized' ? 'Uncategorized' : `#${tag}`}</span>
      </div>
      {isExpanded && notesInGroup.map(note => renderNoteItem(note, isRecycleBin))}
    </div>
  );

  return (
    <aside style={{ width: `${width}px`, minWidth: `${width}px`, background: 'var(--bg-sidebar)', borderRight: '1px solid var(--border-light)', display: 'flex', flexDirection: 'column', height: '100%', position: 'relative' }}>
      
      {/* Resizer Handle */}
      <div 
        onMouseDown={startResizing}
        style={{
          width: '5px', cursor: 'col-resize', position: 'absolute', top: 0, right: '-2px', bottom: 0,
          zIndex: 100, backgroundColor: isResizing ? 'var(--accent-primary)' : 'transparent',
          transition: 'background-color 0.2s'
        }}
        onMouseEnter={(e) => { if (!isResizing) e.target.style.backgroundColor = 'var(--accent-primary)'; }}
        onMouseLeave={(e) => { if (!isResizing) e.target.style.backgroundColor = 'transparent'; }}
      />

      <div style={{ padding: '1rem', borderBottom: '1px solid var(--border-light)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)' }}>
          <Menu size={16} />
          <span style={{ fontSize: '0.8rem', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.5px' }}>Menu</span>
        </div>
        <div 
          onClick={toggleSelectionMode}
          className="btn-icon" 
          style={{ padding: '0.3rem', color: isSelectionMode ? 'var(--accent-primary)' : 'var(--text-muted)', cursor: 'pointer' }}
          title={isSelectionMode ? "Cancel Selection" : "Select Notes"}
        >
          <CheckSquare size={16} />
        </div>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '0.5rem' }}>
        {/* Home Tree */}
        <NavItem 
          icon={Home} label="Home" 
          onClick={onSelectHome} 
          isActive={activeView === 'home'} 
          hasChildren={true}
          isExpanded={expandedHome}
          onToggleExpand={() => setExpandedHome(!expandedHome)}
        />
        {expandedHome && Object.keys(homeGroups).sort().map(tag =>
          renderTagGroup(tag, homeGroups[tag], expandedHomeTags[tag] !== false, toggleHomeTag, false)
        )}

        <div style={{ height: '1rem' }}></div>

        {/* Recycle Bin Tree */}
        <NavItem 
          icon={Trash2} label="Recycle Bin" 
          onClick={onSelectRecycleBin} 
          isActive={activeView === 'recycle-bin'} 
          hasChildren={true}
          isExpanded={expandedRecycle}
          onToggleExpand={() => setExpandedRecycle(!expandedRecycle)}
        />
        {expandedRecycle && Object.keys(recycleGroups).sort().map(tag =>
          renderTagGroup(tag, recycleGroups[tag], expandedRecycleTags[tag] || false, toggleRecycleTag, true)
        )}

        <div style={{ height: '1rem' }}></div>

        {/* Settings View */}
        <NavItem 
          icon={Settings} label="Settings" 
          onClick={onSelectSettings} 
          isActive={activeView === 'settings'} 
        />
      </div>

      {/* Floating Action Bar for Selection Mode */}
      {isSelectionMode && selectedNoteIds.size > 0 && (
        <div style={{
          position: 'absolute', bottom: '1rem', left: '1rem', right: '1rem',
          background: 'var(--bg-card-hover)', backdropFilter: 'blur(10px)',
          border: '1px solid var(--border-light)', borderRadius: 'var(--radius-md)',
          padding: '0.8rem', display: 'flex', flexDirection: 'column', gap: '0.5rem',
          boxShadow: 'var(--shadow-md)', zIndex: 50
        }}>
          <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', textAlign: 'center' }}>
            {selectedNoteIds.size} Selected
          </span>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            {activeView === 'recycle-bin' ? (
              <>
                <button 
                  className="btn-secondary" style={{ flex: 1, padding: '0.4rem', fontSize: '0.85rem', color: 'var(--accent-success)' }}
                  onClick={() => { batchRestoreFromRecycleBin(Array.from(selectedNoteIds)); toggleSelectionMode(); }}
                >
                  Restore
                </button>
                <button 
                  className="btn-secondary" style={{ flex: 1, padding: '0.4rem', fontSize: '0.85rem', color: 'var(--accent-danger)' }}
                  onClick={() => { batchDeletePermanently(Array.from(selectedNoteIds)); toggleSelectionMode(); }}
                >
                  Delete
                </button>
              </>
            ) : (
              <button 
                className="btn-primary" style={{ flex: 1, padding: '0.4rem', fontSize: '0.85rem' }}
                onClick={() => { batchMoveToRecycleBin(Array.from(selectedNoteIds)); toggleSelectionMode(); }}
              >
                Delete Selected
              </button>
            )}
          </div>
        </div>
      )}
    </aside>
  );
};

export default Sidebar;
