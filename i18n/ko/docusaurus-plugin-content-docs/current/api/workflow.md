---
sidebar_position: 6
---

# Workflow (Iris)

Iris 워크플로우를 API로 트리거하고 관리합니다.

## Trigger Workflow

워크플로우를 실행합니다.

```
POST /v1/workflows/{workflow_id}/trigger
```

### 경로 파라미터

| 파라미터 | 타입 | 설명 |
|---------|------|------|
| `workflow_id` | string | 워크플로우 ID |

### 요청 본문

| 파라미터 | 타입 | 필수 | 설명 |
|---------|------|------|------|
| `inputs` | object | No | 워크플로우 입력 변수 |
| `webhook_url` | string | No | 완료 시 호출할 웹훅 URL |
| `async` | boolean | No | 비동기 실행 여부 (기본값: true) |

### 요청 예시

```bash
curl https://api.parallax.kr/v1/workflows/wf_abc123/trigger \
  -H "Authorization: Bearer pk_your_api_key" \
  -H "Content-Type: application/json" \
  -d '{
    "inputs": {
      "customer_name": "홍길동",
      "email": "hong@example.com",
      "query": "주문 상태 확인"
    },
    "webhook_url": "https://your-server.com/webhook",
    "async": true
  }'
```

### 응답 (비동기)

```json
{
  "id": "run_xyz789",
  "workflow_id": "wf_abc123",
  "status": "running",
  "created": 1703123456,
  "inputs": {
    "customer_name": "홍길동",
    "email": "hong@example.com",
    "query": "주문 상태 확인"
  }
}
```

### 응답 (동기)

`async: false`로 설정하면 워크플로우 완료까지 대기합니다:

```json
{
  "id": "run_xyz789",
  "workflow_id": "wf_abc123",
  "status": "completed",
  "created": 1703123456,
  "completed_at": 1703123500,
  "inputs": {
    "customer_name": "홍길동",
    "email": "hong@example.com",
    "query": "주문 상태 확인"
  },
  "outputs": {
    "response": "홍길동님의 주문 #12345는 현재 배송 중입니다.",
    "order_status": "shipping",
    "tracking_number": "KR123456789"
  },
  "usage": {
    "total_tokens": 1500,
    "duration_ms": 3200
  }
}
```

## Get Workflow Run

워크플로우 실행 상태를 조회합니다.

```
GET /v1/workflows/runs/{run_id}
```

### 요청 예시

```bash
curl https://api.parallax.kr/v1/workflows/runs/run_xyz789 \
  -H "Authorization: Bearer pk_your_api_key"
```

### 실행 중 응답

```json
{
  "id": "run_xyz789",
  "workflow_id": "wf_abc123",
  "workflow_name": "Customer Support Bot",
  "status": "running",
  "current_step": "query_database",
  "steps_completed": 2,
  "steps_total": 5,
  "created": 1703123456,
  "inputs": {
    "customer_name": "홍길동",
    "query": "주문 상태 확인"
  }
}
```

### 완료 응답

```json
{
  "id": "run_xyz789",
  "workflow_id": "wf_abc123",
  "workflow_name": "Customer Support Bot",
  "status": "completed",
  "created": 1703123456,
  "completed_at": 1703123500,
  "inputs": {
    "customer_name": "홍길동",
    "query": "주문 상태 확인"
  },
  "outputs": {
    "response": "홍길동님의 주문 #12345는 현재 배송 중입니다.",
    "order_status": "shipping"
  },
  "steps": [
    {
      "name": "parse_query",
      "status": "completed",
      "duration_ms": 500
    },
    {
      "name": "query_database",
      "status": "completed",
      "duration_ms": 200
    },
    {
      "name": "generate_response",
      "status": "completed",
      "duration_ms": 2500
    }
  ],
  "usage": {
    "total_tokens": 1500,
    "duration_ms": 3200
  }
}
```

### 실패 응답

```json
{
  "id": "run_xyz789",
  "workflow_id": "wf_abc123",
  "status": "failed",
  "created": 1703123456,
  "failed_at": 1703123480,
  "error": {
    "step": "query_database",
    "message": "Database connection timeout",
    "code": "step_execution_failed"
  }
}
```

## List Workflow Runs

워크플로우 실행 기록을 조회합니다.

```
GET /v1/workflows/{workflow_id}/runs
```

### 쿼리 파라미터

| 파라미터 | 타입 | 필수 | 설명 |
|---------|------|------|------|
| `status` | string | No | 상태 필터 (`running`, `completed`, `failed`) |
| `limit` | integer | No | 결과 수 (기본값: 20, 최대: 100) |
| `after` | string | No | 페이지네이션 커서 |

### 요청 예시

```bash
curl "https://api.parallax.kr/v1/workflows/wf_abc123/runs?status=completed&limit=10" \
  -H "Authorization: Bearer pk_your_api_key"
```

### 응답

```json
{
  "object": "list",
  "data": [
    {
      "id": "run_xyz789",
      "workflow_id": "wf_abc123",
      "status": "completed",
      "created": 1703123456,
      "completed_at": 1703123500,
      "usage": {
        "total_tokens": 1500
      }
    },
    {
      "id": "run_abc456",
      "workflow_id": "wf_abc123",
      "status": "completed",
      "created": 1703120000,
      "completed_at": 1703120045,
      "usage": {
        "total_tokens": 1200
      }
    }
  ],
  "has_more": true,
  "next_cursor": "run_abc456"
}
```

## Cancel Workflow Run

실행 중인 워크플로우를 취소합니다.

```
POST /v1/workflows/runs/{run_id}/cancel
```

### 요청 예시

```bash
curl -X POST https://api.parallax.kr/v1/workflows/runs/run_xyz789/cancel \
  -H "Authorization: Bearer pk_your_api_key"
```

### 응답

```json
{
  "id": "run_xyz789",
  "workflow_id": "wf_abc123",
  "status": "cancelled",
  "cancelled_at": 1703123470
}
```

## List Workflows

사용 가능한 워크플로우 목록을 조회합니다.

```
GET /v1/workflows
```

### 요청 예시

```bash
curl https://api.parallax.kr/v1/workflows \
  -H "Authorization: Bearer pk_your_api_key"
```

### 응답

```json
{
  "object": "list",
  "data": [
    {
      "id": "wf_abc123",
      "name": "Customer Support Bot",
      "description": "고객 문의에 자동 응답하는 봇",
      "inputs_schema": {
        "customer_name": { "type": "string", "required": true },
        "email": { "type": "string", "required": false },
        "query": { "type": "string", "required": true }
      },
      "created": 1703100000,
      "updated": 1703120000
    },
    {
      "id": "wf_def456",
      "name": "Content Generator",
      "description": "블로그 콘텐츠를 생성하는 워크플로우",
      "inputs_schema": {
        "topic": { "type": "string", "required": true },
        "tone": { "type": "string", "required": false }
      },
      "created": 1703000000,
      "updated": 1703100000
    }
  ]
}
```

## Webhook 이벤트

워크플로우 완료 시 `webhook_url`로 POST 요청이 전송됩니다:

### 성공 이벤트

```json
{
  "event": "workflow.completed",
  "timestamp": 1703123500,
  "data": {
    "run_id": "run_xyz789",
    "workflow_id": "wf_abc123",
    "status": "completed",
    "outputs": {
      "response": "처리가 완료되었습니다."
    },
    "usage": {
      "total_tokens": 1500,
      "duration_ms": 3200
    }
  }
}
```

### 실패 이벤트

```json
{
  "event": "workflow.failed",
  "timestamp": 1703123500,
  "data": {
    "run_id": "run_xyz789",
    "workflow_id": "wf_abc123",
    "status": "failed",
    "error": {
      "step": "query_database",
      "message": "Database connection timeout",
      "code": "step_execution_failed"
    }
  }
}
```

## 예시 코드

### JavaScript

```javascript
class WorkflowClient {
  constructor(apiKey) {
    this.apiKey = apiKey;
    this.baseUrl = 'https://api.parallax.kr/v1';
  }

  async trigger(workflowId, inputs, options = {}) {
    const response = await fetch(
      `${this.baseUrl}/workflows/${workflowId}/trigger`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          inputs,
          async: options.async !== false,
          webhook_url: options.webhookUrl,
        }),
      }
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error.message);
    }

    return response.json();
  }

  async getRunStatus(runId) {
    const response = await fetch(
      `${this.baseUrl}/workflows/runs/${runId}`,
      {
        headers: { 'Authorization': `Bearer ${this.apiKey}` },
      }
    );

    return response.json();
  }

  async waitForCompletion(runId, pollInterval = 2000) {
    while (true) {
      const status = await this.getRunStatus(runId);

      if (status.status === 'completed') {
        return status;
      }

      if (status.status === 'failed') {
        throw new Error(status.error.message);
      }

      await new Promise(resolve => setTimeout(resolve, pollInterval));
    }
  }
}

// 사용
const client = new WorkflowClient('pk_your_api_key');

// 비동기 실행 후 폴링
const run = await client.trigger('wf_abc123', {
  customer_name: '홍길동',
  query: '주문 상태 확인'
});

console.log(`Run started: ${run.id}`);

const result = await client.waitForCompletion(run.id);
console.log('Result:', result.outputs);
```

### Python

```python
import requests
import time

class WorkflowClient:
    def __init__(self, api_key):
        self.api_key = api_key
        self.base_url = 'https://api.parallax.kr/v1'

    def trigger(self, workflow_id, inputs, async_mode=True, webhook_url=None):
        response = requests.post(
            f'{self.base_url}/workflows/{workflow_id}/trigger',
            headers={
                'Authorization': f'Bearer {self.api_key}',
                'Content-Type': 'application/json',
            },
            json={
                'inputs': inputs,
                'async': async_mode,
                'webhook_url': webhook_url,
            }
        )

        if not response.ok:
            error = response.json()
            raise Exception(error['error']['message'])

        return response.json()

    def get_run_status(self, run_id):
        response = requests.get(
            f'{self.base_url}/workflows/runs/{run_id}',
            headers={'Authorization': f'Bearer {self.api_key}'}
        )
        return response.json()

    def wait_for_completion(self, run_id, poll_interval=2):
        while True:
            status = self.get_run_status(run_id)

            if status['status'] == 'completed':
                return status

            if status['status'] == 'failed':
                raise Exception(status['error']['message'])

            time.sleep(poll_interval)

# 사용
client = WorkflowClient('pk_your_api_key')

# 동기 실행
result = client.trigger(
    'wf_abc123',
    inputs={'customer_name': '홍길동', 'query': '주문 상태 확인'},
    async_mode=False
)
print(f"Result: {result['outputs']}")

# 비동기 실행 후 폴링
run = client.trigger('wf_abc123', inputs={'query': '재고 확인'})
result = client.wait_for_completion(run['id'])
print(f"Result: {result['outputs']}")
```

## 토큰 소비

워크플로우 실행은 내부에서 사용하는 AI 모델에 따라 토큰을 소비합니다. 실행 완료 후 `usage` 필드에서 총 사용량을 확인할 수 있습니다.

:::info 참고
워크플로우는 Parallax AI 대시보드에서 생성하고 관리합니다. API는 생성된 워크플로우를 실행하는 용도로 사용됩니다.
:::
