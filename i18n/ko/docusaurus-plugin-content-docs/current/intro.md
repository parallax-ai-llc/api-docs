---
slug: /
sidebar_position: 1
sidebar_label: 시작하기
---

# Parallax AI API

Parallax AI API를 사용하여 강력한 AI 애플리케이션을 구축하세요.

## 개요

Parallax AI API는 다음과 같은 기능을 제공합니다:

- **Chat Completions** - GPT-4, Claude, Gemini 등 다양한 LLM 모델을 통한 대화형 AI
- **Image Generation** - DALL-E, Stable Diffusion 등을 통한 이미지 생성
- **Video Generation** - AI 기반 비디오 생성
- **Text-to-Speech** - 자연스러운 음성 합성
- **Storage** - 파일 업로드 및 관리
- **Workflow** - 자동화 워크플로우 실행

## 빠른 시작

### 1. API 키 발급

[Parallax AI 대시보드](https://parallax.kr/settings/api)에서 API 키를 발급받으세요.

### 2. 첫 번째 요청

```bash
curl https://api.parallax.kr/v1/chat/completions \
  -H "Authorization: Bearer pk_your_api_key" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "gpt-4o",
    "messages": [
      {"role": "user", "content": "안녕하세요!"}
    ]
  }'
```

### 3. 응답 확인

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
        "content": "안녕하세요! 무엇을 도와드릴까요?"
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

모든 API 요청은 다음 Base URL을 사용합니다:

```
https://api.parallax.kr/v1
```

## 다음 단계

- [인증](/authentication) - API 키 사용 방법
- [Rate Limits](/rate-limits) - 요청 제한 정보
- [에러 처리](/errors) - 에러 코드 및 처리 방법
- [Chat API](/api/chat) - 채팅 완성 API 사용법
