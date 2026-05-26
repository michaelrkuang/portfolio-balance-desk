const http = require("http");
const fsSync = require("fs");
const fs = require("fs/promises");
const path = require("path");
const { URL } = require("url");

loadLocalEnv();

const PORT = Number(process.env.PORT || 4173);
const HOST = process.env.HOST || (process.env.NODE_ENV === "production" || process.env.RENDER ? "0.0.0.0" : "127.0.0.1");
const ROOT = __dirname;
const AI_PROVIDER = (process.env.AI_PROVIDER || (process.env.OPENAI_API_KEY ? "openai" : "ollama")).toLowerCase();
const OPENAI_MODEL = process.env.OPENAI_MODEL || "gpt-5.2";
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || "qwen2.5:0.5b";
const OLLAMA_URL = process.env.OLLAMA_URL || "http://127.0.0.1:11434";

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".csv": "text/csv; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
};

const VENDOR = {
  "/vendor/xlsx.full.min.js": {
    url: "https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js",
    fallback: "console.error('XLSX vendor bundle failed to load from the local server.');",
  },
  "/vendor/lucide.min.js": {
    url: "https://unpkg.com/lucide@latest/dist/umd/lucide.min.js",
    fallback: "window.lucide={createIcons:function(){}};",
  },
};

const vendorCache = new Map();

function loadLocalEnv() {
  const envPath = path.join(__dirname, ".env.local");
  if (!fsSync.existsSync(envPath)) return;
  const lines = fsSync.readFileSync(envPath, "utf8").split(/\r?\n/);
  lines.forEach((line) => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) return;
    const match = trimmed.match(/^([A-Za-z_][A-Za-z0-9_]*)=(.*)$/);
    if (!match) return;
    const key = match[1];
    const rawValue = match[2].trim();
    const value = rawValue.replace(/^["']|["']$/g, "");
    if (process.env[key] === undefined) process.env[key] = value;
  });
}

const FALLBACK_NAAIM = {
  value: 77.34,
  date: "05/13/2026",
  source: "https://naaim.org/programs/naaim-exposure-index/",
  history: [
    { date: "05/13/2026", value: 77.34 },
    { date: "05/06/2026", value: 96.67 },
    { date: "04/29/2026", value: 93.79 },
    { date: "04/22/2026", value: 94.15 },
    { date: "04/15/2026", value: 79.49 },
  ],
};

const FALLBACK_CFTC = {
  reportDate: "04/28/2026",
  source: "https://www.cftc.gov/dea/futures/financial_lf.htm",
  markets: [
    {
      label: "S&P 500 futures",
      market: "S&P 500 Consolidated",
      leveragedLong: 0,
      leveragedShort: 0,
      leveragedNet: 0,
      leveragedNetPctOpenInterest: -8.5,
      openInterest: 0,
      status: "fallback",
    },
    {
      label: "Nasdaq 100 futures",
      market: "NASDAQ-100 Consolidated",
      leveragedLong: 34444,
      leveragedShort: 90107,
      leveragedNet: -55663,
      leveragedNetPctOpenInterest: -18.4,
      openInterest: 302430,
      status: "fallback",
    },
  ],
};

const FALLBACK_FEAR_GREED = {
  value: 60.29,
  rating: "greed",
  date: "05/20/2026 UTC",
  source: "https://www.cnn.com/markets/fear-and-greed",
  status: "fallback",
  components: {
    marketMomentum: { score: 92.2, rating: "extreme greed", date: "05/19/2026 UTC", rawValue: 5886.55 },
    stockStrength: { score: 43, rating: "fear", date: "05/20/2026 UTC", rawValue: 1.2 },
    stockBreadth: { score: 25, rating: "extreme fear", date: "05/20/2026 UTC", rawValue: 1392 },
    putCallOptions: { score: 82.6, rating: "extreme greed", date: "05/19/2026 UTC", rawValue: 0.75 },
    marketVolatility: { score: 50, rating: "neutral", date: "05/19/2026 UTC", rawValue: 18.06 },
    junkBondDemand: { score: 44.2, rating: "fear", date: "05/20/2026 UTC", rawValue: 1.39 },
    safeHavenDemand: { score: 84.8, rating: "extreme greed", date: "05/19/2026 UTC", rawValue: 8.8 },
  },
};

const FALLBACK_VIX = {
  value: 18.06,
  date: "May 19, 2026",
  source: "https://www.cboe.com/tradable-products/vix",
  status: "fallback",
};

const VALUATION_SOURCES = {
  shillerCape: "https://historyofmarket.com/api/sp500/pe.json",
  sp500Price: "https://historyofmarket.com/api/sp500/price.json",
  finraMargin: "https://www.finra.org/rules-guidance/key-topics/margin-accounts/margin-statistics",
};

const WSB_TICKER_STOPWORDS = new Set([
  "A", "AI", "ALONE", "ALL", "AM", "AN", "AND", "ARE", "AS", "ATH", "BE", "BEAR", "BULL", "BUT", "BUY", "BY", "CAN", "CEO",
  "CFO", "CNBC", "DD", "DIP", "DO", "DONT", "DOWN", "EPS", "ETF", "EU", "EV", "FED", "FOMO", "FOR", "GDP", "GO", "HOLD", "IPO", "IT", "IV", "LFG", "LIKE",
  "LOL", "MACD", "MAGA", "MARKET", "MOON", "MY", "NEW", "NO", "NOT", "NOW", "NYSE", "ON", "ONE", "OPEN", "OR", "OTM",
  "PDT", "PE", "PUMP", "PUT", "QQ", "RALLY", "RH", "SEC", "SELL", "SOTA", "SPY", "TA", "THE", "TO", "USD", "US", "USA",
  "WSJ", "YOLO", "YOU",
]);

const WSB_BARE_TICKER_ALLOWLIST = new Set([
  "AAPL", "ACHR", "AFRM", "AMD", "AMZN", "ARM", "AVGO", "BA", "BABA", "COIN", "CRM", "CVNA", "DIS", "DJT", "DKNG",
  "GME", "GOOG", "GOOGL", "HOOD", "INTC", "MARA", "META", "MRNA", "MSFT", "MSTR", "MU", "NBIS", "NFLX", "NIO",
  "NVDA", "PLTR", "QQQ", "RBLX", "RKLB", "RKT", "RIVN", "SLS", "SMCI", "SNDK", "SOFI", "SPX", "TSLA", "UBER",
]);

function sendJson(res, body, status = 200) {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "Access-Control-Allow-Origin": "*",
  });
  res.end(JSON.stringify(body, null, 2));
}

async function readJsonBody(req, limit = 300000) {
  let body = "";
  for await (const chunk of req) {
    body += chunk;
    if (body.length > limit) throw new Error("Request body too large");
  }
  return body ? JSON.parse(body) : {};
}

function extractResponseText(response) {
  if (typeof response.output_text === "string") return response.output_text;
  const parts = [];
  (response.output || []).forEach((item) => {
    (item.content || []).forEach((content) => {
      if (content.type === "output_text" && content.text) parts.push(content.text);
    });
  });
  return parts.join("\n").trim();
}

function cycleMemoJsonSchema() {
  return {
    type: "object",
    additionalProperties: false,
    properties: {
      headline: { type: "string" },
      summary: { type: "string" },
      regime: { type: "string" },
      howardMarksRead: { type: "string" },
      portfolioTension: { type: "string" },
      riskReward: { type: "string" },
      watchpoints: { type: "array", items: { type: "string" }, minItems: 3, maxItems: 5 },
      opportunities: { type: "array", items: { type: "string" }, minItems: 3, maxItems: 5 },
      risks: { type: "array", items: { type: "string" }, minItems: 3, maxItems: 5 },
      actions: { type: "array", items: { type: "string" }, minItems: 3, maxItems: 5 },
      disclaimer: { type: "string" },
    },
    required: ["headline", "summary", "regime", "howardMarksRead", "portfolioTension", "riskReward", "watchpoints", "opportunities", "risks", "actions", "disclaimer"],
  };
}

function aiCyclePrompt(context) {
  return [
    "You are an investment reasoning assistant for a personal portfolio dashboard.",
    "Use a Howard Marks-inspired lens: cycles, risk compensation, second-level thinking, margin of safety, crowding, and humility.",
    "Do not claim certainty, do not give personalized financial advice, and do not tell the user to buy or sell automatically.",
    "Do not expand ticker symbols into company names unless the company name is explicitly supplied in the context.",
    "For actions, write portfolio review steps such as 'review', 'size', 'compare', 'wait', 'trim risk if thesis weakens', or 'add only with margin of safety'. Avoid blunt commands like 'buy TICKER' or 'sell TICKER'.",
    "Base the memo only on the supplied signal board, market positioning, and portfolio context. Reference specific signal values where relevant.",
    "For 'regime', begin by naming the single best-fit Marks/Templeton posture band — one of exactly: Capitulation, Pessimism, Skepticism, Acceptance, Optimism, Euphoria — then justify it using the signal board.",
    "Return ONLY valid JSON, no markdown fences, with this exact shape and no extra keys: {\"headline\":\"...\",\"summary\":\"...\",\"regime\":\"...\",\"howardMarksRead\":\"...\",\"portfolioTension\":\"...\",\"riskReward\":\"...\",\"watchpoints\":[\"...\"],\"opportunities\":[\"...\"],\"risks\":[\"...\"],\"actions\":[\"...\"],\"disclaimer\":\"...\"}.",
    "Length rules (keep output tight so generation stays fast and the JSON completes): headline <= 12 words; summary, regime, howardMarksRead, portfolioTension, and riskReward are each exactly 2-3 complete sentences; watchpoints, opportunities, risks, and actions each contain exactly 3 items.",
    "Make every bullet a complete, specific sentence tied to at least one supplied signal or portfolio exposure. Never use one-word bullets.",
    "Be practical, skeptical, and second-level: explain what the average investor may be missing.",
    `Context:\n${JSON.stringify(context, null, 2)}`,
  ].join("\n\n");
}

function sanitizeAiAction(action) {
  const raw = action && typeof action === "object"
    ? action.action || action.recommendation || action.text || action.title || action.description || Object.values(action).join(" ")
    : action;
  const text = String(raw || "").replace(/\s+/g, " ").trim();
  if (/^(buy|sell)\s+\S+/i.test(text)) {
    return `Review ${text.replace(/^(buy|sell)\s+/i, "")} sizing against valuation, balance-sheet risk, and portfolio concentration before making a trade.`;
  }
  return text;
}

function sanitizeAiTextItem(item) {
  if (item && typeof item === "object") {
    return String(item.point || item.watchpoint || item.text || item.title || item.description || Object.values(item).join(" "))
      .replace(/\s+/g, " ")
      .trim();
  }
  return String(item || "").replace(/\s+/g, " ").trim();
}

function sanitizeAiList(value, fallback, limit = 5) {
  const items = Array.isArray(value) ? value : [];
  const cleaned = items.map(sanitizeAiTextItem).filter((item) => item && item.length > 2).slice(0, limit);
  return cleaned.length ? cleaned : fallback;
}

function coerceAiCycleMemo(memo) {
  const fallbackDisclaimer = "This is an AI-assisted risk memo for education and planning, not personalized financial advice.";
  return {
    headline: String(memo.headline || "Market-cycle risk memo").trim(),
    summary: String(memo.summary || "Local AI could not produce a detailed summary from the supplied context.").trim(),
    regime: String(memo.regime || "The current read should be treated as a market-cycle posture check, not a forecast. Compare the signal board against portfolio concentration before adding risk.").trim(),
    howardMarksRead: String(memo.howardMarksRead || "A Howard Marks-style read would ask whether the reward for taking incremental risk is still adequate, not whether the recent trend has been pleasant. The goal is to avoid confusing a supportive tape with a durable margin of safety.").trim(),
    portfolioTension: String(memo.portfolioTension || "The key portfolio tension is whether the largest exposures are being rewarded for fundamentals or mainly for crowding and momentum. Position size should reflect that uncertainty.").trim(),
    riskReward: String(memo.riskReward || "Risk-reward looks best where valuation, quality, and under-owned exposure overlap. It looks weakest where enthusiasm is high and the thesis requires everything to keep going right.").trim(),
    watchpoints: sanitizeAiList(memo.watchpoints, [
      "Watch whether sentiment remains elevated while breadth fails to confirm.",
      "Watch whether VIX stays calm despite crowded equity exposure.",
      "Watch whether your largest industry exposures keep improving fundamentally.",
    ]),
    opportunities: sanitizeAiList(memo.opportunities, [
      "Look for additions that improve diversification without lowering business quality.",
      "Prioritize underweight areas only when the individual company has a clear margin of safety.",
      "Use volatility to compare new ideas against your current best holding.",
    ]),
    risks: sanitizeAiList(memo.risks, [
      "A narrow market can make portfolio concentration feel safer than it is.",
      "High active-manager exposure can reduce the cushion if sentiment reverses.",
      "Expensive growth holdings need execution to remain worth their position size.",
    ]),
    actions: sanitizeAiList(
      (Array.isArray(memo.actions) ? memo.actions : []).map(sanitizeAiAction),
      [
        "Review the top five positions for thesis strength, valuation, and balance-sheet risk before adding more.",
        "Compare any new buy against your current best holding instead of against cash.",
        "Keep adds selective until breadth or risk compensation improves.",
      ],
    ),
    disclaimer: String(memo.disclaimer || fallbackDisclaimer).trim(),
  };
}

function parseAiJson(text) {
  const trimmed = String(text || "").trim();
  try {
    return coerceAiCycleMemo(JSON.parse(trimmed));
  } catch (error) {
    const match = trimmed.match(/\{[\s\S]*\}/);
    if (match) return coerceAiCycleMemo(JSON.parse(match[0]));
    throw error;
  }
}

function asNumber(value, fallback = 0) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function pct(value) {
  return `${asNumber(value).toFixed(asNumber(value) % 1 ? 1 : 0)}%`;
}

function exposureRows(context, key) {
  const exposure = context && context.portfolio && context.portfolio.exposures;
  if (!exposure) return [];
  const rows = Array.isArray(exposure) ? exposure : exposure[key] || [];
  return Array.isArray(rows) ? rows : [];
}

function topExposure(context, key) {
  return exposureRows(context, key).find((row) => row && (row.label || row.key || row.name));
}

function holdingNames(context) {
  const holdings = (context && context.portfolio && context.portfolio.topHoldings) || [];
  return holdings
    .slice(0, 5)
    .map((holding) => `${holding.name || holding.symbol || "Holding"}${Number.isFinite(Number(holding.weight)) ? ` (${holding.weight}%)` : ""}`);
}

function enhanceAiCycleMemo(memo, context) {
  const signals = (context && context.signals) || {};
  const cycle = (context && context.cycle) || {};
  const portfolio = (context && context.portfolio) || {};
  const score = asNumber(cycle.score);
  const stage = cycle.stage || "Current cycle";
  const naaim = asNumber(signals.naaim);
  const fearGreed = asNumber(signals.fearGreed);
  const vix = asNumber(signals.vix);
  const breadth = asNumber(signals.breadth);
  const trend = asNumber(signals.trend);
  const putCall = asNumber(signals.putCall);
  const safeHaven = asNumber(signals.safeHaven);
  const sector = topExposure(context, "sector");
  const industry = topExposure(context, "industry");
  const topSector = sector ? `${sector.label || sector.name || sector.key} at ${pct(sector.weight ?? sector.value ?? 0)}` : "your largest sector";
  const topIndustry = industry ? `${industry.label || industry.name || industry.key} at ${pct(industry.weight ?? industry.value ?? 0)}` : "your largest industry";
  const holdings = holdingNames(context);
  const holdingsLine = holdings.length ? `Your largest named positions include ${holdings.join(", ")}.` : "The memo should be read against your largest current positions.";

  return {
    ...memo,
    headline: `${stage} cycle: narrow leadership, selective risk-taking`,
    summary: `Cycle score is ${Math.round(score)}/100, which maps to ${stage}: risk appetite is constructive, but not cheap enough to treat momentum as a margin of safety. NAAIM exposure is ${pct(naaim)}, Fear & Greed is ${fearGreed.toFixed(1)}, VIX is ${vix.toFixed(2)}, and the sharp split between momentum (${trend.toFixed(1)}/100) and breadth (${breadth.toFixed(1)}/100) says leadership is narrow. ${holdingsLine}`,
    regime: `This looks like an acceptance-to-optimism regime rather than panic or euphoria. The market is rewarding risk, but the combination of high active-manager exposure, greedy options positioning (${putCall.toFixed(1)}/100), and weak breadth means the next dollar added should clear a higher quality bar than usual.`,
    howardMarksRead: `A Howard Marks-style read would separate a good asset from a good purchase. The second-level question is not whether AI, semis, or growth can keep working; it is whether the price and position size still compensate you if the crowd is already leaning the same way. This is a market for selectivity, not automatic de-risking.`,
    portfolioTension: `The portfolio tension is concentration versus participation: ${topSector} and ${topIndustry} are likely driving much of the outcome, so the account can feel diversified by ticker count while still depending on one market narrative. If those holdings are still improving fundamentally, concentration may be earned; if not, it becomes hidden leverage to sentiment.`,
    riskReward: `Risk-reward is best in ideas that add regional or industry balance without diluting quality. It is weakest in holdings where valuation, debt, slowing growth, or unprofitability require a perfect tape. A calm VIX with safe-haven demand at ${safeHaven.toFixed(1)}/100 is a useful reminder that investors can be optimistic and hedged at the same time.`,
    watchpoints: [
      `Breadth is only ${breadth.toFixed(1)}/100 while momentum is ${trend.toFixed(1)}/100, so watch for whether leadership broadens or the rally stays dependent on a few winners.`,
      `NAAIM at ${pct(naaim)} means active managers are already heavily exposed; a sentiment reversal could create forced de-risking rather than fresh buying power.`,
      `VIX at ${vix.toFixed(2)} is calm enough to encourage risk taking, so the danger is underpricing drawdown risk while position sizes creep up.`,
      `Put/call at ${putCall.toFixed(1)}/100 shows speculative appetite; compare that with your most crowded holdings before adding.`,
    ],
    opportunities: [
      `Look first at underweight areas that still fit a 100% equity mandate, especially where the business quality is high and the position reduces dependence on ${topSector}.`,
      "Use new cash or trims to upgrade portfolio balance rather than simply adding to the strongest recent chart.",
      "Precious-metals equity exposure can be reviewed as a diversifier if it improves inflation, currency, or policy-shock resilience without forcing you into bonds.",
      "For any new buy, require a better forward risk-reward than your current top holding, not merely a good story.",
    ],
    risks: [
      `The main risk is narrative concentration: ${topSector} can keep working, but it also makes the portfolio more sensitive to one crowded growth cycle.`,
      "Weak breadth means the index can look healthy while many stocks underneath are already losing sponsorship.",
      "High sentiment plus calm volatility can make position sizing feel safer right before the margin of safety is thinnest.",
      "Unprofitable or high-debt holdings should not get a free pass just because the cycle read is constructive.",
    ],
    actions: [
      "Rank the top five holdings by thesis quality, valuation, balance-sheet risk, and growth durability before adding more capital.",
      `If trimming is needed, start with positions where fundamentals are not keeping pace with the portfolio's ${topSector} exposure.`,
      "Add selectively to underweight equity areas only when the company improves diversification and passes a margin-of-safety test.",
      "Keep a watchlist of high-quality targets ready for volatility instead of chasing every strong signal immediately.",
    ],
  };
}

function stripHtml(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&#8217;|&rsquo;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function parseNumber(value) {
  if (value === undefined || value === null) return 0;
  const parsed = Number(String(value).replace(/,/g, ""));
  return Number.isFinite(parsed) ? parsed : 0;
}

function parseNaaim(html) {
  const text = stripHtml(html);
  const rows = [];
  const rowPattern = /(\d{2}\/\d{2}\/\d{4})\s+(-?\d+(?:\.\d+)?)(?=\s+-?\d)/g;
  let match;
  while ((match = rowPattern.exec(text)) && rows.length < 12) {
    rows.push({ date: match[1], value: parseNumber(match[2]) });
  }

  const currentMatch =
    text.match(/This week's NAAIM Exposure Index number is\*?:?\s*(-?\d+(?:\.\d+)?)/i) ||
    text.match(/NAAIM Exposure Index number is\*?:?\s*(-?\d+(?:\.\d+)?)/i);

  const latest = rows[0] || {
    date: "",
    value: currentMatch ? parseNumber(currentMatch[1]) : FALLBACK_NAAIM.value,
  };

  return {
    value: latest.value,
    date: latest.date || FALLBACK_NAAIM.date,
    source: FALLBACK_NAAIM.source,
    history: rows.length ? rows : FALLBACK_NAAIM.history,
  };
}

function compactBlock(text, startNeedles, maxLength = 3200) {
  const upper = text.toUpperCase();
  for (const needle of startNeedles) {
    const idx = upper.indexOf(needle.toUpperCase());
    if (idx >= 0) return text.slice(idx, idx + maxLength);
  }
  return "";
}

function parseTffMarket(text, config) {
  const block = compactBlock(text, config.needles);
  if (!block) {
    return {
      label: config.label,
      market: config.market,
      leveragedLong: 0,
      leveragedShort: 0,
      leveragedNet: 0,
      leveragedNetPctOpenInterest: 0,
      openInterest: 0,
      status: "not found",
    };
  }

  const openInterest = parseNumber((block.match(/Open Interest is\s+([\d,]+)/i) || [])[1]);
  const positionMatch = block.match(/Positions\s+((?:-?[\d,]+\s+){13}-?[\d,]+)/i);
  const values = positionMatch ? positionMatch[1].trim().split(/\s+/).map(parseNumber) : [];
  const leveragedLong = values[6] || 0;
  const leveragedShort = values[7] || 0;
  const leveragedNet = leveragedLong - leveragedShort;
  const leveragedNetPctOpenInterest = openInterest ? (leveragedNet / openInterest) * 100 : 0;

  return {
    label: config.label,
    market: config.market,
    leveragedLong,
    leveragedShort,
    leveragedNet,
    leveragedNetPctOpenInterest,
    openInterest,
    status: values.length ? "official" : "not parsed",
  };
}

function parseCftcTff(html) {
  const text = stripHtml(html);
  const reportDate =
    (text.match(/Positions as of\s+([A-Za-z]+\s+\d{1,2},\s+\d{4})/i) || [])[1] ||
    FALLBACK_CFTC.reportDate;

  const markets = [
    parseTffMarket(text, {
      label: "S&P 500 futures",
      market: "S&P 500 Consolidated",
      needles: ["S&P 500 Consolidated", "E-MINI S&P 500 STOCK INDEX", "S&P 500 STOCK INDEX"],
    }),
    parseTffMarket(text, {
      label: "Nasdaq 100 futures",
      market: "NASDAQ-100 Consolidated",
      needles: ["NASDAQ-100 Consolidated", "NASDAQ 100 INDEX"],
    }),
  ];

  return {
    reportDate,
    source: FALLBACK_CFTC.source,
    markets,
  };
}

function formatUtcDate(input) {
  if (!input) return "";
  const numeric = Number(input);
  const dateSource = Number.isFinite(numeric) ? (numeric < 1000000000000 ? numeric * 1000 : numeric) : input;
  const date = new Date(dateSource);
  if (Number.isNaN(date.getTime())) return String(input);
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  return `${month}/${day}/${date.getUTCFullYear()} UTC`;
}

function latestComponentValue(component) {
  if (!component || !Array.isArray(component.data) || !component.data.length) return null;
  return component.data[component.data.length - 1].y;
}

function parseFearGreedComponent(payload, key) {
  const component = payload[key];
  if (!component) return null;
  return {
    score: parseNumber(component.score),
    rating: component.rating || fearGreedRating(parseNumber(component.score)),
    date: formatUtcDate(component.timestamp),
    rawValue: latestComponentValue(component),
  };
}

function parseFearGreed(jsonText) {
  const payload = JSON.parse(jsonText);
  const node = payload.fear_and_greed || payload.fearGreed || payload;
  const rawScore = node.score ?? node.value ?? node.now;
  if (rawScore === undefined || rawScore === null) throw new Error("No Fear & Greed score found");
  const value = parseNumber(rawScore);
  if (!Number.isFinite(value)) throw new Error("No Fear & Greed score found");

  return {
    value,
    rating: node.rating || fearGreedRating(value),
    date: formatUtcDate(node.timestamp || node.update_time || node.asOf || payload.timestamp) || "Live",
    source: FALLBACK_FEAR_GREED.source,
    status: "official",
    components: {
      marketMomentum: parseFearGreedComponent(payload, "market_momentum_sp500"),
      stockStrength: parseFearGreedComponent(payload, "stock_price_strength"),
      stockBreadth: parseFearGreedComponent(payload, "stock_price_breadth"),
      putCallOptions: parseFearGreedComponent(payload, "put_call_options"),
      marketVolatility: parseFearGreedComponent(payload, "market_volatility_vix"),
      junkBondDemand: parseFearGreedComponent(payload, "junk_bond_demand"),
      safeHavenDemand: parseFearGreedComponent(payload, "safe_haven_demand"),
    },
  };
}

function parseVix(html) {
  const text = stripHtml(html);
  const value = parseNumber((text.match(/\$?\s*(-?\d+(?:\.\d+)?)\s+VIX Spot Price/i) || [])[1]);
  if (!Number.isFinite(value) || value <= 0) throw new Error("No VIX spot value found");
  const date = (text.match(/Trade Data\s+\(as of\s+([A-Za-z]+\s+\d{1,2},\s+\d{4})\)/i) || [])[1];
  return {
    value,
    date: date || FALLBACK_VIX.date,
    source: FALLBACK_VIX.source,
    status: "official",
  };
}

function fearGreedRating(value) {
  if (value < 25) return "extreme fear";
  if (value < 45) return "fear";
  if (value < 55) return "neutral";
  if (value < 75) return "greed";
  return "extreme greed";
}

async function fetchText(url, timeoutMs = 12000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        "User-Agent": "Mozilla/5.0 PortfolioBalanceDesk/1.0 (+local dashboard)",
        Accept: "text/html,application/xhtml+xml,text/plain,application/json,*/*",
        Referer: "https://www.cnn.com/markets/fear-and-greed",
      },
    });
    if (!response.ok) throw new Error(`${response.status} ${response.statusText}`);
    return await response.text();
  } finally {
    clearTimeout(timer);
  }
}

async function getNaaim() {
  try {
    return parseNaaim(await fetchText(FALLBACK_NAAIM.source));
  } catch (error) {
    return {
      ...FALLBACK_NAAIM,
      warning: `Using fallback NAAIM data because live fetch failed: ${error.message}`,
    };
  }
}

async function getCftc() {
  try {
    return parseCftcTff(await fetchText(FALLBACK_CFTC.source));
  } catch (error) {
    return {
      ...FALLBACK_CFTC,
      warning: `Using fallback CFTC data because live fetch failed: ${error.message}`,
    };
  }
}

async function getFearGreed() {
  try {
    return parseFearGreed(await fetchText("https://production.dataviz.cnn.io/index/fearandgreed/graphdata"));
  } catch (error) {
    return {
      ...FALLBACK_FEAR_GREED,
      warning: `Using fallback Fear & Greed data because live fetch failed: ${error.message}`,
    };
  }
}

async function getVix() {
  try {
    return parseVix(await fetchText(FALLBACK_VIX.source));
  } catch (error) {
    return {
      ...FALLBACK_VIX,
      warning: `Using fallback VIX data because live fetch failed: ${error.message}`,
    };
  }
}

function normalizeScore(value, low, high) {
  if (!Number.isFinite(Number(value))) return 0;
  return Math.max(0, Math.min(100, ((Number(value) - low) / (high - low)) * 100));
}

function collectCapeRows(value, rows = []) {
  if (!value) return rows;
  if (Array.isArray(value)) {
    value.forEach((item) => collectCapeRows(item, rows));
    return rows;
  }
  if (typeof value !== "object") return rows;
  const date = value.date || value.date_string || value.datetime || value.month || value.asOf;
  const cape = value.cape ?? value.shiller_cape ?? value.pe ?? value.value;
  if (date && Number.isFinite(Number(cape))) {
    rows.push({
      date: String(date).slice(0, 10),
      cape: Number(cape),
      sp500: Number(value.sp500 ?? value.price ?? value.close ?? value.index ?? 0),
    });
  }
  Object.values(value).forEach((item) => {
    if (item && typeof item === "object") collectCapeRows(item, rows);
  });
  return rows;
}

function parseCape(jsonText) {
  const payload = JSON.parse(jsonText);
  const rows = collectCapeRows(payload)
    .filter((row) => row.date && Number.isFinite(row.cape))
    .sort((a, b) => new Date(a.date) - new Date(b.date));
  const deduped = [];
  rows.forEach((row) => {
    const last = deduped[deduped.length - 1];
    if (last && last.date === row.date) last.cape = row.cape;
    else deduped.push(row);
  });
  if (!deduped.length) throw new Error("No CAPE rows parsed");
  const recent = deduped.slice(-24).map((row) => ({
    date: row.date,
    value: Number(row.cape.toFixed(2)),
    score: Number(normalizeScore(row.cape, 18, 45).toFixed(1)),
    sp500: Number(row.sp500 || 0),
  }));
  const latest = recent[recent.length - 1];
  return {
    value: latest.value,
    score: latest.score,
    date: latest.date,
    source: VALUATION_SOURCES.shillerCape,
    series: recent,
    reading: latest.value >= 40
      ? "CAPE is near the high end of history, so future returns depend heavily on earnings delivery and rates."
      : latest.value >= 32
        ? "CAPE is elevated; the market can keep rising, but valuation is not providing much cushion."
        : "CAPE is not flashing extreme valuation pressure relative to recent history.",
  };
}

function collectPriceRows(value, rows = []) {
  if (!value) return rows;
  if (Array.isArray(value)) {
    value.forEach((item) => collectPriceRows(item, rows));
    return rows;
  }
  if (typeof value !== "object") return rows;
  const date = value.date || value.date_string || value.datetime || value.month || value.asOf;
  const price = value.close ?? value.price ?? value.sp500 ?? value.value;
  if (date && Number.isFinite(Number(price))) {
    rows.push({
      date: String(date).slice(0, 10),
      sp500: Number(price),
    });
  }
  Object.values(value).forEach((item) => {
    if (item && typeof item === "object") collectPriceRows(item, rows);
  });
  return rows;
}

function parseSp500Price(jsonText) {
  const rows = collectPriceRows(JSON.parse(jsonText))
    .filter((row) => row.date && row.sp500 > 0)
    .sort((a, b) => new Date(a.date) - new Date(b.date));
  if (!rows.length) throw new Error("No S&P 500 price rows parsed");
  return rows;
}

function monthYearToIso(label) {
  const match = String(label || "").match(/^([A-Za-z]{3})-(\d{2})$/);
  if (!match) return "";
  const month = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"].indexOf(match[1]);
  if (month < 0) return "";
  const year = 2000 + Number(match[2]);
  return new Date(Date.UTC(year, month + 1, 0)).toISOString().slice(0, 10);
}

function parseFinraMargin(html) {
  const text = stripHtml(html);
  const rows = [];
  const rowPattern = /\b([A-Z][a-z]{2}-\d{2})\s+([\d,]+)\s+([\d,]+)\s+([\d,]+)/g;
  let match;
  while ((match = rowPattern.exec(text))) {
    rows.push({
      label: match[1],
      date: monthYearToIso(match[1]),
      debtMillions: parseNumber(match[2]),
      cashCreditMillions: parseNumber(match[3]),
      marginCreditMillions: parseNumber(match[4]),
    });
  }
  const unique = [];
  rows.forEach((row) => {
    if (row.date && !unique.some((item) => item.date === row.date)) unique.push(row);
  });
  if (!unique.length) throw new Error("No FINRA margin rows parsed");
  return unique.sort((a, b) => new Date(a.date) - new Date(b.date));
}

function nearestMarketOnOrBefore(rows, date) {
  const target = new Date(date).getTime();
  let found = null;
  rows.forEach((row) => {
    if (new Date(row.date).getTime() <= target) found = row;
  });
  return found;
}

function buildMarginLeverage(finraRows, marketRows) {
  const recent = finraRows.slice(-13);
  const usableMarketRows = marketRows.filter((row) => Number(row.sp500) > 0);
  if (!recent.length || !usableMarketRows.length) throw new Error("Missing margin or S&P 500 rows");
  const series = recent
    .map((row) => {
      const market = nearestMarketOnOrBefore(usableMarketRows, row.date);
      return market ? { ...row, sp500: market.sp500, sp500Date: market.date } : null;
    })
    .filter(Boolean);
  if (series.length < 3) throw new Error("Not enough aligned margin/S&P 500 rows");
  const firstDebt = series[0].debtMillions;
  const firstSp500 = series[0].sp500;
  const indexed = series.map((row) => ({
    date: row.date,
    label: row.label,
    debtMillions: row.debtMillions,
    sp500: row.sp500,
    debtIndex: Number(((row.debtMillions / firstDebt) * 100).toFixed(1)),
    sp500Index: Number(((row.sp500 / firstSp500) * 100).toFixed(1)),
  }));
  const latest = indexed[indexed.length - 1];
  const previous = indexed[indexed.length - 2] || latest;
  const first = indexed[0];
  const oneYearDebtChange = ((latest.debtMillions / first.debtMillions) - 1) * 100;
  const oneYearSp500Change = ((latest.sp500 / first.sp500) - 1) * 100;
  const monthlyDebtChange = ((latest.debtMillions / previous.debtMillions) - 1) * 100;
  const leverageGap = latest.debtIndex - latest.sp500Index;
  return {
    latestDebtMillions: latest.debtMillions,
    latestSp500: latest.sp500,
    date: latest.date,
    source: VALUATION_SOURCES.finraMargin,
    marketSource: VALUATION_SOURCES.sp500Price,
    oneYearDebtChange: Number(oneYearDebtChange.toFixed(1)),
    oneYearSp500Change: Number(oneYearSp500Change.toFixed(1)),
    monthlyDebtChange: Number(monthlyDebtChange.toFixed(1)),
    leverageGap: Number(leverageGap.toFixed(1)),
    series: indexed,
    reading: leverageGap > 8
      ? "Margin debt is expanding faster than the S&P 500 over the last year, which points to rising speculative leverage."
      : leverageGap < -8
        ? "The S&P 500 has outrun margin debt over the last year, so leverage is not confirming the price move."
        : "Margin debt and the S&P 500 are moving broadly together; leverage is supportive but not a clean extreme.",
  };
}

async function getValuationLeverage() {
  const [capeText, marginHtml, priceText] = await Promise.all([
    fetchText(VALUATION_SOURCES.shillerCape, 15000),
    fetchText(VALUATION_SOURCES.finraMargin, 15000),
    fetchText(VALUATION_SOURCES.sp500Price, 15000),
  ]);
  const valuation = parseCape(capeText);
  return {
    status: "live",
    fetchedAt: new Date().toISOString(),
    valuation,
    margin: buildMarginLeverage(parseFinraMargin(marginHtml), parseSp500Price(priceText)),
  };
}

function extractWsbTickers(text) {
  const symbols = [];
  const pattern = /(\$)?\b([A-Z]{1,5}(?:\.[A-Z])?)\b/g;
  let match;
  while ((match = pattern.exec(String(text || "")))) {
    const hasDollarPrefix = Boolean(match[1]);
    const symbol = match[2].toUpperCase();
    if (symbol.length < 2 || WSB_TICKER_STOPWORDS.has(symbol) || /^\d+$/.test(symbol)) continue;
    if (!hasDollarPrefix && !WSB_BARE_TICKER_ALLOWLIST.has(symbol)) continue;
    symbols.push(symbol);
  }
  return symbols;
}

function parseWsbTrending(jsonText) {
  const payload = JSON.parse(jsonText);
  const posts = ((payload.data && payload.data.children) || [])
    .map((child) => child.data)
    .filter((post) => post && !post.stickied);
  const tickers = new Map();

  posts.forEach((post) => {
    const text = `${post.title || ""} ${post.selftext || ""}`;
    const symbols = [...new Set(extractWsbTickers(text))];
    symbols.forEach((symbol) => {
      const item = tickers.get(symbol) || {
        symbol,
        mentions: 0,
        score: 0,
        comments: 0,
        posts: [],
      };
      item.mentions += 1;
      item.score += parseNumber(post.score);
      item.comments += parseNumber(post.num_comments);
      if (item.posts.length < 4) {
        item.posts.push({
          title: post.title || "Untitled Reddit post",
          url: `https://www.reddit.com${post.permalink || "/r/wallstreetbets/"}`,
          score: parseNumber(post.score),
          comments: parseNumber(post.num_comments),
          createdUtc: post.created_utc || null,
        });
      }
      tickers.set(symbol, item);
    });
  });

  const ranked = [...tickers.values()]
    .map((item) => ({
      ...item,
      sentiment: item.mentions >= 5 || item.comments >= 750 ? "high attention" : item.mentions >= 3 || item.comments >= 250 ? "active" : "emerging",
      heat: item.mentions * 100 + Math.log10(item.score + 10) * 18 + Math.log10(item.comments + 10) * 24,
    }))
    .sort((a, b) => b.heat - a.heat)
    .slice(0, 20);

  return {
    fetchedAt: new Date().toISOString(),
    source: "https://www.reddit.com/r/wallstreetbets/hot.json?limit=75",
    status: "live",
    tickers: ranked,
  };
}

async function getWsbTrending() {
  const text = await fetchText("https://www.reddit.com/r/wallstreetbets/hot.json?limit=75", 12000);
  const parsed = parseWsbTrending(text);
  if (!parsed.tickers.length) throw new Error("No ticker mentions found");
  return parsed;
}

async function generateAiCycleRead(context) {
  if (AI_PROVIDER === "openai") return generateOpenAiCycleRead(context);
  if (AI_PROVIDER === "rules" || AI_PROVIDER === "rule" || AI_PROVIDER === "fallback") return generateRuleBasedCycleRead(context);
  return generateOllamaCycleRead(context);
}

function generateRuleBasedCycleRead(context) {
  return {
    ...enhanceAiCycleMemo(coerceAiCycleMemo({}), context),
    model: "rules/market-cycle",
    generatedAt: new Date().toISOString(),
  };
}

async function generateOllamaCycleRead(context) {
  let response;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 90000);
  try {
    response = await fetch(`${OLLAMA_URL.replace(/\/$/, "")}/api/generate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({
        model: OLLAMA_MODEL,
        prompt: aiCyclePrompt(context),
        stream: false,
        format: "json",
        options: {
          temperature: 0.25,
          num_ctx: 8192,
          num_predict: 900,
        },
      }),
    });
  } catch (error) {
    const unavailable = new Error(
      error && error.name === "AbortError"
        ? `Local AI timed out after 90s. Try a smaller/faster model or lower num_predict.`
        : `Local AI is unavailable. Start Ollama and pull ${OLLAMA_MODEL}.`
    );
    unavailable.status = 503;
    throw unavailable;
  } finally {
    clearTimeout(timer);
  }

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = payload.error || `Ollama request failed: ${response.status}`;
    const error = new Error(message.includes("not found") ? `Ollama model ${OLLAMA_MODEL} is not installed. Run: ollama pull ${OLLAMA_MODEL}` : message);
    error.status = response.status === 404 ? 503 : 502;
    throw error;
  }

  return {
    ...enhanceAiCycleMemo(parseAiJson(payload.response), context),
    model: `ollama/${OLLAMA_MODEL}`,
    generatedAt: new Date().toISOString(),
  };
}

async function generateOpenAiCycleRead(context) {
  if (!process.env.OPENAI_API_KEY) {
    const error = new Error("AI reasoning needs OPENAI_API_KEY configured on the server.");
    error.status = 503;
    throw error;
  }

  const response = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: OPENAI_MODEL,
      instructions: [
        "You are an investment reasoning assistant for a personal portfolio dashboard.",
        "Use a Howard Marks-inspired lens: cycles, risk compensation, second-level thinking, margin of safety, crowding, and humility.",
        "Do not claim certainty, do not give personalized financial advice, and do not tell the user to buy or sell automatically.",
        "Base the memo only on the supplied signal board, market positioning, and portfolio context.",
        "Return concise JSON matching the schema.",
      ].join(" "),
      input: `Analyze this current portfolio and market-cycle context:\n${JSON.stringify(context, null, 2)}`,
      text: {
        format: {
          type: "json_schema",
          name: "cycle_reasoning_memo",
          strict: true,
          schema: cycleMemoJsonSchema(),
        },
      },
      max_output_tokens: 1800,
    }),
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(payload.error && payload.error.message ? payload.error.message : `OpenAI request failed: ${response.status}`);
  }

  const text = extractResponseText(payload);
  const memo = enhanceAiCycleMemo(parseAiJson(text), context);
  return {
    ...memo,
    model: OPENAI_MODEL,
    generatedAt: new Date().toISOString(),
  };
}

async function handleApi(req, res, pathname) {
  if (pathname === "/api/health") {
    sendJson(res, {
      status: "ok",
      aiProvider: AI_PROVIDER,
      model: AI_PROVIDER === "openai" ? OPENAI_MODEL : AI_PROVIDER === "ollama" ? OLLAMA_MODEL : "rules/market-cycle",
      timestamp: new Date().toISOString(),
    });
    return;
  }

  if (pathname === "/api/naaim") {
    sendJson(res, await getNaaim());
    return;
  }

  if (pathname === "/api/cftc-tff") {
    sendJson(res, await getCftc());
    return;
  }

  if (pathname === "/api/fear-greed") {
    sendJson(res, await getFearGreed());
    return;
  }

  if (pathname === "/api/vix") {
    sendJson(res, await getVix());
    return;
  }

  if (pathname === "/api/wsb-trending") {
    try {
      sendJson(res, await getWsbTrending());
    } catch (error) {
      sendJson(res, {
        fetchedAt: new Date().toISOString(),
        source: "https://www.reddit.com/r/wallstreetbets/hot.json?limit=75",
        status: "error",
        error: `Could not load live Reddit data: ${error.message}`,
        tickers: [],
      }, 502);
    }
    return;
  }

  if (pathname === "/api/ai-cycle-read") {
    if (req.method !== "POST") {
      sendJson(res, { error: "Use POST for AI cycle reads." }, 405);
      return;
    }
    try {
      const context = await readJsonBody(req);
      sendJson(res, await generateAiCycleRead(context));
    } catch (error) {
      sendJson(res, {
        status: "error",
        error: error.message || "AI reasoning failed.",
      }, error.status || 502);
    }
    return;
  }

  if (pathname === "/api/sentiment-sources") {
    const [naaim, fearGreed, vix] = await Promise.all([getNaaim(), getFearGreed(), getVix()]);
    sendJson(res, {
      fetchedAt: new Date().toISOString(),
      naaim,
      fearGreed,
      vix,
    });
    return;
  }

  if (pathname === "/api/valuation-leverage") {
    try {
      sendJson(res, await getValuationLeverage());
    } catch (error) {
      sendJson(res, {
        status: "error",
        error: error.message || "Valuation and leverage feeds failed.",
        sources: VALUATION_SOURCES,
      }, 502);
    }
    return;
  }

  if (pathname === "/api/market-sources") {
    const [naaim, cftc, fearGreed, vix] = await Promise.all([getNaaim(), getCftc(), getFearGreed(), getVix()]);
    sendJson(res, {
      fetchedAt: new Date().toISOString(),
      naaim,
      cftc,
      fearGreed,
      vix,
    });
    return;
  }

  sendJson(res, { error: "Not found" }, 404);
}

async function serveVendor(res, pathname) {
  const vendor = VENDOR[pathname];
  if (!vendor) return false;

  if (!vendorCache.has(pathname)) {
    try {
      vendorCache.set(pathname, await fetchText(vendor.url, 15000));
    } catch (error) {
      vendorCache.set(pathname, vendor.fallback);
    }
  }

  res.writeHead(200, {
    "Content-Type": "application/javascript; charset=utf-8",
    "Cache-Control": "public, max-age=3600",
  });
  res.end(vendorCache.get(pathname));
  return true;
}

async function serveStatic(req, res, pathname) {
  const safePath = pathname === "/" ? "/index.html" : pathname;
  const requested = path.normalize(decodeURIComponent(safePath)).replace(/^(\.\.[/\\])+/, "");
  const filePath = path.join(ROOT, requested);

  if (!filePath.startsWith(ROOT)) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }

  try {
    const data = await fs.readFile(filePath);
    const type = MIME[path.extname(filePath)] || "application/octet-stream";
    res.writeHead(200, { "Content-Type": type });
    res.end(data);
  } catch (error) {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Not found");
  }
}

const server = http.createServer(async (req, res) => {
  const parsed = new URL(req.url, `http://${req.headers.host}`);
  if (parsed.pathname.startsWith("/api/")) {
    await handleApi(req, res, parsed.pathname);
    return;
  }
  if (await serveVendor(res, parsed.pathname)) return;
  await serveStatic(req, res, parsed.pathname);
});

server.listen(PORT, HOST, () => {
  console.log(`Portfolio Balance Desk running at http://${HOST}:${PORT}`);
});
