import React from 'react';

interface GradientAnalysisProps {
  analysis: string | null;
  isLoading: boolean;
}

const GradientAnalysis: React.FC<GradientAnalysisProps> = ({ analysis, isLoading }) => {
  if (!analysis && !isLoading) {
    return null;
  }

  // FIX: Use formattedAnalysis to correctly render markdown (bolding and newlines).
  // The prose classes from Tailwind will style the strong tags.
  const formattedAnalysis = analysis
    ?.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\n/g, '<br />');

  return (
    <div className="bg-gray-900/80 backdrop-blur-sm p-6 rounded-xl border border-gray-700 shadow-lg">
      <h3 className="text-lg font-semibold text-gray-300 mb-3">AI Analysis</h3>
      {isLoading ? (
        <div className="flex flex-col gap-3">
            <div className="w-1/3 h-4 bg-gray-700/50 rounded animate-pulse"></div>
            <div className="w-full h-4 bg-gray-700/50 rounded animate-pulse"></div>
            <div className="w-3/4 h-4 bg-gray-700/50 rounded animate-pulse"></div>
        </div>
      ) : (
        <div 
          className="text-gray-400 space-y-2 prose prose-invert prose-strong:text-purple-300"
          dangerouslySetInnerHTML={{ __html: formattedAnalysis || '' }}
        />
      )}
    </div>
  );
};

export default GradientAnalysis;