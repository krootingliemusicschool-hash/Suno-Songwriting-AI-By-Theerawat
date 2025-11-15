
import { GoogleGenAI, Type } from "@google/genai";
import type { SongData, Hook, EmotionalPoint, Lyrics, SongStructure } from "../types";

const API_KEY = process.env.API_KEY;
if (!API_KEY) {
  console.warn("API_KEY environment variable not set. Using a placeholder.");
}
const ai = new GoogleGenAI({ apiKey: API_KEY || "YOUR_API_KEY_HERE" });

const model = 'gemini-2.5-flash';

const systemInstruction = "You are an expert AI developer and music producer assistant. Your goal is to help users write hit songs by guiding them through creative thinking steps used by professional songwriters. Be friendly, inspiring, and professional.";

export const generateSongConcept = async (
  audience: string,
  mood: string,
  situation: string,
  platform: string
): Promise<string> => {
  try {
    const prompt = `Generate a one-sentence song concept summary based on these elements:
    - Target Audience: ${audience}
    - Mood/Emotion: ${mood}
    - Situation/Story: ${situation}
    - Target Platform: ${platform}
    
    Example: "A nostalgic indie-pop song about two childhood friends reconnecting after years apart, perfect for a coming-of-age movie soundtrack."
    
    Keep it concise and inspiring.`;

    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: { systemInstruction },
    });
    return response.text.trim();
  } catch (error) {
    console.error("Error generating song concept:", error);
    return "Error: Could not generate a song concept. Please try again.";
  }
};

export const generateHooks = async (concept: string): Promise<Hook[]> => {
    try {
        const prompt = `Based on the song concept "${concept}", generate 5 catchy hooks or song titles. 
        For each hook, provide a "hookScore" (0-100) based on readability, emotional power, and memorability, and a brief "justification".`;

        const response = await ai.models.generateContent({
            model,
            contents: prompt,
            config: {
                systemInstruction,
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            hookText: { type: Type.STRING },
                            hookScore: { type: Type.NUMBER },
                            justification: { type: Type.STRING },
                        },
                        required: ["hookText", "hookScore", "justification"],
                    },
                },
            },
        });
        
        return JSON.parse(response.text);
    } catch (error) {
        console.error("Error generating hooks:", error);
        return [];
    }
};

export const generateLyricsForPart = async (part: string, songData: SongData): Promise<string> => {
    try {
        const prompt = `
        I'm writing a song with the following details:
        - Concept: ${songData.concept}
        - Selected Hook: "${songData.selectedHook?.hookText}"
        - Style: ${songData.style}
        - Emotional Intensity for this part: ${songData.emotionalCurve.find(p => p.name.toLowerCase().replace(' ', '') === part)?.intensity || 'medium'}
        
        Here are the lyrics written so far:
        ${Object.entries(songData.lyrics).filter(([, value]) => value).map(([key, value]) => `[${key}]\n${value}`).join('\n\n')}

        Now, please write the lyrics for the [${part}] section. Be creative, follow the emotional curve, and stay consistent with the existing lyrics. Only return the lyrics for this part.
        `;
        const response = await ai.models.generateContent({
            model,
            contents: prompt,
            config: { systemInstruction },
        });
        return response.text.trim();
    } catch (error) {
        console.error(`Error generating lyrics for ${part}:`, error);
        return `Error generating lyrics for ${part}.`;
    }
};

export const generateMelodyIdeas = async (songData: SongData): Promise<string> => {
    try {
        const prompt = `
        Based on the song concept "${songData.concept}", mood, and style "${songData.style}", suggest some melody patterns and ideas for the chorus. 
        Describe the key/scale and melodic shape.
        
        For example: "For this emotional pop song, a C Major key would work well. The chorus melody could start on the root note, rise dramatically on the key phrase, and then resolve down, creating a feeling of hopeful release. Think simple, memorable quarter-note rhythms."
        `;
        const response = await ai.models.generateContent({
            model,
            contents: prompt,
            config: { systemInstruction },
        });
        return response.text.trim();
    } catch (error) {
        console.error("Error generating melody ideas:", error);
        return "Could not generate melody ideas.";
    }
};


export const generateViralMomentIdeas = async (songData: SongData): Promise<string> => {
    try {
        const prompt = `
        Analyze the song's concept, hook, and lyrics to define a 15-20 second "viral moment" perfect for TikTok or YouTube Shorts.
        Suggest a specific lyrical punchline, a moment for a crowd shout, or a visual cue for a music video that would make this section highly shareable.

        - Concept: ${songData.concept}
        - Hook: ${songData.selectedHook?.hookText}
        - Lyrics: 
        ${Object.entries(songData.lyrics).filter(([, value]) => value).map(([key, value]) => `[${key}]\n${value}`).join('\n\n')}
        `;

        const response = await ai.models.generateContent({
            model,
            contents: prompt,
            config: { systemInstruction },
        });
        return response.text.trim();
    } catch (error) {
        console.error("Error generating viral moment ideas:", error);
        return "Could not generate viral moment ideas.";
    }
}


export const generateSunoPrompt = (songData: SongData): string => {
  const lyricsString = Object.entries(songData.lyrics)
    .filter(([, value]) => value.trim() !== '')
    .map(([key, value]) => {
        const formattedKey = key.replace(/([A-Z])/g, ' $1').replace(/(\d)/, ' $1').trim();
        const capitalizedKey = formattedKey.charAt(0).toUpperCase() + formattedKey.slice(1);
        return `[${capitalizedKey}]\n${value}`;
    })
    .join('\n\n');

  return `[Style: ${songData.style}, ${songData.emotionalCurve.find(p => p.name === 'Chorus 1')?.intensity || 'medium'} intensity]
[Concept: ${songData.concept}]
[Title: ${songData.selectedHook?.hookText}]

${lyricsString}
`;
};

export const generateCoverArt = async (prompt: string): Promise<string> => {
    try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        const response = await ai.models.generateImages({
            model: 'imagen-4.0-generate-001',
            prompt: `Album cover art for a song with the concept: "${prompt}". Minimalist, aesthetic, high-resolution.`,
            config: {
                numberOfImages: 1,
                outputMimeType: 'image/jpeg',
                aspectRatio: '1:1',
            },
        });

        if (response.generatedImages && response.generatedImages.length > 0) {
            const base64ImageBytes: string = response.generatedImages[0].image.imageBytes;
            return `data:image/jpeg;base64,${base64ImageBytes}`;
        }
        return "";
    } catch (error) {
        console.error("Error generating cover art:", error);
        return "";
    }
}
