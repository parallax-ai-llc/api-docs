---
sidebar_position: 3
sidebar_label: Rate Limits
---

# Rate Limits

Parallax AI API limits the number of requests to ensure stable service.

## Limits by Plan

Rate limits are applied **per account** and vary by subscription plan:

| Plan | Request Limit | Time Unit |
|------|---------------|-----------|
| Free | 10 requests | 1 minute |
| Pro | 100 requests | 1 minute |
| Ultra | 1,000 requests | 1 minute |

:::info Note
Rate limits apply to the **entire account**, not per API key. All requests from the same account are counted together, even when using multiple API keys.
:::

## Response Headers

All API responses include the following rate limit headers:

| Header | Description |
|--------|-------------|
| `X-RateLimit-Limit` | Maximum requests per time unit |
| `X-RateLimit-Remaining` | Remaining requests |
| `X-RateLimit-Reset` | Rate limit reset time (Unix timestamp) |
| `X-RateLimit-Plan` | Current plan (free, pro, ultra) |

### Response Example

```http
HTTP/1.1 200 OK
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1703123520
X-RateLimit-Plan: pro
```

## Rate Limit Exceeded

When you exceed the request limit, you'll receive a `429 Too Many Requests` response:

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

### Response Headers

```http
HTTP/1.1 429 Too Many Requests
Retry-After: 45
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 0
X-RateLimit-Reset: 1703123520
```

## Best Practices

### 1. Exponential Backoff

Use an exponential backoff strategy when hitting rate limits:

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

### 2. Optimize Requests

- Reduce unnecessary requests
- Batch process requests when possible
- Cache responses

### 3. Monitor Rate Limits

Check response headers to monitor current usage:

```javascript
const response = await fetch('https://api.parallax.kr/v1/chat/completions', options);

const limit = response.headers.get('X-RateLimit-Limit');
const remaining = response.headers.get('X-RateLimit-Remaining');
const reset = response.headers.get('X-RateLimit-Reset');

console.log(`Remaining: ${remaining}/${limit}, Reset: ${new Date(reset * 1000)}`);
```

## Plan Upgrades

If you need higher rate limits, [upgrade your plan](https://parallax.kr/pricing).

| Plan | Monthly Price | Request Limit |
|------|---------------|---------------|
| Free | Free | 10/min |
| Pro | $20 | 100/min |
| Ultra | $200 | 1,000/min |
