# SecretarAI App

Aplicativo integrado ao WAHA para enviar todos os eventos do WhatsApp para o SecretarAI.

## Configuração

### Via API

```bash
POST /api/apps
Content-Type: application/json

{
  "session": "default",
  "app": "secretarai",
  "config": {
    "webhookUrl": "https://wahaapi.secretar.ai/webhook",
    "token": "seu-token-opcional"
  }
}
```

### Parâmetros de Configuração

- **webhookUrl** (obrigatório): URL do webhook do SecretarAI para receber os eventos
- **token** (opcional): Token de autenticação Bearer para o webhook
- **config** (opcional): Configurações adicionais

## Eventos Enviados

O SecretarAI recebe **todos** os eventos do WhatsApp:

- `message` - Mensagens recebidas de outros
- `message.any` - Todas as mensagens (enviadas e recebidas)
- `message.ack` - Confirmações de entrega
- `message.reaction` - Reações a mensagens
- `message.edited` - Mensagens editadas
- `message.revoked` - Mensagens deletadas
- `message.waiting` - Mensagens aguardando descriptografia
- `session.status` - Status da sessão
- `group.join` - Entrada em grupos
- `group.leave` - Saída de grupos
- `presence.update` - Atualizações de presença
- `engine.event` - Eventos do engine

## Formato dos Eventos

```json
{
  "id": "evt_abc123",
  "timestamp": 1640995200000,
  "event": "message.any",
  "session": "default",
  "me": {
    "id": "5511999999999@c.us",
    "pushName": "Meu Nome"
  },
  "payload": {
    "id": "msg_xyz789",
    "from": "5511888888888@c.us",
    "to": "5511999999999@c.us",
    "body": "Olá!",
    "timestamp": 1640995200,
    "hasMedia": false
  },
  "engine": "WEBJS",
  "environment": {
    "version": "2024.1.1",
    "engine": "WEBJS"
  }
}
```

## Headers do Webhook

- `Content-Type: application/json`
- `X-App-Id: {app-id}`
- `X-Session: {session-name}`
- `X-App-Name: secretarai`
- `User-Agent: WAHA-SecretarAI/1.0`
- `Authorization: Bearer {token}` (se configurado)

## Logs

Os logs do SecretarAI aparecem com o prefixo `SecretarAIService`:

```bash
# Ver logs do SecretarAI
docker logs waha-container | grep SecretarAIService
```

## Gerenciamento

### Listar Apps
```bash
GET /api/apps?session=default
```

### Atualizar App
```bash
PUT /api/apps/{app-id}
```

### Desabilitar App
```bash
PUT /api/apps/{app-id}
{
  "enabled": false
}
```

### Deletar App
```bash
DELETE /api/apps/{app-id}
```
