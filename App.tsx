
import React, { useState, useCallback } from 'react';
import Recorder from './components/Recorder';
import RecordingList from './components/RecordingList';
import { Recording } from './types';
import { addRecording } from './services/db';

const App: React.FC = () => {
  const [recordings, setRecordings] = useState<Recording[]>([]);
  const [_, setUpdateToken] = useState(0); // Used to force re-render of list

  const handleRecordingComplete = useCallback(async (recording: Omit<Recording, 'id'>) => {
    try {
      await addRecording(recording);
      setUpdateToken(token => token + 1); // Trigger refresh in RecordingList
    } catch (error) {
      console.error("Failed to save recording:", error);
      alert("Error: Could not save recording to the database.");
    }
  }, []);

  return (
    <div className="min-h-screen bg-brand-primary flex flex-col items-center justify-center p-4 font-sans">
      <div className="w-full max-w-2xl mx-auto space-y-8">
        <header className="text-center">
          <h1 className="text-4xl font-bold text-brand-light mb-2">Bit Voice Recorder</h1>
          <p className="text-brand-text">Record, manage, and play back your audio with ease.</p>
        </header>
        
        <main className="bg-brand-secondary rounded-lg shadow-lg p-6">
          <Recorder onRecordingComplete={handleRecordingComplete} />
        </main>
        
        <section className="bg-brand-secondary rounded-lg shadow-lg p-6">
          <RecordingList key={_} />
        </section>
      </div>
       <footer className="w-full max-w-2xl mx-auto text-center mt-8 text-sm text-gray-500">
        <p>Built with React, TypeScript, and Tailwind CSS. All data is stored locally in your browser.</p>
      </footer>
    </div>
  );
};

export default App;
