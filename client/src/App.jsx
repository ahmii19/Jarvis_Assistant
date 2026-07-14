import React from 'react';
import Particles from './components/ui/Particles';
import VoiceHome from './components/voice/VoiceHome';

const App = () => {
  return (
    <div className="h-screen w-screen overflow-hidden" style={{ background: 'var(--bg-primary)' }}>
      <Particles />
      <VoiceHome />
    </div>
  );
};

export default App;
