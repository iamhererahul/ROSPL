import React, { useState } from 'react';
import CheckIcon from './icons/CheckIcon';
import ClipboardIcon from './icons/ClipboardIcon';

interface PaletteDisplayProps {
  palette: string[] | null;
  isLoading: boolean;
}

const PaletteDisplay: React.FC<PaletteDisplayProps> = ({ palette, isLoading }) => {
  const [copiedColor, setCopiedColor] = useState<string | null>(null);

  if (!palette && !isLoading) {
    return null;
  }

  const handleCopy = (color: string) => {
    navigator.clipboard.writeText(color);
    setCopiedColor(color);
    setTimeout(() => setCopiedColor(null), 2000);
  };

  return (
    <div className="bg-gray-900/80 backdrop-blur-sm p-6 rounded-xl border border-gray-700 shadow-lg">
      <h3 className="text-lg font-semibold text-gray-300 mb-3">Extracted Color Palette</h3>
      {isLoading ? (
        <div className="flex justify-between gap-2">
            {[...Array(5)].map((_, i) => (
                 <div key={i} className="w-1/5 h-20 bg-gray-700/50 rounded-md animate-pulse"></div>
            ))}
        </div>
      ) : palette ? (
        <div className="flex flex-wrap justify-center gap-3">
          {palette.map((color) => (
            <div key={color} className="flex flex-col items-center gap-2">
              <div 
                className="w-16 h-16 rounded-lg border border-gray-600 shadow-md" 
                style={{ backgroundColor: color }} 
              />
              <button 
                onClick={() => handleCopy(color)}
                className="font-mono text-xs bg-gray-700 text-gray-300 px-2 py-1 rounded-md hover:bg-gray-600 flex items-center gap-1"
              >
                {color}
                {copiedColor === color ? <CheckIcon className="w-3 h-3 text-green-400" /> : <ClipboardIcon className="w-3 h-3" />}
              </button>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
};

export default PaletteDisplay;
