---
sidebar_position: 2
---

# Python SDK

Parallax AI Python SDK를 사용하여 쉽게 API를 호출하세요.

## 설치

```bash
pip install parallax-ai
# 또는
poetry add parallax-ai
```

## 빠른 시작

```python
from parallax_ai import ParallaxAI

client = ParallaxAI(api_key="pk_your_api_key")

# Chat Completion
response = client.chat.completions.create(
    model="gpt-4o",
    messages=[
        {"role": "user", "content": "안녕하세요!"}
    ]
)

print(response.choices[0].message.content)
```

## 설정 옵션

```python
from parallax_ai import ParallaxAI

client = ParallaxAI(
    api_key="pk_your_api_key",        # 필수
    base_url="https://api.parallax.kr", # 선택 (기본값)
    timeout=60.0,                      # 타임아웃 (초, 기본값: 60)
    max_retries=3,                     # 재시도 횟수 (기본값: 2)
)
```

## Chat Completions

### 기본 사용

```python
response = client.chat.completions.create(
    model="gpt-4o",
    messages=[
        {"role": "system", "content": "당신은 친절한 AI 어시스턴트입니다."},
        {"role": "user", "content": "오늘 날씨가 어때?"},
    ],
    temperature=0.7,
    max_tokens=1000,
)

print(response.choices[0].message.content)
print(f"Tokens used: {response.usage.total_tokens}")
```

### 스트리밍

```python
stream = client.chat.completions.create(
    model="gpt-4o",
    messages=[{"role": "user", "content": "긴 이야기를 해줘"}],
    stream=True,
)

for chunk in stream:
    content = chunk.choices[0].delta.content
    if content:
        print(content, end="", flush=True)
```

### Vision (이미지 분석)

```python
response = client.chat.completions.create(
    model="gpt-4o",
    messages=[
        {
            "role": "user",
            "content": [
                {"type": "text", "text": "이 이미지를 설명해주세요."},
                {"type": "image_url", "image_url": {"url": "https://example.com/image.jpg"}}
            ],
        },
    ],
)

print(response.choices[0].message.content)
```

### Base64 이미지

```python
import base64

def encode_image(image_path):
    with open(image_path, "rb") as f:
        return base64.b64encode(f.read()).decode("utf-8")

image_data = encode_image("./image.png")

response = client.chat.completions.create(
    model="gpt-4o",
    messages=[
        {
            "role": "user",
            "content": [
                {"type": "text", "text": "이 이미지에서 무엇이 보이나요?"},
                {
                    "type": "image_url",
                    "image_url": {
                        "url": f"data:image/png;base64,{image_data}"
                    }
                }
            ],
        },
    ],
)
```

### 함수 호출 (Function Calling)

```python
tools = [
    {
        "type": "function",
        "function": {
            "name": "get_weather",
            "description": "특정 위치의 날씨를 조회합니다",
            "parameters": {
                "type": "object",
                "properties": {
                    "location": {"type": "string", "description": "도시 이름"},
                },
                "required": ["location"],
            },
        },
    },
]

response = client.chat.completions.create(
    model="gpt-4o",
    messages=[{"role": "user", "content": "서울 날씨 알려줘"}],
    tools=tools,
)

tool_call = response.choices[0].message.tool_calls[0]
if tool_call:
    print(f"Function: {tool_call.function.name}")
    print(f"Arguments: {tool_call.function.arguments}")
```

## Images

### 이미지 생성

```python
response = client.images.generate(
    model="dall-e-3",
    prompt="A serene Japanese garden with cherry blossoms",
    size="1024x1024",
    quality="hd",
    n=1,
)

print(f"Image URL: {response.data[0].url}")
```

### 이미지 다운로드 및 저장

```python
import requests

response = client.images.generate(
    model="dall-e-3",
    prompt="Cute cartoon cat",
)

# 이미지 다운로드
image_url = response.data[0].url
image_response = requests.get(image_url)

with open("generated_image.png", "wb") as f:
    f.write(image_response.content)
```

## Audio (TTS)

### 텍스트를 음성으로 변환

```python
audio_content = client.audio.speech.create(
    model="tts-1-hd",
    input="안녕하세요, Parallax AI입니다.",
    voice="nova",
    response_format="mp3",
)

# 파일로 저장
with open("output.mp3", "wb") as f:
    f.write(audio_content)
```

### 스트리밍 응답

```python
with client.audio.speech.create(
    model="tts-1",
    input="긴 텍스트를 음성으로 변환합니다.",
    voice="alloy",
    stream=True,
) as response:
    for chunk in response.iter_bytes():
        # 청크별 처리
        pass
```

## Video

### 비디오 생성

```python
# 비디오 생성 시작
video = client.video.generate(
    prompt="A drone flying over mountains at sunrise",
    model="veo-2",
    duration=5,
    aspect_ratio="16:9",
)

print(f"Video ID: {video.id}")
print(f"Status: {video.status}")
```

### 비디오 상태 확인 및 대기

```python
import time

def wait_for_video(video_id, poll_interval=5, timeout=300):
    start_time = time.time()

    while True:
        status = client.video.get_status(video_id)

        if status.status == "completed":
            return status

        if status.status == "failed":
            raise Exception(status.error.message)

        if time.time() - start_time > timeout:
            raise TimeoutError("Video generation timed out")

        print(f"Progress: {status.progress}%")
        time.sleep(poll_interval)

# 비디오 생성 및 대기
video = client.video.generate(prompt="Beautiful sunset over ocean")
result = wait_for_video(video.id)

print(f"Video URL: {result.video_url}")
print(f"Thumbnail: {result.thumbnail_url}")
```

### 편의 메서드

```python
# wait_for_completion으로 간단하게 대기
result = client.video.wait_for_completion(
    video.id,
    poll_interval=5,
    timeout=300,
)

print(f"Video URL: {result.video_url}")
```

## Storage

### 파일 업로드

```python
# 파일 경로로 업로드
file = client.storage.upload(
    file=open("./image.png", "rb"),
    purpose="vision",
    folder="my-project",
)

print(f"File URL: {file.url}")

# 바이트로 업로드
file = client.storage.upload(
    file=image_bytes,
    filename="generated.png",
    purpose="general",
)
```

### 파일 목록 조회

```python
files = client.storage.list(
    purpose="vision",
    limit=20,
)

for file in files.data:
    print(f"{file.filename}: {file.url}")
```

### 파일 정보 조회 및 삭제

```python
# 정보 조회
file = client.storage.get("file_abc123")
print(f"Size: {file.size} bytes")

# 삭제
result = client.storage.delete("file_abc123")
print(f"Deleted: {result.deleted}")
```

## Workflows

### 워크플로우 실행

```python
# 비동기 실행
run = client.workflows.trigger(
    "wf_abc123",
    inputs={
        "customer_name": "홍길동",
        "query": "주문 상태 확인",
    },
)

print(f"Run ID: {run.id}")

# 완료 대기
result = client.workflows.wait_for_completion(run.id)
print(f"Output: {result.outputs}")
```

### 동기 실행

```python
result = client.workflows.trigger(
    "wf_abc123",
    inputs={"query": "재고 확인"},
    async_mode=False,  # 동기 실행
)

print(f"Output: {result.outputs}")
```

### 워크플로우 목록 및 실행 기록

```python
# 워크플로우 목록
workflows = client.workflows.list()
for wf in workflows.data:
    print(f"{wf.name}: {wf.description}")

# 실행 기록
runs = client.workflows.list_runs(
    "wf_abc123",
    status="completed",
    limit=10,
)
for run in runs.data:
    print(f"{run.id}: {run.status}")
```

## 에러 처리

```python
from parallax_ai import ParallaxAI
from parallax_ai.exceptions import (
    ParallaxAIError,
    AuthenticationError,
    RateLimitError,
    InvalidRequestError,
    InsufficientTokensError,
    ServerError,
)

client = ParallaxAI(api_key="pk_your_api_key")

try:
    response = client.chat.completions.create(
        model="gpt-4o",
        messages=[{"role": "user", "content": "Hello"}],
    )
except AuthenticationError as e:
    print(f"인증 실패: {e.message}")
    # API 키 확인 필요

except RateLimitError as e:
    print(f"Rate limit 초과. {e.retry_after}초 후 재시도")
    import time
    time.sleep(e.retry_after)

except InsufficientTokensError as e:
    print(f"토큰 부족: {e.message}")
    print(f"필요: {e.required_tokens}, 보유: {e.available_tokens}")

except InvalidRequestError as e:
    print(f"잘못된 요청: {e.message}")
    print(f"문제 파라미터: {e.param}")

except ServerError as e:
    print(f"서버 오류: {e.message}")

except ParallaxAIError as e:
    print(f"API 오류: {e.type} - {e.message}")
```

## 비동기 클라이언트

```python
import asyncio
from parallax_ai import AsyncParallaxAI

async def main():
    client = AsyncParallaxAI(api_key="pk_your_api_key")

    # 비동기 Chat Completion
    response = await client.chat.completions.create(
        model="gpt-4o",
        messages=[{"role": "user", "content": "Hello"}],
    )
    print(response.choices[0].message.content)

    # 비동기 스트리밍
    stream = await client.chat.completions.create(
        model="gpt-4o",
        messages=[{"role": "user", "content": "Tell me a story"}],
        stream=True,
    )

    async for chunk in stream:
        content = chunk.choices[0].delta.content
        if content:
            print(content, end="", flush=True)

    # 클라이언트 종료
    await client.close()

asyncio.run(main())
```

### 컨텍스트 매니저 사용

```python
async def main():
    async with AsyncParallaxAI(api_key="pk_your_api_key") as client:
        response = await client.chat.completions.create(
            model="gpt-4o",
            messages=[{"role": "user", "content": "Hello"}],
        )
        print(response.choices[0].message.content)
```

## 타입 힌트

SDK는 완전한 타입 힌트를 제공합니다:

```python
from parallax_ai import ParallaxAI
from parallax_ai.types import (
    ChatCompletionRequest,
    ChatCompletionResponse,
    Message,
    ImageGenerateRequest,
    ImageGenerateResponse,
)

messages: list[Message] = [
    {"role": "system", "content": "You are a helpful assistant."},
    {"role": "user", "content": "Hello!"},
]

client = ParallaxAI()
response: ChatCompletionResponse = client.chat.completions.create(
    model="gpt-4o",
    messages=messages,
)
```

## 프레임워크 통합

### FastAPI

```python
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from parallax_ai import ParallaxAI

app = FastAPI()
client = ParallaxAI()

class ChatRequest(BaseModel):
    message: str

class ChatResponse(BaseModel):
    content: str

@app.post("/api/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    try:
        response = client.chat.completions.create(
            model="gpt-4o",
            messages=[{"role": "user", "content": request.message}],
        )
        return ChatResponse(content=response.choices[0].message.content)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
```

### Django

```python
# views.py
from django.http import JsonResponse
from django.views.decorators.http import require_POST
from django.views.decorators.csrf import csrf_exempt
from parallax_ai import ParallaxAI
import json

client = ParallaxAI()

@csrf_exempt
@require_POST
def chat_view(request):
    data = json.loads(request.body)
    message = data.get("message")

    try:
        response = client.chat.completions.create(
            model="gpt-4o",
            messages=[{"role": "user", "content": message}],
        )
        return JsonResponse({
            "content": response.choices[0].message.content
        })
    except Exception as e:
        return JsonResponse({"error": str(e)}, status=500)
```

### Flask

```python
from flask import Flask, request, jsonify
from parallax_ai import ParallaxAI

app = Flask(__name__)
client = ParallaxAI()

@app.route("/api/chat", methods=["POST"])
def chat():
    data = request.get_json()
    message = data.get("message")

    try:
        response = client.chat.completions.create(
            model="gpt-4o",
            messages=[{"role": "user", "content": message}],
        )
        return jsonify({
            "content": response.choices[0].message.content
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == "__main__":
    app.run()
```

## 환경 변수

SDK는 환경 변수에서 자동으로 API 키를 읽습니다:

```bash
# .env
PARALLAX_API_KEY=pk_your_api_key
```

```python
# API 키를 명시적으로 전달하지 않아도 됩니다
from parallax_ai import ParallaxAI

client = ParallaxAI()  # PARALLAX_API_KEY 환경 변수 사용
```

## 로깅

```python
import logging

# Parallax AI SDK 로그 활성화
logging.basicConfig(level=logging.DEBUG)
logger = logging.getLogger("parallax_ai")
logger.setLevel(logging.DEBUG)

# 또는 httpx 로그 활성화
logging.getLogger("httpx").setLevel(logging.DEBUG)
```
