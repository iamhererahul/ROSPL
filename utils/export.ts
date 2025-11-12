function triggerDownload(href: string, filename: string) {
  const link = document.createElement('a');
  link.href = href;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(href);
}

export function exportToPng(css: string, width: number, height: number, filename: string): void {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    // This is a trick to use the browser's CSS parser on a temporary element
    const tempDiv = document.createElement('div');
    tempDiv.style.width = `${width}px`;
    tempDiv.style.height = `${height}px`;
    tempDiv.style.backgroundImage = css;
    
    // We need to append it to the body to make the browser render the style
    document.body.appendChild(tempDiv);
    
    // Get the computed style
    const computedStyle = window.getComputedStyle(tempDiv);
    const gradient = computedStyle.backgroundImage;
    
    // Now draw it on the canvas
    const grad = ctx.createLinearGradient(0, 0, 0, height); // This is a simplification
    
    // A robust solution would parse the 'gradient' string, but for now, we apply it back
    // This part is tricky as canvas gradients are not the same as CSS gradients.
    // The most reliable way is to draw the tempDiv onto the canvas, which requires a library
    // like html2canvas, or using a different SVG-based approach.
    // For simplicity, we'll use the SVG approach for PNG export as well.
    
    document.body.removeChild(tempDiv);

    // Using SVG-to-Data-URL which is more reliable for complex gradients
    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
        <foreignObject width="100%" height="100%">
          <div xmlns="http://www.w3.org/1999/xhtml" style="width: 100%; height: 100%; background-image: ${css};"></div>
        </foreignObject>
      </svg>`;
    
    const svgBlob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);

    const img = new Image();
    img.onload = () => {
      ctx.drawImage(img, 0, 0);
      const pngUrl = canvas.toDataURL('image/png');
      triggerDownload(pngUrl, `${filename}.png`);
    };
    img.src = url;
  }
}

export function exportToSvg(css: string, width: number, height: number, filename: string): void {
   const svg = `
      <svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
        <defs>
            <style type="text/css">
                .gradient-rect {
                    width: 100%;
                    height: 100%;
                    background-image: ${css};
                }
            </style>
        </defs>
        <foreignObject width="100%" height="100%">
             <div xmlns="http://www.w3.org/1999/xhtml" class="gradient-rect"></div>
        </foreignObject>
      </svg>`;
    
    const svgBlob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);
    triggerDownload(url, `${filename}.svg`);
}
