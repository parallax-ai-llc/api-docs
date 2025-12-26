---
sidebar_position: 2
---

# Images

Generate images using AI.

## Generate Image

Generate images from text prompts.

```
POST /v1/images/generations
```

### Request Body

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `prompt` | string | Yes | Prompt for image generation (max 4000 chars) |
| `model` | string | No | Model to use |
| `n` | integer | No | Number of images to generate (default: 1, max: 4) |
| `size` | string | No | Image size (default: `1024x1024`) |
| `quality` | string | No | Image quality (`standard`, `hd`) |

### Supported Models

| Model | Provider | Description |
|-------|----------|-------------|
| `dall-e-3` | OpenAI | DALL-E 3 - High quality image generation |
| `gemini-3-pro-image-preview` | Google | Gemini Image Generation |

### Image Sizes

| Model | Supported Sizes |
|-------|-----------------|
| `dall-e-3` | `1024x1024`, `1024x1792`, `1792x1024` |

### Request Example

```bash
curl https://api.parallax.kr/v1/images/generations \
  -H "Authorization: Bearer pk_your_api_key" \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": "A serene Japanese garden with cherry blossoms, koi pond, and traditional wooden bridge, photorealistic style",
    "model": "gemini-3-pro-image-preview",
    "size": "1024x1024",
    "quality": "hd",
    "n": 1
  }'
```

### Response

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
    "parallax_tokens_consumed": 5000
  }
}
```

### Response Fields

| Field | Type | Description |
|-------|------|-------------|
| `created` | integer | Creation time (Unix timestamp) |
| `data` | array | Array of generated images |
| `data[].url` | string | Image URL |
| `data[].revised_prompt` | string | Model-revised prompt (DALL-E 3) |
| `usage` | object | Token usage |

## Example Code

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

## Prompt Writing Tips

### Good Prompt Example

```
"A majestic lion standing on a cliff at sunset, golden hour lighting,
wildlife photography style, high detail, 8k resolution"
```

### Prompt Structure

1. **Subject**: Clearly describe what to draw
2. **Style**: Photo, illustration, oil painting, etc.
3. **Lighting**: Natural light, studio, golden hour, etc.
4. **Mood**: Peaceful, dramatic, mysterious, etc.
5. **Details**: Resolution and quality keywords

### Using Negative Prompts

Exclude unwanted elements:

```json
{
  "prompt": "Portrait of a young woman, professional photography",
  "negative_prompt": "blurry, low quality, distorted face, extra limbs"
}
```

## Token Usage

Image generation consumes different amounts of tokens based on size and quality:

| Model | Size | Tokens |
|-------|------|--------|
| `dall-e-3` HD | 1024x1024 | ~5,000 |
| `dall-e-3` Standard | 1024x1024 | ~3,000 |
| `dall-e-2` | 1024x1024 | ~2,000 |

:::info Image Storage
Generated images are accessible via URL for 24 hours. Use the Storage API for permanent storage.
:::
