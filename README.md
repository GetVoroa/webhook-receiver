# Voroa webhook receiver

A small Node.js service that receives [Voroa webhooks](https://getvoroa.com/docs/webhooks), checks that each
request really came from Voroa, and logs the event. Use it as the starting point for your own integration:
replace `handleEvent()` in `server.js` with what you want to happen.

No dependencies. Node.js 18 or newer.

## What it does

- Accepts `POST /webhook`.
- Verifies the `webhook-signature` header with your signing secret, and refuses a request older than five
  minutes (`verify.js`).
- Answers `200` straight away, then handles the event, so Voroa's 15-second limit is never hit.
- Skips a retry it has already handled (same `webhook-id`).

## Deploy it

You can run it anywhere that serves HTTPS on a public host name.

**On Voroa:**

1. Fork this repository.
2. In the Voroa dashboard, create a new **Web Service** from your fork. Start command: `npm start`.
3. Add a custom domain to the service, for example `hooks.example.com`. A webhook cannot point at an
   `onvoroa.com` address, so the receiver needs a domain of your own.
4. Go to **Webhooks** (sidebar, under **Integrations**), add a webhook with the URL
   `https://hooks.example.com/webhook`, and pick the events you want.
5. Copy the signing secret Voroa shows (it starts with `whsec_`, and is shown once). In the service's
   environment variables, set `VOROA_WEBHOOK_SECRET` to it and redeploy.
6. Select **Send test** on the webhook. The event appears in the service logs.

## Environment variables

| Name | Value |
|---|---|
| `VOROA_WEBHOOK_SECRET` | The signing secret shown when you added the webhook (`whsec_...`) |
| `PORT` | Set by Voroa. Defaults to 3000 elsewhere |

## Run it locally

```bash
VOROA_WEBHOOK_SECRET=whsec_... npm start
```

## License

MIT
