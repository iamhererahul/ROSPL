export interface ColorStop {
  color: string;
  position?: string;
}

export interface GradientData {
  id: string;
  gradientType: 'linear-gradient' | 'radial-gradient';
  direction: string;
  colorStops: ColorStop[];
  css: string;
  prompt: string;
  animation?: {
    keyframes: string;
    animationCss: string;
  };
}
