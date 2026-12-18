# LibreTV (v2.24.3) × Gooose `/moontv` Deployment Guide

This repository is an AGPL-3.0 adapted deployment of [LibreSpark/LibreTV](https://github.com/LibreSpark/LibreTV) `v2.24.3`, configured with `basePath: '/moontv'` for isolated subpath hosting behind `https://gooose.runs-at.dev/moontv`.

---

## 1. Vercel Hobby Deployment (No Redis Required)

### A. Deploy LibreTV (`li-bao/libretv`)
1. Import `https://github.com/li-bao/libretv` in [Vercel](https://vercel.com/new) (Project Name: `libretv`, Hobby Plan).
2. Set Environment Variables (never commit to Git):
   - `NEXT_PUBLIC_BASE_PATH` = `/moontv`
   - `PASSWORD` = `<strong-random-password>`
   - `PROXY_SECRET` = `<strong-random-64-char-hex-secret>`
   - `COOKIE_SECURE` = `true`
   - Leave `DEFAULT_SOURCES`, `DEFAULT_LIVE_SOURCES`, `DEFAULT_SUBSCRIPTIONS` unset unless you own/have rights to the sources.
3. Deploy and verify on `https://<your-libretv>.vercel.app/moontv`.

### B. Deploy Gooose (`li-bao/gooose.github.io`) + External Origin Rewrite
1. Import `li-bao/gooose.github.io` as a separate Vercel Hobby project (Framework Preset: `Other`).
2. Verify all original Gooose routes (`/`, `/home/`, `/secret/`, `/download/`) on its Vercel Preview URL.
3. Add `vercel.json` from `deploy/gooose-vercel.json` (replacing `YOUR_LIBRETV_PROJECT.vercel.app` with your actual LibreTV Vercel domain) to the Gooose Vercel project and redeploy.
4. Test `https://<your-gooose>.vercel.app/` and `https://<your-gooose>.vercel.app/moontv` on the Preview URL before touching DNS.

### C. Custom Domain (`gooose.runs-at.dev`) Cutover at `runs-at.dev/manage`
1. In the Gooose Vercel project → **Settings → Domains**, add `gooose.runs-at.dev`.
2. Copy the exact `CNAME` target (and any `TXT` verification record) shown by Vercel.
3. Log in to [https://runs-at.dev/manage](https://runs-at.dev/manage) and update `gooose.runs-at.dev` to point to the Vercel target.
4. Rollback: revert the `CNAME` in `runs-at.dev/manage` back to `li-bao.github.io`.

---

## 2. Vercel Hobby Limitations
- **HLS (`.m3u8` + `.ts`)**: Works reliably through `/moontv/api/proxy` and `/moontv/api/live/stream`.
- **Long-lived HTTP-FLV streams (`/moontv/api/live/stream`)**: Subject to Vercel Hobby Serverless Function `maxDuration` limits, so continuous multi-hour FLV streams will disconnect when the function timeout is reached (whereas HLS segment-by-segment requests stay within timeout).
