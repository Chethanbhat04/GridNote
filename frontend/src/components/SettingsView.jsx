import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { Lock, Settings, Info, Moon, Sun, Check, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNotes } from '../store/NoteContext';

const SettingsView = () => {
  const { hasMasterPassword, setPassword, verifyPassword, theme, setTheme, activePalette, setActivePalette } = useNotes();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [step, setStep] = useState(hasMasterPassword ? 'verify' : 'set');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const openModal = () => {
    setError('');
    setSuccess('');
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setStep(hasMasterPassword ? 'verify' : 'set');
    setIsModalOpen(true);
  };

  const handleVerify = async () => {
    setError(''); setSuccess('');
    const isValid = await verifyPassword(currentPassword);
    if (isValid) {
      setStep('set');
      setCurrentPassword('');
    } else {
      setError('Incorrect current password.');
    }
  };

  const handleSet = async () => {
    setError(''); setSuccess('');
    if (!newPassword) {
      setError('Password cannot be empty.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    const success = await setPassword(newPassword);
    if (success) {
      setSuccess('Master password updated successfully!');
      setNewPassword('');
      setConfirmPassword('');
      setIsModalOpen(false);
      if (hasMasterPassword) setStep('verify'); // Reset after changing
    } else {
      setError('Failed to set password.');
    }
  };

  return (
    <div style={{ padding: '3rem', maxWidth: '800px', margin: '0 auto' }}>
      <h1 className="text-gradient" style={{ fontSize: '2.5rem', fontWeight: 700, marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <Settings size={36} color="var(--accent-primary)" /> Settings
      </h1>

      <div style={{ display: 'grid', gap: '2rem' }}>
        {/* Security Section */}
        <section className="glass-panel" style={{ padding: '2rem', borderRadius: 'var(--radius-md)' }}>
          <h2 style={{ fontSize: '1.5rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
            <Lock size={24} color="var(--accent-primary)" /> Security
          </h2>
          
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
            {hasMasterPassword ? 'Your notes are protected with a master password.' : 'Set a master password to lock and unlock secure notes.'}
          </p>

          {success && <div style={{ color: 'var(--accent-success)', marginBottom: '1rem', fontSize: '0.9rem' }}>{success}</div>}
          
          <button className="btn-primary" onClick={openModal}>
            {hasMasterPassword ? 'Change Password' : 'Set Password'}
          </button>
        </section>

        {/* Theme Section */}
        <section className="glass-panel" style={{ padding: '2rem', borderRadius: 'var(--radius-md)' }}>
          <h2 style={{ fontSize: '1.5rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
            {theme === 'dark' ? <Moon size={24} color="var(--accent-primary)" /> : <Sun size={24} color="var(--accent-primary)" />} 
            Theme & Palettes
          </h2>
          
          <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
            <button 
              className={theme === 'dark' ? 'btn-primary' : 'btn-secondary'}
              onClick={() => setTheme('dark')}
              style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flex: 1, justifyContent: 'center' }}
            >
              <Moon size={18} /> Dark Mode
            </button>
            <button 
              className={theme === 'light' ? 'btn-primary' : 'btn-secondary'}
              onClick={() => setTheme('light')}
              style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flex: 1, justifyContent: 'center' }}
            >
              <Sun size={18} /> Light Mode
            </button>
          </div>

          <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem', color: 'var(--text-secondary)' }}>
            {theme === 'dark' ? 'Dark Palettes' : 'Light Palettes'}
          </h3>
          
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            <div onClick={() => setActivePalette('purple')} style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'linear-gradient(135deg, #8B5CF6, #3B82F6)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', border: activePalette === 'purple' || (activePalette === 'default' && theme === 'dark') ? '3px solid var(--text-primary)' : '3px solid transparent' }}>
              {(activePalette === 'purple' || (activePalette === 'default' && theme === 'dark')) && <Check size={20} color="white" />}
            </div>
            <div onClick={() => setActivePalette('blue')} style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'linear-gradient(135deg, #3B82F6, #06B6D4)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', border: activePalette === 'blue' ? '3px solid var(--text-primary)' : '3px solid transparent' }}>
              {activePalette === 'blue' && <Check size={20} color="white" />}
            </div>
            <div onClick={() => setActivePalette('green')} style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'linear-gradient(135deg, #10B981, #06B6D4)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', border: activePalette === 'green' ? '3px solid var(--text-primary)' : '3px solid transparent' }}>
              {activePalette === 'green' && <Check size={20} color="white" />}
            </div>
            <div onClick={() => setActivePalette('red')} style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'linear-gradient(135deg, #EF4444, #F59E0B)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', border: activePalette === 'red' ? '3px solid var(--text-primary)' : '3px solid transparent' }}>
              {activePalette === 'red' && <Check size={20} color="white" />}
            </div>
            <div onClick={() => setActivePalette('orange')} style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'linear-gradient(135deg, #F97316, #FBBF24)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', border: activePalette === 'orange' || (activePalette === 'default' && theme === 'light') ? '3px solid var(--text-primary)' : '3px solid transparent' }}>
              {(activePalette === 'orange' || (activePalette === 'default' && theme === 'light')) && <Check size={20} color="white" />}
            </div>
            <div onClick={() => setActivePalette('pink')} style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'linear-gradient(135deg, #EC4899, #8B5CF6)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', border: activePalette === 'pink' ? '3px solid var(--text-primary)' : '3px solid transparent' }}>
              {activePalette === 'pink' && <Check size={20} color="white" />}
            </div>
          </div>
        </section>

        {/* About Section */}
        <section className="glass-panel" style={{ padding: '2rem', borderRadius: 'var(--radius-md)' }}>
          <h2 style={{ fontSize: '1.5rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
            <Info size={24} color="var(--accent-primary)" /> About
          </h2>
          <div style={{ color: 'var(--text-muted)' }}>
            <p style={{ marginBottom: '0.5rem' }}><strong style={{ color: 'var(--text-primary)' }}>Application:</strong> GamePad Smart Notepad</p>
            <p style={{ marginBottom: '0.5rem' }}><strong style={{ color: 'var(--text-primary)' }}>Version:</strong> 2.0.0</p>
            <p style={{ marginBottom: '0.5rem' }}><strong style={{ color: 'var(--text-primary)' }}>Developer:</strong> Chethan</p>
          </div>
        </section>
      </div>

      {createPortal(
        <AnimatePresence>
          {isModalOpen && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              style={{
                position: 'fixed',
                top: 0, left: 0, width: '100vw', height: '100vh',
                backgroundColor: 'var(--modal-overlay)',
                backdropFilter: 'blur(4px)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 9999
              }}
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.15 }}
                className="glass-panel"
                style={{
                  width: '400px',
                  padding: '2rem',
                  borderRadius: 'var(--radius-lg)',
                  position: 'relative'
                }}
              >
                <button 
                  onClick={() => setIsModalOpen(false)}
                  className="btn-icon"
                  style={{ position: 'absolute', top: '1rem', right: '1rem' }}
                >
                  <X size={20} />
                </button>
                
                <h2 style={{ marginBottom: '1.5rem', textAlign: 'center' }}>
                  {step === 'verify' ? 'Verify Password' : (hasMasterPassword ? 'Change Password' : 'Set Password')}
                </h2>

                {error && <div style={{ color: 'var(--accent-danger)', marginBottom: '1rem', fontSize: '0.9rem', textAlign: 'center' }}>{error}</div>}

                {step === 'verify' && (
                  <form onSubmit={(e) => { e.preventDefault(); handleVerify(); }}>
                    <p style={{ color: 'var(--text-muted)', marginBottom: '1rem', textAlign: 'center' }}>Enter your current master password.</p>
                    <input 
                      type="password" 
                      placeholder="Current Password"
                      value={currentPassword}
                      onChange={e => setCurrentPassword(e.target.value.replace(/\s/g, ''))}
                      style={{ width: '100%', marginBottom: '1rem' }}
                      autoFocus
                    />
                    <button type="submit" className="btn-primary" style={{ width: '100%' }}>Verify</button>
                  </form>
                )}

                {step === 'set' && (
                  <form onSubmit={(e) => { e.preventDefault(); handleSet(); }}>
                    <p style={{ color: 'var(--text-muted)', marginBottom: '1rem', textAlign: 'center' }}>
                      {hasMasterPassword ? 'Enter a new master password.' : 'Enter a strong master password.'}
                    </p>
                    <input 
                      type="password" 
                      placeholder="New Password"
                      value={newPassword}
                      onChange={e => setNewPassword(e.target.value.replace(/\s/g, ''))}
                      style={{ width: '100%', marginBottom: '1rem' }}
                      autoFocus
                    />
                    <input 
                      type="password" 
                      placeholder="Confirm New Password"
                      value={confirmPassword}
                      onChange={e => setConfirmPassword(e.target.value.replace(/\s/g, ''))}
                      style={{ width: '100%', marginBottom: '1rem' }}
                    />
                    <button type="submit" className="btn-primary" style={{ width: '100%' }}>Save Password</button>
                  </form>
                )}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body
      )}
    </div>
  );
};

export default SettingsView;
