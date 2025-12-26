---
sidebar_position: 3
---

# Video

Generate videos using AI.

## Generate Video

Generate videos from text prompts. Video generation is processed asynchronously.

```
POST /v1/video/generations
```

### Request Body

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `prompt` | string | Yes | Prompt for video generation |
| `model` | string | No | Model to use (default: `veo-3.1`) |
| `duration` | integer | No | Video length in seconds (default: 5, max: 30) |
| `aspect_ratio` | string | No | Aspect ratio (`16:9`, `9:16`) |
| `image_url` | string | No | Reference image URL |

### Supported Models

| Model | Provider | Description |
|-------|----------|-------------|
| `veo-3.1` | Google | Veo 3.1 - High quality video generation |

### Request Example

```bash
curl https://api.parallax.kr/v1/video/generations \
  -H "Authorization: Bearer pk_your_api_key" \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": "A drone flying over a beautiful mountain landscape at sunrise, cinematic style",
    "model": "veo-3.1",
    "duration": 5,
    "aspect_ratio": "16:9"
  }'
```

### Response

Since video generation takes time, a job ID is returned:

```json
{
  "id": "video_abc123xyz",
  "status": "processing",
  "eta_seconds": 120
}
```

### Response Fields

| Field | Type | Description |
|-------|------|-------------|
| `id` | string | Video job ID |
| `status` | string | Status: `processing` |
| `eta_seconds` | integer | Estimated completion time (seconds) |

## Check Video Status

Check the video generation status.

```
GET /v1/video/generations/{id}
```

### Request Example

```bash
curl https://api.parallax.kr/v1/video/generations/video_abc123xyz \
  -H "Authorization: Bearer pk_your_api_key"
```

### Processing Response

```json
{
  "id": "video_abc123xyz",
  "status": "processing",
  "eta_seconds": 60
}
```

### Completed Response

```json
{
  "id": "video_abc123xyz",
  "status": "completed",
  "video_url": "https://storage.parallax.kr/videos/generated/abc123.mp4",
  "thumbnail_url": "https://storage.parallax.kr/videos/thumbnails/abc123.jpg",
  "duration": 5,
  "usage": {
    "parallax_tokens_consumed": 50000
  }
}
```

### Failed Response

```json
{
  "id": "video_abc123xyz",
  "status": "failed",
  "error": {
    "message": "Content policy violation detected",
    "type": "api_error",
    "code": "generation_failed"
  }
}
```

## Status Polling Examples

### JavaScript

```javascript
async function generateAndWaitForVideo(prompt) {
    // 1. Request video generation
    const createResponse = await fetch('https://api.parallax.kr/v1/video/generations', {
    method: 'POST',
    headers: {
      'Authorization': 'Bearer pk_your_api_key',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      prompt,
      model: 'veo-3.1',
      duration: 5,
    }),
  });

  const { id } = await createResponse.json();
  console.log(`Video generation started: ${id}`);

  // 2. Poll status
  while (true) {
    const statusResponse = await fetch(
      `https://api.parallax.kr/v1/video/generations/${id}`,
      {
        headers: { 'Authorization': 'Bearer pk_your_api_key' },
      }
    );

    const status = await statusResponse.json();

    if (status.status === 'completed') {
      console.log(`Video ready: ${status.video_url}`);
      return status;
    }

    if (status.status === 'failed') {
      throw new Error(status.error.message);
    }

    console.log(`Progress: ${status.progress}%`);
    await new Promise(resolve => setTimeout(resolve, 5000)); // Wait 5 seconds
  }
}

// Usage
generateAndWaitForVideo('A cat playing piano, funny video style')
  .then(result => console.log('Done!', result.video_url))
  .catch(error => console.error('Failed:', error));
```

### Python

```python
import requests
import time

def generate_and_wait_for_video(prompt):
    # 1. Request video generation
    create_response = requests.post(
        'https://api.parallax.kr/v1/video/generations',
        headers={
            'Authorization': 'Bearer pk_your_api_key',
            'Content-Type': 'application/json',
        },
        json={
            'prompt': prompt,
            'model': 'veo-3.1',
            'duration': 5,
        }
    )

    video_id = create_response.json()['id']
    print(f"Video generation started: {video_id}")

    # 2. Poll status
    while True:
        status_response = requests.get(
            f'https://api.parallax.kr/v1/video/generations/{video_id}',
            headers={'Authorization': 'Bearer pk_your_api_key'}
        )

        status = status_response.json()

        if status['status'] == 'completed':
            print(f"Video ready: {status['video_url']}")
            return status

        if status['status'] == 'failed':
            raise Exception(status['error']['message'])

        print(f"Progress: {status.get('progress', 0)}%")
        time.sleep(5)  # Wait 5 seconds

# Usage
result = generate_and_wait_for_video('A cat playing piano, funny video style')
print(f"Done! {result['video_url']}")
```

## Token Usage

Video generation consumes many tokens based on duration:

| Model | Duration | Tokens |
|-------|----------|--------|
| `veo-2` | 5 seconds | ~50,000 |
| `veo-2` | 10 seconds | ~100,000 |

:::warning Note
Video generation can take a long time (1-5 minutes). Maintain appropriate polling intervals (5-10 seconds) when checking status.
:::
