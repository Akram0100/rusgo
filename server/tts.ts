// Russian text-to-speech voices, shared by server.ts (answers /api/tts) and scripts/generate-audio.ts
// (pre-generated MP3s), so both use the same model, voice and style.
import type { GoogleGenAI } from '@google/genai';
import { normalizeGeminiAudio, type AudioPayload } from './audioFormat.js';

export type { AudioPayload } from './audioFormat.js';

export const TTS_MODEL = 'gemini-3.8-flash-lite-tts';
export const TTS_VOICE = 'Kore';

/**
 * Gemini text-to-speech. Resolves to null when the response holds no audio and throws when the API fails
 * (the caller decides what a quota error means). The audio is a WAV or an MP3, see normalizeGeminiAudio.
 */
export async function synthesizeWithGemini(ai: GoogleGenAI, text: string, isSlow: boolean): Promise<AudioPayload | null> {
  const response = await ai.models.generateContent({
    model: TTS_MODEL,
    contents: [
      {
        role: 'user',
        parts: [
          {
            text,
            speechMetadata: {
              style: isSlow
                ? 'Slow and distinct articulation for beginner students'
                : 'Natural, warm native Russian speaker, friendly teacher tone',
            },
          },
        ],
      },
    ],
    config: {
      responseModalities: ['AUDIO'],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: TTS_VOICE },
        },
      },
    },
  });

  const inlineData = response.candidates?.[0]?.content?.parts?.[0]?.inlineData;
  if (!inlineData?.data) return null;
  return normalizeGeminiAudio(inlineData.data, inlineData.mimeType);
}
