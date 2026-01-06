import React, { useState } from 'react';
import { PlantIdentification } from '../types';

interface PlantCardProps {
  data: PlantIdentification;
  isSaved?: boolean;
  onToggleSave?: (plant: PlantIdentification) => void;
}

export const PlantCard: React.FC<PlantCardProps> = ({ data, isSaved = false, onToggleSave }) => {
  const [showShareTooltip, setShowShareTooltip] = useState(false);

  const handleSpeak = () => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(data.scientificName);
      utterance.lang = 'en-US'; // Scientific names are Latin but often pronounced with English phonetics in this context
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleShare = async () => {
    const shareText = `Check out this plant I found: ${data.name} (${data.scientificName})!\n\n${data.description}\n\nCare Tips:\n💧 Water: ${data.care.water}\n☀️ Sun: ${data.care.sunlight}`;
    
    const shareData = {
      title: `Botanica AI: ${data.name}`,
      text: shareText,
      url: window.location.href,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (err) {
        // Ignore user cancellation
        if ((err as Error).name !== 'AbortError') {
          console.error('Error sharing:', err);
        }
      }
    } else {
      try {
        await navigator.clipboard.writeText(`${shareData.text}\n\nIdentified with Botanica AI`);
        setShowShareTooltip(true);
        setTimeout(() => setShowShareTooltip(false), 2000);
      } catch (err) {
        console.error('Failed to copy:', err);
      }
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden border border-emerald-100 dark:border-gray-700 animate-fade-in transition-colors duration-300">
      <div className="bg-emerald-600 dark:bg-emerald-700 p-6 text-white transition-colors duration-300">
        <div className="flex justify-between items-start gap-4">
          <div className="flex-1">
            <h2 className="text-3xl font-bold leading-tight">{data.name}</h2>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2 mt-2">
              <p className="text-emerald-100 italic font-medium text-lg">{data.scientificName}</p>
              
              {data.pronunciation && (
                <button 
                  onClick={handleSpeak}
                  className="flex items-center gap-1.5 bg-black/20 hover:bg-black/30 transition-colors px-3 py-1 rounded-full text-sm font-medium text-emerald-50 cursor-pointer group"
                  title="Click to hear pronunciation"
                >
                  <span className="material-symbols-rounded text-base group-hover:scale-110 transition-transform">volume_up</span>
                  <span>{data.pronunciation}</span>
                </button>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {onToggleSave && (
              <button
                onClick={() => onToggleSave(data)}
                className={`p-2.5 rounded-xl transition-colors backdrop-blur-sm flex-shrink-0 ${
                  isSaved 
                    ? 'bg-white text-emerald-600 shadow-md' 
                    : 'bg-white/10 hover:bg-white/20 text-emerald-50'
                }`}
                title={isSaved ? "Remove from collection" : "Save to collection"}
              >
                <span className="material-symbols-rounded">
                  {isSaved ? 'bookmark' : 'bookmark_border'}
                </span>
              </button>
            )}

            <button
              onClick={handleShare}
              className="p-2.5 bg-white/10 hover:bg-white/20 rounded-xl transition-colors backdrop-blur-sm relative flex-shrink-0"
              title="Share plant details"
            >
              <span className="material-symbols-rounded text-emerald-50">share</span>
              {showShareTooltip && (
                <div className="absolute top-full right-0 mt-2 px-3 py-1.5 bg-gray-900 text-white text-xs font-medium rounded-lg shadow-xl whitespace-nowrap animate-fade-in z-20">
                  Copied to clipboard!
                </div>
              )}
            </button>
          </div>
        </div>
      </div>
      
      <div className="p-6 space-y-6">
        <div>
          <h3 className="text-sm font-bold text-emerald-800 dark:text-emerald-300 uppercase tracking-wider mb-2">Description</h3>
          <p className="text-gray-700 dark:text-gray-300 leading-relaxed">{data.description}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-emerald-50 dark:bg-emerald-900/20 p-4 rounded-xl transition-colors duration-300">
            <div className="flex items-center gap-2 mb-2 text-emerald-700 dark:text-emerald-300">
              <span className="material-symbols-rounded">water_drop</span>
              <span className="font-bold">Water</span>
            </div>
            <p className="text-sm text-emerald-900 dark:text-emerald-100">{data.care.water}</p>
          </div>

          <div className="bg-amber-50 dark:bg-amber-900/20 p-4 rounded-xl transition-colors duration-300">
            <div className="flex items-center gap-2 mb-2 text-amber-700 dark:text-amber-300">
              <span className="material-symbols-rounded">light_mode</span>
              <span className="font-bold">Sunlight</span>
            </div>
            <p className="text-sm text-amber-900 dark:text-amber-100">{data.care.sunlight}</p>
          </div>

          <div className="bg-stone-50 dark:bg-stone-900/40 p-4 rounded-xl transition-colors duration-300">
            <div className="flex items-center gap-2 mb-2 text-stone-700 dark:text-stone-300">
              <span className="material-symbols-rounded">potted_plant</span>
              <span className="font-bold">Soil</span>
            </div>
            <p className="text-sm text-stone-900 dark:text-stone-100">{data.care.soil}</p>
          </div>

           <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-xl transition-colors duration-300">
            <div className="flex items-center gap-2 mb-2 text-blue-700 dark:text-blue-300">
              <span className="material-symbols-rounded">thermostat</span>
              <span className="font-bold">Hardiness</span>
            </div>
            <p className="text-sm text-blue-900 dark:text-blue-100">{data.care.hardinessZone}</p>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-bold text-emerald-800 dark:text-emerald-300 uppercase tracking-wider mb-3">Pro Tips</h3>
          <ul className="space-y-2">
            {data.care.tips.map((tip, idx) => (
              <li key={idx} className="flex items-start gap-3 text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 p-2 rounded-lg border border-gray-100 dark:border-gray-600 shadow-sm transition-colors duration-300">
                <span className="material-symbols-rounded text-emerald-500 dark:text-emerald-400 shrink-0 mt-0.5">check_circle</span>
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};
