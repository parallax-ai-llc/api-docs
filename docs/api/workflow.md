---
sidebar_position: 6
---

# Workflows

Manage and monitor Iris workflows.

## List Workflows

List user's workflows.

```
GET /v1/workflows
```

### Query Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `limit` | integer | No | Number of results (default: 20) |
| `offset` | integer | No | Pagination offset (default: 0) |

### Request Example

```bash
curl https://api.parallax.kr/v1/workflows \
  -H "Authorization: Bearer pk_your_api_key"
```

### Response

```json
{
  "object": "list",
  "data": [
    {
      "id": "wf_12345",
      "name": "Customer Support Bot",
      "description": "Handles incoming support queries",
      "trigger_type": "webhook",
      "webhook_enabled": true,
      "schedule_enabled": false,
      "status": "active",
      "created_at": "2023-12-21T10:00:00.000Z",
      "updated_at": "2023-12-21T10:00:00.000Z"
    }
  ],
  "total": 1,
  "has_more": false
}
```

## Get Workflow Details

Get detailed information about a specific workflow.

```
GET /v1/workflows/{id}
```

### Request Example

```bash
curl https://api.parallax.kr/v1/workflows/wf_12345 \
  -H "Authorization: Bearer pk_your_api_key"
```

### Response

```json
{
  "id": "wf_12345",
  "name": "Customer Support Bot",
  "description": "Handles incoming support queries",
  "trigger_type": "webhook",
  "trigger_config": {},
  "webhook": {
    "enabled": true,
    "rate_limit": 60
  },
  "schedule": {
    "enabled": false,
    "cron": null,
    "timezone": "UTC",
    "next_run": null,
    "last_run": null
  },
  "status": "active",
  "created_at": "2023-12-21T10:00:00.000Z",
  "updated_at": "2023-12-21T10:00:00.000Z"
}
```

## List Executions

List workflow execution history.

```
GET /v1/workflows/executions
```

### Query Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `workflow_id` | string | No | Filter by workflow execution |
| `status` | string | No | Filter by status (`COMPLETED`, `FAILED`, `RUNNING`) |
| `limit` | integer | No | Number of results (default: 20) |
| `offset` | integer | No | Pagination offset (default: 0) |

### Request Example

```bash
curl "https://api.parallax.kr/v1/workflows/executions?status=COMPLETED" \
  -H "Authorization: Bearer pk_your_api_key"
```

### Response

```json
{
  "object": "list",
  "data": [
    {
      "id": "exec_abc123",
      "workflow_id": "wf_12345",
      "workflow_name": "Customer Support Bot",
      "trigger_type": "webhook",
      "status": "COMPLETED",
      "started_at": "2023-12-21T10:05:00.000Z",
      "completed_at": "2023-12-21T10:05:05.000Z",
      "error_message": null,
      "tokens_used": 150,
      "created_at": "2023-12-21T10:05:00.000Z"
    }
  ],
  "total": 15,
  "has_more": true
}
```

## Get Execution Status

Get details of a specific execution run.

```
GET /v1/workflows/executions/{id}
```

### Request Example

```bash
curl https://api.parallax.kr/v1/workflows/executions/exec_abc123 \
  -H "Authorization: Bearer pk_your_api_key"
```

### Response

```json
{
  "id": "exec_abc123",
  "workflow": {
    "id": "wf_12345",
    "name": "Customer Support Bot"
  },
  "trigger_type": "webhook",
  "trigger_data": {},
  "input_data": {
    "message": "Help me!"
  },
  "status": "COMPLETED",
  "started_at": "2023-12-21T10:05:00.000Z",
  "completed_at": "2023-12-21T10:05:05.000Z",
  "duration_ms": 5000,
  "error": null,
  "resource_usage": {
    "total_tokens_used": 150,
    "total_api_calls": 2,
    "estimated_cost": 0.002
  },
  "output_assets": [],
  "node_results": [
    {
      "id": "nr_1",
      "node_id": "start_node",
      "status": "completed",
      "started_at": "2023-12-21T10:05:00.000Z",
      "completed_at": "2023-12-21T10:05:00.000Z",
      "tokens_used": 0
    },
    {
      "id": "nr_2",
      "node_id": "llm_node",
      "status": "completed",
      "started_at": "2023-12-21T10:05:00.000Z",
      "completed_at": "2023-12-21T10:05:05.000Z",
      "tokens_used": 150
    }
  ],
  "created_at": "2023-12-21T10:05:00.000Z"

## Example Code

### JavaScript

```javascript
class WorkflowClient {
  constructor(apiKey) {
    this.apiKey = apiKey;
    this.baseUrl = 'https://api.parallax.kr/v1';
  }

  async listWorkflows(limit = 20) {
    const response = await fetch(`${this.baseUrl}/workflows?limit=${limit}`, {
      headers: { 'Authorization': `Bearer ${this.apiKey}` }
    });
    return response.json();
  }

  async getExecutionStatus(executionId) {
    const response = await fetch(
      `${this.baseUrl}/workflows/executions/${executionId}`,
      {
        headers: { 'Authorization': `Bearer ${this.apiKey}` },
      }
    );
    return response.json();
  }

  async listenForCompletion(executionId, pollInterval = 2000) {
    while (true) {
      const status = await this.getExecutionStatus(executionId);

      if (status.status === 'COMPLETED') {
        return status;
      }

      if (status.status === 'FAILED') {
        throw new Error(status.error?.message || 'Workflow failed');
      }

      await new Promise(resolve => setTimeout(resolve, pollInterval));
    }
  }
}

// Usage
const client = new WorkflowClient('pk_your_api_key');

// Get recent executions
const executions = await client.listWorkflows();
console.log(executions.data);

// Monitor a specific execution
client.listenForCompletion('exec_abc123')
  .then(result => console.log('Workflow finished:', result.resource_usage))
  .catch(err => console.error('Error:', err));
```

### Python

```python
import requests
import time

class WorkflowClient:
    def __init__(self, api_key):
        self.api_key = api_key
        self.base_url = 'https://api.parallax.kr/v1'

    def list_executions(self, status=None, limit=20):
        params = {'limit': limit}
        if status:
            params['status'] = status
            
        response = requests.get(
            f'{self.base_url}/workflows/executions',
            headers={'Authorization': f'Bearer {self.api_key}'},
            params=params
        )
        return response.json()

    def get_execution_status(self, execution_id):
        response = requests.get(
            f'{self.base_url}/workflows/executions/{execution_id}',
            headers={'Authorization': f'Bearer {self.api_key}'}
        )
        return response.json()

    def wait_for_completion(self, execution_id, poll_interval=2):
        while True:
            status = self.get_execution_status(execution_id)

            if status['status'] == 'COMPLETED':
                return status

            if status['status'] == 'FAILED':
                raise Exception(status['error']['message'] if status['error'] else 'Unknown error')

            time.sleep(poll_interval)

# Usage
client = WorkflowClient('pk_your_api_key')

# Check recent completed runs
history = client.list_executions(status='COMPLETED')
print(f"Found {len(history['data'])} completed runs")

# Monitor a specific run
try:
    result = client.wait_for_completion('exec_abc123')
    print(f"Finished in {result.get('duration_ms')}ms")
except Exception as e:
    print(f"Workflow failed: {e}")
```

