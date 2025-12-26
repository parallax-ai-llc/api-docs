---
sidebar_position: 4
sidebar_label: Error Handling
---

# Error Handling

Parallax AI API returns standard HTTP status codes and JSON error responses.

## Error Response Format

All errors are returned in the following format:

```json
{
  "error": {
    "message": "Error description",
    "type": "error_type",
    "code": "error_code",
    "param": "problematic parameter (optional)"
  }
}
```

## HTTP Status Codes

| Code | Description |
|------|-------------|
| `200` | Success |
| `400` | Bad Request - Invalid request |
| `401` | Unauthorized - Authentication failed |
| `403` | Forbidden - Access denied |
| `404` | Not Found - Resource not found |
| `429` | Too Many Requests - Rate limit exceeded |
| `500` | Internal Server Error |
| `503` | Service Unavailable - Service temporarily down |

## Error Types

### authentication_error

Authentication related errors.

```json
{
  "error": {
    "message": "Invalid API key",
    "type": "authentication_error",
    "code": "invalid_api_key"
  }
}
```

**Code list:**
- `missing_api_key` - API key missing
- `invalid_api_key_format` - Invalid API key format
- `invalid_api_key` - Invalid API key
- `expired_api_key` - Expired API key
- `revoked_api_key` - Revoked API key

### authorization_error

Permission related errors.

```json
{
  "error": {
    "message": "Insufficient permissions. Required scope: images:generate",
    "type": "authorization_error",
    "code": "insufficient_scope",
    "required_scope": "images:generate",
    "available_scopes": ["chat:completions"]
  }
}
```

**Code list:**
- `insufficient_scope` - Missing required permission
- `ip_not_allowed` - IP not in allowlist

### rate_limit_error

Rate limit related errors.

```json
{
  "error": {
    "message": "Rate limit exceeded. Please try again later.",
    "type": "rate_limit_error",
    "code": "rate_limit_exceeded",
    "retry_after": 45,
    "limit": 100,
    "window_ms": 60000
  }
}
```

### invalid_request_error

Request parameter related errors.

```json
{
  "error": {
    "message": "Invalid value for 'model': 'invalid-model' is not a supported model",
    "type": "invalid_request_error",
    "code": "invalid_model",
    "param": "model"
  }
}
```

**Code list:**
- `invalid_model` - Unsupported model
- `invalid_messages` - Invalid message format
- `context_length_exceeded` - Context length exceeded
- `missing_required_parameter` - Missing required parameter

### insufficient_tokens_error

Insufficient tokens error.

```json
{
  "error": {
    "message": "Insufficient tokens. Please purchase more tokens.",
    "type": "insufficient_tokens_error",
    "code": "insufficient_balance",
    "required_tokens": 1000,
    "available_tokens": 500
  }
}
```

### server_error

Internal server errors.

```json
{
  "error": {
    "message": "An internal error occurred. Please try again later.",
    "type": "server_error",
    "code": "internal_error"
  }
}
```

## Error Handling Examples

### JavaScript

```javascript
async function callAPI() {
  try {
    const response = await fetch('https://api.parallax.kr/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o',
        messages: [{ role: 'user', content: 'Hello' }],
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      const error = errorData.error;

      switch (error.type) {
        case 'authentication_error':
          console.error('Authentication failed:', error.message);
          // Check API key
          break;

        case 'rate_limit_error':
          console.error('Rate limit exceeded. Retry after:', error.retry_after, 'seconds');
          // Implement retry logic
          break;

        case 'insufficient_tokens_error':
          console.error('Insufficient tokens:', error.message);
          // Guide to purchase tokens
          break;

        default:
          console.error('API error:', error.message);
      }
      return;
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Network error:', error);
  }
}
```

### Python

```python
import requests

def call_api():
    try:
        response = requests.post(
            'https://api.parallax.kr/v1/chat/completions',
            headers={
                'Authorization': f'Bearer {api_key}',
                'Content-Type': 'application/json',
            },
            json={
                'model': 'gpt-4o',
                'messages': [{'role': 'user', 'content': 'Hello'}],
            }
        )

        if not response.ok:
            error = response.json().get('error', {})

            if error.get('type') == 'authentication_error':
                print(f"Authentication failed: {error.get('message')}")
            elif error.get('type') == 'rate_limit_error':
                print(f"Rate limit exceeded. Retry after {error.get('retry_after')} seconds")
            else:
                print(f"API error: {error.get('message')}")
            return None

        return response.json()

    except requests.exceptions.RequestException as e:
        print(f"Network error: {e}")
        return None
```
