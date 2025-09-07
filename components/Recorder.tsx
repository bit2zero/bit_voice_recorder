
import React, { useState, useRef, useCallback } from 'react';
import { useRecorder } from '../hooks/useRecorder';
import { Recording } from '../types';
import { RecordIcon, StopIcon } from './icons/RecorderIcons';

interface RecorderProps {
  onRecordingComplete: (recording: Omit<Recording, 'id'>) => void;
}

const formatTime = (seconds: number): string => {
  const h = Math.floor(seconds / 3600).toString().padStart(2, '0');
  const m = Math.floor((seconds % 3600) / 60).toString().padStart(2, '0');
  const s = Math.floor(seconds % 60).toString().padStart(2, '0');
  return `${h}:${m}:${s}`;
};

const Recorder: React.FC<RecorderProps> = ({ onRecordingComplete }) => {
  const visualizerCanvasRef = useRef<HTMLCanvasElement>(null);
  const { isRecording, recordingTime, startRecording, stopRecording, resetRecorder } = useRecorder(visualizerCanvasRef);
  const [isSaving, setIsSaving] = useState(false);

  const handleToggleRecording = async () => {
    if (isRecording) {
      setIsSaving(true);
      const blob = await stopRecording();
      if (blob) {
        const defaultName = `Recording ${new Date().toLocaleString()}`;
        const recordingData: Omit<Recording, 'id'> = {
          name: defaultName,
          date: Date.now(),
          duration: recordingTime,
          size: blob.size,
          blob: blob,
        };
        onRecordingComplete(recordingData);
      }
      resetRecorder();
      setIsSaving(false);
    } else {
      resetRecorder();
      await startRecording();
    }
  };

  return (
    <div className="flex flex-col items-center space-y-4">
      <canvas ref={visualizerCanvasRef} width="600" height="100" className="w-full h-24 bg-brand-primary rounded-md"></canvas>
      <div className="text-5xl font-mono text-brand-light tracking-widest">
        {formatTime(recordingTime)}
      </div>
      <button
        onClick={handleToggleRecording}
        disabled={isSaving}
        className={`relative w-24 h-24 rounded-full flex items-center justify-center transition-all duration-300 ease-in-out focus:outline-none focus:ring-4 focus:ring-opacity-50
          ${isRecording ? 'bg-red-500 hover:bg-red-600 focus:ring-red-400' : 'bg-brand-accent hover:bg-blue-600 focus:ring-blue-400'}
          ${isSaving ? 'bg-gray-500 cursor-not-allowed' : ''}`}
      >
        <span className="absolute inset-0 rounded-full border-4 border-white/20 animate-pulse-slow"></span>
        {isRecording ? <StopIcon /> : <RecordIcon />}
        <span className="sr-only">{isRecording ? 'Stop Recording' : 'Start Recording'}</span>
      </button>
      <div className="h-6 text-center">
        {isRecording && <p className="text-lg text-red-400 animate-pulse">Recording...</p>}
        {isSaving && <p className="text-lg text-yellow-400">Saving...</p>}
        {!isRecording && !isSaving && <p className="text-lg text-gray-400">Press the button to start recording</p>}
      </div>
    </div>
  );
};

export default Recorder;
