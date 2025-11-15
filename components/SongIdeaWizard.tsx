
import React, { useState, useContext } from 'react';
import { SongContext } from '../context/SongContext';
import { generateSongConcept } from '../services/geminiService';
import { Button, Card, LoadingSpinner, StepHeader, ArrowRightIcon } from './ui';

interface SongIdeaWizardProps {
  onNext: () => void;
}

const OPTIONS = {
    audience: ['Teenagers', 'Workers', 'Broken Hearts', 'Fighters', 'Students', 'Parents'],
    mood: ['Happy', 'Sad', 'Motivational', 'Romantic', 'Nostalgic', 'Angry'],
    situation: ['Love Story', 'Heartbreak', 'Homesick', 'Life Struggle', 'Celebration', 'Overcoming an obstacle'],
    platform: ['TikTok', 'YouTube', 'Spotify', 'Live Performance', 'Movie Soundtrack']
};

const OptionCard: React.FC<{ label: string, isSelected: boolean, onClick: () => void }> = ({ label, isSelected, onClick }) => (
    <button onClick={onClick} className={`p-4 rounded-lg text-center transition-all duration-200 w-full h-full text-sm sm:text-base
        ${isSelected ? 'bg-purple-600 text-white ring-2 ring-purple-400 scale-105' : 'bg-gray-700 hover:bg-gray-600'}`}>
        {label}
    </button>
);


const SongIdeaWizard: React.FC<SongIdeaWizardProps> = ({ onNext }) => {
  const context = useContext(SongContext);
  if (!context) throw new Error("useSong must be used within a SongProvider");
  const { setSongData } = context;

  const [audience, setAudience] = useState('');
  const [mood, setMood] = useState('');
  const [situation, setSituation] = useState('');
  const [platform, setPlatform] = useState('');
  const [concept, setConcept] = useState('');
  const [loading, setLoading] = useState(false);

  const canGenerate = audience && mood && situation && platform;

  const handleGenerate = async () => {
    if (!canGenerate) return;
    setLoading(true);
    const generatedConcept = await generateSongConcept(audience, mood, situation, platform);
    setConcept(generatedConcept);
    setSongData(prev => ({ ...prev, concept: generatedConcept }));
    setLoading(false);
  };

  return (
    <div className="space-y-8">
      <StepHeader title="Step 1: Song Idea Wizard" subtitle="Let's craft the core concept of your song. Select one option from each category to get started." />
      
      <div className="space-y-6">
        {(Object.keys(OPTIONS) as (keyof typeof OPTIONS)[]).map(key => (
          <div key={key}>
            <h3 className="text-lg font-semibold mb-3 capitalize text-gray-300">{key}</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
              {OPTIONS[key].map(option => (
                <OptionCard 
                  key={option} 
                  label={option} 
                  isSelected={eval(key) === option} 
                  onClick={() => eval(`set${key.charAt(0).toUpperCase() + key.slice(1)}('${option}')`)} 
                />
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="flex justify-center">
        <Button onClick={handleGenerate} disabled={!canGenerate || loading}>
          {loading ? 'Generating...' : 'Generate Idea'}
        </Button>
      </div>

      {loading && <LoadingSpinner />}

      {concept && !loading && (
        <Card className="text-center animate-fade-in">
          <h3 className="text-xl font-bold mb-2 text-purple-400">Your Song Concept:</h3>
          <p className="text-lg text-gray-200">{concept}</p>
          <Button onClick={onNext} className="mt-6 mx-auto">
            <span>Next: Hook Generator</span>
            <ArrowRightIcon className="w-5 h-5"/>
          </Button>
        </Card>
      )}
    </div>
  );
};

export default SongIdeaWizard;
