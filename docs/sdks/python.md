---
sidebar_position: 2
---

# Python SDK

Use the Parallax AI Python SDK to easily call APIs.

## Installation

```bash
pip install parallax-ai
# or
poetry add parallax-ai
```

## Quick Start

```python
from parallax_ai import ParallaxAI

client = ParallaxAI(api_key="pk_your_api_key")

# Chat Completion
response = client.chat.completions.create(
    model="gpt-4o",
    messages=[
        {"role": "user", "content": "Hello!"}
    ]
)

print(response.choices[0].message.content)
```

## Configuration Options

```python
from parallax_ai import ParallaxAI

client = ParallaxAI(
    api_key="pk_your_api_key",        # Required
    base_url="https://api.parallax.kr", # Optional (default)
    timeout=60.0,                      # Timeout (seconds, default: 60)
    max_retries=3,                     # Retry count (default: 2)
)
```

## Chat Completions

### Basic Usage

```python
response = client.chat.completions.create(
    model="gpt-4o",
    messages=[
        {"role": "system", "content": "You are a friendly AI assistant."},
        {"role": "user", "content": "How is the weather today?"},
    ],
    temperature=0.7,
    max_tokens=1000,
)

print(response.choices[0].message.content)
print(f"Tokens used: {response.usage.total_tokens}")
```

### Streaming

```python
stream = client.chat.completions.create(
    model="gpt-4o",
    messages=[{"role": "user", "content": "Tell me a long story"}],
    stream=True,
)

for chunk in stream:
    content = chunk.choices[0].delta.content
    if content:
        print(content, end="", flush=True)
```

### Vision (Image Analysis)

```python
response = client.chat.completions.create(
    model="gpt-4o",
    messages=[
        {
            "role": "user",
            "content": [
                {"type": "text", "text": "Please describe this image."},
                {"type": "image_url", "image_url": {"url": "https://example.com/image.jpg"}}
            ],
        },
    ],
)

print(response.choices[0].message.content)
```

### Function Calling

```python
tools = [
    {
        "type": "function",
        "function": {
            "name": "get_weather",
            "description": "Get weather for a specific location",
            "parameters": {
                "type": "object",
                "properties": {
                    "location": {"type": "string", "description": "City name"},
                },
                "required": ["location"],
            },
        },
    },
]

response = client.chat.completions.create(
    model="gpt-4o",
    messages=[{"role": "user", "content": "What is the weather in Seoul?"}],
    tools=tools,
)

tool_call = response.choices[0].message.tool_calls[0]
if tool_call:
    print(f"Function: {tool_call.function.name}")
    print(f"Arguments: {tool_call.function.arguments}")
```

## Images

### Generate Image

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

## Audio (TTS)

### Convert Text to Speech

```python
audio_content = client.audio.speech.create(
    model="tts-1-hd",
    input="Hello, this is Parallax AI.",
    voice="nova",
    response_format="mp3",
)

# Save to file
with open("output.mp3", "wb") as f:
    f.write(audio_content)
```

## Video

### Generate Video

```python
# Start video generation
video = client.video.generate(
    prompt="A drone flying over mountains at sunrise",
    model="veo-2",
    duration=5,
    aspect_ratio="16:9",
)

print(f"Video ID: {video.id}")
```

### Wait for Completion

```python
result = client.video.wait_for_completion(
    video.id,
    poll_interval=5,
    timeout=300,
)

print(f"Video URL: {result.video_url}")
```

## Storage

### Upload File

```python
file = client.storage.upload(
    file=open("./image.png", "rb"),
    purpose="vision",
    folder="my-project",
)

print(f"File URL: {file.url}")
```

## Workflows

### Execute Workflow

```python
run = client.workflows.trigger(
    "wf_abc123",
    inputs={
        "customer_name": "John Doe",
        "query": "Check order status",
    },
)

result = client.workflows.wait_for_completion(run.id)
print(f"Output: {result.outputs}")
```

## Error Handling

```python
from parallax_ai import ParallaxAI
from parallax_ai.exceptions import (
    ParallaxAIError,
    AuthenticationError,
    RateLimitError,
    InsufficientTokensError,
)

client = ParallaxAI(api_key="pk_your_api_key")

try:
    response = client.chat.completions.create(
        model="gpt-4o",
        messages=[{"role": "user", "content": "Hello"}],
    )
except AuthenticationError as e:
    print(f"Authentication failed: {e.message}")

except RateLimitError as e:
    print(f"Rate limit exceeded. Retry after {e.retry_after} seconds")
    import time
    time.sleep(e.retry_after)

except InsufficientTokensError as e:
    print(f"Insufficient tokens: {e.message}")

except ParallaxAIError as e:
    print(f"API error: {e.type} - {e.message}")
```

## Async Client

```python
import asyncio
from parallax_ai import AsyncParallaxAI

async def main():
    client = AsyncParallaxAI(api_key="pk_your_api_key")

    # Async Chat Completion
    response = await client.chat.completions.create(
        model="gpt-4o",
        messages=[{"role": "user", "content": "Hello"}],
    )
    print(response.choices[0].message.content)

    # Async streaming
    stream = await client.chat.completions.create(
        model="gpt-4o",
        messages=[{"role": "user", "content": "Tell me a story"}],
        stream=True,
    )

    async for chunk in stream:
        content = chunk.choices[0].delta.content
        if content:
            print(content, end="", flush=True)

    await client.close()

asyncio.run(main())
```

## Type Hints

The SDK provides full type hints:

```python
from parallax_ai import ParallaxAI
from parallax_ai.types import (
    ChatCompletionResponse,
    Message,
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

## Framework Integration

### FastAPI

```python
from fastapi import FastAPI
from pydantic import BaseModel
from parallax_ai import ParallaxAI

app = FastAPI()
client = ParallaxAI()

class ChatRequest(BaseModel):
    message: str

@app.post("/api/chat")
async def chat(request: ChatRequest):
    response = client.chat.completions.create(
        model="gpt-4o",
        messages=[{"role": "user", "content": request.message}],
    )
    return {"content": response.choices[0].message.content}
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
    response = client.chat.completions.create(
        model="gpt-4o",
        messages=[{"role": "user", "content": data["message"]}],
    )
    return jsonify({"content": response.choices[0].message.content})
```

## Environment Variables

The SDK automatically reads API keys from environment variables:

```bash
# .env
PARALLAX_API_KEY=pk_your_api_key
```

```python
# No need to explicitly pass API key
from parallax_ai import ParallaxAI

client = ParallaxAI()  # Uses PARALLAX_API_KEY environment variable
```
