
import React, { useState, useContext, useEffect } from 'react';
import { SongContext } from '../context/SongContext';
import { generateLyricsForPart } from '../services/geminiService';
import type { Lyrics } from '../types';
import { Button, Card, StepHeader, ArrowLeftIcon, ArrowRightIcon, LoadingSpinner } from './ui';

const LyricAssistant: React.FC<{ onNext: () => void; onBack: () => void }> = ({ onNext, onBack }) => {
    const context = useContext(SongContext);
    if (!context) throw new Error("useSong must be used within a SongProvider");
    const { songData, setSongData } = context;

    const [lyrics, setLyrics] = useState<Lyrics>(songData.lyrics);
    const [activeTab, setActiveTab] = useState('verse1');
    const [loadingPart, setLoadingPart] = useState<string | null>(null);
    const [structureParts, setStructureParts] = useState<string[]>([]);
    
    useEffect(() => {
        const parts = songData.emotionalCurve.map(p => p.name.toLowerCase().replace(/ /g, ''));
        const uniqueParts = [...new Set(parts)];
        setStructureParts(uniqueParts);
        if(uniqueParts.length > 0 && !uniqueParts.includes(activeTab)){
            setActiveTab(uniqueParts[0]);
        }
    }, [songData.emotionalCurve, activeTab]);

    const handleLyricChange = (part: string, value: string) => {
        setLyrics(prev => ({ ...prev, [part]: value }));
    };
    
    const handleGenerateLyrics = async (part: string) => {
        setLoadingPart(part);
        const generatedLyrics = await generateLyricsForPart(part, { ...songData, lyrics });
        handleLyricChange(part, generatedLyrics);
        setLoadingPart(null);
    };

    const handleConfirm = () => {
        setSongData(prev => ({ ...prev, lyrics }));
        onNext();
    };

    return (
        <div className="space-y-8">
            <StepHeader title="Step 4: Lyric Assistant" subtitle="Time to write! Use the AI to generate lyrics for each section, or write your own and ask for improvements." />

            <Card className="flex flex-col md:flex-row gap-6">
                <div className="md:w-1/4 flex md:flex-col flex-wrap gap-2">
                    {structureParts.map(part => (
                        <button
                            key={part}
                            onClick={() => setActiveTab(part)}
                            className={`w-full text-left p-3 rounded-md transition-colors text-sm sm:text-base ${activeTab === part ? 'bg-purple-600 text-white' : 'bg-gray-700 hover:bg-gray-600'}`}
                        >
                            {part.replace(/(\d)/, ' $1').replace(/([a-z])([A-Z])/g, '$1 $2').replace('prechorus', 'Pre-Chorus').replace('chorus', 'Chorus').replace('verse', 'Verse').replace('intro', 'Intro').replace('outro', 'Outro').replace('bridge', 'Bridge')}
                        </button>
                    ))}
                </div>
                <div className="md:w-3/4">
                    <textarea
                        value={lyrics[activeTab]}
                        onChange={e => handleLyricChange(activeTab, e.target.value)}
                        placeholder={`Lyrics for ${activeTab}...`}
                        className="w-full h-64 p-4 bg-gray-900 border border-gray-700 rounded-lg focus:ring-2 focus:ring-purple-500 focus:outline-none resize-none"
                    />
                    <div className="mt-4 flex justify-end">
                        <Button onClick={() => handleGenerateLyrics(activeTab)} disabled={!!loadingPart}>
                            {loadingPart === activeTab ? 'Generating...' : `Generate ${activeTab.replace(/(\d)/, ' $1').replace('chorus', 'Chorus')}`}
                        </Button>
                    </div>
                     {loadingPart === activeTab && <LoadingSpinner />}
                </div>
            </Card>

            <div className="flex justify-between items-center mt-8">
                <Button onClick={onBack} variant="secondary"><ArrowLeftIcon className="w-5 h-5"/><span>Back</span></Button>
                <Button onClick={handleConfirm}><ArrowRightIcon className="w-5 h-5"/><span>Next: Melody & Viral Moment</span></Button>
            </div>
        </div>
    );
};

export default LyricAssistant;
