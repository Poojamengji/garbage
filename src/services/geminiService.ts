import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

export async function validateGarbageImage(base64Image: string) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [
        {
          parts: [
            { text: "Analyze this image. Is it a photo of garbage, trash, or litter dumped in a public area? Respond in JSON format with three fields: 'isGarbage' (boolean), 'confidence' (number between 0 and 1), and 'reason' (string explaining why)." },
            {
              inlineData: {
                mimeType: "image/jpeg",
                data: base64Image.split(',')[1] || base64Image
              }
            }
          ]
        }
      ],
      config: {
        responseMimeType: "application/json"
      }
    });

    const result = JSON.parse(response.text);
    return result;
  } catch (error) {
    console.error("Gemini AI validation error:", error);
    return {
      isGarbage: true, // Fallback to true to allow reporting if AI fails
      confidence: 0.5,
      reason: "AI validation unavailable. Manual review required."
    };
  }
}
