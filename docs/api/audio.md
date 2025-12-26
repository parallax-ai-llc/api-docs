---
sidebar_position: 4
---

# Audio (TTS)

Convert text to speech.

## Text to Speech

Convert text to audio speech.

```
POST /v1/audio/speech
```

:::warning Coming Soon
This API endpoint is currently under development and will return `501 Not Implemented`.
:::

### Request Body

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `input` | string | Yes | Text to convert to speech (max 4096 characters) |
| `model` | string | No | Model to use (default: `tts-1`) |
| `voice` | string | No | Voice type (default: `alloy`) |
| `speed` | number | No | Playback speed (0.25-4.0, default: 1.0) |
| `response_format` | string | No | Audio format (default: `mp3`) |

### Supported Models

| Model | Provider | Description |
|-------|----------|-------------|
| `tts-1` | OpenAI | Standard TTS - Fast generation |
| `tts-1-hd` | OpenAI | High quality TTS |
| `eleven-multilingual-v2` | ElevenLabs | High quality multilingual voice |

### Voice Types (OpenAI)

| Voice | Description |
|-------|-------------|
| `alloy` | Neutral and balanced voice |
| `echo` | Calm and natural male voice |
| `fable` | Expressive British voice |
| `onyx` | Deep and authoritative male voice |
| `nova` | Warm and friendly female voice |
| `shimmer` | Bright and lively female voice |

### Audio Formats

| Format | Description |
|--------|-------------|
| `mp3` | MP3 format (default) |
| `opus` | Opus format - Low latency |
| `aac` | AAC format |
| `flac` | FLAC format - Lossless |
| `wav` | WAV format - Lossless |

### Request Example

```bash
curl https://api.parallax.kr/v1/audio/speech \
  -H "Authorization: Bearer pk_your_api_key" \
  -H "Content-Type: application/json" \
  -d '{
    "input": "Hello. Welcome to Parallax AI text-to-speech service.",
    "model": "tts-1-hd",
    "voice": "nova",
    "speed": 1.0,
    "response_format": "mp3"
  }' \
  --output speech.mp3
```

### Response

On success, audio binary data is returned:

```http
HTTP/1.1 200 OK
Content-Type: audio/mpeg
Content-Length: 45678
X-Usage-Tokens: 150
```

### Response Headers

| Header | Description |
|--------|-------------|
| `Content-Type` | Audio MIME type |
| `Content-Length` | Audio file size (bytes) |
| `X-Usage-Tokens` | Tokens used |

## Example Code

### JavaScript

```javascript
async function textToSpeech(text) {
  const response = await fetch('https://api.parallax.kr/v1/audio/speech', {
    method: 'POST',
    headers: {
      'Authorization': 'Bearer pk_your_api_key',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      input: text,
      model: 'tts-1-hd',
      voice: 'nova',
    }),
  });

  if (!response.ok) {
    throw new Error(`TTS failed: ${response.statusText}`);
  }

  // Convert to Blob
  const audioBlob = await response.blob();

  // Play audio
  const audioUrl = URL.createObjectURL(audioBlob);
  const audio = new Audio(audioUrl);
  audio.play();

  return audioBlob;
}

// Usage
textToSpeech('Hello, nice to meet you!')
  .then(() => console.log('Audio played'))
  .catch(error => console.error(error));
```

### JavaScript (Node.js - Save to File)

```javascript
const fs = require('fs');
const fetch = require('node-fetch');

async function saveAudioToFile(text, filename) {
  const response = await fetch('https://api.parallax.kr/v1/audio/speech', {
    method: 'POST',
    headers: {
      'Authorization': 'Bearer pk_your_api_key',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      input: text,
      model: 'tts-1-hd',
      voice: 'nova',
      response_format: 'mp3',
    }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error.message);
  }

  const buffer = await response.buffer();
  fs.writeFileSync(filename, buffer);
  console.log(`Audio saved to ${filename}`);
}

// Usage
saveAudioToFile('The weather is nice today.', 'output.mp3');
```

### Python

```python
import requests

def text_to_speech(text, filename='output.mp3'):
    response = requests.post(
        'https://api.parallax.kr/v1/audio/speech',
        headers={
            'Authorization': 'Bearer pk_your_api_key',
            'Content-Type': 'application/json',
        },
        json={
            'input': text,
            'model': 'tts-1-hd',
            'voice': 'nova',
            'response_format': 'mp3',
        }
    )

    if not response.ok:
        error = response.json()
        raise Exception(error['error']['message'])

    with open(filename, 'wb') as f:
        f.write(response.content)

    print(f"Audio saved to {filename}")
    return filename

# Usage
text_to_speech('Hello, this is Parallax AI.')
```

## Handling Long Text

Text exceeding 4096 characters must be split into multiple requests:

```javascript
async function textToSpeechLong(text, maxChars = 4000) {
  const chunks = [];

  // Split by sentences
  const sentences = text.split(/(?<=[.!?])\s+/);
  let currentChunk = '';

  for (const sentence of sentences) {
    if ((currentChunk + sentence).length > maxChars) {
      if (currentChunk) chunks.push(currentChunk.trim());
      currentChunk = sentence;
    } else {
      currentChunk += ' ' + sentence;
    }
  }
  if (currentChunk) chunks.push(currentChunk.trim());

  // TTS request for each chunk
  const audioBlobs = [];
  for (const chunk of chunks) {
    const response = await fetch('https://api.parallax.kr/v1/audio/speech', {
      method: 'POST',
      headers: {
        'Authorization': 'Bearer pk_your_api_key',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        input: chunk,
        model: 'tts-1-hd',
        voice: 'nova',
      }),
    });

    audioBlobs.push(await response.blob());
  }

  return audioBlobs;
}
```

## Token Usage

TTS consumes tokens based on input character count:

| Model | Tokens per Character |
|-------|---------------------|
| `tts-1` | 1 character = 1 token |
| `tts-1-hd` | 1 character = 2 tokens |
| `eleven-multilingual-v2` | 1 character = 3 tokens |

Example: "Hello" (5 characters) → 10 tokens with tts-1-hd

:::tip Tip
For long text, using the standard `tts-1` model can save costs. The quality difference is minimal.
:::
