import React, { useCallback, useState } from 'react';

interface ImageUploaderProps {
  onImageSelected: (base64: string) => void;
  isLoading: boolean;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageSelected, isLoading }) => {
  const [preview, setPreview] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const processFile = (file: File) => {
    if (file.size > 5 * 1024 * 1024) {
      alert("File size too large. Please upload an image under 5MB.");
      return;
    }

    setIsProcessing(true);
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      setPreview(base64String);
      
      const base64Data = base64String.split(',')[1];
      onImageSelected(base64Data);
      setIsProcessing(false);
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      processFile(file);
    }
  }, [onImageSelected]);

  const onDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isLoading && !isProcessing) {
      setIsDragging(true);
    }
  }, [isLoading, isProcessing]);

  const onDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const onDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    
    if (isLoading || isProcessing) return;

    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      processFile(file);
    }
  }, [isLoading, isProcessing]);

  const showLoading = isLoading || isProcessing;

  return (
    <div className="w-full animate-fade-in">
      <div 
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
        className={`relative border-2 border-dashed rounded-2xl transition-all duration-300 overflow-hidden ${
          isDragging 
            ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/30 scale-[1.02] shadow-lg' 
            : preview 
              ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20' 
              : 'border-gray-300 dark:border-gray-600 hover:border-emerald-400 dark:hover:border-emerald-500 bg-gray-50 dark:bg-gray-800/50'
        }`}
      >
        <input
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          disabled={showLoading}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed z-10"
        />
        
        <div className="p-8 flex flex-col items-center justify-center text-center min-h-[280px]">
          {preview ? (
            <div className="relative w-full max-w-sm rounded-lg overflow-hidden shadow-md group">
              <img 
                src={preview} 
                alt="Plant preview" 
                className={`w-full h-auto object-cover max-h-[350px] transition-opacity duration-300 ${showLoading ? 'opacity-50 blur-sm' : ''}`} 
              />
              
              {showLoading && (
                <div className="absolute inset-0 flex flex-col items-center justify-center z-20">
                  <div className="w-12 h-12 border-4 border-white/30 border-t-white rounded-full animate-spin mb-3 shadow-sm"></div>
                  <p className="text-white font-bold text-lg drop-shadow-md animate-pulse">
                    {isProcessing ? 'Processing...' : 'Identifying Plant...'}
                  </p>
                </div>
              )}

              {!showLoading && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity z-20 pointer-events-none">
                  <span className="text-white font-medium flex items-center gap-2 px-4 py-2 bg-black/50 rounded-full backdrop-blur-sm">
                    <span className="material-symbols-rounded">edit</span>
                    Change Photo
                  </span>
                </div>
              )}
            </div>
          ) : (
            <div className={`transition-all duration-300 transform ${isDragging ? 'scale-110' : ''}`}>
              <div className={`w-20 h-20 rounded-full flex items-center justify-center mb-6 transition-colors duration-300 mx-auto ${
                  isDragging 
                  ? 'bg-emerald-200 text-emerald-700 dark:bg-emerald-800 dark:text-emerald-200' 
                  : 'bg-emerald-100 dark:bg-emerald-900/50 text-emerald-600 dark:text-emerald-400'
              }`}>
                <span className="material-symbols-rounded text-4xl">
                  {isDragging ? 'upload_file' : 'add_a_photo'}
                </span>
              </div>
              <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100 mb-2">
                {isDragging ? 'Drop image here' : 'Upload a plant photo'}
              </h3>
              <p className="text-gray-500 dark:text-gray-400 text-sm max-w-xs mx-auto leading-relaxed">
                {isDragging ? 'Release to upload' : 'Tap to select or drag and drop an image file'}
              </p>
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-4 uppercase tracking-wide font-medium">
                JPG, PNG (Max 5MB)
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
