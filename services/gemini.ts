import { GoogleGenAI, Type, Schema } from "@google/genai";
import { PlantIdentification } from "../types";

const apiKey = process.env.API_KEY;

// Initialize the client once. 
// Note: We create new instances in functions if we need to handle specific dynamic configs, 
// but for general usage a single instance is often sufficient unless keys change.
// However, the prompt instruction suggests creating a new instance if keys might change (e.g. via separate selection), 
// but here we use process.env.API_KEY which is static in this context.
const ai = new GoogleGenAI({ apiKey: apiKey });

const plantSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    name: { type: Type.STRING, description: "Common name of the plant" },
    scientificName: { type: Type.STRING, description: "Scientific name of the plant" },
    pronunciation: { type: Type.STRING, description: "Phonetic pronunciation guide for the scientific name (e.g. 'mon-STAIR-uh')" },
    description: { type: Type.STRING, description: "A brief description of the plant" },
    care: {
      type: Type.OBJECT,
      properties: {
        water: { type: Type.STRING, description: "Watering frequency and instructions" },
        sunlight: { type: Type.STRING, description: "Sunlight requirements" },
        soil: { type: Type.STRING, description: "Soil type preferences" },
        hardinessZone: { type: Type.STRING, description: "USDA hardiness zones" },
        tips: { 
          type: Type.ARRAY, 
          items: { type: Type.STRING },
          description: "List of 3-5 quick care tips" 
        }
      },
      required: ["water", "sunlight", "soil", "tips"]
    }
  },
  required: ["name", "scientificName", "pronunciation", "description", "care"]
};

export const identifyPlant = async (base64Image: string): Promise<PlantIdentification> => {
  try {
    const model = "gemini-3-pro-preview"; // Using the pro model for complex reasoning and image analysis

    const response = await ai.models.generateContent({
      model: model,
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: "image/jpeg", // Assuming JPEG for simplicity, or we could pass the type
              data: base64Image
            }
          },
          {
            text: "Identify this plant accurately. Provide its common name, scientific name, a phonetic pronunciation guide for the scientific name, a short description, and detailed care instructions including water, sunlight, soil, and hardiness zone."
          }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: plantSchema,
        systemInstruction: "You are an expert botanist and horticulturist."
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response text received");
    
    return JSON.parse(text) as PlantIdentification;

  } catch (error) {
    console.error("Error identifying plant:", error);
    throw error;
  }
};

export const streamChatResponse = async function* (
  history: { role: string; parts: { text: string }[] }[],
  newMessage: string,
  context?: string
) {
  try {
    const model = "gemini-3-pro-preview";
    
    // If there is context (e.g., about a previously identified plant), prepend it to the system instruction or the first message
    const systemInstruction = context 
      ? `You are a helpful gardening assistant. The user is currently looking at a plant identified as: ${context}. Answer questions related to this plant or general gardening.`
      : "You are a helpful gardening assistant. Answer questions about plants, gardening, and botany.";

    const chat = ai.chats.create({
      model: model,
      history: history,
      config: {
        systemInstruction: systemInstruction,
      }
    });

    const result = await chat.sendMessageStream({ message: newMessage });

    for await (const chunk of result) {
      const text = chunk.text;
      if (text) {
        yield text;
      }
    }
  } catch (error) {
    console.error("Error in chat stream:", error);
    throw error;
  }
};