import { GoogleGenAI, Type, Schema } from "@google/genai";
import { Itinerary, ChatMessage, GroundingChunk } from "../types";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

// --- Itinerary Generation (Structured JSON) ---

const itinerarySchema: Schema = {
  type: Type.OBJECT,
  properties: {
    destination: { type: Type.STRING },
    tripName: { type: Type.STRING },
    days: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          day: { type: Type.INTEGER },
          theme: { type: Type.STRING },
          activities: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                time: { type: Type.STRING },
                activity: { type: Type.STRING },
                location: { type: Type.STRING },
                description: { type: Type.STRING },
                type: { 
                  type: Type.STRING, 
                  enum: ['food', 'sightseeing', 'adventure', 'relax', 'transport'] 
                }
              },
              required: ['time', 'activity', 'location', 'description', 'type']
            }
          }
        },
        required: ['day', 'theme', 'activities']
      }
    }
  },
  required: ['destination', 'tripName', 'days']
};

export const generateItinerary = async (
  destination: string,
  days: number,
  interests: string,
  budget: string
): Promise<Itinerary> => {
  try {
    const prompt = `Create a comprehensive ${days}-day travel itinerary for ${destination}. 
    Budget level: ${budget}. 
    Interests: ${interests}.
    
    Ensure the itinerary is logical, grouping nearby locations. 
    Provide specific restaurant names and real locations.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: itinerarySchema,
        temperature: 0.4,
      },
    });

    const text = response.text;
    if (!text) throw new Error("No data returned");
    return JSON.parse(text) as Itinerary;
  } catch (error) {
    console.error("Itinerary generation error:", error);
    throw error;
  }
};

// --- Chat Advisor (Live Grounding) ---

export const streamChatResponse = async (
  history: ChatMessage[],
  newMessage: string,
  userLocation?: { lat: number; lng: number },
  onChunk?: (text: string) => void
): Promise<{ text: string; groundingChunks?: GroundingChunk[] }> => {
  
  // Format history for Gemini
  // Note: Grounding tools don't support multi-turn chat history perfectly in all contexts within the SDK helper yet,
  // but we can simulate it or just send the latest context if we want fresh grounded results.
  // For this implementation, we will use generateContent with the last query + context summary to ensure grounding works best.
  
  const context = history.slice(-4).map(h => `${h.role}: ${h.text}`).join('\n');
  const fullPrompt = `Context:\n${context}\n\nUser Question: ${newMessage}\n\nProvide a helpful, modern travel agent response. Use Google Maps to find specific places if asked. Use Google Search for events or news.`;

  const toolConfig: any = {};
  if (userLocation) {
    toolConfig.retrievalConfig = {
      latLng: {
        latitude: userLocation.lat,
        longitude: userLocation.lng
      }
    };
  }

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash', // Using 2.5 flash for speed with tools
    contents: fullPrompt,
    config: {
      tools: [{ googleSearch: {} }, { googleMaps: {} }],
      toolConfig: toolConfig, // Only valid if tools are present
    },
  });

  const text = response.text || "I couldn't find that information.";
  const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks as GroundingChunk[] | undefined;

  return { text, groundingChunks };
};