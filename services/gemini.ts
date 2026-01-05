import { GoogleGenAI, Type } from "@google/genai";
import { ChatMessage } from "../types";

// Initialize the API client
// Ideally, we would re-create this if the key changes, but for this app structure, 
// we assume the environment variable is static or handled globally.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Generates a coloring book page image.
 */
export const generateColoringPage = async (
  theme: string,
  variationIndex: number
): Promise<string> => {
  // Switched to flash-image for better reliability/speed. 
  // It produces standard high quality 1024x1024 images (1K).
  const model = 'gemini-2.5-flash-image';
  
  // Specific prompt engineering for coloring books
  const prompt = `
    A black and white coloring book page for children. 
    Theme: ${theme}. 
    Style: Bold, thick black lines, clean white background. 
    No shading, no gradients, no grayscale. High contrast line art. 
    Variation ${variationIndex + 1}: Make this scene distinct and fun to color.
    Ensure the subject is centered and suitable for printing on standard paper.
  `;

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: {
        parts: [{ text: prompt }],
      },
      config: {
        imageConfig: {
          aspectRatio: "3:4", // Standard paper-ish ratio
        },
      },
    });

    // Extract image
    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData && part.inlineData.data) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    throw new Error("No image data found in response");
  } catch (error) {
    console.error("Image generation error:", error);
    throw error;
  }
};

/**
 * Sends a chat message to the Gemini text model.
 */
export const sendChatMessage = async (
  history: ChatMessage[],
  newMessage: string
): Promise<string> => {
  const model = 'gemini-3-pro-preview';

  // Construct history for the chat model
  const contents = history.map(m => ({
    role: m.role,
    parts: [{ text: m.text }]
  }));
  
  contents.push({
    role: 'user',
    parts: [{ text: newMessage }]
  });

  const response = await ai.models.generateContent({
    model: model,
    contents: contents,
    config: {
      systemInstruction: "Eres 'Colorín', un asistente amigable y entusiasta que ayuda a niños y padres a inventar temas creativos para libros de colorear. Habla siempre en español. Sé breve, divertido y alentador.",
    }
  });

  return response.text || "Lo siento, no pude pensar en una respuesta.";
};

/**
 * Helper to suggest themes if the user is stuck (using text model)
 */
export const suggestThemes = async (): Promise<string[]> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: "Genera una lista JSON de 5 temas creativos y divertidos para un libro de colorear para niños (ej. 'Dinosaurios en el espacio', 'Gatos sirena'). Solo devuelve el array JSON de strings.",
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: { type: Type.STRING }
      }
    }
  });
  
  try {
    return JSON.parse(response.text || "[]");
  } catch (e) {
    return ["Animales de la selva", "Robot cocinero", "Castillos mágicos", "Superhéroes frutales", "Coches veloces"];
  }
};