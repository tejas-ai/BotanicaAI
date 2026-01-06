import React, { useState, useEffect } from 'react';
import { AppView, PlantIdentification } from './types';
import { identifyPlant } from './services/gemini';
import { ImageUploader } from './components/ImageUploader';
import { PlantCard } from './components/PlantCard';
import { ChatInterface } from './components/ChatInterface';
import { PlantCollection } from './components/PlantCollection';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<AppView>(AppView.IDENTIFY);
  const [identifiedPlant, setIdentifiedPlant] = useState<PlantIdentification | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [darkMode, setDarkMode] = useState(false);
  const [savedPlants, setSavedPlants] = useState<PlantIdentification[]>([]);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  // Load saved plants from local storage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem('saved_plants');
      if (saved) {
        setSavedPlants(JSON.parse(saved));
      }
    } catch (e) {
      console.error("Failed to load saved plants", e);
    }
  }, []);

  const handleImageAnalysis = async (base64Image: string) => {
    setIsLoading(true);
    setError(null);
    setIdentifiedPlant(null);
    try {
      const result = await identifyPlant(base64Image);
      // Attach image data and a temporary ID
      const plantWithImage = {
        ...result,
        imageData: base64Image,
        dateIdentified: new Date().toISOString()
      };
      setIdentifiedPlant(plantWithImage);
    } catch (err) {
      setError("Failed to identify the plant. Please try another photo or ensure the image is clear.");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const isPlantSaved = (plant: PlantIdentification | null) => {
    if (!plant) return false;
    // Check by ID if exists, otherwise fallback to name/scientificName combination for transient results
    if (plant.id) {
      return savedPlants.some(p => p.id === plant.id);
    }
    return savedPlants.some(p => p.name === plant.name && p.scientificName === plant.scientificName);
  };

  const handleToggleSave = (plant: PlantIdentification) => {
    const isSaved = isPlantSaved(plant);
    let newSavedPlants: PlantIdentification[];

    if (isSaved) {
      // Remove
      if (plant.id) {
        newSavedPlants = savedPlants.filter(p => p.id !== plant.id);
      } else {
        newSavedPlants = savedPlants.filter(p => !(p.name === plant.name && p.scientificName === plant.scientificName));
      }
    } else {
      // Add
      const newPlant = { ...plant, id: plant.id || Date.now().toString() };
      newSavedPlants = [...savedPlants, newPlant];
      // Update current plant with the new ID so UI reflects it immediately
      if (identifiedPlant && !identifiedPlant.id) {
        setIdentifiedPlant(newPlant);
      }
    }

    setSavedPlants(newSavedPlants);

    try {
      localStorage.setItem('saved_plants', JSON.stringify(newSavedPlants));
    } catch (e) {
      // If storage is full, try saving without the image data
      if (isSaved) return; // If removing, we don't need this fallback
      
      console.warn("Storage quota exceeded, trying to save without image.");
      const plantsWithoutImages = newSavedPlants.map(p => {
        // Keep image for the one we just added in state, but remove from storage
        const { imageData, ...rest } = p;
        return rest;
      });
      try {
        localStorage.setItem('saved_plants', JSON.stringify(plantsWithoutImages));
        alert("Plant saved to collection (Image could not be saved due to storage limits).");
      } catch (innerError) {
        alert("Unable to save plant. Local storage is full.");
        // Revert state
        setSavedPlants(savedPlants);
      }
    }
  };

  const handleViewSavedPlant = (plant: PlantIdentification) => {
    setIdentifiedPlant(plant);
    setCurrentView(AppView.IDENTIFY);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-emerald-50/50 dark:bg-gray-900 text-gray-800 dark:text-gray-100 transition-colors duration-300">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b border-emerald-100 dark:border-gray-800 shadow-sm transition-colors duration-300">
        <div className="max-w-3xl mx-auto px-4 h-16 flex items-center justify-between">
          <div 
            className="flex items-center gap-2 cursor-pointer" 
            onClick={() => setCurrentView(AppView.IDENTIFY)}
          >
            <div className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center text-white">
              <span className="material-symbols-rounded">potted_plant</span>
            </div>
            <h1 className="text-xl font-bold tracking-tight text-gray-800 dark:text-white hidden sm:block">
              Botanica<span className="text-emerald-600 dark:text-emerald-400">AI</span>
            </h1>
          </div>
          
          <div className="flex items-center gap-2 sm:gap-3">
            <nav className="flex bg-gray-100/80 dark:bg-gray-800/80 p-1 rounded-xl transition-colors duration-300">
              <button
                onClick={() => setCurrentView(AppView.IDENTIFY)}
                className={`px-3 sm:px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${
                  currentView === AppView.IDENTIFY
                    ? 'bg-white dark:bg-gray-700 text-emerald-700 dark:text-emerald-400 shadow-sm'
                    : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
                }`}
              >
                Identify
              </button>
              <button
                onClick={() => setCurrentView(AppView.MY_GARDEN)}
                className={`px-3 sm:px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${
                  currentView === AppView.MY_GARDEN
                    ? 'bg-white dark:bg-gray-700 text-emerald-700 dark:text-emerald-400 shadow-sm'
                    : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
                }`}
              >
                My Garden
              </button>
              <button
                onClick={() => setCurrentView(AppView.CHAT)}
                className={`px-3 sm:px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${
                  currentView === AppView.CHAT
                    ? 'bg-white dark:bg-gray-700 text-emerald-700 dark:text-emerald-400 shadow-sm'
                    : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
                }`}
              >
                Chat
              </button>
            </nav>

            <button
              onClick={() => setDarkMode(!darkMode)}
              className="w-9 h-9 flex items-center justify-center rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-yellow-400 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
              aria-label="Toggle dark mode"
            >
              <span className="material-symbols-rounded text-xl">
                {darkMode ? 'light_mode' : 'dark_mode'}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-3xl mx-auto px-4 py-6">
        {currentView === AppView.IDENTIFY && (
          <div className="space-y-8 animate-fade-in-up">
            {!identifiedPlant && !isLoading && (
              <div className="text-center space-y-2 mb-8">
                <h2 className="text-3xl font-bold text-gray-800 dark:text-white">Discover Your Plant</h2>
                <p className="text-gray-600 dark:text-gray-400">Upload a photo to get instant identification and expert care tips.</p>
              </div>
            )}

            {!identifiedPlant && (
              <ImageUploader 
                onImageSelected={handleImageAnalysis} 
                isLoading={isLoading} 
              />
            )}
            
            {/* Loading state is now handled inside ImageUploader */}

            {error && (
              <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl text-red-700 dark:text-red-300 flex items-center gap-3">
                <span className="material-symbols-rounded">error</span>
                {error}
              </div>
            )}

            {identifiedPlant && !isLoading && (
              <div className="space-y-6">
                <div className="flex justify-between items-center mb-2">
                   <button 
                     onClick={() => setIdentifiedPlant(null)}
                     className="text-sm text-gray-500 hover:text-emerald-600 flex items-center gap-1 transition-colors"
                   >
                     <span className="material-symbols-rounded">arrow_back</span>
                     Scan another
                   </button>
                </div>

                <PlantCard 
                  data={identifiedPlant} 
                  isSaved={isPlantSaved(identifiedPlant)}
                  onToggleSave={handleToggleSave}
                />
                
                <div className="flex justify-center">
                  <button
                    onClick={() => setCurrentView(AppView.CHAT)}
                    className="flex items-center gap-2 bg-white dark:bg-gray-800 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 px-6 py-3 rounded-xl shadow-sm hover:bg-emerald-50 dark:hover:bg-gray-700 transition-colors font-medium"
                  >
                    <span className="material-symbols-rounded">chat_bubble</span>
                    Ask questions about this {identifiedPlant.name}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {currentView === AppView.MY_GARDEN && (
          <div className="animate-fade-in-up">
            <div className="mb-6 flex justify-between items-end">
              <div>
                <h2 className="text-2xl font-bold text-gray-800 dark:text-white">My Garden</h2>
                <p className="text-gray-500 dark:text-gray-400 text-sm">Your personal collection of identified plants.</p>
              </div>
              <span className="text-sm font-medium bg-emerald-100 dark:bg-emerald-900 text-emerald-800 dark:text-emerald-200 px-3 py-1 rounded-full">
                {savedPlants.length} Plants
              </span>
            </div>
            
            <PlantCollection 
              plants={savedPlants}
              onSelectPlant={handleViewSavedPlant}
              onRemovePlant={handleToggleSave}
            />
          </div>
        )}

        {currentView === AppView.CHAT && (
          <div className="animate-fade-in-up h-full">
            <div className="mb-4">
               <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Gardening Assistant</h2>
               <p className="text-gray-500 dark:text-gray-400 text-sm">Ask anything about gardening or your identified plants.</p>
            </div>
            <ChatInterface plantContext={identifiedPlant?.name} />
          </div>
        )}
      </main>
      
      {/* CSS for simple animations */}
      <style>{`
        @keyframes fade-in-up {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in-up {
          animation: fade-in-up 0.4s ease-out forwards;
        }
        @keyframes fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .animate-fade-in {
          animation: fade-in 0.3s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default App;
