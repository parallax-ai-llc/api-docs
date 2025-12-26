---
sidebar_position: 3
sidebar_label: Rate Limits
---

# Rate Limits

Parallax AI API는 안정적인 서비스 제공을 위해 요청 수를 제한합니다.

## 플랜별 제한

Rate Limit은 **계정 단위**로 적용되며, 구독 플랜에 따라 다릅니다:

| 플랜 | 요청 제한 | 시간 단위 |
|------|----------|----------|
| Free | 10 requests | 1분 |
| Pro | 100 requests | 1분 |
| Ultra | 1,000 requests | 1분 |

:::info 참고
Rate Limit은 API 키별이 아닌 **계정 전체**에 적용됩니다. 여러 API 키를 사용하더라도 동일한 계정의 모든 요청이 합산됩니다.
:::

## 응답 헤더

모든 API 응답에는 다음 Rate Limit 관련 헤더가 포함됩니다:

| 헤더 | 설명 |
|------|------|
| `X-RateLimit-Limit` | 시간 단위당 최대 요청 수 |
| `X-RateLimit-Remaining` | 남은 요청 수 |
| `X-RateLimit-Reset` | Rate Limit 리셋 시간 (Unix timestamp) |
| `X-RateLimit-Plan` | 현재 플랜 (free, pro, ultra) |

### 응답 예시

```http
HTTP/1.1 200 OK
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1703123520
X-RateLimit-Plan: pro
```

## Rate Limit 초과

요청 제한을 초과하면 `429 Too Many Requests` 응답을 받습니다:

```json
{
  "error": {
    "message": "Rate limit exceeded. Please try again later.",
    "type": "rate_limit_error",
    "code": "rate_limit_exceeded",
    "retry_after": 45,
    "limit": 100,
    "window_ms": 60000,
    "plan": "pro",
    "upgrade_hint": "Upgrade to Ultra plan for higher rate limits."
  }
}
```

### 응답 헤더

```http
HTTP/1.1 429 Too Many Requests
Retry-After: 45
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 0
X-RateLimit-Reset: 1703123520
```

## 권장 사항

### 1. 지수 백오프 (Exponential Backoff)

Rate Limit에 도달하면 지수 백오프 전략을 사용하세요:

```javascript
async function fetchWithRetry(url, options, maxRetries = 3) {
  for (let i = 0; i < maxRetries; i++) {
    const response = await fetch(url, options);

    if (response.status === 429) {
      const retryAfter = response.headers.get('Retry-After') || Math.pow(2, i);
      console.log(`Rate limited. Retrying after ${retryAfter} seconds...`);
      await new Promise(resolve => setTimeout(resolve, retryAfter * 1000));
      continue;
    }

    return response;
  }
  throw new Error('Max retries exceeded');
}
```

### 2. 요청 최적화

- 불필요한 요청을 줄이세요
- 가능하면 요청을 배치 처리하세요
- 응답을 캐싱하세요

### 3. Rate Limit 모니터링

응답 헤더를 확인하여 현재 사용량을 모니터링하세요:

```javascript
const response = await fetch('https://api.parallax.kr/v1/chat/completions', options);

const limit = response.headers.get('X-RateLimit-Limit');
const remaining = response.headers.get('X-RateLimit-Remaining');
const reset = response.headers.get('X-RateLimit-Reset');

console.log(`Remaining: ${remaining}/${limit}, Reset: ${new Date(reset * 1000)}`);
```

## 플랜 업그레이드

더 높은 Rate Limit이 필요하다면 [플랜을 업그레이드](https://parallax.kr/pricing)하세요.

| 플랜 | 월 요금 | 요청 제한 |
|------|--------|----------|
| Free | 무료 | 10/분 |
| Pro | $20 | 100/분 |
| Ultra | $200 | 1,000/분 |
