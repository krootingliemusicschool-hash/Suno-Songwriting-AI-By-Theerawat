
import React from 'react';
import { Button, MusicNoteIcon } from './ui';

interface WelcomeScreenProps {
  onStart: () => void;
}

const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onStart }) => {
  return (
    <div className="text-center flex flex-col items-center justify-center min-h-[70vh]">
      <div className="bg-purple-600/20 p-6 rounded-full mb-6 animate-pulse">
        <MusicNoteIcon />
      </div>
      <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold mb-4 text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-500">
        Welcome to the Songwriting Assistant
      </h1>
      <p className="text-lg text-gray-400 max-w-2xl mx-auto mb-8">
        Turn your ideas into viral hits. Our AI will guide you through the professional songwriting process, from concept to a complete prompt for Suno AI.
      </p>
      <Button onClick={onStart}>
        <span>Start New Song</span>
      </Button>
    </div>
  );
};

export default WelcomeScreen;
