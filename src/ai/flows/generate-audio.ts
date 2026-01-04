
'use server';

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';
import wav from 'wav';

async function toWav(
  pcmData: Buffer,
  channels = 1,
  rate = 24000,
  sampleWidth = 2
): Promise<string> {
  return new Promise((resolve, reject) => {
    const writer = new wav.Writer({
      channels,
      sampleRate: rate,
      bitDepth: sampleWidth * 8,
    });

    const bufs: any[] = [];
    writer.on('error', reject);
    writer.on('data', function (d) {
      bufs.push(d);
    });
    writer.on('end', function () {
      resolve(Buffer.concat(bufs).toString('base64'));
    });

    writer.write(pcmData);
    writer.end();
  });
}

const GenerateAudioInputSchema = z.object({
    textToSpeak: z.string(),
    language: z.string().describe('The simple language code for the audio output (e.g., "en", "hi").'),
});

// List of BCP-47 language codes supported by the TTS model
const supportedLanguages = [
    'en-US', 'en-GB', 'en-IN', 'en-AU', 'es-ES', 'es-US', 'fr-FR', 'fr-CA', 'de-DE', 
    'it-IT', 'ja-JP', 'pt-BR', 'ko-KR', 'ru-RU', 'nl-NL', 'pl-PL', 'sv-SE', 'tr-TR', 
    'uk-UA', 'ar-XA', 'cmn-CN', 'cmn-TW', 'hi-IN', 'id-ID', 'vi-VN'
];

// Mapping from our app's simple language codes to the more specific BCP-47 codes
const languageCodeMap: Record<string, string> = {
    en: 'en-US',
    hi: 'hi-IN',
    bn: 'bn-IN', // Bengali (India) - Note: TTS may have limited support, fallback might occur
    gu: 'gu-IN', // Gujarati (India) - Note: TTS may have limited support, fallback might occur
    kn: 'kn-IN', // Kannada (India) - Note: TTS may have limited support, fallback might occur
    ml: 'ml-IN', // Malayalam (India) - Note: TTS may have limited support, fallback might occur
    mr: 'mr-IN', // Marathi (India) - Note: TTS may have limited support, fallback might occur
    pa: 'pa-IN', // Punjabi (India) - Note: TTS may have limited support, fallback might occur
    ta: 'ta-IN', // Tamil (India) - Note: TTS may have limited support, fallback might occur
    te: 'te-IN', // Telugu (India) - Note: TTS may have limited support, fallback might occur
};


const generateAudioFlow = ai.defineFlow(
  {
    name: 'generateAudioFlow',
    inputSchema: GenerateAudioInputSchema,
    outputSchema: z.string(),
  },
  async ({ textToSpeak, language }) => {
    // Determine the language code to use, defaulting to en-US if not supported
    const mappedLang = languageCodeMap[language] || language;
    const languageCode = supportedLanguages.includes(mappedLang) ? mappedLang : 'en-US';

    const { media } = await ai.generate({
      model: googleAI.model('gemini-2.5-flash-preview-tts'),
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Algenib' },
          },
          languageCode: languageCode, // Correctly nested language code
        },
      },
      prompt: textToSpeak,
    });

    if (!media) {
      throw new Error('No media returned from TTS model');
    }

    const audioBuffer = Buffer.from(
      media.url.substring(media.url.indexOf(',') + 1),
      'base64'
    );

    const wavBase64 = await toWav(audioBuffer);
    return `data:audio/wav;base64,${wavBase64}`;
  }
);

export async function generateAudio(input: z.infer<typeof GenerateAudioInputSchema>): Promise<string> {
    return generateAudioFlow(input);
}
