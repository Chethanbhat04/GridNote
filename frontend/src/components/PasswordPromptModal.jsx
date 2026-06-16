import React, { useState } from 'react';
import { useNotes } from '../store/NoteContext';
import { X, Lock, Key } from 'lucide-react';

const PasswordPromptModal = ({ onClose, onSuccess }) => {
  const { checkPassword, hasMasterPassword } = useNotes();
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!hasMasterPassword) {
      setError('No master password set. Please set it in Settings.');
      return;
    }

    setLoading(true);
    setError('');
    
    const success = await checkPassword(password);
    if (success) {
      onSuccess();
    } else {
      setError('Incorrect password');
      setLoading(false);
    }
  };

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.7)', backdropFilter: 'blur(5px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      zIndex: 1000
    }}>
      <div className="glass-panel" style={{
        width: '100%', maxWidth: '400px', padding: '2rem',
        borderRadius: 'var(--radius-lg)', position: 'relative'
      }}>
        <button onClick={onClose} className="btn-icon" style={{ position: 'absolute', top: '1rem', right: '1rem' }}>
          <X size={20} />
        </button>

        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{ display: 'inline-flex', padding: '1rem', background: 'rgba(255,255,255,0.05)', borderRadius: '50%', marginBottom: '1rem' }}>
            <Lock size={32} color="var(--accent-primary)" />
          </div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 600, marginBottom: '0.5rem' }}>Enter Password</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>This note is locked. Please enter your master password to unlock.</p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ position: 'relative' }}>
            <Key size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              type="password"
              placeholder="Master Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={{ width: '100%', paddingLeft: '2.5rem' }}
              autoFocus
            />
          </div>
          
          {error && <p style={{ color: 'var(--accent-danger)', fontSize: '0.85rem', textAlign: 'center' }}>{error}</p>}
          
          <button type="submit" className="btn-primary" disabled={loading || !password}>
            {loading ? 'Verifying...' : 'Unlock Note'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default PasswordPromptModal;
