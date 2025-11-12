import { GoogleGenAI, Type } from "@google/genai";
import { GradientData } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const animationSchema = {
    type: Type.OBJECT,
    properties: {
        keyframes: {
            type: Type.STRING,
            description: "The full CSS '@keyframes' rule for the animation. Example: '@keyframes gradientShift { 0% { background-position: 0% 50%; } 50% { background-position: 100% 50%; } 100% { background-position: 0% 50%; } }'"
        },
        animationCss: {
            type: Type.STRING,
            description: "The CSS 'animation' property value. Example: 'gradientShift 15s ease infinite'"
        }
    },
    required: ['keyframes', 'animationCss']
};

const gradientSchema = {
  type: Type.OBJECT,
  properties: {
    gradientType: {
      type: Type.STRING,
      description: "The type of CSS gradient. Must be either 'linear-gradient' or 'radial-gradient'.",
      enum: ['linear-gradient', 'radial-gradient'],
    },
    direction: {
      type: Type.STRING,
      description: "For linear gradients, the direction (e.g., 'to right', '45deg'). For radial, the shape and position (e.g., 'circle at center'). This should be a valid CSS value.",
    },
    colorStops: {
      type: Type.ARRAY,
      description: "An array of at least two color stops. Each stop must have a color and an optional position.",
      items: {
        type: Type.OBJECT,
        properties: {
          color: {
            type: Type.STRING,
            description: "A valid CSS color in hexadecimal format (e.g., '#RRGGBB').",
          },
          position: {
            type: Type.STRING,
            description: "Optional. The position of the color stop as a percentage string (e.g., '0%', '50%', '100%').",
          },
        },
        required: ['color'],
      },
    },
    animation: {
        type: Type.OBJECT,
        description: "Optional. If an animation is requested, provide the keyframes and animation CSS.",
        properties: animationSchema.properties,
        required: animationSchema.required
    }
  },
  required: ['gradientType', 'direction', 'colorStops'],
};

const paletteSchema = {
    type: Type.OBJECT,
    properties: {
        colors: {
            type: Type.ARRAY,
            description: "An array of 5 hex color codes that represent the dominant colors of the gradient.",
            items: {
                type: Type.STRING
            }
        }
    },
    required: ['colors']
};


function buildCssFromGradientData(data: Omit<GradientData, 'css' | 'prompt' | 'id' | 'animation'>): string {
  const colorStopsString = data.colorStops
    .map(stop => `${stop.color}${stop.position ? ` ${stop.position}` : ''}`)
    .join(', ');

  return `${data.gradientType}(${data.direction}, ${colorStopsString})`;
}


export async function generateGradientCss(prompt: string, withAnimation: boolean): Promise<{ data: Omit<GradientData, 'css' | 'prompt' | 'id'>, css: string }> {
  try {
    const animationInstruction = withAnimation 
      ? "If possible, also create a subtle and visually appealing CSS keyframe animation for this gradient. The animation should be smooth and loop infinitely. Include the full '@keyframes' rule and the 'animation' property. For this to work, the gradient needs a background-size, e.g., 'background-size: 200% 200%'" 
      : "Do not generate any animation.";

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Generate a CSS gradient based on this description: "${prompt}". Focus on creating a visually appealing and smooth transition of colors that captures the essence of the prompt. ${animationInstruction}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: gradientSchema,
        temperature: 0.8,
        topP: 0.9,
      },
    });

    const jsonText = response.text.trim();
    if (!jsonText) {
      throw new Error("API returned an empty response.");
    }

    const parsedData = JSON.parse(jsonText);
    
    if (!parsedData.gradientType || !parsedData.direction || !Array.isArray(parsedData.colorStops) || parsedData.colorStops.length < 2) {
        throw new Error("Invalid data structure received from API.");
    }

    const cssString = buildCssFromGradientData(parsedData);
    
    return { data: parsedData, css: cssString };

  } catch (error) {
    console.error("Error generating gradient with Gemini:", error);
    throw new Error("Failed to communicate with the AI model.");
  }
}

export async function generateRandomPrompt(): Promise<string> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: "Generate a short, creative, and visually inspiring phrase for a color gradient. Provide only the text of the phrase, without quotes.",
      config: {
        temperature: 1,
        topP: 1,
      },
    });
    return response.text.trim();
  } catch (error) {
    console.error("Error generating random prompt:", error);
    return "A beautiful, random gradient"; // Fallback
  }
}

export async function analyzeGradient(css: string): Promise<string> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `You are a design assistant. Analyze the following CSS gradient: \`${css}\`.
      
      Your analysis should include:
      1.  **A creative name** for the gradient.
      2.  The **mood or feeling** it evokes.
      3.  **Two or three potential use cases** in web or app design.
      
      Format your response clearly, using markdown for bolding (e.g., **Name:**).`,
      config: {
        temperature: 0.7,
      },
    });
    return response.text.trim();
  } catch (error) {
    console.error("Error analyzing gradient:", error);
    throw new Error("Failed to analyze gradient with the AI model.");
  }
}

export async function extractPalette(css: string): Promise<string[]> {
    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: `Extract the 5 most dominant and harmonious colors from this CSS gradient: \`${css}\`. Return a JSON object with a "colors" key containing an array of the 5 hex color strings.`,
            config: {
                responseMimeType: "application/json",
                responseSchema: paletteSchema,
            }
        });

        const jsonText = response.text.trim();
        const parsedData = JSON.parse(jsonText);

        if (!Array.isArray(parsedData.colors) || parsedData.colors.length === 0) {
            throw new Error("Invalid palette data received.");
        }
        
        return parsedData.colors;

    } catch (error) {
        console.error("Error extracting palette:", error);
        throw new Error("Failed to extract color palette with the AI model.");
    }
}

export async function applyStyleTransfer(css: string, stylePrompt: string, withAnimation: boolean): Promise<{ data: Omit<GradientData, 'css' | 'prompt' | 'id'>, css: string }> {
    try {
        const animationInstruction = withAnimation ? "If it makes sense, you can also generate or modify an animation for the new gradient." : "Do not generate any animation.";

        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: `The user has an existing CSS gradient: \`${css}\`. They want to modify it with the following instruction: "${stylePrompt}". Generate a new gradient that applies this style. ${animationInstruction}`,
            config: {
                responseMimeType: "application/json",
                responseSchema: gradientSchema,
                temperature: 0.7,
            }
        });
        
        const jsonText = response.text.trim();
        const parsedData = JSON.parse(jsonText);

        if (!parsedData.gradientType || !parsedData.direction || !Array.isArray(parsedData.colorStops) || parsedData.colorStops.length < 2) {
            throw new Error("Invalid data structure received from API.");
        }

        const cssString = buildCssFromGradientData(parsedData);
        
        return { data: parsedData, css: cssString };

    } catch (error) {
        console.error("Error applying style transfer:", error);
        throw new Error("Failed to apply style with the AI model.");
    }
}
