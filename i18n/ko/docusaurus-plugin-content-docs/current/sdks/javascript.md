---
sidebar_position: 1
---

# JavaScript SDK

Parallax AI JavaScript/TypeScript SDK를 사용하여 쉽게 API를 호출하세요.

## 설치

```bash
npm install @parallax-ai/sdk
# 또는
yarn add @parallax-ai/sdk
# 또는
pnpm add @parallax-ai/sdk
```

## 빠른 시작

```javascript
import { ParallaxAI } from '@parallax-ai/sdk';

const parallax = new ParallaxAI({
  apiKey: 'pk_your_api_key',
});

// Chat Completion
const response = await parallax.chat.completions.create({
  model: 'gpt-4o',
  messages: [
    { role: 'user', content: '안녕하세요!' }
  ],
});

console.log(response.choices[0].message.content);
```

## 설정 옵션

```typescript
import { ParallaxAI } from '@parallax-ai/sdk';

const parallax = new ParallaxAI({
  apiKey: 'pk_your_api_key',        // 필수
  baseUrl: 'https://api.parallax.kr', // 선택 (기본값)
  timeout: 60000,                    // 타임아웃 (ms, 기본값: 60000)
  maxRetries: 3,                     // 재시도 횟수 (기본값: 2)
});
```

## Chat Completions

### 기본 사용

```typescript
const response = await parallax.chat.completions.create({
  model: 'gpt-4o',
  messages: [
    { role: 'system', content: '당신은 친절한 AI 어시스턴트입니다.' },
    { role: 'user', content: '오늘 날씨가 어때?' },
  ],
  temperature: 0.7,
  max_tokens: 1000,
});

console.log(response.choices[0].message.content);
console.log(`Tokens used: ${response.usage.total_tokens}`);
```

### 스트리밍

```typescript
const stream = await parallax.chat.completions.create({
  model: 'gpt-4o',
  messages: [{ role: 'user', content: '긴 이야기를 해줘' }],
  stream: true,
});

for await (const chunk of stream) {
  const content = chunk.choices[0]?.delta?.content;
  if (content) {
    process.stdout.write(content);
  }
}
```

### Vision (이미지 분석)

```typescript
const response = await parallax.chat.completions.create({
  model: 'gpt-4o',
  messages: [
    {
      role: 'user',
      content: [
        { type: 'text', text: '이 이미지를 설명해주세요.' },
        { type: 'image_url', image_url: { url: 'https://example.com/image.jpg' } }
      ],
    },
  ],
});

console.log(response.choices[0].message.content);
```

### 함수 호출 (Function Calling)

```typescript
const response = await parallax.chat.completions.create({
  model: 'gpt-4o',
  messages: [{ role: 'user', content: '서울 날씨 알려줘' }],
  tools: [
    {
      type: 'function',
      function: {
        name: 'get_weather',
        description: '특정 위치의 날씨를 조회합니다',
        parameters: {
          type: 'object',
          properties: {
            location: { type: 'string', description: '도시 이름' },
          },
          required: ['location'],
        },
      },
    },
  ],
});

const toolCall = response.choices[0].message.tool_calls?.[0];
if (toolCall) {
  console.log('Function:', toolCall.function.name);
  console.log('Arguments:', toolCall.function.arguments);
}
```

## Images

### 이미지 생성

```typescript
const response = await parallax.images.generate({
  model: 'dall-e-3',
  prompt: 'A serene Japanese garden with cherry blossoms',
  size: '1024x1024',
  quality: 'hd',
  n: 1,
});

console.log('Image URL:', response.data[0].url);
```

### 다중 이미지 생성

```typescript
const response = await parallax.images.generate({
  model: 'dall-e-3',
  prompt: 'Cute cartoon cat',
  n: 4,
});

response.data.forEach((image, index) => {
  console.log(`Image ${index + 1}: ${image.url}`);
});
```

## Audio (TTS)

### 텍스트를 음성으로 변환

```typescript
const audioBuffer = await parallax.audio.speech.create({
  model: 'tts-1-hd',
  input: '안녕하세요, Parallax AI입니다.',
  voice: 'nova',
  response_format: 'mp3',
});

// Node.js에서 파일로 저장
import fs from 'fs';
fs.writeFileSync('output.mp3', Buffer.from(audioBuffer));
```

### 브라우저에서 재생

```typescript
const audioBuffer = await parallax.audio.speech.create({
  model: 'tts-1',
  input: '안녕하세요!',
  voice: 'alloy',
});

const blob = new Blob([audioBuffer], { type: 'audio/mpeg' });
const url = URL.createObjectURL(blob);
const audio = new Audio(url);
audio.play();
```

## Video

### 비디오 생성

```typescript
// 비디오 생성 시작
const video = await parallax.video.generate({
  prompt: 'A drone flying over mountains at sunrise',
  model: 'veo-2',
  duration: 5,
  aspect_ratio: '16:9',
});

console.log(`Video ID: ${video.id}`);
console.log(`Status: ${video.status}`);
```

### 비디오 상태 확인 및 대기

```typescript
// 상태 폴링
const result = await parallax.video.waitForCompletion(video.id, {
  pollInterval: 5000,  // 5초마다 확인
  timeout: 300000,     // 5분 타임아웃
});

console.log('Video URL:', result.video_url);
console.log('Thumbnail:', result.thumbnail_url);
```

### 수동 상태 확인

```typescript
const status = await parallax.video.getStatus(video.id);

if (status.status === 'completed') {
  console.log('Video URL:', status.video_url);
} else if (status.status === 'failed') {
  console.error('Failed:', status.error.message);
} else {
  console.log(`Progress: ${status.progress}%`);
}
```

## Storage

### 파일 업로드

```typescript
// Node.js
import fs from 'fs';

const file = await parallax.storage.upload(
  fs.createReadStream('./image.png'),
  {
    purpose: 'vision',
    folder: 'my-project',
  }
);

console.log('File URL:', file.url);

// 브라우저
const fileInput = document.getElementById('fileInput') as HTMLInputElement;
const file = await parallax.storage.upload(fileInput.files[0], {
  purpose: 'general',
});
```

### 파일 목록 조회

```typescript
const files = await parallax.storage.list({
  purpose: 'vision',
  limit: 20,
});

files.data.forEach(file => {
  console.log(`${file.filename}: ${file.url}`);
});
```

### 파일 삭제

```typescript
const result = await parallax.storage.delete('file_abc123');
console.log('Deleted:', result.deleted);
```

## Workflows

### 워크플로우 실행

```typescript
// 비동기 실행
const run = await parallax.workflows.trigger('wf_abc123', {
  inputs: {
    customer_name: '홍길동',
    query: '주문 상태 확인',
  },
});

console.log(`Run ID: ${run.id}`);

// 완료 대기
const result = await parallax.workflows.waitForCompletion(run.id);
console.log('Output:', result.outputs);
```

### 동기 실행

```typescript
const result = await parallax.workflows.trigger('wf_abc123', {
  inputs: { query: '재고 확인' },
  async: false,  // 동기 실행
});

console.log('Output:', result.outputs);
```

### 워크플로우 목록

```typescript
const workflows = await parallax.workflows.list();

workflows.data.forEach(wf => {
  console.log(`${wf.name}: ${wf.description}`);
});
```

## 에러 처리

```typescript
import { ParallaxAI, ParallaxAIError } from '@parallax-ai/sdk';

const parallax = new ParallaxAI({ apiKey: 'pk_your_api_key' });

try {
  const response = await parallax.chat.completions.create({
    model: 'gpt-4o',
    messages: [{ role: 'user', content: 'Hello' }],
  });
} catch (error) {
  if (error instanceof ParallaxAIError) {
    console.error('Error type:', error.type);
    console.error('Error code:', error.code);
    console.error('Message:', error.message);
    console.error('Status:', error.status);

    if (error.type === 'rate_limit_error') {
      console.log(`Retry after: ${error.retryAfter} seconds`);
    }
  } else {
    throw error;
  }
}
```

### 에러 타입

```typescript
import {
  AuthenticationError,
  RateLimitError,
  InvalidRequestError,
  InsufficientTokensError,
  ServerError,
} from '@parallax-ai/sdk';

try {
  // API 호출
} catch (error) {
  if (error instanceof AuthenticationError) {
    // API 키 확인 필요
  } else if (error instanceof RateLimitError) {
    // 재시도 로직
    await sleep(error.retryAfter * 1000);
  } else if (error instanceof InsufficientTokensError) {
    // 토큰 충전 필요
  }
}
```

## TypeScript 지원

SDK는 완전한 TypeScript 지원을 제공합니다:

```typescript
import type {
  ChatCompletionRequest,
  ChatCompletionResponse,
  ImageGenerateRequest,
  ImageGenerateResponse,
  Message,
  Model,
} from '@parallax-ai/sdk';

const messages: Message[] = [
  { role: 'system', content: 'You are a helpful assistant.' },
  { role: 'user', content: 'Hello!' },
];

const request: ChatCompletionRequest = {
  model: 'gpt-4o',
  messages,
  temperature: 0.7,
};

const response: ChatCompletionResponse = await parallax.chat.completions.create(request);
```

## 프레임워크 통합

### Next.js API Route

```typescript
// app/api/chat/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { ParallaxAI } from '@parallax-ai/sdk';

const parallax = new ParallaxAI({
  apiKey: process.env.PARALLAX_API_KEY!,
});

export async function POST(req: NextRequest) {
  const { message } = await req.json();

  const response = await parallax.chat.completions.create({
    model: 'gpt-4o',
    messages: [{ role: 'user', content: message }],
  });

  return NextResponse.json({
    content: response.choices[0].message.content,
  });
}
```

### Express.js

```typescript
import express from 'express';
import { ParallaxAI } from '@parallax-ai/sdk';

const app = express();
const parallax = new ParallaxAI({ apiKey: process.env.PARALLAX_API_KEY! });

app.post('/api/chat', async (req, res) => {
  try {
    const response = await parallax.chat.completions.create({
      model: 'gpt-4o',
      messages: req.body.messages,
    });

    res.json(response);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(3000);
```

## 환경 변수

SDK는 환경 변수에서 자동으로 API 키를 읽습니다:

```bash
# .env
PARALLAX_API_KEY=pk_your_api_key
```

```typescript
// API 키를 명시적으로 전달하지 않아도 됩니다
const parallax = new ParallaxAI();
```
