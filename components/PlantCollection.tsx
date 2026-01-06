import React from 'react';
import { PlantIdentification } from '../types';

interface PlantCollectionProps {
  plants: PlantIdentification[];
  onSelectPlant: (plant: PlantIdentification) => void;
  onRemovePlant: (plant: PlantIdentification) => void;
}

export const PlantCollection: React.FC<PlantCollectionProps> = ({ plants, onSelectPlant, onRemovePlant }) => {
  if (plants.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center animate-fade-in">
        <div className="w-20 h-20 bg-emerald-100 dark:bg-emerald-900/30 rounded-full flex items-center justify-center mb-4">
          <span className="material-symbols-rounded text-4xl text-emerald-600 dark:text-emerald-400">eco</span>
        </div>
        <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-2">Your garden is empty</h3>
        <p className="text-gray-600 dark:text-gray-400 max-w-xs">Start identifying plants and save them here to build your personal collection.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 animate-fade-in-up">
      {plants.map((plant) => (
        <div 
          key={plant.id || plant.name} 
          className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-emerald-100 dark:border-gray-700 overflow-hidden hover:shadow-md transition-all group"
        >
          {plant.imageData ? (
            <div className="h-48 w-full overflow-hidden relative">
              <img 
                src={`data:image/jpeg;base64,${plant.imageData}`} 
                alt={plant.name}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
          ) : (
            <div className="h-32 bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center">
              <span className="material-symbols-rounded text-4xl text-emerald-200 dark:text-emerald-800">potted_plant</span>
            </div>
          )}
          
          <div className="p-4">
            <h3 className="font-bold text-gray-800 dark:text-white text-lg leading-tight mb-1">{plant.name}</h3>
            <p className="text-emerald-600 dark:text-emerald-400 text-sm italic mb-4">{plant.scientificName}</p>
            
            <div className="flex gap-2">
              <button
                onClick={() => onSelectPlant(plant)}
                className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white py-2 px-3 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-1"
              >
                <span className="material-symbols-rounded text-base">visibility</span>
                View
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onRemovePlant(plant);
                }}
                className="bg-red-50 hover:bg-red-100 dark:bg-red-900/20 dark:hover:bg-red-900/40 text-red-600 dark:text-red-400 p-2 rounded-lg transition-colors"
                title="Remove from garden"
              >
                <span className="material-symbols-rounded">delete</span>
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};
