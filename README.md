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

Run it on any host **outside Voroa** that serves HTTPS on a public host name (a VPS, a container platform or
a serverless function that runs Node.js). A Voroa webhook cannot call a service hosted on Voroa, on its Voroa
address or on a custom domain, so the receiver must live somewhere else.

1. Fork this repository and deploy it on your host. Start command: `npm start`. Say it answers at
   `https://hooks.example.com`.
2. In the Voroa dashboard, open **Webhooks** (sidebar, under **Integrations**), add a webhook with the URL
   `https://hooks.example.com/webhook`, and pick the events you want.
3. Copy the signing secret Voroa shows (it starts with `whsec_`, and is shown once). Set it as
   `VOROA_WEBHOOK_SECRET` on your host and restart the receiver.
4. Select **Send test** on the webhook. The event appears in the receiver's logs.

## Environment variables

| Name | Value |
|---|---|
| `VOROA_WEBHOOK_SECRET` | The signing secret shown when you added the webhook (`whsec_...`) |
| `PORT` | Port to listen on. Most hosts set it; defaults to 3000 |

## Run it locally

```bash
VOROA_WEBHOOK_SECRET=whsec_... npm start
```

## License

MIT
