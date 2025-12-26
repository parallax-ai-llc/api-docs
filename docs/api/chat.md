---
sidebar_position: 1
---

# Chat Completions

Generate AI responses based on chat conversations.

## Create Chat Completion

Generate AI responses based on conversation messages.

```
POST /v1/chat/completions
```

### Request Body

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `model` | string | Yes | Model ID to use |
| `messages` | array | Yes | Array of conversation messages |
| `temperature` | number | No | Response randomness (0-2, default: 1) |
| `max_tokens` | integer | No | Maximum tokens to generate |
| `stream` | boolean | No | Enable streaming response (default: false) |
| `top_p` | number | No | Nucleus sampling (0-1) |
| `frequency_penalty` | number | No | Frequency penalty (-2 to 2) |
| `presence_penalty` | number | No | Presence penalty (-2 to 2) |
| `stop` | string/array | No | Stop sequences |

### Message Object

| Field | Type | Description |
|-------|------|-------------|
| `role` | string | Role: `system`, `user`, `assistant` |
| `content` | string | Message content |

### Supported Models

| Model | Provider | Description |
|-------|----------|-------------|
| `gpt-4o` | OpenAI | GPT-4 Omni - Most powerful model |
| `gpt-4o-mini` | OpenAI | GPT-4 Omni Mini - Fast and economical |
| `gpt-4-turbo` | OpenAI | GPT-4 Turbo |
| `claude-3-5-sonnet-20241022` | Anthropic | Claude 3.5 Sonnet |
| `claude-3-5-haiku-20241022` | Anthropic | Claude 3.5 Haiku - Fast responses |
| `gemini-2.0-flash-exp` | Google | Gemini 2.0 Flash |
| `gemini-1.5-pro` | Google | Gemini 1.5 Pro |

### Request Example

```bash
curl https://api.parallax.kr/v1/chat/completions \
  -H "Authorization: Bearer pk_your_api_key" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "gpt-4o",
    "messages": [
      {"role": "system", "content": "You are a helpful assistant."},
      {"role": "user", "content": "Tell me about famous landmarks in Seoul."}
    ],
    "temperature": 0.7,
    "max_tokens": 1000
  }'
```

### Response

```json
{
  "id": "chatcmpl-abc123xyz",
  "object": "chat.completion",
  "created": 1703123456,
  "model": "gpt-4o",
  "choices": [
    {
      "index": 0,
      "message": {
        "role": "assistant",
        "content": "Seoul has many famous landmarks:\n\n1. **Gyeongbokgung Palace** - The main royal palace of the Joseon dynasty\n2. **N Seoul Tower** - Iconic landmark with panoramic city views\n3. **Myeongdong** - Shopping and food paradise\n4. **Bukchon Hanok Village** - Traditional Korean houses preserved\n5. **Hongdae** - Hub of youth culture and arts"
      },
      "finish_reason": "stop"
    }
  ],
  "usage": {
    "prompt_tokens": 35,
    "completion_tokens": 120,
    "total_tokens": 155
  }
}
```

### Response Fields

| Field | Type | Description |
|-------|------|-------------|
| `id` | string | Unique response ID |
| `object` | string | Object type (`chat.completion`) |
| `created` | integer | Creation time (Unix timestamp) |
| `model` | string | Model used |
| `choices` | array | Array of generated responses |
| `usage` | object | Token usage |

## Streaming

Set `stream: true` to receive responses in real-time.

### Request

```bash
curl https://api.parallax.kr/v1/chat/completions \
  -H "Authorization: Bearer pk_your_api_key" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "gpt-4o",
    "messages": [{"role": "user", "content": "Hello"}],
    "stream": true
  }'
```

### Response

Responses are returned in Server-Sent Events (SSE) format:

```
data: {"id":"chatcmpl-abc","object":"chat.completion.chunk","created":1703123456,"model":"gpt-4o","choices":[{"index":0,"delta":{"role":"assistant"},"finish_reason":null}]}

data: {"id":"chatcmpl-abc","object":"chat.completion.chunk","created":1703123456,"model":"gpt-4o","choices":[{"index":0,"delta":{"content":"Hello"},"finish_reason":null}]}

data: {"id":"chatcmpl-abc","object":"chat.completion.chunk","created":1703123456,"model":"gpt-4o","choices":[{"index":0,"delta":{"content":"!"},"finish_reason":null}]}

data: {"id":"chatcmpl-abc","object":"chat.completion.chunk","created":1703123456,"model":"gpt-4o","choices":[{"index":0,"delta":{},"finish_reason":"stop"}]}

data: [DONE]
```

### JavaScript Streaming Example

```javascript
const response = await fetch('https://api.parallax.kr/v1/chat/completions', {
  method: 'POST',
  headers: {
    'Authorization': 'Bearer pk_your_api_key',
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    model: 'gpt-4o',
    messages: [{ role: 'user', content: 'Hello' }],
    stream: true,
  }),
});

const reader = response.body.getReader();
const decoder = new TextDecoder();

while (true) {
  const { done, value } = await reader.read();
  if (done) break;

  const chunk = decoder.decode(value);
  const lines = chunk.split('\n').filter(line => line.startsWith('data: '));

  for (const line of lines) {
    const data = line.slice(6);
    if (data === '[DONE]') break;

    const parsed = JSON.parse(data);
    const content = parsed.choices[0]?.delta?.content;
    if (content) {
      process.stdout.write(content);
    }
  }
}
```

## Token Usage

Chat Completions API consumes both input (prompt) and output (completion) tokens.


## List Models

List available models for chat completion.

```
GET /v1/chat/models
```

### Request Example

```bash
curl https://api.parallax.kr/v1/chat/models \
  -H "Authorization: Bearer pk_your_api_key"
```

### Response

```json
{
  "object": "list",
  "data": [
    {
      "id": "gpt-4o",
      "object": "model",
      "created": 1686935002,
      "owned_by": "openai"
    },
    {
      "id": "claude-3-5-sonnet-20241022",
      "object": "model",
      "created": 1708428000,
      "owned_by": "anthropic"
    }
  ]
}
```
