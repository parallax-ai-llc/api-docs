---
sidebar_position: 2
---

# Images

AI를 사용하여 이미지를 생성합니다.

## Generate Image

텍스트 프롬프트로 이미지를 생성합니다.

```
POST /v1/images/generate
```

### 요청 본문

| 파라미터 | 타입 | 필수 | 설명 |
|---------|------|------|------|
| `prompt` | string | Yes | 이미지 생성을 위한 프롬프트 |
| `model` | string | No | 사용할 모델 (기본값: `dall-e-3`) |
| `n` | integer | No | 생성할 이미지 수 (기본값: 1, 최대: 4) |
| `size` | string | No | 이미지 크기 |
| `quality` | string | No | 이미지 품질 (`standard`, `hd`) |
| `style` | string | No | 이미지 스타일 (`natural`, `vivid`) |
| `negative_prompt` | string | No | 제외할 요소 |

### 지원 모델

| 모델 | 제공자 | 설명 |
|------|--------|------|
| `dall-e-3` | OpenAI | DALL-E 3 - 고품질 이미지 생성 |
| `dall-e-2` | OpenAI | DALL-E 2 |
| `stable-diffusion-xl` | Stability AI | Stable Diffusion XL |
| `flux-pro` | Black Forest Labs | Flux Pro |

### 이미지 크기

| 모델 | 지원 크기 |
|------|----------|
| `dall-e-3` | `1024x1024`, `1024x1792`, `1792x1024` |
| `dall-e-2` | `256x256`, `512x512`, `1024x1024` |
| `stable-diffusion-xl` | `512x512`, `768x768`, `1024x1024` |

### 요청 예시

```bash
curl https://api.parallax.kr/v1/images/generate \
  -H "Authorization: Bearer pk_your_api_key" \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": "A serene Japanese garden with cherry blossoms, koi pond, and traditional wooden bridge, photorealistic style",
    "model": "dall-e-3",
    "size": "1024x1024",
    "quality": "hd",
    "n": 1
  }'
```

### 응답

```json
{
  "created": 1703123456,
  "data": [
    {
      "url": "https://storage.parallax.kr/images/generated/abc123.png",
      "revised_prompt": "A serene Japanese garden featuring delicate pink cherry blossoms in full bloom..."
    }
  ],
  "usage": {
    "total_tokens": 5000
  }
}
```

### 응답 필드

| 필드 | 타입 | 설명 |
|------|------|------|
| `created` | integer | 생성 시간 (Unix timestamp) |
| `data` | array | 생성된 이미지 배열 |
| `data[].url` | string | 이미지 URL |
| `data[].revised_prompt` | string | 모델이 수정한 프롬프트 (DALL-E 3) |
| `usage` | object | 토큰 사용량 |

## 예시 코드

### JavaScript

```javascript
const response = await fetch('https://api.parallax.kr/v1/images/generate', {
  method: 'POST',
  headers: {
    'Authorization': 'Bearer pk_your_api_key',
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    prompt: 'A cute robot playing with a cat, digital art style',
    model: 'dall-e-3',
    size: '1024x1024',
    quality: 'hd',
  }),
});

const data = await response.json();
console.log('Generated image:', data.data[0].url);
```

### Python

```python
import requests

response = requests.post(
    'https://api.parallax.kr/v1/images/generate',
    headers={
        'Authorization': 'Bearer pk_your_api_key',
        'Content-Type': 'application/json',
    },
    json={
        'prompt': 'A cute robot playing with a cat, digital art style',
        'model': 'dall-e-3',
        'size': '1024x1024',
        'quality': 'hd',
    }
)

data = response.json()
print(f"Generated image: {data['data'][0]['url']}")
```

## 프롬프트 작성 팁

### 좋은 프롬프트 예시

```
"A majestic lion standing on a cliff at sunset, golden hour lighting,
wildlife photography style, high detail, 8k resolution"
```

### 프롬프트 구조

1. **주제**: 무엇을 그릴지 명확하게
2. **스타일**: 사진, 일러스트, 유화 등
3. **조명**: 자연광, 스튜디오, 골든아워 등
4. **분위기**: 평화로운, 드라마틱, 미스터리 등
5. **디테일**: 해상도, 품질 관련 키워드

### Negative Prompt 활용

원하지 않는 요소를 제외할 수 있습니다:

```json
{
  "prompt": "Portrait of a young woman, professional photography",
  "negative_prompt": "blurry, low quality, distorted face, extra limbs"
}
```

## 토큰 소비

이미지 생성은 크기와 품질에 따라 다른 양의 토큰을 소비합니다:

| 모델 | 크기 | 토큰 |
|------|------|------|
| `dall-e-3` HD | 1024x1024 | ~5,000 |
| `dall-e-3` Standard | 1024x1024 | ~3,000 |
| `dall-e-2` | 1024x1024 | ~2,000 |

:::info 이미지 저장
생성된 이미지는 24시간 동안 URL을 통해 접근 가능합니다. 영구 저장이 필요하면 Storage API를 사용하세요.
:::
