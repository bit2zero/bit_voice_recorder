
import React, { useState, useRef, useEffect } from 'react';
import { PlayIcon, PauseIcon } from './icons/PlayerIcons';

interface AudioPlayerProps {
  blob: Blob;
  onEnd: () => void;
}

const formatTime = (seconds: number): string => {
  if (isNaN(seconds)) return '00:00';
  const m = Math.floor(seconds / 60).toString().padStart(2, '0');
  const s = Math.floor(seconds % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
};

const AudioPlayer: React.FC<AudioPlayerProps> = ({ blob, onEnd }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const audioRef = useRef<HTMLAudioElement>(null);
  const progressBarRef = useRef<HTMLInputElement>(null);
  // FIX: Initialize useRef with null to provide an argument, resolving the error.
  const animationFrameRef = useRef<number | null>(null);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const audioUrl = URL.createObjectURL(blob);
    audio.src = audioUrl;

    const setAudioData = () => {
      setDuration(audio.duration);
      setCurrentTime(audio.currentTime);
    };

    const handleTimeUpdate = () => {
      setCurrentTime(audio.currentTime);
    };

    audio.addEventListener('loadedmetadata', setAudioData);
    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('ended', onEnd);
    
    // Autoplay when a new blob is provided
    audio.play().then(() => setIsPlaying(true)).catch(e => console.error("Autoplay failed", e));


    return () => {
      audio.removeEventListener('loadedmetadata', setAudioData);
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('ended', onEnd);
      URL.revokeObjectURL(audioUrl);
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [blob, onEnd]);


  const togglePlayPause = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) {
      audio.pause();
    } else {
      audio.play();
    }
    setIsPlaying(!isPlaying);
  };
  
  const handleProgressChange = () => {
    if (audioRef.current && progressBarRef.current) {
      audioRef.current.currentTime = Number(progressBarRef.current.value);
    }
  };

  useEffect(() => {
    const updateProgressBar = () => {
        if (progressBarRef.current) {
            progressBarRef.current.value = String(currentTime);
        }
        animationFrameRef.current = requestAnimationFrame(updateProgressBar);
    }
    animationFrameRef.current = requestAnimationFrame(updateProgressBar);

    return () => {
        if(animationFrameRef.current) {
            cancelAnimationFrame(animationFrameRef.current);
        }
    }
  }, [currentTime]);


  return (
    <div className="flex items-center space-x-4 w-full">
      <audio ref={audioRef} preload="metadata"></audio>
      <button onClick={togglePlayPause} className="p-2 rounded-full bg-brand-accent text-white focus:outline-none focus:ring-2 focus:ring-brand-accent focus:ring-opacity-50">
        {isPlaying ? <PauseIcon /> : <PlayIcon />}
      </button>
      <span className="text-sm font-mono">{formatTime(currentTime)}</span>
      <input
        type="range"
        ref={progressBarRef}
        defaultValue="0"
        max={duration}
        onChange={handleProgressChange}
        className="w-full h-2 bg-gray-600 rounded-lg appearance-none cursor-pointer"
      />
      <span className="text-sm font-mono">{formatTime(duration)}</span>
    </div>
  );
};

export default AudioPlayer;