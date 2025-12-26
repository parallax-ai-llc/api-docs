---
sidebar_position: 2
sidebar_label: Authentication
---

# Authentication

Learn how to authenticate with the Parallax AI API.

## API Keys

Parallax AI API uses API keys for authentication. You can create and manage API keys in the [Dashboard](https://parallax.kr/settings/api).

### API Key Format

```
pk_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

API keys start with the `pk_` prefix.

## Using API Keys

Include the API key in the `Authorization` header:

```bash
curl https://api.parallax.kr/v1/chat/completions \
  -H "Authorization: Bearer pk_your_api_key" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "gpt-4o",
    "messages": [{"role": "user", "content": "Hello"}]
  }'
```

## Security Best Practices

### 1. Never Expose API Keys

- Don't commit API keys to version control (Git)
- Don't include in client-side code (browser, mobile apps)
- Use environment variables

```bash
# .env file
PARALLAX_API_KEY=pk_your_api_key
```

### 2. Use IP Allowlists

Limit API calls to specific IPs for enhanced security.

### 3. Set Appropriate Scopes

Grant only the minimum required permissions.

### 4. Rotate Keys Periodically

Delete old API keys regularly and create new ones.

## API Key Scopes

You can limit API key access by scope:

| Scope | Description |
|-------|-------------|
| `chat:completions` | Chat Completions API |
| `images:generate` | Image Generation API |
| `video:generate` | Video Generation API |
| `audio:speech` | Text-to-Speech API |
| `storage:*` | Storage API (upload, delete, etc.) |
| `workflows:*` | Workflow API |

### Example: Read-Only Key

```json
{
  "name": "read-only-key",
  "scopes": ["chat:completions"]
}
```

## Error Responses

### Invalid API Key

```json
{
  "error": {
    "message": "Invalid API key",
    "type": "authentication_error",
    "code": "invalid_api_key"
  }
}
```

### Missing API Key

```json
{
  "error": {
    "message": "Missing API key",
    "type": "authentication_error",
    "code": "missing_api_key"
  }
}
```

### Insufficient Scope

```json
{
  "error": {
    "message": "Insufficient permissions. Required scope: images:generate",
    "type": "authorization_error",
    "code": "insufficient_scope"
  }
}
```
