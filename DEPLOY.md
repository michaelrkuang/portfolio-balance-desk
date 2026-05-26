# Deploying Portfolio Balance Desk

## Render

1. Push this folder to a GitHub repository.
2. In Render, create a new Web Service from that repository.
3. Render should detect `render.yaml`. If entering settings manually:
   - Build command: leave blank
   - Start command: `npm start`
   - Environment:
     - `NODE_ENV=production`
     - `AI_PROVIDER=rules`
4. Deploy.

The public app will use browser local storage for imported holdings. Each browser/device has its own saved holdings unless you import the same CSV there.

## Optional Cloud AI

The hosted app cannot call your local Ollama instance. To use cloud AI on the public deployment, set:

```env
AI_PROVIDER=openai
OPENAI_API_KEY=your_key_here
OPENAI_MODEL=gpt-5.2
```

If you do not set an OpenAI key, the hosted app still returns the grounded rule-based market memo.

## Local Development

```bash
npm start
```

Then open:

```text
http://127.0.0.1:4173/
```
