import React, { useState } from 'react';
import { motion } from 'framer-motion';

export const ExpandableFloatingButton = ({ onClick, icon: Icon, text, color, disabled, title, size = 30 }) => {
  const [isHovered, setIsHovered] = useState(false);

  // Calculate padding to perfectly center the icon when unexpanded
  // A 60px circle with a 'size' icon needs (60 - size) / 2 padding on left.
  const paddingLeft = (60 - size) / 2;

  return (
    <motion.button
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      whileTap={{ scale: disabled ? 1 : 0.9 }}
      onClick={disabled ? undefined : onClick}
      style={{
        height: '60px',
        minWidth: '60px',
        paddingLeft: paddingLeft,
        paddingRight: paddingLeft, // Symmetric base padding
        borderRadius: '30px',
        background: color || 'var(--accent-gradient)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'flex-start',
        color: 'white',
        boxShadow: disabled ? 'var(--shadow-md)' : 'var(--shadow-glow)',
        border: 'none',
        cursor: disabled ? 'not-allowed' : 'pointer',
        overflow: 'hidden',
        opacity: disabled ? 0.7 : 1,
      }}
    >
      <div style={{ flexShrink: 0, display: 'flex' }}>
        <Icon size={size} />
      </div>
      
      <div
        style={{ 
          maxWidth: isHovered ? '150px' : '0px',
          overflow: 'hidden',
          transition: 'max-width 0.3s ease-out',
          display: 'flex',
          alignItems: 'center'
        }}
      >
        <span
          style={{ 
            display: 'block',
            fontWeight: 600, 
            whiteSpace: 'nowrap',
            fontSize: '1rem',
            color: 'white',
            opacity: isHovered ? 1 : 0,
            paddingLeft: '8px',
            paddingRight: '12px',
            transition: 'opacity 0.25s ease-out',
            transitionDelay: isHovered ? '0.05s' : '0s'
          }}
        >
          {text}
        </span>
      </div>
    </motion.button>
  );
};

export default ExpandableFloatingButton;
