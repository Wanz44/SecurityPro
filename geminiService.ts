
import { GoogleGenAI, Modality, Type } from "@google/genai";

// Initialize AI with API key from environment variable
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Helper function to decode base64 to Uint8Array as per guidelines
 */
function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

/**
 * Helper function to decode raw PCM audio data as per guidelines
 */
async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

/**
 * Intelligent Analytics: Analyze alert patterns or agent performance
 */
export const analyzeSecurityData = async (data: string) => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `En tant qu'expert en sécurité, analyse ces données et fournis un rapport stratégique: ${data}`,
    config: {
      temperature: 0.7,
      topP: 0.95,
      thinkingConfig: { thinkingBudget: 0 }
    }
  });
  return response.text;
};

/**
 * Complex Strategic Reasoning: Using thinking mode for logistical optimization
 */
export const optimizeLogistics = async (query: string) => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: `Problème logistique complexe de gardiennage: ${query}. Propose une solution optimisée détaillée.`,
    config: {
      thinkingConfig: { thinkingBudget: 32768 }
    }
  });
  return response.text;
};

/**
 * Image Analysis for Incident Reporting
 */
export const analyzeIncidentImage = async (base64Image: string, prompt: string) => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: {
      parts: [
        { inlineData: { mimeType: 'image/jpeg', data: base64Image } },
        { text: `Analyse cette image de sécurité dans le contexte suivant: ${prompt}` }
      ]
    }
  });
  return response.text;
};

/**
 * Search/Maps Grounding for Sites
 */
export const getNearbySecurityResources = async (location: { latitude: number, longitude: number }) => {
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: "Quels sont les services d'urgence (police, pompiers, hôpitaux) les plus proches de cette position ?",
    config: {
      tools: [{ googleMaps: {} }],
      toolConfig: {
        retrievalConfig: {
          latLng: location
        }
      }
    }
  });
  return {
    text: response.text,
    grounding: response.candidates?.[0]?.groundingMetadata?.groundingChunks || []
  };
};

/**
 * TTS: Convert text to audio for alerts using the recommended audio decoding pattern
 */
export const playAudioAlert = async (text: string) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: `Alerte de sécurité critique: ${text}` }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Kore' },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) return;

    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
    const audioBuffer = await decodeAudioData(decode(base64Audio), audioContext, 24000, 1);

    const source = audioContext.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(audioContext.destination);
    source.start();
  } catch (err) {
    console.error("TTS Error:", err);
  }
};
