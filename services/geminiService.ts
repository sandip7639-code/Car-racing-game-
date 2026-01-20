
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const getRaceCommentary = async (carName: string, trackName: string, position: number) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Generate a short, high-energy 2-sentence racing commentary for a racer named using a ${carName} on the ${trackName} track, who finished in position ${position}. Make it sound like an arcade announcer.`,
    });
    return response.text || "Unbelievable finish! What a performance!";
  } catch (error) {
    console.error("Gemini Commentary Error:", error);
    return "What a race! The crowd is going wild!";
  }
};

export const getCarUpgradeAdvice = async (carName: string, stats: any) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `You are a professional race car tuner. Give a short tip for upgrading a ${carName} with these current stats: Speed ${stats.speed}, Acceleration ${stats.acceleration}, Handling ${stats.handling}. Keep it under 20 words.`,
    });
    return response.text || "Balance is key. Focus on handling for tight corners.";
  } catch (error) {
    return "Upgrade your nitrous for that extra push on straights!";
  }
};
