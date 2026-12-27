# Runbook — Email (Resend)

**Purpose:** transactional email for the clinic site: password
resets, review requests, and form notifications. Provider: **Resend**
(`EmailService` in the backend). Twilio SMS is wired but disabled by
default (`TWILIO_ENABLED=false` = no-op sends) — see the end of this
runbook.

## Configuration

Backend env (Fly secrets — [fly-backend.md](fly-backend.md#secrets)):

| Variable | Value |
|---|---|
| `RESEND_API_KEY` | Resend API key (dashboard → API Keys). Required |
| `RESEND_FROM_ADDRESS` | Default: `PEAK KINETICS PT <no-reply@peakkineticspt.com>` — the domain part **must** be a Resend-verified sending domain |
| `RESEND_REPLY_TO` | Default: `info@peakkineticspt.com` |
| `APP_BASE_URL` | Default `https://peakkineticspt.com` — base for links inside emails (password reset). Never derived from request headers (fixed security issue) |

## One-time setup: verify the sending domain

1. Resend dashboard → **Domains → Add domain** →
   `peakkineticspt.com` (matches the default from-address; if you
   change the from-address domain, verify that one instead).
   NOTE Dec 27 2026: the default previously pointed at `.net`, which
   was never verified in Resend, so password-reset emails were
   rejected — verify `.com` here, or set RESEND_FROM_ADDRESS to a
   domain that is already verified.
2. Resend shows 3–4 DNS records (DKIM `TXT`/`CNAME`s, SPF `TXT`,
   and a return-path `MX`). Publish them in the **sending domain's
   Cloudflare zone** (records go in the zone of the domain they authenticate).
3. Wait for Resend to show the domain **Verified** (green). DNS
   propagation is usually minutes on Cloudflare.
4. Set the key: `flyctl secrets set RESEND_API_KEY='re_…' --app peak-kinetics-api`.

## Verify sending works

1. Trigger a real email: Admin → forgot password for your own
   account (or submit a review request flow).
2. Email arrives; reset link points at `https://peakkineticspt.com`
   (not an API or preview host).
3. Resend dashboard → **Emails** shows the send as Delivered; open
   the message headers in your mail client and confirm
   `dkim=pass` and `spf=pass`.
4. `flyctl logs --app peak-kinetics-api` shows no `ResendException`
   stack traces.

## Day-to-day operations

- **Change the from-address:** verify the new domain in Resend
  first, then `flyctl secrets set RESEND_FROM_ADDRESS='…'`. Old
  domain records can stay published harmlessly.
- **Rotate the API key:** create a new key in Resend → set the Fly
  secret → confirm a test send → delete the old key in Resend.
- **Watch deliverability:** Resend dashboard → Metrics. Bounce rate
  spikes usually mean a stale address list or a broken DKIM record
  after a DNS edit — check the domain's verified status first.

## Rollback

Email config is secrets-only: re-setting the previous
`RESEND_API_KEY` / `RESEND_FROM_ADDRESS` values restores prior
behavior on restart. DNS records are additive; removing them stops
sending from that domain (Resend will refuse), so remove records
only when retiring a domain.

## Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| No emails arrive, no errors in logs | Domain not verified in Resend, or API key unset (sends silently skipped in some paths) | Check Resend → Domains status and `flyctl secrets list` |
| Emails land in spam | DKIM/SPF records missing or published in the wrong zone (`.com` vs `.net`) | Re-check the record set Resend shows against the sending domain's zone |
| Reset links point at the wrong host | `APP_BASE_URL` overridden | Unset it (`flyctl secrets unset APP_BASE_URL`) to fall back to `https://peakkineticspt.com` |
| `ResendException` in logs after a key rotation | Old key deleted before the new secret deployed | Set the new secret, confirm a send, then delete old keys |

## SMS (Twilio) — currently off

`twilio.enabled` defaults to `false`; the app starts without Twilio
secrets and SMS sends are no-ops. To enable real SMS:

```bash
flyctl secrets set --app peak-kinetics-api \
  TWILIO_ENABLED=true \
  TWILIO_ACCOUNT_SID='<sid>' \
  TWILIO_AUTH_TOKEN='<token>' \
  TWILIO_PHONE_NUMBER='<+1…>'
```

Verify with a flow that sends SMS (e.g. a callback confirmation if
enabled) and check Twilio console → Monitor → Logs. To disable:
`flyctl secrets set TWILIO_ENABLED=false`. Note the A2P 10DLC
registration requirement for US business SMS — complete it in
Twilio before relying on delivery.
