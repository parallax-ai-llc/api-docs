---
slug: /
sidebar_position: 1
sidebar_label: Getting Started
---

# Parallax AI API

Build powerful AI applications with the Parallax AI API.

## Overview

Parallax AI API provides the following capabilities:

- **Chat Completions** - Conversational AI with various LLM models including GPT-4, Claude, Gemini
- **Image Generation** - Generate images using DALL-E, Stable Diffusion, and more
- **Video Generation** - AI-powered video generation
- **Text-to-Speech** - Natural voice synthesis
- **Storage** - File upload and management
- **Workflow** - Automated workflow execution

## Quick Start

### 1. Get an API Key

Get your API key from the [Parallax AI Dashboard](https://parallax.kr/settings/api).

### 2. Make Your First Request

```bash
curl https://api.parallax.kr/v1/chat/completions \
  -H "Authorization: Bearer pk_your_api_key" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "gpt-4o",
    "messages": [
      {"role": "user", "content": "Hello!"}
    ]
  }'
```

### 3. Check the Response

```json
{
  "id": "chatcmpl-abc123",
  "object": "chat.completion",
  "created": 1703123456,
  "model": "gpt-4o",
  "choices": [
    {
      "index": 0,
      "message": {
        "role": "assistant",
        "content": "Hello! How can I help you today?"
      },
      "finish_reason": "stop"
    }
  ],
  "usage": {
    "prompt_tokens": 10,
    "completion_tokens": 15,
    "total_tokens": 25
  }
}
```

## Base URL

All API requests use the following Base URL:

```
https://api.parallax.kr/v1
```

## Next Steps

- [Authentication](/authentication) - How to use API keys
- [Rate Limits](/rate-limits) - Request limit information
- [Error Handling](/errors) - Error codes and handling
- [Chat API](/api/chat) - Chat completions API usage
