import React, { forwardRef } from 'react';
import { GradientData } from '../types';

interface GradientPreviewProps {
  gradient: GradientData | null;
  isLoading: boolean;
}

const GradientPreview = forwardRef<HTMLDivElement, GradientPreviewProps>(({ gradient, isLoading }, ref) => {
  const css = gradient?.css || 'bg-gray-800';
  const animation = gradient?.animation;

  const style: React.CSSProperties = {
    backgroundImage: css,
  };

  if (animation) {
    style.animation = animation.animationCss;
    // For animations based on background-position, a size is needed.
    // This is a common pattern for gradient animations.
    if (animation.keyframes.includes('background-position')) {
        style.backgroundSize = '200% 200%';
    }
  }

  return (
    <div ref={ref} className="relative w-full aspect-video rounded-xl border border-gray-700 shadow-2xl overflow-hidden">
      {animation && <style>{animation.keyframes}</style>}
      <div
        style={style}
        className="w-full h-full transition-all duration-500"
      />
      {isLoading && (
        <div className="absolute inset-0 bg-black/70 backdrop-blur-sm flex flex-col items-center justify-center gap-4">
          <div className="w-16 h-16 border-4 border-dashed rounded-full animate-spin border-purple-400"></div>
          <p className="text-lg font-semibold text-gray-300 animate-pulse-fast">Crafting your gradient...</p>
        </div>
      )}
    </div>
  );
});

export default GradientPreview;
