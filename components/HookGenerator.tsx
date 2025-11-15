
import React, { useState, useContext, useEffect, useCallback } from 'react';
import { SongContext } from '../context/SongContext';
import { generateHooks } from '../services/geminiService';
import type { Hook } from '../types';
import { Button, Card, LoadingSpinner, StepHeader, ArrowLeftIcon, ArrowRightIcon, RefreshCwIcon } from './ui';

interface HookGeneratorProps {
  onNext: () => void;
  onBack: () => void;
}

const HookCard: React.FC<{ hook: Hook; onSelect: () => void; isSelected: boolean; }> = ({ hook, onSelect, isSelected }) => (
    <Card className={`cursor-pointer transition-all duration-300 ${isSelected ? 'ring-2 ring-purple-500 bg-gray-700' : 'hover:bg-gray-700/80'}`} onClick={onSelect}>
        <p className="text-lg font-semibold text-gray-100 mb-2">"{hook.hookText}"</p>
        <div className="flex items-center space-x-3">
            <div className="w-full bg-gray-600 rounded-full h-2.5">
                <div className="bg-gradient-to-r from-purple-500 to-pink-500 h-2.5 rounded-full" style={{ width: `${hook.hookScore}%` }}></div>
            </div>
            <span className="font-bold text-purple-400">{hook.hookScore}</span>
        </div>
        <p className="text-sm text-gray-400 mt-2">{hook.justification}</p>
    </Card>
);

const HookGenerator: React.FC<HookGeneratorProps> = ({ onNext, onBack }) => {
  const context = useContext(SongContext);
  if (!context) throw new Error("useSong must be used within a SongProvider");
  const { songData, setSongData } = context;

  const [loading, setLoading] = useState(false);
  const [selectedHook, setSelectedHook] = useState<Hook | null>(songData.selectedHook);

  const fetchHooks = useCallback(async () => {
    if (!songData.concept) return;
    setLoading(true);
    setSelectedHook(null);
    const generatedHooks = await generateHooks(songData.concept);
    setSongData(prev => ({ ...prev, hooks: generatedHooks, selectedHook: null }));
    setLoading(false);
  }, [songData.concept, setSongData]);
  
  useEffect(() => {
    if (songData.hooks.length === 0) {
      fetchHooks();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSelectHook = (hook: Hook) => {
    setSelectedHook(hook);
    setSongData(prev => ({ ...prev, selectedHook: hook }));
  };

  return (
    <div className="space-y-8">
      <StepHeader title="Step 2: Hook Generator" subtitle="A great song needs a great hook. Here are some AI-generated ideas based on your concept. Pick your favorite!" />
      
      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="space-y-4">
          {songData.hooks.map((hook, index) => (
            <HookCard 
              key={index} 
              hook={hook} 
              onSelect={() => handleSelectHook(hook)} 
              isSelected={selectedHook?.hookText === hook.hookText} 
            />
          ))}
        </div>
      )}
      
      <div className="flex flex-col sm:flex-row justify-between items-center space-y-4 sm:space-y-0 sm:space-x-4 mt-8">
        <Button onClick={onBack} variant="secondary">
            <ArrowLeftIcon className="w-5 h-5"/>
            <span>Back</span>
        </Button>
        <Button onClick={fetchHooks} disabled={loading} variant="ghost">
            <RefreshCwIcon className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`}/>
            <span>Regenerate</span>
        </Button>
        <Button onClick={onNext} disabled={!selectedHook}>
            <span>Next: Structure & Emotion</span>
            <ArrowRightIcon className="w-5 h-5"/>
        </Button>
      </div>
    </div>
  );
};

export default HookGenerator;
