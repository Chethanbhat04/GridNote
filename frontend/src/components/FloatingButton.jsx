import React from 'react';
import { Plus } from 'lucide-react';
import ExpandableFloatingButton from './ExpandableFloatingButton';

export const FloatingButton = ({ onClick }) => {
  return (
    <div style={{ position: 'fixed', bottom: '4rem', right: '2rem', zIndex: 10 }}>
      <ExpandableFloatingButton
        onClick={onClick}
        icon={Plus}
        text="New Note"
        title="New Note"
        size={30}
      />
    </div>
  );
};

export default FloatingButton;
