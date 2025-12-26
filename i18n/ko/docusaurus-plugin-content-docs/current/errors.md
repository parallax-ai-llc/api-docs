---
sidebar_position: 4
sidebar_label: 에러 처리
---

# 에러 처리

Parallax AI API는 표준 HTTP 상태 코드와 JSON 에러 응답을 반환합니다.

## 에러 응답 형식

모든 에러는 다음 형식으로 반환됩니다:

```json
{
  "error": {
    "message": "에러 설명",
    "type": "error_type",
    "code": "error_code",
    "param": "문제가 된 파라미터 (선택)"
  }
}
```

## HTTP 상태 코드

| 코드 | 설명 |
|------|------|
| `200` | 성공 |
| `400` | Bad Request - 잘못된 요청 |
| `401` | Unauthorized - 인증 실패 |
| `403` | Forbidden - 권한 없음 |
| `404` | Not Found - 리소스 없음 |
| `429` | Too Many Requests - Rate Limit 초과 |
| `500` | Internal Server Error - 서버 오류 |
| `503` | Service Unavailable - 서비스 일시 중단 |

## 에러 타입

### authentication_error

인증 관련 에러입니다.

```json
{
  "error": {
    "message": "Invalid API key",
    "type": "authentication_error",
    "code": "invalid_api_key"
  }
}
```

**코드 목록:**
- `missing_api_key` - API 키가 없음
- `invalid_api_key_format` - API 키 형식이 잘못됨
- `invalid_api_key` - API 키가 유효하지 않음
- `expired_api_key` - API 키가 만료됨
- `revoked_api_key` - API 키가 폐기됨

### authorization_error

권한 관련 에러입니다.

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

**코드 목록:**
- `insufficient_scope` - 필요한 권한이 없음
- `ip_not_allowed` - IP가 허용 목록에 없음

### rate_limit_error

Rate Limit 관련 에러입니다.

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

요청 파라미터 관련 에러입니다.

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

**코드 목록:**
- `invalid_model` - 지원하지 않는 모델
- `invalid_messages` - 메시지 형식이 잘못됨
- `context_length_exceeded` - 컨텍스트 길이 초과
- `missing_required_parameter` - 필수 파라미터 누락

### insufficient_tokens_error

토큰 부족 에러입니다.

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

서버 내부 에러입니다.

```json
{
  "error": {
    "message": "An internal error occurred. Please try again later.",
    "type": "server_error",
    "code": "internal_error"
  }
}
```

## 에러 처리 예시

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
          console.error('인증 실패:', error.message);
          // API 키 확인 필요
          break;

        case 'rate_limit_error':
          console.error('Rate limit 초과. 재시도까지:', error.retry_after, '초');
          // 재시도 로직
          break;

        case 'insufficient_tokens_error':
          console.error('토큰 부족:', error.message);
          // 토큰 구매 안내
          break;

        default:
          console.error('API 에러:', error.message);
      }
      return;
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('네트워크 에러:', error);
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
                print(f"인증 실패: {error.get('message')}")
            elif error.get('type') == 'rate_limit_error':
                print(f"Rate limit 초과. {error.get('retry_after')}초 후 재시도")
            else:
                print(f"API 에러: {error.get('message')}")
            return None

        return response.json()

    except requests.exceptions.RequestException as e:
        print(f"네트워크 에러: {e}")
        return None
```
