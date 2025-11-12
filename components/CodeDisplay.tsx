import React, { useState, useEffect } from 'react';
import { GradientData } from '../types';
import ClipboardIcon from './icons/ClipboardIcon';
import CheckIcon from './icons/CheckIcon';
import LightbulbIcon from './icons/LightbulbIcon';
import ShareIcon from './icons/ShareIcon';
import PaletteIcon from './icons/PaletteIcon';
import WandIcon from './icons/WandIcon';
import DownloadIcon from './icons/DownloadIcon';

interface CodeDisplayProps {
  gradient: GradientData;
  onAnalyze: () => void;
  isAnalyzing: boolean;
  onExtractPalette: () => void;
  isExtractingPalette: boolean;
  onTweak: (prompt: string) => void;
  isTweaking: boolean;
  onExport: (format: 'png' | 'svg') => void;
}

const IconButton: React.FC<{onClick: () => void, disabled?: boolean, title: string, 'aria-label': string, children: React.ReactNode}> = 
    ({onClick, disabled, title, children, ...props}) => (
    <button
        onClick={onClick}
        disabled={disabled}
        className="p-2 bg-gray-700/50 hover:bg-gray-600/50 rounded-md transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-50"
        aria-label={title}
        title={title}
        {...props}
    >
        {children}
    </button>
);


const CodeDisplay: React.FC<CodeDisplayProps> = ({ 
    gradient, 
    onAnalyze, 
    isAnalyzing, 
    onExtractPalette,
    isExtractingPalette,
    onTweak,
    isTweaking,
    onExport,
}) => {
  const [isCopied, setIsCopied] = useState(false);
  const [shareStatus, setShareStatus] = useState<'idle' | 'copied'>('idle');
  const [isTweakVisible, setIsTweakVisible] = useState(false);
  const [tweakPrompt, setTweakPrompt] = useState('');
  
  const hasAnimation = !!gradient.animation;
  let fullCss = `background-image: ${gradient.css};`;
  if (hasAnimation) {
    fullCss += `\nbackground-size: 200% 200%;\nanimation: ${gradient.animation.animationCss};`;
  }
  
  const fullCode = hasAnimation ? `${gradient.animation.keyframes}\n\n.gradient {\n  ${fullCss.replace(/\n/g, '\n  ')}\n}` : `.gradient {\n  ${fullCss}\n}`;

  // FIX: Replaced NodeJS.Timeout with browser-compatible types and fixed a logic bug
  // by splitting the useEffect into two to handle copy and share status independently.
  useEffect(() => {
    if (isCopied) {
      const timer = setTimeout(() => setIsCopied(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [isCopied]);

  useEffect(() => {
    if (shareStatus === 'copied') {
      const timer = setTimeout(() => setShareStatus('idle'), 2000);
      return () => clearTimeout(timer);
    }
  }, [shareStatus]);

  const handleCopy = () => {
    navigator.clipboard.writeText(fullCode);
    setIsCopied(true);
  };
  
  const handleShare = () => {
    const encoded = btoa(JSON.stringify(gradient));
    const url = `${window.location.origin}${window.location.pathname}?gradient=${encoded}`;
    navigator.clipboard.writeText(url);
    setShareStatus('copied');
  };

  const handleTweakSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onTweak(tweakPrompt);
    setTweakPrompt('');
    setIsTweakVisible(false);
  }

  return (
    <div className="bg-gray-900/80 backdrop-blur-sm p-4 rounded-xl border border-gray-700 shadow-lg flex flex-col gap-3">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold text-gray-300">Code & Tools</h3>
        <div className="flex items-center gap-2 flex-wrap">
          <IconButton onClick={() => setIsTweakVisible(v => !v)} title="Tweak with AI" aria-label="Tweak with AI">
            <WandIcon className="w-5 h-5 text-gray-400" />
          </IconButton>
          <IconButton onClick={onExtractPalette} disabled={isExtractingPalette} title="Extract Palette" aria-label="Extract Palette">
            {isExtractingPalette ? <svg className="animate-spin h-5 w-5 text-gray-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path></svg> : <PaletteIcon className="w-5 h-5 text-gray-400" />}
          </IconButton>
          <IconButton onClick={onAnalyze} disabled={isAnalyzing} title="Analyze Gradient" aria-label="Analyze Gradient">
            {isAnalyzing ? <svg className="animate-spin h-5 w-5 text-gray-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path></svg> : <LightbulbIcon className="w-5 h-5 text-gray-400" />}
          </IconButton>
          <IconButton onClick={() => onExport('png')} title="Export as PNG" aria-label="Export as PNG">
            <DownloadIcon className="w-5 h-5 text-gray-400" />
          </IconButton>
          <IconButton onClick={handleShare} title="Copy share link" aria-label="Share Gradient">
            {shareStatus === 'copied' ? <CheckIcon className="w-5 h-5 text-green-400" /> : <ShareIcon className="w-5 h-5 text-gray-400" />}
          </IconButton>
          <IconButton onClick={handleCopy} title="Copy CSS" aria-label="Copy CSS to clipboard">
            {isCopied ? <CheckIcon className="w-5 h-5 text-green-400" /> : <ClipboardIcon className="w-5 h-5 text-gray-400" />}
          </IconButton>
        </div>
      </div>

      {isTweakVisible && (
        <form onSubmit={handleTweakSubmit} className="flex gap-2">
            <input 
                type="text"
                value={tweakPrompt}
                onChange={(e) => setTweakPrompt(e.target.value)}
                placeholder="e.g., 'make it darker' or 'add a metallic sheen'"
                className="flex-grow bg-gray-800/70 border border-gray-600 rounded-md px-3 py-2 text-sm focus:ring-1 focus:ring-pink-500 focus:border-pink-500 transition-all"
                disabled={isTweaking}
            />
            <button type="submit" className="bg-pink-600/80 text-white font-semibold text-sm py-2 px-4 rounded-md hover:bg-pink-700/80 disabled:bg-gray-600" disabled={isTweaking || !tweakPrompt}>
                {isTweaking ? 'Tweaking...' : 'Tweak'}
            </button>
        </form>
      )}

      <div className="relative bg-gray-900 p-4 rounded-md font-mono text-sm text-pink-300 overflow-x-auto" style={{whiteSpace: 'pre-wrap'}}>
        <code>{fullCode}</code>
      </div>
    </div>
  );
};

export default CodeDisplay;