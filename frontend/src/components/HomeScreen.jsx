import React from 'react';
import { useNotes } from '../store/NoteContext';
import { FileText, Layers, Pin, Hash } from 'lucide-react';

const HomeScreen = ({ onSelectNote }) => {
  const { notes, isUnlocked } = useNotes();
  const activeNotes = notes.filter(n => !n.deletedAt && (!n.isLocked || isUnlocked));

  // Group stats
  const groupStats = {};
  activeNotes.forEach(n => {
    const tag = n.tag ? n.tag.toLowerCase() : 'uncategorized';
    if (!groupStats[tag]) groupStats[tag] = 0;
    groupStats[tag]++;
  });

  const pinnedNotes = activeNotes.filter(n => n.isPinned);
  const recentNotes = activeNotes.slice(0, 5); // top 5 most recently updated

  return (
    <div style={{ padding: '2rem', maxWidth: '1000px', margin: '0 auto' }}>
      <h1 className="text-gradient" style={{ fontSize: '2.5rem', fontWeight: 700, marginBottom: '2rem' }}>Dashboard</h1>

      {/* Tag Groups Grid */}
      <h2 style={{ fontSize: '1.2rem', marginBottom: '1rem', color: 'var(--text-secondary)' }}>Tag Groups</h2>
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
          <p style={{ color: 'var(--text-muted)' }}>No tags yet. Create notes to see them here.</p>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
        {/* Pinned Notes */}
        <div>
          <h2 style={{ fontSize: '1.2rem', marginBottom: '1rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Pin size={18} /> Pinned Notes
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
            {pinnedNotes.length === 0 ? (
              <p style={{ color: 'var(--text-muted)' }}>No pinned notes.</p>
            ) : (
              pinnedNotes.map(n => (
                <div key={n.id} onClick={() => onSelectNote(n.id)} className="glass" style={{ padding: '1rem', borderRadius: 'var(--radius-sm)', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center', transition: 'var(--transition)' }} onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-card-hover)'} onMouseLeave={e => e.currentTarget.style.background = 'var(--bg-card)'}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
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
          <h2 style={{ fontSize: '1.2rem', marginBottom: '1rem', color: 'var(--text-secondary)' }}>Recently Edited</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
            {recentNotes.length === 0 ? (
              <p style={{ color: 'var(--text-muted)' }}>No recent notes.</p>
            ) : (
              recentNotes.map(n => (
                <div key={n.id} onClick={() => onSelectNote(n.id)} className="glass" style={{ padding: '1rem', borderRadius: 'var(--radius-sm)', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center', transition: 'var(--transition)' }} onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-card-hover)'} onMouseLeave={e => e.currentTarget.style.background = 'var(--bg-card)'}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                    {n.type === 'general' ? <FileText size={18} color="var(--accent-primary)" /> : <Layers size={18} color="var(--accent-secondary)" />}
                    <span style={{ fontWeight: 500 }}>{n.title || 'Untitled'}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default HomeScreen;
