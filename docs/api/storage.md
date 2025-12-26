---
sidebar_position: 5
---

# Storage

Upload, manage, and download files.

## Upload File

Upload a file to storage.

```
POST /v1/storage/upload
```

### Query Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `path` | string | No | Target directory path (e.g., `images/raw`) |
| `public` | boolean | No | Make file publicly accessible (default: `false`) |

### Request (Multipart Form)

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `file` | file | Yes | File content to upload |

### Request Example

```bash
curl "https://api.parallax.kr/v1/storage/upload?path=project-1&public=true" \
  -H "Authorization: Bearer pk_your_api_key" \
  -F "file=@image.png"
```

### Response

```json
{
  "success": true,
  "file": {
    "name": "image.png",
    "path": "project-1/image.png",
    "size": 1234567,
    "content_type": "image/png",
    "url": "https://storage.parallax.kr/project-1/image.png",
    "updated_at": "2023-12-21T10:00:00.000Z"
  },
  "usage": {
    "parallax_tokens_consumed": 100
  }
}
```

## List Files

List files and directories.

```
GET /v1/storage/files
```

### Query Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `path` | string | No | Directory path to list (default: root) |
| `limit` | integer | No | Number of results (default: 100, max: 1000) |

### Request Example

```bash
curl "https://api.parallax.kr/v1/storage/files?path=project-1" \
  -H "Authorization: Bearer pk_your_api_key"
```

### Response

```json
{
  "object": "list",
  "data": [
    {
      "name": "image.png",
      "path": "project-1/image.png",
      "size": 1234567,
      "content_type": "image/png",
      "is_directory": false,
      "updated_at": "2023-12-21T10:00:00.000Z",
      "url": "https://storage.parallax.kr/project-1/image.png"
    },
    {
      "name": "subfolder",
      "path": "project-1/subfolder",
      "size": 0,
      "content_type": null,
      "is_directory": true,
      "updated_at": "2023-12-21T10:00:00.000Z",
      "url": null
    }
  ],
  "current_path": "project-1",
  "has_more": false
}
```

## Get Download URL

Get a signed download URL for a file.

```
GET /v1/storage/download
```

### Query Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `path` | string | Yes | File path to download |

### Request Example

```bash
curl "https://api.parallax.kr/v1/storage/download?path=project-1/image.png" \
  -H "Authorization: Bearer pk_your_api_key"
```

### Response

```json
{
  "url": "https://storage.googleapis.com/...",
  "expires_at": 1703127000
}
```

## Delete File

Delete a file or directory.

```
DELETE /v1/storage/files
```

### Request Body

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `path` | string | Yes | Path to file or directory |
| `recursive` | boolean | No | Delete directory recursively (default: `false`) |

### Request Example

```bash
curl -X DELETE https://api.parallax.kr/v1/storage/files \
  -H "Authorization: Bearer pk_your_api_key" \
  -H "Content-Type: application/json" \
  -d '{
    "path": "project-1",
    "recursive": true
  }'
```

### Response

```json
{
  "success": true,
  "deleted_count": 5,
  "message": "Deleted 5 items"
}
```

## Get Storage Info

Get storage usage information.

```
GET /v1/storage/info
```

### Request Example

```bash
curl https://api.parallax.kr/v1/storage/info \
  -H "Authorization: Bearer pk_your_api_key"
```

### Response

```json
{
  "total_size_bytes": 104857600,
  "file_count": 50,
  "quota_bytes": 1073741824,

## Example Code

### JavaScript (Browser)

```javascript
async function uploadFile(file, path = 'uploads') {
  const formData = new FormData();
  formData.append('file', file);

  const response = await fetch(`https://api.parallax.kr/v1/storage/upload?path=${path}&public=true`, {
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

  const result = await response.json();
  console.log('Uploaded:', result.file.url);
  return result;
}

// Usage with file input
document.getElementById('fileInput').addEventListener('change', async (e) => {
  const file = e.target.files[0];
  if (file) {
    const result = await uploadFile(file, 'user-uploads');
    console.log('File path:', result.file.path);
  }
});
```

### JavaScript (Node.js)

```javascript
const fs = require('fs');
const FormData = require('form-data');
const fetch = require('node-fetch');

async function uploadFile(filePath, targetPath = 'uploads') {
  const formData = new FormData();
  formData.append('file', fs.createReadStream(filePath));

  const response = await fetch(`https://api.parallax.kr/v1/storage/upload?path=${targetPath}`, {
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

// Usage
uploadFile('./document.pdf', 'documents')
  .then(result => console.log('Uploaded:', result.file.url))
  .catch(error => console.error('Error:', error));
```

### Python

```python
import requests

def upload_file(file_path, target_path='uploads'):
    with open(file_path, 'rb') as f:
        response = requests.post(
            'https://api.parallax.kr/v1/storage/upload',
            headers={
                'Authorization': 'Bearer pk_your_api_key',
            },
            params={
                'path': target_path,
                'public': 'true'
            },
            files={
                'file': f,
            }
        )

    if not response.ok:
        error = response.json()
        raise Exception(error['error']['message'])

    return response.json()

def list_files(path='', limit=20):
    params = {'limit': limit, 'path': path}

    response = requests.get(
        'https://api.parallax.kr/v1/storage/files',
        headers={
            'Authorization': 'Bearer pk_your_api_key',
        },
        params=params
    )

    return response.json()

def delete_file(file_path):
    response = requests.delete(
        'https://api.parallax.kr/v1/storage/files',
        headers={
            'Authorization': 'Bearer pk_your_api_key',
            'Content-Type': 'application/json'
        },
        json={
           'path': file_path
        }
    )

    return response.json()

# Usage
result = upload_file('./image.png', 'images/raw')
print(f"Uploaded: {result['file']['url']}")

files = list_files('images')
print(f"Found {len(files['data'])} files")
```

## Using with Vision API

Use uploaded images with the Chat API's Vision feature:

```javascript
// 1. Upload image
const uploadResponse = await fetch(`https://api.parallax.kr/v1/storage/upload?public=true`, {
  method: 'POST',
  headers: { 'Authorization': 'Bearer pk_your_api_key' },
  body: formData,
});
const uploadResult = await uploadResponse.json();

// 2. Analyze image with Vision API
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
          { type: 'text', text: 'Please describe this image.' },
          { type: 'image_url', image_url: { url: uploadResult.file.url } }
        ]
      }
    ]
  }),
});

const result = await chatResponse.json();
console.log(result.choices[0].message.content);
```

