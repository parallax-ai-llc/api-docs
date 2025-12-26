---
sidebar_position: 4
---

# Audio (TTS)

텍스트를 음성으로 변환합니다.

## Text to Speech

텍스트를 음성 오디오로 변환합니다.

```
POST /v1/audio/speech
```

### 요청 본문

| 파라미터 | 타입 | 필수 | 설명 |
|---------|------|------|------|
| `input` | string | Yes | 음성으로 변환할 텍스트 (최대 4096자) |
| `model` | string | No | 사용할 모델 (기본값: `tts-1`) |
| `voice` | string | No | 음성 종류 (기본값: `alloy`) |
| `speed` | number | No | 재생 속도 (0.25-4.0, 기본값: 1.0) |
| `response_format` | string | No | 오디오 형식 (기본값: `mp3`) |

### 지원 모델

| 모델 | 제공자 | 설명 |
|------|--------|------|
| `tts-1` | OpenAI | 표준 TTS - 빠른 생성 |
| `tts-1-hd` | OpenAI | 고품질 TTS |
| `eleven-multilingual-v2` | ElevenLabs | 다국어 지원 고품질 음성 |

### 음성 종류 (OpenAI)

| 음성 | 설명 |
|------|------|
| `alloy` | 중성적이고 균형 잡힌 목소리 |
| `echo` | 차분하고 자연스러운 남성 목소리 |
| `fable` | 표현력 있는 영국식 목소리 |
| `onyx` | 깊고 무게감 있는 남성 목소리 |
| `nova` | 따뜻하고 친근한 여성 목소리 |
| `shimmer` | 밝고 생동감 있는 여성 목소리 |

### 오디오 형식

| 형식 | 설명 |
|------|------|
| `mp3` | MP3 형식 (기본값) |
| `opus` | Opus 형식 - 낮은 지연시간 |
| `aac` | AAC 형식 |
| `flac` | FLAC 형식 - 무손실 |
| `wav` | WAV 형식 - 무손실 |

### 요청 예시

```bash
curl https://api.parallax.kr/v1/audio/speech \
  -H "Authorization: Bearer pk_your_api_key" \
  -H "Content-Type: application/json" \
  -d '{
    "input": "안녕하세요. Parallax AI 음성 합성 서비스입니다.",
    "model": "tts-1-hd",
    "voice": "nova",
    "speed": 1.0,
    "response_format": "mp3"
  }' \
  --output speech.mp3
```

### 응답

성공 시 오디오 바이너리 데이터가 반환됩니다:

```http
HTTP/1.1 200 OK
Content-Type: audio/mpeg
Content-Length: 45678
X-Usage-Tokens: 150
```

### 응답 헤더

| 헤더 | 설명 |
|------|------|
| `Content-Type` | 오디오 MIME 타입 |
| `Content-Length` | 오디오 파일 크기 (바이트) |
| `X-Usage-Tokens` | 사용된 토큰 수 |

## 예시 코드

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

  // Blob으로 변환
  const audioBlob = await response.blob();

  // 오디오 재생
  const audioUrl = URL.createObjectURL(audioBlob);
  const audio = new Audio(audioUrl);
  audio.play();

  return audioBlob;
}

// 사용
textToSpeech('안녕하세요, 반갑습니다!')
  .then(() => console.log('Audio played'))
  .catch(error => console.error(error));
```

### JavaScript (Node.js - 파일 저장)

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

// 사용
saveAudioToFile('오늘 날씨가 좋네요.', 'output.mp3');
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

# 사용
text_to_speech('안녕하세요, Parallax AI입니다.')
```

## 긴 텍스트 처리

4096자를 초과하는 텍스트는 여러 요청으로 분할해야 합니다:

```javascript
async function textToSpeechLong(text, maxChars = 4000) {
  const chunks = [];

  // 문장 단위로 분할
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

  // 각 청크에 대해 TTS 요청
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

## 토큰 소비

TTS는 입력 문자 수에 따라 토큰을 소비합니다:

| 모델 | 문자당 토큰 |
|------|------------|
| `tts-1` | 1 문자 = 1 토큰 |
| `tts-1-hd` | 1 문자 = 2 토큰 |
| `eleven-multilingual-v2` | 1 문자 = 3 토큰 |

예: "안녕하세요" (5자) → tts-1-hd 사용 시 10 토큰

:::tip 팁
긴 텍스트의 경우, 표준 `tts-1` 모델을 사용하면 비용을 절약할 수 있습니다. 품질 차이는 미세합니다.
:::
