
import React, { useState, useContext, useEffect, useCallback } from 'react';
import { SongContext } from '../context/SongContext';
import { generateMelodyIdeas, generateViralMomentIdeas } from '../services/geminiService';
import { Button, Card, StepHeader, LoadingSpinner, ArrowLeftIcon, ArrowRightIcon } from './ui';

const MelodyViralScreen: React.FC<{ onNext: () => void; onBack: () => void }> = ({ onNext, onBack }) => {
  const context = useContext(SongContext);
  if (!context) throw new Error("useSong must be used within a SongProvider");
  const { songData, setSongData } = context;

  const [melodyIdeas, setMelodyIdeas] = useState('');
  const [viralMoment, setViralMoment] = useState(songData.viralMoment);
  const [loadingMelody, setLoadingMelody] = useState(false);
  const [loadingViral, setLoadingViral] = useState(false);

  const fetchMelodyIdeas = useCallback(async () => {
    setLoadingMelody(true);
    const ideas = await generateMelodyIdeas(songData);
    setMelodyIdeas(ideas);
    setLoadingMelody(false);
  }, [songData]);

  useEffect(() => {
    fetchMelodyIdeas();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleGenerateViral = async () => {
    setLoadingViral(true);
    const ideas = await generateViralMomentIdeas(songData);
    setViralMoment(ideas);
    setLoadingViral(false);
  };
  
  const handleConfirm = () => {
    setSongData(prev => ({ ...prev, melody: melodyIdeas, viralMoment: viralMoment }));
    onNext();
  };

  return (
    <div className="space-y-8">
      <StepHeader title="Step 5: Melody & Viral Moment" subtitle="Let's shape the sound and find the most shareable part of your song." />

      <Card>
        <h3 className="text-xl font-bold mb-4 text-gray-200">Melody Pattern Helper</h3>
        {loadingMelody ? <LoadingSpinner /> : <p className="text-gray-300 whitespace-pre-wrap">{melodyIdeas}</p>}
      </Card>

      <Card>
        <h3 className="text-xl font-bold mb-4 text-gray-200">Viral Moment Designer</h3>
        <p className="text-gray-400 mb-4">Define the 15-20 second "viral moment" of your song. What's the punchline, the drop, the most memorable part?</p>
        <div className="flex justify-center mb-4">
            <Button onClick={handleGenerateViral} disabled={loadingViral}>
                {loadingViral ? "Generating Ideas..." : "Suggest Viral Moment Ideas"}
            </Button>
        </div>
        {loadingViral && <LoadingSpinner />}
        <textarea
            value={viralMoment}
            onChange={e => setViralMoment(e.target.value)}
            placeholder="Describe the viral moment here, or use the generator above..."
            className="w-full h-32 p-4 bg-gray-900 border border-gray-700 rounded-lg focus:ring-2 focus:ring-purple-500 focus:outline-none resize-none"
        />
      </Card>
      
      <div className="flex justify-between items-center mt-8">
        <Button onClick={onBack} variant="secondary"><ArrowLeftIcon className="w-5 h-5"/><span>Back</span></Button>
        <Button onClick={handleConfirm}><ArrowRightIcon className="w-5 h-5"/><span>Next: Export Center</span></Button>
      </div>
    </div>
  );
};

export default MelodyViralScreen;
