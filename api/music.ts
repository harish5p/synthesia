import type { VercelRequest, VercelResponse } from '@vercel/node';

const ELEVENLABS_API = 'https://api.elevenlabs.io/v1';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.ELEVENLABS_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'API key not configured' });
  }

  const { prompt, duration_ms } = req.body;
  if (!prompt) {
    return res.status(400).json({ error: 'Missing prompt parameter' });
  }

  try {
    const response = await fetch(`${ELEVENLABS_API}/music/detailed`, {
      method: 'POST',
      headers: {
        'xi-api-key': apiKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        prompt,
        music_length_ms: duration_ms || 30000,
        force_instrumental: true,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      console.error('ElevenLabs Music error:', error);
      return res.status(response.status).json({ error: 'Music generation failed' });
    }

    const audioBuffer = await response.arrayBuffer();
    
    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.send(Buffer.from(audioBuffer));
  } catch (err) {
    console.error('Music proxy error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}
