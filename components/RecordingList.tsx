import React, { useState, useEffect, useCallback } from 'react';
import { Recording } from '../types';
import { getAllRecordings, deleteRecording } from '../services/db';
import AudioPlayer from './AudioPlayer';
import { DownloadIcon, PlayIcon, TrashIcon } from './icons/ActionIcons';

const formatBytes = (bytes: number, decimals = 2): string => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
};

const RecordingList: React.FC = () => {
  const [recordings, setRecordings] = useState<Recording[]>([]);
  const [activeRecording, setActiveRecording] = useState<Recording | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchRecordings = useCallback(async () => {
    setIsLoading(true);
    try {
      const allRecordings = await getAllRecordings();
      setRecordings(allRecordings);
    } catch (error) {
      console.error("Failed to fetch recordings:", error);
      alert("Error: Could not load recordings from the database.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRecordings();
  }, [fetchRecordings]);

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this recording?')) {
      try {
        await deleteRecording(id);
        if(activeRecording?.id === id) {
            setActiveRecording(null);
        }
        fetchRecordings();
      } catch (error) {
        console.error("Failed to delete recording:", error);
        alert("Error: Could not delete recording.");
      }
    }
  };

  const handleDownload = (recording: Recording) => {
    const url = URL.createObjectURL(recording.blob);
    const a = document.createElement('a');
    document.body.appendChild(a);
    a.style.display = 'none';
    a.href = url;
    // Determine file extension from blob type
    const mimeType = recording.blob.type || 'audio/webm';
    const extension = mimeType.split('/')[1]?.split(';')[0] || 'webm';
    a.download = `${recording.name}.${extension}`;
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  };

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold text-brand-light border-b border-white/10 pb-2">My Recordings</h2>
      {activeRecording && (
        <div className="p-4 bg-brand-primary rounded-lg">
           <AudioPlayer blob={activeRecording.blob} onEnd={() => setActiveRecording(null)} />
        </div>
      )}
      <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
        {isLoading ? (
          <p>Loading recordings...</p>
        ) : recordings.length === 0 ? (
          <p className="text-center text-gray-400 py-4">No recordings yet. Make one above!</p>
        ) : (
          recordings.map((rec) => (
            <div key={rec.id} className="bg-brand-primary p-4 rounded-lg flex items-center justify-between hover:bg-opacity-80 transition-colors">
              <div>
                <p className="font-semibold text-brand-light">{rec.name}</p>
                <p className="text-sm text-gray-400">
                  {new Date(rec.date).toLocaleString()} &bull; {formatBytes(rec.size)}
                </p>
              </div>
              <div className="flex items-center space-x-2">
                <button onClick={() => setActiveRecording(rec)} title="Play" className="p-2 rounded-full hover:bg-brand-accent/20 text-brand-accent transition-colors"><PlayIcon /></button>
                <button onClick={() => handleDownload(rec)} title="Download" className="p-2 rounded-full hover:bg-green-500/20 text-green-500 transition-colors"><DownloadIcon /></button>
                <button onClick={() => handleDelete(rec.id)} title="Delete" className="p-2 rounded-full hover:bg-red-500/20 text-red-500 transition-colors"><TrashIcon /></button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default RecordingList;
