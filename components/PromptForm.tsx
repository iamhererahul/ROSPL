import React from 'react';
import SparklesIcon from './icons/SparklesIcon';

interface PromptFormProps {
  prompt: string;
  setPrompt: (prompt: string) => void;
  onGenerate: (prompt: string) => void;
  onSurpriseMe: () => void;
  isLoading: boolean;
  examples: string[];
  withAnimation: boolean;
  setWithAnimation: (value: boolean) => void;
}

const PromptForm: React.FC<PromptFormProps> = ({ prompt, setPrompt, onGenerate, onSurpriseMe, isLoading, examples, withAnimation, setWithAnimation }) => {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onGenerate(prompt);
  };

  const handleExampleClick = (example: string) => {
    setPrompt(example);
    onGenerate(example);
  };

  return (
    <div className="bg-gray-800/50 backdrop-blur-sm p-6 rounded-xl border border-gray-700 shadow-lg">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <label htmlFor="prompt-input" className="text-lg font-semibold text-gray-300">
          Describe a gradient
        </label>
        <textarea
          id="prompt-input"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="e.g., 'A calm, serene ocean dawn'"
          className="w-full h-32 p-3 bg-gray-900/70 border border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all duration-200 resize-none placeholder-gray-500"
          disabled={isLoading}
        />
        <div className="flex items-center justify-start">
            <input 
                type="checkbox"
                id="animation-checkbox"
                checked={withAnimation}
                onChange={(e) => setWithAnimation(e.target.checked)}
                disabled={isLoading}
                className="h-4 w-4 rounded border-gray-500 bg-gray-700 text-purple-600 focus:ring-purple-500"
            />
            <label htmlFor="animation-checkbox" className="ml-2 text-sm text-gray-300">
                Generate with animation
            </label>
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <button
            type="submit"
            disabled={isLoading || !prompt}
            className="flex-grow bg-purple-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-purple-500 disabled:bg-gray-600 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center"
          >
            {isLoading ? (
              <>
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Generating...
              </>
            ) : (
              'Generate'
            )}
          </button>
          <button
            type="button"
            onClick={onSurpriseMe}
            disabled={isLoading}
            className="flex-shrink-0 bg-pink-600/80 text-white font-bold py-3 px-4 rounded-lg hover:bg-pink-700/80 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-pink-500 disabled:bg-gray-600 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center gap-2"
            title="Generate a random prompt"
          >
            <SparklesIcon className="w-5 h-5" />
            Surprise Me
          </button>
        </div>
      </form>
       <div className="mt-6">
        <h3 className="text-md font-semibold text-gray-400 mb-2">Or try an example:</h3>
        <div className="flex flex-wrap gap-2">
            {examples.map(ex => (
                <button 
                    key={ex}
                    onClick={() => handleExampleClick(ex)}
                    disabled={isLoading}
                    className="text-sm bg-gray-700 hover:bg-gray-600 text-gray-300 px-3 py-1 rounded-full transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {ex}
                </button>
            ))}
        </div>
      </div>
    </div>
  );
};

export default PromptForm;
