# Portfolio Balance Desk

Local dashboard for tracking holdings, concentration, market-cycle posture, and institutional positioning proxies.

## Run

```bash
node server.js
```

Open `http://127.0.0.1:4173`.

## Deploy

This app is deploy-ready as a plain Node web service.

- Start command: `npm start`
- Health check: `/api/health`
- Render config: `render.yaml`
- Deployment notes: `DEPLOY.md`

Hosted deployments default to `AI_PROVIDER=rules`, because cloud hosts cannot reach your local Ollama. Add `OPENAI_API_KEY` and set `AI_PROVIDER=openai` if you want cloud AI on the public site.

## Import Holdings

Drag an `.xlsx`, `.xls`, or `.csv` broker export onto the Portfolio tab. Importing replaces the current holdings and saves them in browser storage.

Recognized columns include:

- `Ticker`, `Symbol`, `Security Symbol`
- `Name`, `Security`, `Description`
- `Shares`, `Quantity`, `Qty`
- `Price`, `Last Price`, `Market Price`
- `Market Value`, `Current Value`, `Value`, `Amount`
- `Sector`, `Industry`, `Asset Class`, `Country`, `Account`

If sector or industry is missing, the dashboard classifies common tickers and marks the rest as unclassified so the concentration alerts do not silently hide missing data.

## Live Metrics

The local server refreshes public NAAIM, CNN Fear & Greed, and CFTC TFF data through:

- `/api/naaim`
- `/api/fear-greed`
- `/api/sentiment-sources`
- `/api/cftc-tff`
- `/api/market-sources`

Prime brokerage net exposure and CTA allocation estimates are left as editable inputs because the most useful versions are usually paid research feeds.

The Cycle Read signal board is read-only in the app. It auto-refreshes from the local sentiment endpoint and shows the latest available source date for each metric, including Cboe VIX, CNN Fear & Greed sub-indicators, and weekly NAAIM exposure.
