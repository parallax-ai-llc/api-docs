---
sidebar_position: 5
---

# Storage

파일을 업로드하고 관리합니다.

## Upload File

파일을 업로드합니다.

```
POST /v1/storage/upload
```

### 요청 (Multipart Form)

| 파라미터 | 타입 | 필수 | 설명 |
|---------|------|------|------|
| `file` | file | Yes | 업로드할 파일 |
| `purpose` | string | No | 파일 용도 (`general`, `vision`, `audio`) |
| `folder` | string | No | 저장 폴더 경로 |

### 지원 파일 형식

| 용도 | 지원 형식 | 최대 크기 |
|------|----------|----------|
| `general` | 모든 형식 | 50MB |
| `vision` | jpg, png, gif, webp | 20MB |
| `audio` | mp3, wav, m4a, ogg | 25MB |

### 요청 예시

```bash
curl https://api.parallax.kr/v1/storage/upload \
  -H "Authorization: Bearer pk_your_api_key" \
  -F "file=@image.png" \
  -F "purpose=vision" \
  -F "folder=my-project"
```

### 응답

```json
{
  "id": "file_abc123xyz",
  "object": "file",
  "filename": "image.png",
  "purpose": "vision",
  "size": 1234567,
  "mime_type": "image/png",
  "url": "https://storage.parallax.kr/files/abc123/image.png",
  "created": 1703123456,
  "expires_at": null
}
```

### 응답 필드

| 필드 | 타입 | 설명 |
|------|------|------|
| `id` | string | 파일 고유 ID |
| `object` | string | 객체 타입 (`file`) |
| `filename` | string | 파일명 |
| `purpose` | string | 파일 용도 |
| `size` | integer | 파일 크기 (바이트) |
| `mime_type` | string | MIME 타입 |
| `url` | string | 파일 접근 URL |
| `created` | integer | 업로드 시간 (Unix timestamp) |
| `expires_at` | integer/null | 만료 시간 (임시 파일인 경우) |

## List Files

업로드한 파일 목록을 조회합니다.

```
GET /v1/storage/files
```

### 쿼리 파라미터

| 파라미터 | 타입 | 필수 | 설명 |
|---------|------|------|------|
| `purpose` | string | No | 용도별 필터 |
| `folder` | string | No | 폴더별 필터 |
| `limit` | integer | No | 결과 수 (기본값: 20, 최대: 100) |
| `after` | string | No | 페이지네이션 커서 |

### 요청 예시

```bash
curl "https://api.parallax.kr/v1/storage/files?purpose=vision&limit=10" \
  -H "Authorization: Bearer pk_your_api_key"
```

### 응답

```json
{
  "object": "list",
  "data": [
    {
      "id": "file_abc123",
      "object": "file",
      "filename": "image1.png",
      "purpose": "vision",
      "size": 1234567,
      "mime_type": "image/png",
      "url": "https://storage.parallax.kr/files/abc123/image1.png",
      "created": 1703123456
    },
    {
      "id": "file_def456",
      "object": "file",
      "filename": "image2.jpg",
      "purpose": "vision",
      "size": 987654,
      "mime_type": "image/jpeg",
      "url": "https://storage.parallax.kr/files/def456/image2.jpg",
      "created": 1703123400
    }
  ],
  "has_more": true,
  "next_cursor": "file_def456"
}
```

## Get File

특정 파일의 정보를 조회합니다.

```
GET /v1/storage/files/{id}
```

### 요청 예시

```bash
curl https://api.parallax.kr/v1/storage/files/file_abc123 \
  -H "Authorization: Bearer pk_your_api_key"
```

### 응답

```json
{
  "id": "file_abc123",
  "object": "file",
  "filename": "image.png",
  "purpose": "vision",
  "size": 1234567,
  "mime_type": "image/png",
  "url": "https://storage.parallax.kr/files/abc123/image.png",
  "created": 1703123456,
  "metadata": {
    "width": 1920,
    "height": 1080
  }
}
```

## Delete File

파일을 삭제합니다.

```
DELETE /v1/storage/files/{id}
```

### 요청 예시

```bash
curl -X DELETE https://api.parallax.kr/v1/storage/files/file_abc123 \
  -H "Authorization: Bearer pk_your_api_key"
```

### 응답

```json
{
  "id": "file_abc123",
  "object": "file",
  "deleted": true
}
```

## 예시 코드

### JavaScript (브라우저)

```javascript
async function uploadFile(file) {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('purpose', 'vision');

  const response = await fetch('https://api.parallax.kr/v1/storage/upload', {
    method: 'POST',
    headers: {
      'Authorization': 'Bearer pk_your_api_key',
    },
    body: formData,
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error.message);
  }

  const data = await response.json();
  console.log('Uploaded:', data.url);
  return data;
}

// 파일 input에서 사용
document.getElementById('fileInput').addEventListener('change', async (e) => {
  const file = e.target.files[0];
  if (file) {
    const result = await uploadFile(file);
    console.log('File ID:', result.id);
  }
});
```

### JavaScript (Node.js)

```javascript
const fs = require('fs');
const FormData = require('form-data');
const fetch = require('node-fetch');

async function uploadFile(filePath) {
  const formData = new FormData();
  formData.append('file', fs.createReadStream(filePath));
  formData.append('purpose', 'general');

  const response = await fetch('https://api.parallax.kr/v1/storage/upload', {
    method: 'POST',
    headers: {
      'Authorization': 'Bearer pk_your_api_key',
      ...formData.getHeaders(),
    },
    body: formData,
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error.message);
  }

  return response.json();
}

// 사용
uploadFile('./document.pdf')
  .then(result => console.log('Uploaded:', result.url))
  .catch(error => console.error('Error:', error));
```

### Python

```python
import requests

def upload_file(file_path, purpose='general'):
    with open(file_path, 'rb') as f:
        response = requests.post(
            'https://api.parallax.kr/v1/storage/upload',
            headers={
                'Authorization': 'Bearer pk_your_api_key',
            },
            files={
                'file': f,
            },
            data={
                'purpose': purpose,
            }
        )

    if not response.ok:
        error = response.json()
        raise Exception(error['error']['message'])

    return response.json()

def list_files(purpose=None, limit=20):
    params = {'limit': limit}
    if purpose:
        params['purpose'] = purpose

    response = requests.get(
        'https://api.parallax.kr/v1/storage/files',
        headers={
            'Authorization': 'Bearer pk_your_api_key',
        },
        params=params
    )

    return response.json()

def delete_file(file_id):
    response = requests.delete(
        f'https://api.parallax.kr/v1/storage/files/{file_id}',
        headers={
            'Authorization': 'Bearer pk_your_api_key',
        }
    )

    return response.json()

# 사용
result = upload_file('./image.png', purpose='vision')
print(f"Uploaded: {result['url']}")

files = list_files(purpose='vision')
print(f"Found {len(files['data'])} files")
```

## Vision API와 함께 사용

업로드한 이미지를 Chat API의 Vision 기능과 함께 사용할 수 있습니다:

```javascript
// 1. 이미지 업로드
const uploadResponse = await fetch('https://api.parallax.kr/v1/storage/upload', {
  method: 'POST',
  headers: { 'Authorization': 'Bearer pk_your_api_key' },
  body: formData,
});
const file = await uploadResponse.json();

// 2. Vision API로 이미지 분석
const chatResponse = await fetch('https://api.parallax.kr/v1/chat/completions', {
  method: 'POST',
  headers: {
    'Authorization': 'Bearer pk_your_api_key',
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    model: 'gpt-4o',
    messages: [
      {
        role: 'user',
        content: [
          { type: 'text', text: '이 이미지를 설명해주세요.' },
          { type: 'image_url', image_url: { url: file.url } }
        ]
      }
    ]
  }),
});

const result = await chatResponse.json();
console.log(result.choices[0].message.content);
```

## 저장소 용량

| 플랜 | 저장 용량 | 파일 보관 기간 |
|------|----------|---------------|
| Free | 1GB | 7일 |
| Pro | 10GB | 30일 |
| Ultra | 100GB | 무제한 |

:::warning 주의
Free 플랜의 파일은 7일 후 자동 삭제됩니다. 영구 보관이 필요하면 Pro 이상 플랜을 사용하세요.
:::
