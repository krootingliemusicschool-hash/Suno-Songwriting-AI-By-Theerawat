
import React, { useState, useMemo } from 'react';
import { SongContext } from './context/SongContext';
import type { SongData } from './types';
import WelcomeScreen from './components/WelcomeScreen';
import SongIdeaWizard from './components/SongIdeaWizard';
import HookGenerator from './components/HookGenerator';
import StructureEmotionScreen from './components/StructureEmotionScreen';
import LyricAssistant from './components/LyricAssistant';
import MelodyViralScreen from './components/MelodyViralScreen';
import ExportCenter from './components/ExportCenter';
import { MusicNoteIcon, SunIcon } from './components/ui';

const App: React.FC = () => {
  const [currentStep, setCurrentStep] = useState(0);
  const [songData, setSongData] = useState<SongData>({
    concept: '',
    hooks: [],
    selectedHook: null,
    structure: 'Standard Pop',
    emotionalCurve: [],
    lyrics: { intro: '', verse1: '', prechorus1: '', chorus1: '', verse2: '', prechorus2: '', chorus2: '', bridge: '', outro: ''},
    melody: '',
    viralMoment: '',
    style: 'Pop',
  });

  const songContextValue = useMemo(() => ({ songData, setSongData }), [songData]);

  const resetState = () => {
    setSongData({
      concept: '',
      hooks: [],
      selectedHook: null,
      structure: 'Standard Pop',
      emotionalCurve: [],
      lyrics: { intro: '', verse1: '', prechorus1: '', chorus1: '', verse2: '', prechorus2: '', chorus2: '', bridge: '', outro: ''},
      melody: '',
      viralMoment: '',
      style: 'Pop',
    });
    setCurrentStep(1);
  };
  
  const renderStep = () => {
    switch (currentStep) {
      case 0:
        return <WelcomeScreen onStart={() => setCurrentStep(1)} />;
      case 1:
        return <SongIdeaWizard onNext={() => setCurrentStep(2)} />;
      case 2:
        return <HookGenerator onNext={() => setCurrentStep(3)} onBack={() => setCurrentStep(1)} />;
      case 3:
        return <StructureEmotionScreen onNext={() => setCurrentStep(4)} onBack={() => setCurrentStep(2)} />;
      case 4:
        return <LyricAssistant onNext={() => setCurrentStep(5)} onBack={() => setCurrentStep(3)} />;
      case 5:
        return <MelodyViralScreen onNext={() => setCurrentStep(6)} onBack={() => setCurrentStep(4)} />;
      case 6:
        return <ExportCenter onBack={() => setCurrentStep(5)} onStartNew={resetState} />;
      default:
        return <WelcomeScreen onStart={() => setCurrentStep(1)} />;
    }
  };

  return (
    <SongContext.Provider value={songContextValue}>
      <div className="min-h-screen bg-gradient-to-br from-gray-900 to-slate-800 text-white p-4 sm:p-6 lg:p-8">
        <header className="flex justify-between items-center mb-6">
          <div className="flex items-center space-x-3">
            <div className="bg-purple-600 p-2 rounded-lg">
              <SunIcon />
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-500">
              Suno Songwriting AI
            </h1>
          </div>
           {currentStep > 0 && (
             <button onClick={() => setCurrentStep(0)} className="text-sm text-gray-400 hover:text-white transition-colors">
               Back to Home
            </button>
           )}
        </header>
        <main className="max-w-5xl mx-auto">
          {renderStep()}
        </main>
      </div>
    </SongContext.Provider>
  );
};

export default App;
