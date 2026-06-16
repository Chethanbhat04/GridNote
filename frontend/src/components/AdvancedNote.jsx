import React, { useState, useEffect } from 'react';
import { useNotes } from '../store/NoteContext';
import { Trash2, Plus, Image as ImageIcon, X, Pin, Lock, Unlock, Hash, Save, Check } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

const PREDEFINED_SECTIONS = [
  'Lvl Up Materials',
  'Ascension Materials',
  'Talent Materials',
  'Weapon Lvl Up',
  'Weapon Ascension'
];

const AdvancedNote = ({ note }) => {
  const { updateNote, moveToRecycleBin, restoreFromRecycleBin, deletePermanently } = useNotes();
  const [title, setTitle] = useState(note.title);
  const [tag, setTag] = useState(note.tag || '');
  const [materials, setMaterials] = useState(note.materials || {});
  const [newSectionName, setNewSectionName] = useState('');
  const [isPinned, setIsPinned] = useState(note.isPinned || false);
  const [isLocked, setIsLocked] = useState(note.isLocked || false);
  const [saveState, setSaveState] = useState('idle'); // 'idle', 'saving', 'saved'

  useEffect(() => {
    setTitle(note.title);
    setTag(note.tag || '');
    setMaterials(note.materials || {});
    setIsPinned(note.isPinned || false);
    setIsLocked(note.isLocked || false);
  }, [note.id]);

  useEffect(() => {
    const handler = setTimeout(() => {
      if (title !== note.title || tag !== note.tag || materials !== note.materials || isPinned !== note.isPinned || isLocked !== note.isLocked) {
        updateNote(note.id, { title, tag, materials, isPinned, isLocked });
      }
    }, 1000);
    return () => clearTimeout(handler);
  }, [title, tag, materials, isPinned, isLocked, note.id, updateNote]);

  const handleAddSection = () => {
    const trimmed = newSectionName.trim();
    if (trimmed && !materials[trimmed]) {
      setMaterials(prev => ({
        ...prev,
        [trimmed]: []
      }));
      setNewSectionName('');
    }
  };

  const handleDeleteSection = (sectionName) => {
    setMaterials(prev => {
      const copy = { ...prev };
      delete copy[sectionName];
      return copy;
    });
  };

  const handleAddRow = (section) => {
    const newRow = { id: uuidv4(), checked: false, image: null, name: '', quantity: 1 };
    setMaterials(prev => ({
      ...prev,
      [section]: [...(prev[section] || []), newRow]
    }));
  };

  const handleUpdateRow = (section, rowId, field, value) => {
    setMaterials(prev => ({
      ...prev,
      [section]: prev[section].map(r => r.id === rowId ? { ...r, [field]: value } : r)
    }));
  };

  const handleDeleteRow = (section, rowId) => {
    setMaterials(prev => ({
      ...prev,
      [section]: prev[section].filter(r => r.id !== rowId)
    }));
  };

  const handleImageUpload = (section, rowId, e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        handleUpdateRow(section, rowId, 'image', reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const togglePin = () => setIsPinned(!isPinned);
  const toggleLock = () => setIsLocked(!isLocked);

  const handleManualSave = () => {
    setSaveState('saving');
    updateNote(note.id, { title, tag, materials, isPinned, isLocked });
    setTimeout(() => setSaveState('saved'), 500);
    setTimeout(() => setSaveState('idle'), 2000);
  };

  // Calculate Progress
  let totalItems = 0;
  let checkedItems = 0;
  const uncheckedSummary = [];

  const sectionKeys = Object.keys(materials);

  sectionKeys.forEach(sec => {
    const items = materials[sec] || [];
    items.forEach(item => {
      totalItems++;
      if (item.checked) {
        checkedItems++;
      } else if (item.name) {
        uncheckedSummary.push({ name: item.name, quantity: item.quantity, image: item.image });
      }
    });
  });

  const progressPercent = totalItems === 0 ? 0 : Math.round((checkedItems / totalItems) * 100);

  return (
    <div style={{ padding: '2rem', maxWidth: '900px', margin: '0 auto', paddingBottom: '5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Note Title"
          style={{ fontSize: '2rem', fontWeight: 'bold', background: 'transparent', border: 'none', outline: 'none', flex: 1 }}
        />
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', background: 'var(--input-bg)', borderRadius: 'var(--radius-sm)', padding: '0 0.5rem' }}>
            <Hash size={16} color="var(--text-muted)" />
            <input
              type="text"
              value={tag}
              onChange={(e) => setTag(e.target.value)}
              placeholder="Tag (e.g. WuWa)"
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

      <div style={{ marginBottom: '2rem', background: 'rgba(255,255,255,0.05)', borderRadius: 'var(--radius-full)', height: '8px', overflow: 'hidden' }}>
        <div style={{ width: `${progressPercent}%`, height: '100%', background: 'var(--accent-gradient)', transition: 'width 0.3s' }}></div>
      </div>
      <p style={{ textAlign: 'right', fontSize: '0.9rem', marginTop: '-1.5rem', marginBottom: '2rem', color: 'var(--text-muted)' }}>{progressPercent}% Completed</p>

      {/* Add New Section UI */}
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', alignItems: 'center' }}>
        <input
          list="predefined-sections"
          type="text"
          placeholder="New section name..."
          value={newSectionName}
          onChange={(e) => setNewSectionName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleAddSection()}
          style={{ flex: 1 }}
        />
        <datalist id="predefined-sections">
          {PREDEFINED_SECTIONS.map(sec => <option key={sec} value={sec} />)}
        </datalist>
        <button onClick={handleAddSection} className="btn-primary" disabled={!newSectionName.trim() || Object.keys(materials).includes(newSectionName.trim())}>
          <Plus size={18} /> Add Section
        </button>
      </div>

      {sectionKeys.length === 0 && (
        <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)', background: 'rgba(255,255,255,0.02)', borderRadius: 'var(--radius-md)' }}>
          <p>No sections added yet. Please Add a section above to start tracking materials !</p>
        </div>
      )}

      {sectionKeys.map(section => (
        <div key={section} style={{ marginBottom: '2rem' }} className="glass-panel">
          <div style={{ padding: '1rem', borderBottom: '1px solid var(--border-light)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 600 }}>{section}</h3>
              <button
                onClick={() => handleDeleteSection(section)}
                className="btn-icon"
                title="Delete Section"
                style={{ color: 'var(--text-muted)' }}
              >
                <X size={16} />
              </button>
            </div>
            <button onClick={() => handleAddRow(section)} className="btn-secondary" style={{ padding: '0.3rem 0.8rem', fontSize: '0.8rem' }}>
              <Plus size={14} style={{ display: 'inline', marginRight: '4px' }} /> Add Row
            </button>
          </div>
          <div style={{ padding: '1rem' }}>
            {(materials[section] || []).length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No materials added yet.</p>
            ) : (
              (materials[section] || []).map(row => (
                <div key={row.id} style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem', opacity: row.checked ? 0.5 : 1 }}>
                  <input
                    type="checkbox"
                    checked={row.checked}
                    onChange={(e) => handleUpdateRow(section, row.id, 'checked', e.target.checked)}
                  />
                  <div style={{ width: '56px', height: '56px', flexShrink: 0, borderRadius: 'var(--radius-sm)', background: 'rgba(255,255,255,0.1)', overflow: 'hidden', position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {row.image ? (
                      <img src={row.image} alt="Material" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                      <ImageIcon size={20} color="var(--text-muted)" />
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleImageUpload(section, row.id, e)}
                      style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', opacity: 0, cursor: 'pointer' }}
                    />
                  </div>
                  <input
                    type="text"
                    placeholder="Material Name"
                    value={row.name}
                    onChange={(e) => handleUpdateRow(section, row.id, 'name', e.target.value)}
                    style={{ flex: 1 }}
                  />
                  <input
                    type="number"
                    min="1"
                    value={row.quantity}
                    onChange={(e) => handleUpdateRow(section, row.id, 'quantity', parseInt(e.target.value) || 1)}
                    style={{ width: '80px' }}
                  />
                  <button onClick={() => handleDeleteRow(section, row.id)} className="btn-icon" style={{ color: 'var(--accent-danger)' }}>
                    <Trash2 size={16} />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      ))}
      {/* New git commit for branch  */}
      {uncheckedSummary.length > 0 && (
        <div style={{ marginTop: '3rem', padding: '1.5rem', background: 'rgba(139, 92, 246, 0.1)', border: '1px solid var(--accent-primary)', borderRadius: 'var(--radius-md)' }}>
          <h3 style={{ marginBottom: '1rem', color: 'var(--accent-primary)' }}>Total Summary (Remaining)</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '1rem' }}>
            {uncheckedSummary.map((item, idx) => (
              <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', background: 'rgba(0,0,0,0.3)', padding: '0.5rem', borderRadius: 'var(--radius-sm)' }}>
                {item.image && <img src={item.image} alt={item.name} style={{ width: '40px', height: '40px', borderRadius: '4px', objectFit: 'cover', flexShrink: 0 }} />}
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>{item.name || 'Unnamed'}</span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Qty: {item.quantity}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default AdvancedNote;
