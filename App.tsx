import React, { useState, useCallback, useEffect, useRef } from 'react';
import { GradientData } from './types';
import { generateGradientCss, generateRandomPrompt, analyzeGradient, extractPalette, applyStyleTransfer } from './services/geminiService';
import { exportToPng, exportToSvg } from './utils/export';
import PromptForm from './components/PromptForm';
import GradientPreview from './components/GradientPreview';
import CodeDisplay from './components/CodeDisplay';
import HistoryPanel from './components/HistoryPanel';
import GradientAnalysis from './components/GradientAnalysis';
import PaletteDisplay from './components/PaletteDisplay';

const initialExamples = [
    'A fiery sunset over a calm ocean.',
    'Vibrant cyberpunk city skyline at night.',
    'Soft pastel morning sky.',
    'Deep space nebula with vibrant colors.',
    'A lush, green forest canopy.',
];

const initialGradientExample: GradientData = {
  id: 'initial-example',
  prompt: 'A fiery sunset over a calm ocean.',
  gradientType: 'linear-gradient',
  direction: 'to bottom',
  colorStops: [
    { color: '#ff4e00' },
    { color: '#d90429', position: '40%' },
    { color: '#4a0d67', position: '80%' },
    { color: '#03071e' },
  ],
  css: "linear-gradient(to bottom, #ff4e00, #d90429 40%, #4a0d67 80%, #03071e)",
};

export default function App() {
  const [prompt, setPrompt] = useState<string>(initialGradientExample.prompt);
  const [generateWithAnimation, setGenerateWithAnimation] = useState(false);
  const [currentGradient, setCurrentGradient] = useState<GradientData | null>(initialGradientExample);
  const [history, setHistory] = useState<GradientData[]>([initialGradientExample]);
  const [favorites, setFavorites] = useState<GradientData[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  
  // States for tools
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [palette, setPalette] = useState<string[] | null>(null);
  const [isExtractingPalette, setIsExtractingPalette] = useState<boolean>(false);
  const [isTweaking, setIsTweaking] = useState<boolean>(false);

  const gradientPreviewRef = useRef<HTMLDivElement>(null);

  // Load favorites from localStorage on initial render
  useEffect(() => {
    try {
      const storedFavorites = localStorage.getItem('gradient-favorites');
      if (storedFavorites) {
        setFavorites(JSON.parse(storedFavorites));
      }
    } catch (e) {
      console.error("Failed to load favorites from localStorage", e);
    }
  }, []);

  // Check for shared gradient in URL
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const sharedGradientParam = params.get('gradient');
    if (sharedGradientParam) {
      try {
        const decodedGradient = JSON.parse(atob(sharedGradientParam));
        if (decodedGradient.css && decodedGradient.prompt) {
           selectHistoryItem(decodedGradient);
           window.history.replaceState({}, document.title, window.location.pathname);
        }
      } catch (e) {
        console.error("Failed to parse shared gradient from URL", e);
      }
    }
  }, []);

  const resetToolStates = () => {
    setAnalysis(null);
    setPalette(null);
    setIsAnalyzing(false);
    setIsExtractingPalette(false);
    setIsTweaking(false);
  };

  const handleGenerate = useCallback(async (promptText: string) => {
    if (!promptText || isLoading) return;
    setIsLoading(true);
    setError(null);
    resetToolStates();
    setCurrentGradient(null);

    try {
      const result = await generateGradientCss(promptText, generateWithAnimation);
      
      const newGradientData: GradientData = {
        id: crypto.randomUUID(),
        ...result.data,
        css: result.css,
        prompt: promptText
      };
      
      setCurrentGradient(newGradientData);
      setHistory(prev => [newGradientData, ...prev].slice(0, 20));
    } catch (err) {
      console.error(err);
      setError('Failed to generate gradient. The AI might be busy, or the prompt was too abstract. Please try a different prompt.');
    } finally {
      setIsLoading(false);
    }
  }, [isLoading, generateWithAnimation]);

  const handleSurpriseMe = useCallback(async () => {
    if (isLoading) return;
    setIsLoading(true);
    setError(null);
    resetToolStates();
    setCurrentGradient(null);
    try {
      const randomPrompt = await generateRandomPrompt();
      setPrompt(randomPrompt);
      await handleGenerate(randomPrompt);
    } catch (err) {
      console.error(err);
      setError('Failed to get a surprise prompt. Please try again.');
    } finally {
        setIsLoading(false);
    }
  }, [isLoading, handleGenerate]);

  const handleAnalyze = useCallback(async () => {
    if (!currentGradient || isAnalyzing) return;
    setIsAnalyzing(true);
    setAnalysis(null);
    try {
      const result = await analyzeGradient(currentGradient.css);
      setAnalysis(result);
    } catch (err) {
      console.error(err);
      setAnalysis("Sorry, I couldn't analyze this gradient. Please try again.");
    } finally {
      setIsAnalyzing(false);
    }
  }, [currentGradient, isAnalyzing]);

  const handleExtractPalette = useCallback(async () => {
    if (!currentGradient || isExtractingPalette) return;
    setIsExtractingPalette(true);
    setPalette(null);
    try {
      const result = await extractPalette(currentGradient.css);
      setPalette(result);
    } catch (err) {
      console.error(err);
      setError("Sorry, I couldn't extract the palette. Please try again.");
    } finally {
      setIsExtractingPalette(false);
    }
  }, [currentGradient, isExtractingPalette]);

  const handleStyleTweak = useCallback(async (tweakPrompt: string) => {
    if (!currentGradient || isTweaking || !tweakPrompt) return;
    setIsTweaking(true);
    setError(null);

    try {
        const result = await applyStyleTransfer(currentGradient.css, tweakPrompt, generateWithAnimation);
        const newGradientData: GradientData = {
            id: crypto.randomUUID(),
            ...result.data,
            css: result.css,
            prompt: `${currentGradient.prompt} (${tweakPrompt})`
        };
        setCurrentGradient(newGradientData);
        setHistory(prev => [newGradientData, ...prev].slice(0, 20));
    } catch (err) {
        console.error(err);
        setError('Failed to apply style. Please try a different prompt.');
    } finally {
        setIsTweaking(false);
    }
  }, [currentGradient, isTweaking, generateWithAnimation]);

  const selectHistoryItem = useCallback((item: GradientData) => {
    setCurrentGradient(item);
    setPrompt(item.prompt);
    resetToolStates();
  }, []);

  const handleToggleFavorite = useCallback((gradient: GradientData) => {
    let newFavorites: GradientData[];
    if (favorites.find(fav => fav.id === gradient.id)) {
      newFavorites = favorites.filter(fav => fav.id !== gradient.id);
    } else {
      newFavorites = [gradient, ...favorites];
    }
    setFavorites(newFavorites);
    localStorage.setItem('gradient-favorites', JSON.stringify(newFavorites));
  }, [favorites]);

  const handleExport = (format: 'png' | 'svg') => {
    if (!currentGradient) return;
    const filename = currentGradient.prompt.toLowerCase().replace(/\s+/g, '-').slice(0, 30);
    const { offsetWidth, offsetHeight } = gradientPreviewRef.current || { offsetWidth: 1280, offsetHeight: 720 };

    if (format === 'png') {
      exportToPng(currentGradient.css, offsetWidth, offsetHeight, filename);
    } else {
      exportToSvg(currentGradient.css, offsetWidth, offsetHeight, filename);
    }
  };

  const favoriteIds = new Set(favorites.map(f => f.id));

  return (
    <div className="min-h-screen bg-gray-900 text-gray-200 flex flex-col items-center p-4 sm:p-6 md:p-8">
      <div className="w-full max-w-7xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 via-pink-500 to-red-500">
            AI Gradient Artisan
          </h1>
          <p className="mt-2 text-lg text-gray-400">Transform your ideas into stunning, animated CSS gradients.</p>
        </header>

        <main className="flex flex-col lg:flex-row gap-8">
          <div className="lg:w-1/3 flex flex-col gap-8">
            <PromptForm 
              prompt={prompt} 
              setPrompt={setPrompt} 
              onGenerate={handleGenerate} 
              onSurpriseMe={handleSurpriseMe}
              isLoading={isLoading} 
              examples={initialExamples}
              withAnimation={generateWithAnimation}
              setWithAnimation={setGenerateWithAnimation}
            />
            <HistoryPanel 
                history={history} 
                favorites={favorites}
                favoriteIds={favoriteIds}
                onSelect={selectHistoryItem} 
                onToggleFavorite={handleToggleFavorite}
            />
          </div>
          <div className="lg:w-2/3 flex flex-col gap-6">
            <GradientPreview ref={gradientPreviewRef} gradient={currentGradient} isLoading={isLoading || isTweaking} />
            {error && (
              <div className="bg-red-900/50 border border-red-700 text-red-300 p-4 rounded-lg text-center">
                <p>{error}</p>
              </div>
            )}
            {currentGradient && !isLoading && (
              <>
                <CodeDisplay 
                    gradient={currentGradient}
                    onAnalyze={handleAnalyze} 
                    isAnalyzing={isAnalyzing}
                    onExtractPalette={handleExtractPalette}
                    isExtractingPalette={isExtractingPalette}
                    onTweak={handleStyleTweak}
                    isTweaking={isTweaking}
                    onExport={handleExport}
                />
                <PaletteDisplay palette={palette} isLoading={isExtractingPalette} />
                <GradientAnalysis analysis={analysis} isLoading={isAnalyzing} />
              </>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
