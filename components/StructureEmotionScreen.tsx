
import React, { useState, useContext, useEffect } from 'react';
import { SongContext } from '../context/SongContext';
import { Button, Card, StepHeader, ArrowLeftIcon, ArrowRightIcon } from './ui';
import type { SongStructure, EmotionalPoint } from '../types';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const STRUCTURE_TEMPLATES: Record<SongStructure, string[]> = {
  'Viral Short Form': ['Intro', 'Chorus 1', 'Verse 1', 'Chorus 2', 'Outro'],
  'Standard Pop': ['Intro', 'Verse 1', 'Pre-Chorus 1', 'Chorus 1', 'Verse 2', 'Pre-Chorus 2', 'Chorus 2', 'Bridge', 'Chorus 3', 'Outro'],
  'Folk / Inspirational': ['Intro', 'Verse 1', 'Chorus 1', 'Verse 2', 'Chorus 2', 'Instrumental', 'Bridge', 'Chorus 3', 'Outro'],
  'Lofi / Instrumental': ['Intro', 'Melody A', 'Melody B', 'Melody A', 'Bridge', 'Outro'],
};

const StructureEmotionScreen: React.FC<{ onNext: () => void; onBack: () => void }> = ({ onNext, onBack }) => {
  const context = useContext(SongContext);
  if (!context) throw new Error("useSong must be used within a SongProvider");
  const { songData, setSongData } = context;

  const [structure, setStructure] = useState<SongStructure>(songData.structure);
  const [emotionalCurve, setEmotionalCurve] = useState<EmotionalPoint[]>(songData.emotionalCurve);

  useEffect(() => {
    const parts = STRUCTURE_TEMPLATES[structure];
    const newCurve = parts.map(part => {
        const existingPoint = emotionalCurve.find(p => p.name === part);
        return existingPoint || { name: part, intensity: 50 };
    });
    setEmotionalCurve(newCurve);
  }, [structure]);

  const handleIntensityChange = (index: number, value: number) => {
    const newCurve = [...emotionalCurve];
    newCurve[index].intensity = value;
    setEmotionalCurve(newCurve);
  };

  const handleConfirm = () => {
    setSongData(prev => ({ ...prev, structure, emotionalCurve }));
    onNext();
  };

  return (
    <div className="space-y-8">
      <StepHeader title="Step 3: Structure & Emotional Curve" subtitle="Choose a song structure and map out its emotional journey. This will guide the energy of your lyrics and melody." />
      
      <Card>
        <h3 className="text-xl font-bold mb-4 text-gray-200">Select Structure Template</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {(Object.keys(STRUCTURE_TEMPLATES) as SongStructure[]).map(s => (
            <button
              key={s}
              onClick={() => setStructure(s)}
              className={`p-4 rounded-lg text-center transition-all duration-200 ${structure === s ? 'bg-purple-600 text-white ring-2 ring-purple-400' : 'bg-gray-700 hover:bg-gray-600'}`}>
              {s}
            </button>
          ))}
        </div>
      </Card>
      
      <Card>
        <h3 className="text-xl font-bold mb-4 text-gray-200">Design Emotional Curve</h3>
        <div className="h-72 w-full mb-6">
          <ResponsiveContainer>
            <LineChart data={emotionalCurve} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#4a5568" />
              <XAxis dataKey="name" stroke="#a0aec0" angle={-30} textAnchor="end" height={60} interval={0} fontSize={12} />
              <YAxis domain={[0, 100]} stroke="#a0aec0" />
              <Tooltip contentStyle={{ backgroundColor: '#2d3748', border: '1px solid #4a5568' }} />
              <Legend />
              <Line type="monotone" dataKey="intensity" stroke="#a78bfa" strokeWidth={2} dot={{ r: 4 }} activeDot={{ r: 8 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {emotionalCurve.map((point, index) => (
            <div key={index} className="space-y-1">
              <label className="text-sm font-medium text-gray-400">{point.name}</label>
              <input
                type="range"
                min="0"
                max="100"
                value={point.intensity}
                onChange={(e) => handleIntensityChange(index, parseInt(e.target.value))}
                className="w-full h-2 bg-gray-600 rounded-lg appearance-none cursor-pointer accent-purple-500"
              />
            </div>
          ))}
        </div>
      </Card>

      <div className="flex justify-between items-center mt-8">
        <Button onClick={onBack} variant="secondary"><ArrowLeftIcon className="w-5 h-5"/><span>Back</span></Button>
        <Button onClick={handleConfirm}><ArrowRightIcon className="w-5 h-5"/><span>Next: Lyric Assistant</span></Button>
      </div>
    </div>
  );
};

export default StructureEmotionScreen;
