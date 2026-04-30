/**
 * API client for ElevenLabs proxy endpoints
 * All calls go through our serverless proxy to protect the API key
 */

const BASE_URL = '/api';

async function fetchAudio(url: string, body: object): Promise<ArrayBuffer> {
  const response = await fetch(`${BASE_URL}${url}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  
  if (!response.ok) {
    throw new Error(`API error: ${response.status} ${response.statusText}`);
  }
  
  return response.arrayBuffer();
}

export async function generateSFX(text: string, durationSeconds?: number): Promise<ArrayBuffer> {
  return fetchAudio('/sfx', { text, duration_seconds: durationSeconds });
}

export async function generateMusic(prompt: string, durationMs: number): Promise<ArrayBuffer> {
  return fetchAudio('/music', { prompt, duration_ms: durationMs });
}

export async function generateTTS(text: string, voiceId?: string): Promise<ArrayBuffer> {
  return fetchAudio('/tts', { text, voice_id: voiceId });
}
