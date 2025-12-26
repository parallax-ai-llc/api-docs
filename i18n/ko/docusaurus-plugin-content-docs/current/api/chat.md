---
sidebar_position: 1
---

# Chat Completions

채팅 대화를 기반으로 AI 응답을 생성합니다.

## Create Chat Completion

대화 메시지를 기반으로 AI 응답을 생성합니다.

```
POST /v1/chat/completions
```

### 요청 본문

| 파라미터 | 타입 | 필수 | 설명 |
|---------|------|------|------|
| `model` | string | Yes | 사용할 모델 ID |
| `messages` | array | Yes | 대화 메시지 배열 |
| `temperature` | number | No | 응답의 무작위성 (0-2, 기본값: 1) |
| `max_tokens` | integer | No | 생성할 최대 토큰 수 |
| `stream` | boolean | No | 스트리밍 응답 여부 (기본값: false) |
| `top_p` | number | No | 누적 확률 샘플링 (0-1) |
| `frequency_penalty` | number | No | 빈도 페널티 (-2 to 2) |
| `presence_penalty` | number | No | 존재 페널티 (-2 to 2) |
| `stop` | string/array | No | 생성 중단 시퀀스 |

### Message 객체

| 필드 | 타입 | 설명 |
|------|------|------|
| `role` | string | 역할: `system`, `user`, `assistant` |
| `content` | string | 메시지 내용 |

### 지원 모델

| 모델 | 제공자 | 설명 |
|------|--------|------|
| `gpt-4o` | OpenAI | GPT-4 Omni - 가장 강력한 모델 |
| `gpt-4o-mini` | OpenAI | GPT-4 Omni Mini - 빠르고 경제적 |
| `gpt-4-turbo` | OpenAI | GPT-4 Turbo |
| `claude-3-5-sonnet-20241022` | Anthropic | Claude 3.5 Sonnet |
| `claude-3-5-haiku-20241022` | Anthropic | Claude 3.5 Haiku - 빠른 응답 |
| `gemini-2.0-flash-exp` | Google | Gemini 2.0 Flash |
| `gemini-1.5-pro` | Google | Gemini 1.5 Pro |

### 요청 예시

```bash
curl https://api.parallax.kr/v1/chat/completions \
  -H "Authorization: Bearer pk_your_api_key" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "gpt-4o",
    "messages": [
      {"role": "system", "content": "You are a helpful assistant."},
      {"role": "user", "content": "서울의 유명한 관광지를 알려주세요."}
    ],
    "temperature": 0.7,
    "max_tokens": 1000
  }'
```

### 응답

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
        "content": "서울에는 다양한 유명 관광지가 있습니다:\n\n1. **경복궁** - 조선시대 대표 궁궐\n2. **N서울타워** - 서울 전경을 볼 수 있는 랜드마크\n3. **명동** - 쇼핑과 맛집의 중심지\n4. **북촌 한옥마을** - 전통 한옥이 보존된 마을\n5. **홍대** - 젊은 문화와 예술의 거리"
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

### 응답 필드

| 필드 | 타입 | 설명 |
|------|------|------|
| `id` | string | 고유 응답 ID |
| `object` | string | 객체 타입 (`chat.completion`) |
| `created` | integer | 생성 시간 (Unix timestamp) |
| `model` | string | 사용된 모델 |
| `choices` | array | 생성된 응답 배열 |
| `usage` | object | 토큰 사용량 |

## 스트리밍

실시간으로 응답을 받으려면 `stream: true`를 설정하세요.

### 요청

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

### 응답

Server-Sent Events (SSE) 형식으로 응답됩니다:

```
data: {"id":"chatcmpl-abc","object":"chat.completion.chunk","created":1703123456,"model":"gpt-4o","choices":[{"index":0,"delta":{"role":"assistant"},"finish_reason":null}]}

data: {"id":"chatcmpl-abc","object":"chat.completion.chunk","created":1703123456,"model":"gpt-4o","choices":[{"index":0,"delta":{"content":"안녕"},"finish_reason":null}]}

data: {"id":"chatcmpl-abc","object":"chat.completion.chunk","created":1703123456,"model":"gpt-4o","choices":[{"index":0,"delta":{"content":"하세요"},"finish_reason":null}]}

data: {"id":"chatcmpl-abc","object":"chat.completion.chunk","created":1703123456,"model":"gpt-4o","choices":[{"index":0,"delta":{},"finish_reason":"stop"}]}

data: [DONE]
```

### JavaScript 스트리밍 예시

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

## 토큰 소비

Chat Completions API는 입력(prompt)과 출력(completion) 토큰을 모두 소비합니다.

토큰 비용은 모델에 따라 다릅니다. 자세한 정보는 [가격 페이지](https://parallax.kr/pricing)를 참조하세요.
