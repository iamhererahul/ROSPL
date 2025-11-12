import React, { useState } from 'react';
import { GradientData } from '../types';
import StarIcon from './icons/StarIcon';

interface HistoryPanelProps {
  history: GradientData[];
  favorites: GradientData[];
  favoriteIds: Set<string>;
  onSelect: (item: GradientData) => void;
  onToggleFavorite: (item: GradientData) => void;
}

const HistoryItem: React.FC<{ 
    item: GradientData; 
    onSelect: (item: GradientData) => void;
    onToggleFavorite: (item: GradientData) => void;
    isFavorite: boolean;
}> = ({ item, onSelect, onToggleFavorite, isFavorite }) => {
  return (
    <div
      className="w-full flex items-center gap-4 p-2 rounded-lg hover:bg-gray-700/50 group"
    >
      <button
        onClick={() => onSelect(item)}
        className="flex-grow flex items-center gap-4 text-left"
        title={`Select: ${item.prompt}`}
      >
        <div
            className="w-12 h-12 rounded-md flex-shrink-0 border border-gray-600"
            style={{ backgroundImage: item.css }}
        />
        <p className="text-sm text-gray-300 truncate">
            {item.prompt}
        </p>
      </button>
       <button 
            onClick={(e) => {
                e.stopPropagation();
                onToggleFavorite(item);
            }}
            className="p-2 rounded-full hover:bg-gray-600 opacity-50 group-hover:opacity-100 transition-opacity"
            title={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
        >
            <StarIcon className={`w-5 h-5 ${isFavorite ? 'text-yellow-400' : 'text-gray-500'}`} filled={isFavorite} />
        </button>
    </div>
  );
};

const HistoryPanel: React.FC<HistoryPanelProps> = ({ history, favorites, favoriteIds, onSelect, onToggleFavorite }) => {
  const [activeTab, setActiveTab] = useState<'history' | 'favorites'>('history');

  const listToShow = activeTab === 'history' ? history : favorites;
  
  if (history.length === 0) {
    return null;
  }

  return (
    <div className="bg-gray-800/50 backdrop-blur-sm p-6 rounded-xl border border-gray-700 shadow-lg flex flex-col">
      <div className="flex border-b border-gray-700 mb-4">
        <button 
            onClick={() => setActiveTab('history')}
            className={`px-4 py-2 text-sm font-semibold transition-colors ${activeTab === 'history' ? 'text-white border-b-2 border-purple-500' : 'text-gray-400'}`}
        >
            History
        </button>
        <button 
            onClick={() => setActiveTab('favorites')}
            className={`px-4 py-2 text-sm font-semibold transition-colors ${activeTab === 'favorites' ? 'text-white border-b-2 border-purple-500' : 'text-gray-400'}`}
        >
            Favorites
        </button>
      </div>
      <div className="max-h-64 overflow-y-auto pr-2 flex flex-col gap-1">
        {listToShow.length > 0 ? (
            listToShow.map((item) => (
              <HistoryItem 
                key={item.id} 
                item={item} 
                onSelect={onSelect} 
                onToggleFavorite={onToggleFavorite}
                isFavorite={favoriteIds.has(item.id)}
              />
            ))
        ) : (
            <p className="text-center text-sm text-gray-500 py-4">
                {activeTab === 'favorites' ? 'Your favorite gradients will appear here.' : 'Your recent gradients will appear here.'}
            </p>
        )}
      </div>
    </div>
  );
};

export default HistoryPanel;
