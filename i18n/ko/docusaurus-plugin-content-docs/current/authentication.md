---
sidebar_position: 2
sidebar_label: 인증
---

# 인증

Parallax AI API는 API 키를 통해 인증합니다.

## API 키 발급

1. [Parallax AI](https://parallax.kr)에 로그인합니다
2. **설정 > API** 메뉴로 이동합니다
3. **키 생성** 버튼을 클릭합니다
4. 키 이름과 권한(스코프)을 설정합니다
5. 생성된 API 키를 안전하게 보관합니다

:::warning 주의
API 키는 생성 시 한 번만 표시됩니다. 키를 분실한 경우 새로운 키를 발급받아야 합니다.
:::

## API 키 사용

모든 API 요청에 `Authorization` 헤더를 포함해야 합니다:

```bash
curl https://api.parallax.kr/v1/chat/completions \
  -H "Authorization: Bearer pk_your_api_key" \
  -H "Content-Type: application/json" \
  -d '{"model": "gpt-4o", "messages": [{"role": "user", "content": "Hello"}]}'
```

### JavaScript/TypeScript

```javascript
const response = await fetch('https://api.parallax.kr/v1/chat/completions', {
  method: 'POST',
  headers: {
    'Authorization': 'Bearer pk_your_api_key',
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    model: 'gpt-4o',
    messages: [{ role: 'user', content: 'Hello' }],
  }),
});
```

### Python

```python
import requests

response = requests.post(
    'https://api.parallax.kr/v1/chat/completions',
    headers={
        'Authorization': 'Bearer pk_your_api_key',
        'Content-Type': 'application/json',
    },
    json={
        'model': 'gpt-4o',
        'messages': [{'role': 'user', 'content': 'Hello'}],
    }
)
```

## 권한 (Scopes)

API 키 생성 시 다음 권한을 설정할 수 있습니다:

| Scope | 설명 |
|-------|------|
| `chat:completions` | Chat Completions API 사용 |
| `chat:*` | 모든 Chat API 사용 |
| `images:generate` | 이미지 생성 |
| `images:*` | 모든 Images API 사용 |
| `video:generate` | 비디오 생성 |
| `video:status` | 비디오 상태 조회 |
| `video:*` | 모든 Video API 사용 |
| `audio:tts` | 텍스트-음성 변환 |
| `audio:*` | 모든 Audio API 사용 |
| `storage:upload` | 파일 업로드 |
| `storage:read` | 파일 목록 및 다운로드 |
| `storage:delete` | 파일 삭제 |
| `storage:*` | 모든 Storage API 사용 |
| `workflow:execute` | 워크플로우 실행 |
| `workflow:read` | 워크플로우 상태 조회 |
| `workflow:*` | 모든 Workflow API 사용 |
| `*` | 모든 API 사용 (전체 권한) |

## IP 허용 목록

보안을 강화하기 위해 API 키에 IP 허용 목록을 설정할 수 있습니다:

- 특정 IP 주소: `192.168.1.1`
- CIDR 범위: `10.0.0.0/8`
- 여러 IP: `192.168.1.1, 10.0.0.0/8`

IP 허용 목록을 비워두면 모든 IP에서 접근 가능합니다.

## 보안 권장사항

1. **API 키를 코드에 직접 포함하지 마세요** - 환경 변수를 사용하세요
2. **최소 권한 원칙** - 필요한 권한만 부여하세요
3. **IP 제한** - 가능하면 IP 허용 목록을 설정하세요
4. **정기적인 키 교체** - 주기적으로 API 키를 교체하세요
5. **키 노출 시 즉시 폐기** - 키가 노출되면 즉시 삭제하고 새로 발급받으세요

```bash
# 환경 변수 사용 예시
export PARALLAX_API_KEY="pk_your_api_key"
```

```javascript
// 환경 변수에서 API 키 읽기
const apiKey = process.env.PARALLAX_API_KEY;
```
