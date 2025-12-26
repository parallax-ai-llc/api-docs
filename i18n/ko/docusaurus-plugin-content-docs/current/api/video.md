---
sidebar_position: 3
---

# Video

AI를 사용하여 비디오를 생성합니다.

## Generate Video

텍스트 프롬프트로 비디오를 생성합니다. 비디오 생성은 비동기로 처리됩니다.

```
POST /v1/video/generate
```

### 요청 본문

| 파라미터 | 타입 | 필수 | 설명 |
|---------|------|------|------|
| `prompt` | string | Yes | 비디오 생성을 위한 프롬프트 |
| `model` | string | No | 사용할 모델 (기본값: `veo-2`) |
| `duration` | integer | No | 비디오 길이 (초, 기본값: 5) |
| `aspect_ratio` | string | No | 화면 비율 (`16:9`, `9:16`, `1:1`) |
| `negative_prompt` | string | No | 제외할 요소 |

### 지원 모델

| 모델 | 제공자 | 설명 |
|------|--------|------|
| `veo-2` | Google | Veo 2 - 고품질 비디오 생성 |
| `sora` | OpenAI | Sora (coming soon) |

### 요청 예시

```bash
curl https://api.parallax.kr/v1/video/generate \
  -H "Authorization: Bearer pk_your_api_key" \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": "A drone flying over a beautiful mountain landscape at sunrise, cinematic style",
    "model": "veo-2",
    "duration": 5,
    "aspect_ratio": "16:9"
  }'
```

### 응답

비디오 생성은 시간이 걸리므로, 작업 ID가 반환됩니다:

```json
{
  "id": "video_abc123xyz",
  "status": "processing",
  "created": 1703123456,
  "estimated_time": 120
}
```

### 응답 필드

| 필드 | 타입 | 설명 |
|------|------|------|
| `id` | string | 비디오 작업 ID |
| `status` | string | 상태: `processing`, `completed`, `failed` |
| `created` | integer | 생성 시간 (Unix timestamp) |
| `estimated_time` | integer | 예상 완료 시간 (초) |

## Check Video Status

비디오 생성 상태를 확인합니다.

```
GET /v1/video/status/{id}
```

### 요청 예시

```bash
curl https://api.parallax.kr/v1/video/status/video_abc123xyz \
  -H "Authorization: Bearer pk_your_api_key"
```

### 처리 중 응답

```json
{
  "id": "video_abc123xyz",
  "status": "processing",
  "progress": 45,
  "created": 1703123456
}
```

### 완료 응답

```json
{
  "id": "video_abc123xyz",
  "status": "completed",
  "created": 1703123456,
  "completed_at": 1703123576,
  "video_url": "https://storage.parallax.kr/videos/generated/abc123.mp4",
  "thumbnail_url": "https://storage.parallax.kr/videos/thumbnails/abc123.jpg",
  "duration": 5,
  "width": 1920,
  "height": 1080,
  "usage": {
    "total_tokens": 50000
  }
}
```

### 실패 응답

```json
{
  "id": "video_abc123xyz",
  "status": "failed",
  "created": 1703123456,
  "error": {
    "message": "Content policy violation detected",
    "code": "content_policy_violation"
  }
}
```

## 상태 폴링 예시

### JavaScript

```javascript
async function generateAndWaitForVideo(prompt) {
  // 1. 비디오 생성 요청
  const createResponse = await fetch('https://api.parallax.kr/v1/video/generate', {
    method: 'POST',
    headers: {
      'Authorization': 'Bearer pk_your_api_key',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      prompt,
      model: 'veo-2',
      duration: 5,
    }),
  });

  const { id } = await createResponse.json();
  console.log(`Video generation started: ${id}`);

  // 2. 상태 폴링
  while (true) {
    const statusResponse = await fetch(
      `https://api.parallax.kr/v1/video/status/${id}`,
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
    await new Promise(resolve => setTimeout(resolve, 5000)); // 5초 대기
  }
}

// 사용
generateAndWaitForVideo('A cat playing piano, funny video style')
  .then(result => console.log('Done!', result.video_url))
  .catch(error => console.error('Failed:', error));
```

### Python

```python
import requests
import time

def generate_and_wait_for_video(prompt):
    # 1. 비디오 생성 요청
    create_response = requests.post(
        'https://api.parallax.kr/v1/video/generate',
        headers={
            'Authorization': 'Bearer pk_your_api_key',
            'Content-Type': 'application/json',
        },
        json={
            'prompt': prompt,
            'model': 'veo-2',
            'duration': 5,
        }
    )

    video_id = create_response.json()['id']
    print(f"Video generation started: {video_id}")

    # 2. 상태 폴링
    while True:
        status_response = requests.get(
            f'https://api.parallax.kr/v1/video/status/{video_id}',
            headers={'Authorization': 'Bearer pk_your_api_key'}
        )

        status = status_response.json()

        if status['status'] == 'completed':
            print(f"Video ready: {status['video_url']}")
            return status

        if status['status'] == 'failed':
            raise Exception(status['error']['message'])

        print(f"Progress: {status.get('progress', 0)}%")
        time.sleep(5)  # 5초 대기

# 사용
result = generate_and_wait_for_video('A cat playing piano, funny video style')
print(f"Done! {result['video_url']}")
```

## 토큰 소비

비디오 생성은 길이에 따라 많은 토큰을 소비합니다:

| 모델 | 길이 | 토큰 |
|------|------|------|
| `veo-2` | 5초 | ~50,000 |
| `veo-2` | 10초 | ~100,000 |

:::warning 주의
비디오 생성은 시간이 오래 걸릴 수 있습니다 (1-5분). 상태 폴링 시 적절한 간격(5-10초)을 유지하세요.
:::
