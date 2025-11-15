
import React, { useContext, useState } from 'react';
import { SongContext } from '../context/SongContext';
import { generateSunoPrompt, generateCoverArt } from '../services/geminiService';
import { Button, Card, StepHeader, LoadingSpinner, ArrowLeftIcon } from './ui';

const ExportCenter: React.FC<{ onBack: () => void; onStartNew: () => void }> = ({ onBack, onStartNew }) => {
  const context = useContext(SongContext);
  if (!context) throw new Error("useSong must be used within a SongProvider");
  const { songData } = context;

  const [sunoPrompt, setSunoPrompt] = useState('');
  const [copied, setCopied] = useState(false);
  const [coverArt, setCoverArt] = useState('');
  const [loadingArt, setLoadingArt] = useState(false);

  React.useEffect(() => {
    setSunoPrompt(generateSunoPrompt(songData));
  }, [songData]);

  const handleCopy = () => {
    navigator.clipboard.writeText(sunoPrompt);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  
  const handleDownload = () => {
      const element = document.createElement("a");
      const file = new Blob([sunoPrompt], {type: 'text/plain'});
      element.href = URL.createObjectURL(file);
      element.download = `${songData.selectedHook?.hookText || 'suno-prompt'}.txt`;
      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);
  };

  const handleGenerateArt = async () => {
    setLoadingArt(true);
    setCoverArt('');
    const artUrl = await generateCoverArt(songData.concept);
    setCoverArt(artUrl);
    setLoadingArt(false);
  }

  return (
    <div className="space-y-8">
      <StepHeader title="Step 6: Export Center" subtitle="Your masterpiece is ready! Copy the generated prompt to use in Suno AI, download it, or generate some cover art." />
      
      <div className="grid md:grid-cols-2 gap-8">
        <Card>
            <h3 className="text-xl font-bold mb-4 text-gray-200">Suno AI Prompt</h3>
            <textarea
                readOnly
                value={sunoPrompt}
                className="w-full h-96 p-4 bg-gray-900 border border-gray-700 rounded-lg focus:ring-2 focus:ring-purple-500 focus:outline-none resize-none"
            />
            <div className="mt-4 flex flex-col sm:flex-row gap-4">
                <Button onClick={handleCopy} className="w-full">{copied ? 'Copied!' : 'Copy Suno AI Prompt'}</Button>
                <Button onClick={handleDownload} variant="secondary" className="w-full">Download as Text</Button>
            </div>
        </Card>
        <div className="space-y-8">
            <Card>
                <h3 className="text-xl font-bold mb-4 text-gray-200">Generate Cover Art</h3>
                {loadingArt && <LoadingSpinner />}
                {coverArt && <img src={coverArt} alt="AI generated cover art" className="rounded-lg w-full aspect-square object-cover" />}
                {!coverArt && !loadingArt && (
                    <div className="w-full aspect-square bg-gray-700 rounded-lg flex items-center justify-center">
                        <p className="text-gray-400">Art will appear here</p>
                    </div>
                )}
                <Button onClick={handleGenerateArt} disabled={loadingArt} className="w-full mt-4">
                    {loadingArt ? 'Generating...' : 'Generate with Gemini'}
                </Button>
            </Card>
             <Card>
                <h3 className="text-xl font-bold mb-4 text-gray-200">Finished?</h3>
                 <Button onClick={onStartNew} variant="secondary" className="w-full">Start a New Song</Button>
             </Card>
        </div>
      </div>
      
      <div className="flex justify-start items-center mt-8">
        <Button onClick={onBack} variant="secondary"><ArrowLeftIcon className="w-5 h-5"/><span>Back to Melody/Viral</span></Button>
      </div>
    </div>
  );
};

export default ExportCenter;
