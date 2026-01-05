
import React from 'react';

const Controls: React.FC = () => {
  return (
    <div className="absolute bottom-8 left-0 right-0 flex justify-around px-8 pointer-events-none md:hidden">
      <div className="w-20 h-20 rounded-full bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-white font-bold pointer-events-auto">
        JUMP
      </div>
      <div className="w-20 h-20 rounded-full bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-white font-bold pointer-events-auto">
        DUCK
      </div>
    </div>
  );
};

export default Controls;
