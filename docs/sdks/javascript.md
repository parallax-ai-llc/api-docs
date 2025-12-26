---
sidebar_position: 1
---

# JavaScript SDK

Use the Parallax AI JavaScript/TypeScript SDK to easily call APIs.

## Installation

```bash
npm install @parallax-ai/sdk
# or
yarn add @parallax-ai/sdk
# or
pnpm add @parallax-ai/sdk
```

## Quick Start

```javascript
import { ParallaxAI } from '@parallax-ai/sdk';

const parallax = new ParallaxAI({
  apiKey: 'pk_your_api_key',
});

// Chat Completion
const response = await parallax.chat.completions.create({
  model: 'gpt-4o',
  messages: [
    { role: 'user', content: 'Hello!' }
  ],
});

console.log(response.choices[0].message.content);
```

## Configuration Options

```typescript
import { ParallaxAI } from '@parallax-ai/sdk';

const parallax = new ParallaxAI({
  apiKey: 'pk_your_api_key',        // Required
  baseUrl: 'https://api.parallax.kr', // Optional (default)
  timeout: 60000,                    // Timeout (ms, default: 60000)
  maxRetries: 3,                     // Retry count (default: 2)
});
```

## Chat Completions

### Basic Usage

```typescript
const response = await parallax.chat.completions.create({
  model: 'gpt-4o',
  messages: [
    { role: 'system', content: 'You are a friendly AI assistant.' },
    { role: 'user', content: 'How is the weather today?' },
  ],
  temperature: 0.7,
  max_tokens: 1000,
});

console.log(response.choices[0].message.content);
console.log(`Tokens used: ${response.usage.total_tokens}`);
```

### Streaming

```typescript
const stream = await parallax.chat.completions.create({
  model: 'gpt-4o',
  messages: [{ role: 'user', content: 'Tell me a long story' }],
  stream: true,
});

for await (const chunk of stream) {
  const content = chunk.choices[0]?.delta?.content;
  if (content) {
    process.stdout.write(content);
  }
}
```

### Vision (Image Analysis)

```typescript
const response = await parallax.chat.completions.create({
  model: 'gpt-4o',
  messages: [
    {
      role: 'user',
      content: [
        { type: 'text', text: 'Please describe this image.' },
        { type: 'image_url', image_url: { url: 'https://example.com/image.jpg' } }
      ],
    },
  ],
});

console.log(response.choices[0].message.content);
```

### Function Calling

```typescript
const response = await parallax.chat.completions.create({
  model: 'gpt-4o',
  messages: [{ role: 'user', content: 'What is the weather in Seoul?' }],
  tools: [
    {
      type: 'function',
      function: {
        name: 'get_weather',
        description: 'Get weather for a specific location',
        parameters: {
          type: 'object',
          properties: {
            location: { type: 'string', description: 'City name' },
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

### Generate Image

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

## Audio (TTS)

### Convert Text to Speech

```typescript
const audioBuffer = await parallax.audio.speech.create({
  model: 'tts-1-hd',
  input: 'Hello, this is Parallax AI.',
  voice: 'nova',
  response_format: 'mp3',
});

// Save to file in Node.js
import fs from 'fs';
fs.writeFileSync('output.mp3', Buffer.from(audioBuffer));
```

## Video

### Generate Video

```typescript
// Start video generation
const video = await parallax.video.generate({
  prompt: 'A drone flying over mountains at sunrise',
  model: 'veo-2',
  duration: 5,
  aspect_ratio: '16:9',
});

console.log(`Video ID: ${video.id}`);
```

### Wait for Completion

```typescript
const result = await parallax.video.waitForCompletion(video.id, {
  pollInterval: 5000,  // Check every 5 seconds
  timeout: 300000,     // 5 minute timeout
});

console.log('Video URL:', result.video_url);
```

## Storage

### Upload File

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
```

## Workflows

### Execute Workflow

```typescript
const run = await parallax.workflows.trigger('wf_abc123', {
  inputs: {
    customer_name: 'John Doe',
    query: 'Check order status',
  },
});

const result = await parallax.workflows.waitForCompletion(run.id);
console.log('Output:', result.outputs);
```

## Error Handling

```typescript
import { ParallaxAI, ParallaxAIError } from '@parallax-ai/sdk';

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

    if (error.type === 'rate_limit_error') {
      console.log(`Retry after: ${error.retryAfter} seconds`);
    }
  }
}
```

## TypeScript Support

The SDK provides full TypeScript support:

```typescript
import type {
  ChatCompletionRequest,
  ChatCompletionResponse,
  Message,
} from '@parallax-ai/sdk';

const messages: Message[] = [
  { role: 'system', content: 'You are a helpful assistant.' },
  { role: 'user', content: 'Hello!' },
];

const response: ChatCompletionResponse = await parallax.chat.completions.create({
  model: 'gpt-4o',
  messages,
});
```

## Environment Variables

The SDK automatically reads API keys from environment variables:

```bash
# .env
PARALLAX_API_KEY=pk_your_api_key
```

```typescript
// No need to explicitly pass API key
const parallax = new ParallaxAI();
```
