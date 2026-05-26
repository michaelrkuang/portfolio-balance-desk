(function () {
  "use strict";

  const STORAGE_KEY = "portfolio-balance-desk-v1";
  const DEFAULT_USD_CAD = 1.3753;

  const colors = [
    "#286b4a",
    "#c68229",
    "#3f6f97",
    "#b99737",
    "#2e7b78",
    "#b55343",
    "#53616f",
    "#7a6a47",
    "#558b5f",
    "#8f6047",
  ];

  const importAliases = {
    symbol: ["ticker", "symbol", "security symbol", "holding symbol", "underlying symbol", "ticker symbol", "investment symbol", "local symbol", "symbol/cusip"],
    name: ["name", "security", "description", "security description", "holding", "security name", "instrument", "position", "position name", "investment name", "asset name"],
    quantity: ["shares", "share quantity", "quantity", "qty", "units", "position quantity", "quantity held", "holdings", "shares/units", "shares or units"],
    price: ["price", "last price", "market price", "current price", "unit price", "last", "last traded price", "price per share", "market price/share"],
    value: ["market value", "current value", "value", "marketvalue", "amount", "balance", "position value", "total value", "market val", "mkt value", "current market value", "market value cad", "market value usd", "value cad", "value usd"],
    sector: ["sector", "gics sector", "category"],
    industry: ["industry", "sub industry", "gics industry", "gics sub-industry"],
    assetClass: ["asset class", "asset type", "type", "class", "security type", "investment type"],
    country: ["country", "region", "geography", "domicile"],
    exchange: ["exchange", "market", "listing exchange", "stock exchange", "primary exchange"],
    mic: ["mic", "market identifier code"],
    account: ["account name", "account", "brokerage", "portfolio", "registration type", "account number"],
    valueCurrency: ["market value currency", "currency held in", "currency", "market price currency", "price currency"],
    bookValueCad: ["book value cad", "book value (cad)"],
    bookValueMarket: ["book value market", "book value (market)"],
  };

  const securityLookup = {
    AAPL: ["Apple Inc", "Information Technology", "Consumer Electronics", "Equity", "United States"],
    MSFT: ["Microsoft Corp", "Information Technology", "Software", "Equity", "United States"],
    NVDA: ["NVIDIA Corp", "Information Technology", "Semiconductors", "Equity", "United States"],
    AMZN: ["Amazon.com Inc", "Consumer Discretionary", "Internet Retail", "Equity", "United States"],
    GOOGL: ["Alphabet Inc", "Communication Services", "Internet Content", "Equity", "United States"],
    META: ["Meta Platforms", "Communication Services", "Internet Content", "Equity", "United States"],
    JPM: ["JPMorgan Chase", "Financials", "Banks", "Equity", "United States"],
    BAC: ["Bank of America", "Financials", "Banks", "Equity", "United States"],
    V: ["Visa Inc", "Financials", "Payments", "Equity", "United States"],
    UNH: ["UnitedHealth Group", "Health Care", "Managed Care", "Equity", "United States"],
    JNJ: ["Johnson & Johnson", "Health Care", "Pharmaceuticals", "Equity", "United States"],
    XOM: ["Exxon Mobil", "Energy", "Integrated Oil & Gas", "Equity", "United States"],
    CVX: ["Chevron", "Energy", "Integrated Oil & Gas", "Equity", "United States"],
    CAT: ["Caterpillar", "Industrials", "Machinery", "Equity", "United States"],
    GE: ["GE Aerospace", "Industrials", "Aerospace & Defense", "Equity", "United States"],
    GLD: ["SPDR Gold Shares", "Precious Metals", "Gold", "Commodity", "United States"],
    IAU: ["iShares Gold Trust", "Precious Metals", "Gold", "Commodity", "United States"],
    SLV: ["iShares Silver Trust", "Precious Metals", "Silver", "Commodity", "United States"],
    GDX: ["VanEck Gold Miners ETF", "Precious Metals", "Gold Miners", "Equity ETF", "United States"],
    NEM: ["Newmont", "Precious Metals", "Gold Miners", "Equity", "United States"],
    TLT: ["iShares 20+ Year Treasury Bond ETF", "Fixed Income", "Treasury Bonds", "Bond ETF", "United States"],
    BND: ["Vanguard Total Bond Market ETF", "Fixed Income", "Aggregate Bonds", "Bond ETF", "United States"],
    AGG: ["iShares Core US Aggregate Bond ETF", "Fixed Income", "Aggregate Bonds", "Bond ETF", "United States"],
    VNQ: ["Vanguard Real Estate ETF", "Real Estate", "REITs", "Equity ETF", "United States"],
    CASH: ["Money Market Fund", "Cash", "Cash", "Cash", "United States"],
    AAOI: ["Applied Optoelectronics Inc", "Information Technology", "Communications Equipment", "Equity", "United States"],
    AEHR: ["Aehr Test Systems", "Information Technology", "Semiconductor Equipment", "Equity", "United States"],
    AGX: ["Argan Inc", "Industrials", "Engineering & Construction", "Equity", "United States"],
    AIS: ["VistaShares Artificial Intelligence Supercycle ETF", "Information Technology", "AI & Thematic ETF", "Equity ETF", "United States"],
    AMD: ["Advanced Micro Devices", "Information Technology", "Semiconductors", "Equity", "United States"],
    ARM: ["Arm Holdings", "Information Technology", "Semiconductors", "Equity", "United Kingdom"],
    ASTS: ["AST SpaceMobile", "Communication Services", "Satellite Communications", "Equity", "United States"],
    ASX: ["ASE Technology Holding", "Information Technology", "Semiconductor Manufacturing Services", "Equity", "Taiwan"],
    ATZ: ["Aritzia", "Consumer Discretionary", "Apparel Retail", "Equity", "Canada"],
    AVGO: ["Broadcom", "Information Technology", "Semiconductors", "Equity", "United States"],
    CLS: ["Celestica", "Information Technology", "Electronic Manufacturing Services", "Equity", "Canada"],
    CNQ: ["Canadian Natural Resources", "Energy", "Oil & Gas Exploration & Production", "Equity", "Canada"],
    DRAM: ["Roundhill Memory ETF", "Information Technology", "Semiconductor ETF", "Equity ETF", "United States"],
    EXE: ["Extendicare", "Health Care", "Health Care Facilities", "Equity", "Canada"],
    FCEL: ["FuelCell Energy", "Industrials", "Clean Energy Equipment", "Equity", "United States"],
    FIX: ["Comfort Systems USA", "Industrials", "Building Systems & Construction", "Equity", "United States"],
    FORM: ["FormFactor", "Information Technology", "Semiconductor Equipment", "Equity", "United States"],
    GAME: ["GameSquare Holdings", "Communication Services", "Gaming & Esports Media", "Equity", "United States"],
    GEV: ["GE Vernova", "Industrials", "Electrical Equipment", "Equity", "United States"],
    GOOG: ["Alphabet Inc", "Communication Services", "Internet Content", "Equity", "United States"],
    HPS: ["Hammond Power Solutions", "Industrials", "Electrical Equipment", "Equity", "Canada"],
    "HPS.A": ["Hammond Power Solutions", "Industrials", "Electrical Equipment", "Equity", "Canada"],
    INFQ: ["Amplify Inflation Fighter ETF", "Multi-Asset", "Options / ETF Derivative", "Option", "United States"],
    LGN: ["Legence", "Industrials", "Building Systems & Energy Services", "Equity", "United States"],
    LITE: ["Lumentum", "Information Technology", "Optical Components", "Equity", "United States"],
    MU: ["Micron Technology", "Information Technology", "Semiconductors", "Equity", "United States"],
    NBIS: ["Nebius Group", "Information Technology", "AI Infrastructure", "Equity", "Netherlands"],
    NEO: ["Neo Performance Materials", "Materials", "Specialty Materials", "Equity", "Canada"],
    NOK: ["Nokia", "Information Technology", "Communications Equipment", "Equity", "Finland"],
    NOW: ["ServiceNow", "Information Technology", "Software", "Equity", "United States"],
    PENG: ["Penguin Solutions", "Information Technology", "AI Infrastructure", "Equity", "United States"],
    QQC: ["Invesco NASDAQ 100 Index ETF", "Information Technology", "Broad Tech ETF", "Equity ETF", "Canada"],
    QQQ: ["Invesco QQQ Trust", "Information Technology", "Broad Tech ETF", "Equity ETF", "United States"],
    QTUM: ["Defiance Quantum ETF", "Information Technology", "Quantum Computing ETF", "Equity ETF", "United States"],
    RKLB: ["Rocket Lab", "Industrials", "Aerospace & Defense", "Equity", "United States"],
    SILC: ["Silicom", "Information Technology", "Communications Equipment", "Equity", "Israel"],
    SNDK: ["SanDisk", "Information Technology", "Data Storage", "Equity", "United States"],
    SOFI: ["SoFi Technologies", "Financials", "Consumer Finance", "Equity", "United States"],
    SOXS: ["Direxion Daily Semiconductor Bear 3X ETF", "Information Technology", "Leveraged Semiconductor ETF", "Leveraged ETF", "United States"],
    VDY: ["Vanguard Canadian High Dividend Yield ETF", "Financials", "Dividend Equity ETF", "Equity ETF", "Canada"],
    VFV: ["Vanguard S&P 500 Index ETF", "Diversified Equity", "Broad Market ETF", "Equity ETF", "Canada"],
    VG: ["Venture Global", "Energy", "Oil & Gas Infrastructure", "Equity", "United States"],
    VNP: ["5N Plus", "Materials", "Specialty Materials", "Equity", "Canada"],
    VOO: ["Vanguard S&P 500 ETF", "Diversified Equity", "Broad Market ETF", "Equity ETF", "United States"],
    VSH: ["Vishay Intertechnology", "Information Technology", "Electronic Components", "Equity", "United States"],
    XEQT: ["iShares Core Equity ETF Portfolio", "Diversified Equity", "Asset Allocation ETF", "Equity ETF", "Canada"],
    XOM: ["Exxon Mobil", "Energy", "Integrated Oil & Gas", "Equity", "United States"],
    XQQ: ["iShares NASDAQ 100 Index ETF CAD-Hedged", "Information Technology", "Broad Tech ETF", "Equity ETF", "Canada"],
  };

  const exchangeCountryMap = {
    Canada: ["CAD", "CDN", "CA", "TSX", "TSXV", "CSE", "NEO", "XTSE", "XTSX", "XCNQ", "XNEO", "TORONTO", "VENTURE"],
    "United States": ["US", "USD", "NYSE", "NASDAQ", "NYSE ARCA", "ARCA", "AMEX", "BATS", "XNYS", "XNAS", "ARCX", "XASE", "BATS"],
    "United Kingdom": ["LSE", "XLON", "LONDON", "AIM", "AQSE"],
    Germany: ["XETRA", "XETR", "FRANKFURT", "XFRA", "FRA"],
    France: ["EURONEXT PARIS", "XPAR", "PARIS"],
    Netherlands: ["EURONEXT AMSTERDAM", "XAMS", "AMSTERDAM"],
    Belgium: ["EURONEXT BRUSSELS", "XBRU", "BRUSSELS"],
    Portugal: ["EURONEXT LISBON", "XLIS", "LISBON"],
    Italy: ["BORSA ITALIANA", "MILAN", "XMIL", "BIT"],
    Spain: ["BME", "MADRID", "XMAD"],
    Switzerland: ["SIX", "SWX", "XSWX", "ZURICH"],
    Sweden: ["STOCKHOLM", "XSTO", "OMX STOCKHOLM"],
    Denmark: ["COPENHAGEN", "XCSE", "OMX COPENHAGEN"],
    Finland: ["HELSINKI", "XHEL", "OMX HELSINKI"],
    Norway: ["OSLO", "XOSL"],
    Ireland: ["DUBLIN", "XDUB"],
    Austria: ["VIENNA", "XWBO"],
    Poland: ["WARSAW", "XWAR"],
    Japan: ["TOKYO", "XTKS", "TSEJ"],
    "Hong Kong": ["HONG KONG", "XHKG", "HKEX"],
    Taiwan: ["TAIWAN", "TWSE", "ROCO", "XTAI", "TPEX"],
    Australia: ["ASX AUSTRALIA", "XASX", "AUSTRALIAN SECURITIES"],
  };

  const fundamentalProfiles = {
    AAOI: { growth: "cyclical", profitable: "inconsistent", debt: "moderate", valuation: "speculative", flags: ["cyclical optical demand", "profitability has been uneven", "customer concentration risk"] },
    AEHR: { growth: "slowing", profitable: "profitable", debt: "low", valuation: "rich", flags: ["growth normalization risk", "semicap cycle exposure", "valuation needs execution"] },
    AMD: { growth: "solid", profitable: "profitable", debt: "low", valuation: "rich", flags: ["AI expectations embedded", "margin catch-up still required", "semiconductor cycle risk"] },
    ARM: { growth: "solid", profitable: "profitable", debt: "low", valuation: "very rich", flags: ["premium valuation", "royalty growth expectations are high", "AI enthusiasm crowded"] },
    ASTS: { growth: "early", profitable: "unprofitable", debt: "moderate", valuation: "speculative", flags: ["pre-profit business model", "capital intensity", "execution risk"] },
    CAT: { growth: "cyclical", profitable: "profitable", debt: "moderate", valuation: "fair", flags: ["cyclical end-market risk", "dealer financing exposure", "margin peak risk"] },
    DRAM: { growth: "cyclical", profitable: "etf", debt: "n/a", valuation: "theme", flags: ["memory cycle exposure", "single-theme ETF", "crowded AI hardware trade"] },
    FCEL: { growth: "weak", profitable: "unprofitable", debt: "high", valuation: "speculative", flags: ["not net profitable", "balance-sheet pressure", "dilution risk"] },
    GAME: { growth: "weak", profitable: "unprofitable", debt: "moderate", valuation: "speculative", flags: ["microcap execution risk", "not consistently profitable", "thin liquidity"] },
    LITE: { growth: "slowing", profitable: "inconsistent", debt: "moderate", valuation: "turnaround", flags: ["telecom/optical cycle risk", "profitability recovery needed", "debt load matters"] },
    MU: { growth: "cyclical", profitable: "recovering", debt: "moderate", valuation: "cycle", flags: ["memory cycle can reverse fast", "profitability is cyclical", "capex intensity"] },
    NBIS: { growth: "early", profitable: "unprofitable", debt: "moderate", valuation: "speculative", flags: ["not yet sustainably profitable", "AI infrastructure capex risk", "valuation depends on growth delivery"] },
    NOK: { growth: "slowing", profitable: "profitable", debt: "moderate", valuation: "cheap", flags: ["telecom spending pressure", "low growth profile", "turnaround risk"] },
    PENG: { growth: "cyclical", profitable: "profitable", debt: "moderate", valuation: "theme", flags: ["AI server cycle risk", "hardware margins can compress", "customer concentration risk"] },
    QQQ: { growth: "index", profitable: "etf", debt: "n/a", valuation: "broad", flags: ["mega-cap tech concentration", "broad ETF, trim only for sizing"] },
    RKLB: { growth: "early", profitable: "unprofitable", debt: "moderate", valuation: "speculative", flags: ["not net profitable", "space execution risk", "capital intensive growth"] },
    SILC: { growth: "slowing", profitable: "inconsistent", debt: "low", valuation: "turnaround", flags: ["revenue cyclicality", "profitability pressure", "small-cap liquidity"] },
    SOFI: { growth: "solid", profitable: "emerging", debt: "financial", valuation: "growth", flags: ["credit cycle exposure", "profitability still maturing", "funding cost sensitivity"] },
    SOXS: { growth: "inverse", profitable: "etf", debt: "n/a", valuation: "leveraged", flags: ["leveraged inverse ETF", "daily reset decay", "not a long-term holding"] },
    SNDK: { growth: "cyclical", profitable: "recovering", debt: "moderate", valuation: "cycle", flags: ["storage cycle risk", "post-separation execution risk", "pricing pressure"] },
    VNP: { growth: "cyclical", profitable: "profitable", debt: "moderate", valuation: "smallcap", flags: ["specialty materials cycle", "small-cap volatility", "customer concentration risk"] },
    VSH: { growth: "cyclical", profitable: "profitable", debt: "low", valuation: "value", flags: ["component cycle weakness", "low-growth profile", "industrial demand risk"] },
  };

  const industryClassifierRules = [
    { sector: "Information Technology", industry: "Semiconductors", terms: ["semiconductor", "semiconductors", "micro devices", "micron", "nvidia", "broadcom", "memory", "dram", "sandisk", "chip", "arm holdings"] },
    { sector: "Information Technology", industry: "Semiconductor Equipment", terms: ["formfactor", "aehr", "test systems", "wafer", "probe card", "semiconductor equipment"] },
    { sector: "Information Technology", industry: "Software", terms: ["software", "servicenow", "cloud", "platform", "saas"] },
    { sector: "Information Technology", industry: "AI Infrastructure", terms: ["artificial intelligence", "ai ", "nebius", "penguin solutions", "data center", "supercycle", "quantum"] },
    { sector: "Information Technology", industry: "Communications Equipment", terms: ["optical", "optoelectronics", "lumentum", "nokia", "silicom", "networking", "communications equipment"] },
    { sector: "Information Technology", industry: "Electronic Manufacturing Services", terms: ["celestica", "electronics manufacturing", "ems"] },
    { sector: "Communication Services", industry: "Internet Content", terms: ["alphabet", "google", "meta platforms", "internet content", "social"] },
    { sector: "Communication Services", industry: "Gaming & Esports Media", terms: ["gamesquare", "esports", "gaming media"] },
    { sector: "Communication Services", industry: "Satellite Communications", terms: ["satellite", "spacemobile", "space mobile"] },
    { sector: "Consumer Discretionary", industry: "Apparel Retail", terms: ["aritzia", "apparel", "retail", "subordinate voting shares"] },
    { sector: "Financials", industry: "Consumer Finance", terms: ["sofi", "consumer finance", "fintech"] },
    { sector: "Financials", industry: "Dividend Equity ETF", terms: ["high dividend", "dividend yield"] },
    { sector: "Energy", industry: "Integrated Oil & Gas", terms: ["exxon", "integrated oil", "oil & gas"] },
    { sector: "Energy", industry: "Oil & Gas Exploration & Production", terms: ["canadian natural resources", "exploration", "production"] },
    { sector: "Energy", industry: "Oil & Gas Infrastructure", terms: ["venture global", "lng", "natural gas", "gas infrastructure"] },
    { sector: "Industrials", industry: "Electrical Equipment", terms: ["ge vernova", "hammond power", "transformer", "electrical equipment", "power solutions"] },
    { sector: "Industrials", industry: "Building Systems & Construction", terms: ["comfort systems", "legence", "building systems", "construction", "engineering", "argan"] },
    { sector: "Industrials", industry: "Aerospace & Defense", terms: ["rocket lab", "aerospace", "defense"] },
    { sector: "Industrials", industry: "Clean Energy Equipment", terms: ["fuelcell", "fuel cell", "clean energy"] },
    { sector: "Health Care", industry: "Health Care Facilities", terms: ["extendicare", "health care", "long-term care", "facilities"] },
    { sector: "Materials", industry: "Specialty Materials", terms: ["neo performance", "5n plus", "specialty materials", "performance materials"] },
    { sector: "Precious Metals", industry: "Gold", terms: ["gold shares", "gold trust", "spdr gold", "gld"] },
    { sector: "Precious Metals", industry: "Gold Miners", terms: ["gold miners", "miners", "gdx", "vaneck gold"] },
    { sector: "Diversified Equity", industry: "Broad Market ETF", terms: ["s&p 500", "core equity", "equity etf portfolio", "asset allocation", "broad market"] },
    { sector: "Information Technology", industry: "Broad Tech ETF", terms: ["nasdaq 100", "qqq", "xqq", "qqc"] },
    { sector: "Information Technology", industry: "Leveraged Semiconductor ETF", terms: ["semiconductor bear", "3x", "soxs"] },
    { sector: "Fixed Income", industry: "Bonds", terms: ["bond", "treasury", "fixed income", "aggregate"] },
    { sector: "Cash", industry: "Cash", terms: ["cash", "money market", "sweep"] },
  ];

  const sampleHoldings = [
    makeHolding({ symbol: "NVDA", quantity: 18, price: 1075, value: 19350, account: "Taxable" }),
    makeHolding({ symbol: "MSFT", quantity: 38, price: 430, value: 16340, account: "Taxable" }),
    makeHolding({ symbol: "AAPL", quantity: 52, price: 192, value: 9984, account: "Taxable" }),
    makeHolding({ symbol: "AMZN", quantity: 45, price: 182, value: 8190, account: "IRA" }),
    makeHolding({ symbol: "JPM", quantity: 34, price: 206, value: 7004, account: "IRA" }),
    makeHolding({ symbol: "UNH", quantity: 15, price: 500, value: 7500, account: "IRA" }),
    makeHolding({ symbol: "XOM", quantity: 72, price: 119, value: 8568, account: "Taxable" }),
    makeHolding({ symbol: "CAT", quantity: 20, price: 344, value: 6880, account: "Taxable" }),
    makeHolding({ symbol: "GLD", quantity: 36, price: 213, value: 7668, account: "Taxable" }),
    makeHolding({ symbol: "GDX", quantity: 120, price: 36, value: 4320, account: "Taxable" }),
    makeHolding({ symbol: "TLT", quantity: 90, price: 91, value: 8190, account: "IRA" }),
    makeHolding({ symbol: "BND", quantity: 140, price: 72, value: 10080, account: "IRA" }),
    makeHolding({ symbol: "VNQ", quantity: 70, price: 84, value: 5880, account: "IRA" }),
    makeHolding({ symbol: "CASH", quantity: 1, price: 6200, value: 6200, account: "Taxable" }),
  ];

  const defaultTargets = [
    { key: "Information Technology", label: "Technology", min: 8, max: 25, type: "sector" },
    { key: "Financials", label: "Financials", min: 5, max: 18, type: "sector" },
    { key: "Health Care", label: "Health care", min: 5, max: 18, type: "sector" },
    { key: "Energy", label: "Energy", min: 4, max: 14, type: "sector" },
    { key: "Industrials", label: "Industrials", min: 4, max: 14, type: "sector" },
    { key: "Precious Metals", label: "Precious metals", min: 5, max: 12, type: "custom" },
  ];

  const signalDefs = [
    { key: "fearGreed", label: "😬 Fear & Greed index", kind: "score" },
    { key: "naaim", label: "📈 NAAIM exposure", kind: "exposure" },
    { key: "vix", label: "🌡️ VIX spot", kind: "vix" },
    { key: "putCall", label: "🎲 Put/call options", kind: "score" },
    { key: "creditSpread", label: "💳 Junk bond demand", kind: "score" },
    { key: "breadth", label: "🌐 Stock price breadth", kind: "score" },
    { key: "trend", label: "🚀 Market momentum", kind: "score" },
    { key: "safeHaven", label: "🛡️ Safe-haven demand", kind: "score" },
  ];

  const defaultState = {
    holdings: sampleHoldings,
    targets: defaultTargets,
    breakdown: "sector",
    holdingSearch: "",
    lastImport: "Sample data",
    signals: {
      naaim: 77.34,
      fearGreed: 60.29,
      vix: 18.06,
      putCall: 82.6,
      creditSpread: 44.2,
      breadth: 25,
      trend: 92.2,
      safeHaven: 84.8,
    },
    signalMeta: {
      fearGreed: { valueLabel: "60.3", rating: "greed", date: "05/20/2026 UTC", source: "CNN Fear & Greed", cadence: "Daily" },
      naaim: { valueLabel: "77.34%", rating: "constructive", date: "05/13/2026", source: "NAAIM", cadence: "Weekly" },
      vix: { valueLabel: "18.06", rating: "latest Cboe print", date: "May 19, 2026", source: "Cboe", cadence: "Market daily", score: 50 },
      putCall: { valueLabel: "82.6/100", rating: "extreme greed", date: "05/19/2026 UTC", source: "CNN Fear & Greed", cadence: "Daily" },
      creditSpread: { valueLabel: "44.2/100", rating: "fear", date: "05/20/2026 UTC", source: "CNN Fear & Greed", cadence: "Daily" },
      breadth: { valueLabel: "25.0/100", rating: "extreme fear", date: "05/20/2026 UTC", source: "CNN Fear & Greed", cadence: "Daily" },
      trend: { valueLabel: "92.2/100", rating: "extreme greed", date: "05/19/2026 UTC", source: "CNN Fear & Greed", cadence: "Daily" },
      safeHaven: { valueLabel: "84.8/100", rating: "extreme greed", date: "05/19/2026 UTC", source: "CNN Fear & Greed", cadence: "Daily" },
    },
    sentimentSource: "NAAIM 05/13/2026 | Fear & Greed manual",
    valuationLeverage: null,
    market: {
      updated: "Sample feed",
      naaim: { value: 77.34, date: "05/13/2026", source: "https://naaim.org/programs/naaim-exposure-index/" },
      cftcSpx: { value: -8.5, date: "04/28/2026", source: "https://www.cftc.gov/dea/futures/financial_lf.htm", status: "fallback" },
      cftcNasdaq: { value: -18.4, date: "04/28/2026", source: "https://www.cftc.gov/dea/futures/financial_lf.htm", status: "fallback" },
      primeExposure: { value: 54, date: "Manual proxy", source: "Prime brokerage research" },
      cta: { value: 68, date: "Manual proxy", source: "Systematic trend proxy" },
      rotationScores: {
        semiconductors: 82,
        software: 61,
        aiInfrastructure: 76,
        energy: 64,
        metals: 58,
        banks: 46,
        healthCare: 39,
        industrials: 55,
        utilities: 34,
        reits: 31,
        consumer: 48,
        smallCaps: 42,
        defensives: 44,
        tech: 78,
      },
    },
  };

  let state = loadState();
  let aiCycleReadInFlight = false;
  let aiCycleReadAutoStarted = false;

  document.addEventListener("DOMContentLoaded", init);

  function init() {
    document.documentElement.dataset.xlsxReady = String(Boolean(window.XLSX));
    document.documentElement.dataset.lucideReady = String(Boolean(window.lucide));
    bindTabs();
    bindImport();
    bindPortfolioControls();
    bindDialogs();
    bindSentiment();
    bindMarket();
    bindWsb();
    renderAll();
    if (location.protocol.startsWith("http")) {
      window.setTimeout(() => {
        refreshMarketSources({ onlyNaaim: true, silent: true }).finally(() => scheduleAutoAiCycleRead());
        refreshValuationLeverage({ silent: true });
      }, 250);
    } else {
      scheduleAutoAiCycleRead();
    }
  }

  function bindTabs() {
    document.querySelectorAll(".tab-button").forEach((button) => {
      button.addEventListener("click", () => {
        const tab = button.dataset.tab;
        document.querySelectorAll(".tab-button").forEach((item) => item.classList.toggle("active", item === button));
        document.querySelectorAll(".tab-panel").forEach((panel) => panel.classList.toggle("active", panel.dataset.panel === tab));
      });
    });
  }

  function bindImport() {
    const dropZone = $("#drop-zone");
    const fileInput = $("#file-input");

    $("#browse-files").addEventListener("click", () => fileInput.click());
    fileInput.addEventListener("change", (event) => handleFiles(event.target.files));

    ["dragenter", "dragover"].forEach((eventName) => {
      dropZone.addEventListener(eventName, (event) => {
        event.preventDefault();
        dropZone.classList.add("dragging");
      });
    });

    ["dragleave", "drop"].forEach((eventName) => {
      dropZone.addEventListener(eventName, (event) => {
        event.preventDefault();
        dropZone.classList.remove("dragging");
      });
    });

    dropZone.addEventListener("drop", (event) => handleFiles(event.dataTransfer.files));
  }

  function bindPortfolioControls() {
    $("#download-sample").addEventListener("click", downloadSampleCsv);
    $("#reset-sample").addEventListener("click", () => {
      state.holdings = sampleHoldings.map((holding) => ({ ...holding, id: uid() }));
      state.lastImport = "Sample data";
      saveState();
      renderPortfolio();
      toast("Sample holdings restored.");
    });

    $("#holding-search").addEventListener("input", (event) => {
      state.holdingSearch = event.target.value;
      renderHoldingsTable();
    });

    document.querySelectorAll("[data-breakdown]").forEach((button) => {
      button.addEventListener("click", () => {
        state.breakdown = button.dataset.breakdown;
        document.querySelectorAll("[data-breakdown]").forEach((item) => item.classList.toggle("active", item === button));
        saveState();
        renderBreakdown();
      });
    });

    $("#toggle-targets").addEventListener("click", () => {
      const editor = $("#target-editor");
      editor.hidden = !editor.hidden;
      if (!editor.hidden) renderTargetEditor();
    });

    $("#holdings-table").addEventListener("click", (event) => {
      const editButton = event.target.closest("[data-edit]");
      const deleteButton = event.target.closest("[data-delete]");
      if (editButton) openHoldingDialog(editButton.dataset.edit);
      if (deleteButton) deleteHolding(deleteButton.dataset.delete);
    });
  }

  function bindDialogs() {
    $("#open-holding-dialog").addEventListener("click", () => openHoldingDialog());
    $("#close-holding-dialog").addEventListener("click", closeHoldingDialog);
    $("#cancel-holding").addEventListener("click", closeHoldingDialog);
    $("#holding-form").addEventListener("submit", saveHoldingFromDialog);

    $("#edit-market-metrics").addEventListener("click", openMarketDialog);
    $("#close-market-dialog").addEventListener("click", closeMarketDialog);
    $("#cancel-market").addEventListener("click", closeMarketDialog);
    $("#market-form").addEventListener("submit", saveMarketFromDialog);
  }

  function bindSentiment() {
    $("#generate-cycle-read").addEventListener("click", () => {
      renderCycleRead(true);
      toast("Cycle read updated.");
    });

    $("#refresh-sentiment").addEventListener("click", async () => {
      await refreshMarketSources({ onlyNaaim: true });
      await refreshValuationLeverage();
    });

    const aiButton = $("#generate-ai-cycle-read");
    if (aiButton) aiButton.addEventListener("click", () => generateAiCycleRead({ silent: false }));
  }

  function bindMarket() {
    $("#refresh-market").addEventListener("click", () => refreshMarketSources());
  }

  function bindWsb() {
    const button = $("#refresh-wsb");
    if (button) button.addEventListener("click", () => renderWsbTrends({ force: true }));
  }

  async function handleFiles(files) {
    const file = files && files[0];
    if (!file) return;

    try {
      const rows = await parseHoldingsFile(file);
      const mappedRows = rows.map(mapImportRow).filter(isUsableImportRow);
      const holdings = mappedRows.map(makeHolding);
      if (!holdings.length) throw new Error("No holdings were found in that file.");

      state.holdings = holdings;
      state.lastImport = `${file.name} (${new Date().toLocaleString()})`;
      saveState();
      renderPortfolio();
      toast(`${holdings.length} holdings imported from ${file.name}.`);
    } catch (error) {
      toast(error.message || "Import failed.");
    } finally {
      $("#file-input").value = "";
    }
  }

  async function parseHoldingsFile(file) {
    const extension = file.name.split(".").pop().toLowerCase();
    if (extension === "csv") {
      return parseCsv(await file.text());
    }

    if (!window.XLSX) {
      throw new Error("Excel parser did not load. Check your internet connection or import CSV.");
    }

    const workbook = window.XLSX.read(await file.arrayBuffer(), { type: "array" });
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    return rowsToObjects(window.XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: "", raw: false }));
  }

  function mapImportRow(row) {
    const indexed = {};
    Object.entries(row).forEach(([key, value]) => {
      if (String(key).startsWith("__")) return;
      indexed[normalizeKey(key)] = value;
    });

    const field = (aliases) => {
      for (const alias of aliases) {
        const value = indexed[normalizeKey(alias)];
        if (value !== undefined && value !== null && String(value).trim() !== "") return value;
      }
      for (const alias of aliases) {
        const normalizedAlias = normalizeKey(alias);
        if (normalizedAlias.length < 8) continue;
        const match = Object.entries(indexed).find(([key, value]) => {
          if (value === undefined || value === null || String(value).trim() === "") return false;
          return key.includes(normalizedAlias);
        });
        if (match) return match[1];
      }
      return "";
    };

    return {
      symbol: field(importAliases.symbol),
      name: field(importAliases.name),
      quantity: field(importAliases.quantity),
      price: field(importAliases.price),
      value: field(importAliases.value),
      sector: field(importAliases.sector),
      industry: field(importAliases.industry),
      assetClass: field(importAliases.assetClass),
      country: field(importAliases.country),
      exchange: field(importAliases.exchange),
      mic: field(importAliases.mic),
      account: field(importAliases.account) || row.__accountName,
      valueCurrency: field(importAliases.valueCurrency),
      exchangeRate: row.__exchangeRate,
      bookValueCad: field(importAliases.bookValueCad),
      bookValueMarket: field(importAliases.bookValueMarket),
    };
  }

  function isUsableImportRow(row) {
    const hasIdentity = clean(row.symbol) || clean(row.name);
    const explicitValue = toNumber(row.value);
    const inferredValue = toNumber(row.quantity) * toNumber(row.price);
    return Boolean(hasIdentity && (explicitValue || inferredValue));
  }

  function parseCsv(text) {
    const rows = [];
    let row = [];
    let value = "";
    let quoted = false;

    for (let index = 0; index < text.length; index += 1) {
      const char = text[index];
      const next = text[index + 1];

      if (char === '"' && quoted && next === '"') {
        value += '"';
        index += 1;
      } else if (char === '"') {
        quoted = !quoted;
      } else if (char === "," && !quoted) {
        row.push(value);
        value = "";
      } else if ((char === "\n" || char === "\r") && !quoted) {
        if (char === "\r" && next === "\n") index += 1;
        row.push(value);
        if (row.some((cell) => String(cell).trim() !== "")) rows.push(row);
        row = [];
        value = "";
      } else {
        value += char;
      }
    }

    row.push(value);
    if (row.some((cell) => String(cell).trim() !== "")) rows.push(row);
    if (!rows.length) return [];

    return rowsToObjects(rows);
  }

  function rowsToObjects(rows) {
    const exchangeRate = findExchangeRate(rows);
    const accountName = findAccountName(rows);
    const headerIndex = findImportHeaderIndex(rows);
    if (headerIndex === -1) {
      throw new Error("Could not find holdings columns in that file. Look for ticker/symbol and market value columns.");
    }

    const headers = rows[headerIndex].map((header) => String(header).trim());
    return rows.slice(headerIndex + 1).map((cells) => {
      const output = {};
      headers.forEach((header, index) => {
        output[header] = cells[index] || "";
      });
      output.__exchangeRate = exchangeRate;
      output.__accountName = accountName;
      return output;
    });
  }

  function findExchangeRate(rows) {
    for (const row of rows.slice(0, 20)) {
      const text = row.map(clean).join(" ");
      const match = text.match(/1\s*USD\s*=\s*([\d.]+)\s*CAD/i);
      if (match) return toNumber(match[1]);
    }
    return 0;
  }

  function findAccountName(rows) {
    const firstCell = clean(rows[0] && rows[0][0]);
    if (/holdings/i.test(firstCell)) return firstCell.replace(/\s*-\s*combined holdings\s*$/i, "");
    return "";
  }

  function findImportHeaderIndex(rows) {
    let bestIndex = -1;
    let bestScore = 0;
    rows.slice(0, 30).forEach((row, index) => {
      const keys = row.map(normalizeKey).filter(Boolean);
      const score =
        headerMatches(keys, importAliases.symbol) * 3 +
        headerMatches(keys, importAliases.name) * 2 +
        headerMatches(keys, importAliases.value) * 3 +
        headerMatches(keys, importAliases.quantity) +
        headerMatches(keys, importAliases.price) +
        headerMatches(keys, importAliases.account);
      if (score > bestScore) {
        bestIndex = index;
        bestScore = score;
      }
    });
    return bestScore >= 5 ? bestIndex : -1;
  }

  function headerMatches(keys, aliases) {
    return aliases.some((alias) => {
      const normalizedAlias = normalizeKey(alias);
      return keys.some((key) => key === normalizedAlias || key.includes(normalizedAlias) || normalizedAlias.includes(key));
    })
      ? 1
      : 0;
  }

  function renderAll() {
    renderPortfolio();
    renderSentiment();
    renderMarket();
    renderRebalancePlan();
    renderWsbTrends();
    refreshIcons();
  }

  function renderPortfolio() {
    const analysis = calculatePortfolio();
    $("#last-import").textContent = state.lastImport;
    $("#total-value").textContent = money(analysis.total);
    $("#holding-count").textContent = analysis.holdings.length === state.holdings.length
      ? `${analysis.holdings.length} holdings`
      : `${analysis.holdings.length} holdings / ${state.holdings.length} lots`;

    if (analysis.largest) {
      $("#largest-position").textContent = analysis.largest.symbol || analysis.largest.name;
      $("#largest-position-detail").textContent = `${money(analysis.largest.value)} / ${pct(analysis.largest.weight)}`;
    } else {
      $("#largest-position").textContent = "-";
      $("#largest-position-detail").textContent = "0%";
    }

    const topFiveValue = analysis.sorted.slice(0, 5).reduce((sum, holding) => sum + holding.value, 0);
    const topFiveWeight = analysis.total ? (topFiveValue / analysis.total) * 100 : 0;
    $("#top-five-weight").textContent = pct(topFiveWeight);
    $("#top-five-detail").textContent = topFiveConcentrationRead(topFiveWeight);

    const alerts = buildAlerts(analysis);
    const hardAlerts = alerts.filter((alert) => alert.kind !== "good");
    $("#risk-status").textContent = hardAlerts.length ? `${hardAlerts.length} alerts` : "Balanced";
    $("#risk-detail").textContent = hardAlerts[0] ? hardAlerts[0].title : "No major alerts";

    $("#holding-search").value = state.holdingSearch;
    document.querySelectorAll("[data-breakdown]").forEach((button) => {
      button.classList.toggle("active", button.dataset.breakdown === state.breakdown);
    });

    renderBreakdown();
    renderAlerts(alerts);
    renderHoldingsTable();
    renderRebalancePlan();
    refreshIcons();
  }

  function calculatePortfolio() {
    const rawHoldings = state.holdings.map((holding) => enrichHoldingClassification({
      ...holding,
      value: Number(holding.value) || 0,
    }));
    const holdings = aggregateCadHoldings(rawHoldings);
    const total = holdings.reduce((sum, holding) => sum + holding.value, 0);
    const sorted = holdings.slice().sort((a, b) => b.value - a.value);
    const largest = sorted[0] ? { ...sorted[0], weight: total ? (sorted[0].value / total) * 100 : 0 } : null;
    return { holdings, total, sorted, largest };
  }

  function aggregateCadHoldings(holdings) {
    const groups = new Map();
    holdings.forEach((holding) => {
      const key = holdingAggregationKey(holding);
      const existing = groups.get(key);
      if (!existing) {
        groups.set(key, {
          ...holding,
          id: holding.id,
          value: Number(holding.value) || 0,
          quantity: Number(holding.quantity) || 0,
          price: Number(holding.price) || 0,
          displayCurrency: "CAD",
          lots: [{ ...holding }],
          sourceSymbols: new Set([holding.symbol].filter(Boolean)),
          sourceAccounts: new Set([holding.account].filter(Boolean)),
        });
        return;
      }

      existing.value += Number(holding.value) || 0;
      existing.quantity += Number(holding.quantity) || 0;
      existing.lots.push({ ...holding });
      if (holding.symbol) existing.sourceSymbols.add(holding.symbol);
      if (holding.account) existing.sourceAccounts.add(holding.account);
      existing.account = mergedAccountLabel(existing.sourceAccounts);
      existing.price = existing.quantity ? existing.value / existing.quantity : existing.price;
      existing.name = preferredHoldingName(existing.name, holding.name);
      existing.sector = existing.sector || holding.sector;
      existing.industry = existing.industry || holding.industry;
      existing.assetClass = existing.assetClass || holding.assetClass;
      existing.country = betterCountry(existing.country, holding.country);
    });

    return [...groups.values()].map((holding) => {
      const symbols = [...holding.sourceSymbols];
      const accounts = [...holding.sourceAccounts];
      return {
        ...holding,
        symbol: symbols[0] || holding.symbol,
        sourceSymbols: symbols,
        sourceAccounts: accounts,
        account: mergedAccountLabel(accounts),
        isAggregated: holding.lots.length > 1,
      };
    });
  }

  function holdingAggregationKey(holding) {
    const symbol = normalizeSymbol(holding.symbol);
    const name = clean(holding.name).toLowerCase();
    const cdrMatch = name.match(/^(.+?)\s+cdr\b/i);
    if (symbol) return symbol;
    return normalizeKey(cdrMatch ? cdrMatch[1] : name);
  }

  function mergedAccountLabel(accounts) {
    const list = [...accounts].filter(Boolean);
    if (!list.length) return "Unassigned";
    if (list.length === 1) return list[0];
    return `${list.length} accounts`;
  }

  function preferredHoldingName(current, next) {
    const a = clean(current);
    const b = clean(next);
    if (!a) return b;
    if (!b) return a;
    if (/cdr|depositary receipts/i.test(a) && !/cdr|depositary receipts/i.test(b)) return b;
    return a.length <= b.length ? a : b;
  }

  function betterCountry(current, next) {
    const a = clean(current);
    const b = clean(next);
    if (!a || a === "Unknown") return b || a || "Unknown";
    if (!b || b === "Unknown") return a;
    return a;
  }

  function renderBreakdown() {
    const analysis = calculatePortfolio();
    const groups = groupHoldings(state.breakdown, analysis.holdings, analysis.total).slice(0, 9);
    const donut = $("#allocation-donut");
    const label = breakdownLabel(state.breakdown);

    if (!groups.length || !analysis.total) {
      donut.style.background = "#e8e2d7";
      donut.dataset.label = "No data";
      $("#allocation-bars").innerHTML = "";
      return;
    }

    let cursor = 0;
    const segments = groups.map((group, index) => {
      const start = cursor;
      cursor += group.weight;
      return `${colors[index % colors.length]} ${start}% ${cursor}%`;
    });
    if (cursor < 100) segments.push(`#ddd7cc ${cursor}% 100%`);
    donut.style.background = `conic-gradient(${segments.join(", ")})`;
    donut.dataset.label = label;

    $("#allocation-bars").innerHTML = groups
      .map((group, index) => {
        const color = colors[index % colors.length];
        return `
          <div class="bar-row">
            <div class="bar-meta">
              <strong>${escapeHtml(group.name)}</strong>
              <span>${pct(group.weight)} / ${money(group.value)}</span>
            </div>
            <div class="bar-track"><div class="bar-fill" style="width:${clamp(group.weight, 0, 100)}%; background:${color}"></div></div>
          </div>
        `;
      })
      .join("");
  }

  function groupHoldings(field, holdings, total) {
    const groups = new Map();
    holdings.forEach((holding) => {
      const key = groupKey(holding, field);
      const current = groups.get(key) || { name: key, value: 0, count: 0 };
      current.value += holding.value || 0;
      current.count += 1;
      groups.set(key, current);
    });
    return [...groups.values()]
      .map((group) => ({ ...group, weight: total ? (group.value / total) * 100 : 0 }))
      .sort((a, b) => b.value - a.value);
  }

  function groupKey(holding, field) {
    if (field === "sector") return holding.sector || "Unclassified";
    if (field === "industry") return holding.industry || holding.sector || "Unclassified";
    if (field === "assetClass") return holding.assetClass || "Unclassified";
    if (field === "country") return holding.country || "Unknown";
    return "Unclassified";
  }

  function renderAlerts(alerts) {
    $("#alert-stack").innerHTML = alerts
      .map(
        (alert) => `
        <article class="alert ${alert.kind}">
          <i data-lucide="${alert.icon}" aria-hidden="true"></i>
          <div>
            <strong>${escapeHtml(alert.title)}</strong>
            <p>${escapeHtml(alert.body)}</p>
          </div>
        </article>
      `
      )
      .join("");
  }

  function buildAlerts(analysis) {
    const alerts = [];

    if (analysis.largest && analysis.largest.weight > 15) {
      alerts.push({
        kind: "over",
        icon: "alert-triangle",
        title: `${analysis.largest.symbol || analysis.largest.name} is a large single-name bet`,
        body: `${pct(analysis.largest.weight)} of the portfolio is in one holding. Consider whether this is intentional or drift.`,
      });
    }

    state.targets.forEach((target) => {
      const weight = getTargetWeight(target.key, analysis.total);
      if (weight > target.max) {
        alerts.push({
          kind: "over",
          icon: "arrow-up-right",
          title: `${target.label} is overweight`,
          body: `${pct(weight)} versus a ${target.min}-${target.max}% band.`,
        });
      } else if (weight < target.min) {
        alerts.push({
          kind: "under",
          icon: "arrow-down-right",
          title: `${target.label} is underweight`,
          body: `${pct(weight)} versus a ${target.min}-${target.max}% band.`,
        });
      }
    });

    const unclassified = analysis.holdings.reduce((sum, holding) => {
      const missing = !holding.sector || holding.sector === "Unclassified" || !holding.industry || holding.industry === "Needs classification";
      return missing ? sum + holding.value : sum;
    }, 0);
    const unclassifiedWeight = analysis.total ? (unclassified / analysis.total) * 100 : 0;
    if (unclassifiedWeight > 5) {
      alerts.push({
        kind: "under",
        icon: "tag",
        title: "Some holdings need classification",
        body: `${pct(unclassifiedWeight)} of the portfolio lacks sector or industry data, which can hide concentration risk.`,
      });
    }

    if (!alerts.length) {
      alerts.push({
        kind: "good",
        icon: "check-circle-2",
        title: "No major concentration flags",
        body: "The current holdings sit inside the starter target bands.",
      });
    }

    return alerts;
  }

  function getTargetWeight(key, total) {
    if (!total) return 0;
    const target = state.targets.find((item) => item.key === key);
    const value = state.holdings.reduce((sum, rawHolding) => {
      const holding = enrichHoldingClassification(rawHolding);
      if (target && target.type === "custom" && key === "Precious Metals") {
        return isPreciousMetal(holding) ? sum + holding.value : sum;
      }
      if (target && target.type === "asset") {
        return matchesAssetTarget(holding, key) ? sum + holding.value : sum;
      }
      return holding.sector === key ? sum + holding.value : sum;
    }, 0);
    return (value / total) * 100;
  }

  function matchesAssetTarget(holding, key) {
    const text = `${holding.assetClass} ${holding.sector} ${holding.industry}`.toLowerCase();
    if (key === "Fixed Income") return /bond|fixed|treasury|income/.test(text);
    if (key === "Cash") return /cash|money market|sweep/.test(text);
    return false;
  }

  function isPreciousMetal(holding) {
    const text = `${holding.symbol} ${holding.name} ${holding.sector} ${holding.industry} ${holding.assetClass}`.toLowerCase();
    return /gold|silver|precious|metal|mining|miner|gld|iau|slv|gdx|nem/.test(text);
  }

  function renderTargetEditor() {
    $("#target-editor").innerHTML = state.targets
      .map(
        (target, index) => `
        <div class="target-row">
          <strong>${escapeHtml(target.label)}</strong>
          <input type="number" min="0" max="100" step="1" value="${target.min}" aria-label="${escapeHtml(target.label)} minimum" data-target-min="${index}">
          <input type="number" min="0" max="100" step="1" value="${target.max}" aria-label="${escapeHtml(target.label)} maximum" data-target-max="${index}">
        </div>
      `
      )
      .join("");

    $("#target-editor").querySelectorAll("input").forEach((input) => {
      input.addEventListener("change", (event) => {
        const minIndex = event.target.dataset.targetMin;
        const maxIndex = event.target.dataset.targetMax;
        const value = clamp(toNumber(event.target.value), 0, 100);
        if (minIndex !== undefined) state.targets[Number(minIndex)].min = value;
        if (maxIndex !== undefined) state.targets[Number(maxIndex)].max = value;
        saveState();
        renderPortfolio();
        $("#target-editor").hidden = false;
        renderTargetEditor();
      });
    });
  }

  function renderHoldingsTable() {
    const analysis = calculatePortfolio();
    const query = state.holdingSearch.trim().toLowerCase();
    const rows = analysis.sorted.filter((holding) => {
      if (!query) return true;
      return `${holding.symbol} ${holding.name} ${holding.sector} ${holding.industry} ${holding.account}`.toLowerCase().includes(query);
    });

    $("#holdings-table").innerHTML = rows
      .map((holding) => {
        const weight = analysis.total ? (holding.value / analysis.total) * 100 : 0;
        const initials = logoInitials(holding.symbol || holding.name);
        const logoUrl = companyLogoUrl(holding.symbol);
        return `
          <tr>
            <td>
              <div class="ticker-cell">
                <span class="ticker-avatar${logoUrl ? "" : " logo-fallback"}" data-fallback="${escapeHtml(initials)}">
                  ${logoUrl ? `<img src="${escapeHtml(logoUrl)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.parentElement.classList.add('logo-fallback'); this.remove();">` : ""}
                </span>
                <span>${escapeHtml(holding.symbol || "-")}</span>
              </div>
            </td>
            <td>
              <strong>${escapeHtml(holding.name || "-")}</strong><br>
              <span class="chip">${escapeHtml(holding.isAggregated ? `Merged ${holding.lots.length} lots` : holding.account || "Unassigned")}</span>
            </td>
            <td>${escapeHtml(holding.industry || "Needs classification")}<br><span class="chip">${escapeHtml(holding.sector || "Unclassified")}</span></td>
            <td><strong>${money(holding.value)}</strong><br><span class="chip">CAD total</span></td>
            <td>${pct(weight)}</td>
            <td>
              <div class="row-actions">
                ${holding.isAggregated
                  ? `<span class="chip" title="${escapeHtml(holding.sourceAccounts.join(", "))}">Merged</span>`
                  : `
                    <button class="icon-button" type="button" data-edit="${holding.id}" aria-label="Edit ${escapeHtml(holding.symbol || holding.name)}" title="Edit">
                      <i data-lucide="pencil" aria-hidden="true"></i>
                    </button>
                    <button class="icon-button" type="button" data-delete="${holding.id}" aria-label="Delete ${escapeHtml(holding.symbol || holding.name)}" title="Delete">
                      <i data-lucide="trash-2" aria-hidden="true"></i>
                    </button>
                  `}
              </div>
            </td>
          </tr>
        `;
      })
      .join("");

    if (!rows.length) {
      $("#holdings-table").innerHTML = `<tr><td colspan="6">No holdings match that search.</td></tr>`;
    }
    refreshIcons();
  }

  function openHoldingDialog(id) {
    const holding = state.holdings.find((item) => item.id === id);
    $("#holding-dialog-title").textContent = holding ? "Edit holding" : "Add holding";
    $("#holding-edit-id").value = holding ? holding.id : "";
    $("#holding-symbol").value = holding ? holding.symbol : "";
    $("#holding-name").value = holding ? holding.name : "";
    $("#holding-quantity").value = holding ? holding.quantity : "";
    $("#holding-price").value = holding ? holding.price : "";
    $("#holding-value").value = holding ? holding.value : "";
    $("#holding-sector").value = holding ? holding.sector : "";
    $("#holding-industry").value = holding ? holding.industry : "";
    $("#holding-asset-class").value = holding ? holding.assetClass : "";
    $("#holding-country").value = holding ? holding.country : "";
    $("#holding-account").value = holding ? holding.account : "";
    $("#holding-dialog").showModal();
  }

  function closeHoldingDialog() {
    $("#holding-dialog").close();
  }

  function saveHoldingFromDialog(event) {
    event.preventDefault();
    const id = $("#holding-edit-id").value;
    const holding = makeHolding({
      id: id || uid(),
      symbol: $("#holding-symbol").value,
      name: $("#holding-name").value,
      quantity: $("#holding-quantity").value,
      price: $("#holding-price").value,
      value: $("#holding-value").value,
      sector: $("#holding-sector").value,
      industry: $("#holding-industry").value,
      assetClass: $("#holding-asset-class").value,
      country: $("#holding-country").value,
      account: $("#holding-account").value,
    });

    if (id) {
      state.holdings = state.holdings.map((item) => (item.id === id ? holding : item));
    } else {
      state.holdings.push(holding);
    }

    state.lastImport = "Manual edit";
    saveState();
    closeHoldingDialog();
    renderPortfolio();
    toast("Holding saved.");
  }

  function deleteHolding(id) {
    const holding = state.holdings.find((item) => item.id === id);
    if (!holding) return;
    if (!window.confirm(`Delete ${holding.symbol || holding.name}?`)) return;
    state.holdings = state.holdings.filter((item) => item.id !== id);
    state.lastImport = "Manual edit";
    saveState();
    renderPortfolio();
    toast("Holding deleted.");
  }

  function renderSentiment() {
    $("#sentiment-source").textContent = state.sentimentSource || "Manual inputs";
    renderSignalList();
    renderCycleRead(false);
    renderValuationLeverage();
  }

  function renderSignalList() {
    $("#signal-list").innerHTML = signalDefs.map(renderSignalCard).join("");
  }

  function renderSignalCard(signal) {
    const meta = (state.signalMeta && state.signalMeta[signal.key]) || {};
    const score = signalScore(signal.key, signal.kind);
    const valueLabel = meta.valueLabel || defaultSignalValueLabel(signal.key, signal.kind);
    const rating = meta.rating || signalRating(score);
    const date = meta.date || "Latest available";
    const source = meta.source || "Source";
    const cadence = meta.cadence || "Market data";

    return `
      <article class="signal-card" aria-label="${escapeHtml(signal.label)}">
        <div class="signal-main">
          <strong>${escapeHtml(signal.label)}</strong>
          <span>${escapeHtml(source)} | ${escapeHtml(cadence)}</span>
        </div>
        <div class="signal-value">
          <strong>${escapeHtml(valueLabel)}</strong>
          <span>${escapeHtml(rating)}</span>
        </div>
        <div class="signal-date">${escapeHtml(date)}</div>
        <div class="signal-meter" aria-hidden="true">
          <div style="width:${clamp(score, 0, 100)}%"></div>
        </div>
      </article>
    `;
  }

  function renderValuationLeverage() {
    const data = state.valuationLeverage;
    const error = $("#valuation-error");
    if (!$("#cape-chart")) return;
    if (!data) {
      $("#valuation-source").textContent = "Loading live feeds";
      $("#cape-value").textContent = "Loading...";
      $("#margin-value").textContent = "Loading...";
      $("#cape-chart").innerHTML = `<div class="ai-memo-empty">Fetching S&P valuation data...</div>`;
      $("#margin-chart").innerHTML = `<div class="ai-memo-empty">Fetching FINRA margin debt and S&P 500...</div>`;
      if (error) error.hidden = true;
      return;
    }

    if (data.status === "error") {
      $("#valuation-source").textContent = "Feeds unavailable";
      $("#cape-value").textContent = "--";
      $("#margin-value").textContent = "--";
      $("#cape-chart").innerHTML = `<div class="ai-memo-empty">No live valuation data loaded.</div>`;
      $("#margin-chart").innerHTML = `<div class="ai-memo-empty">No live leverage data loaded.</div>`;
      if (error) {
        error.hidden = false;
        const text = error.querySelector("span");
        if (text) text.textContent = data.error || "Valuation and leverage feeds are unavailable.";
      }
      return;
    }

    if (error) error.hidden = true;
    const valuation = data.valuation || {};
    const margin = data.margin || {};
    $("#valuation-source").textContent = `CAPE ${valuation.date || "latest"} | FINRA ${margin.date || "latest"}`;
    $("#cape-value").textContent = valuation.value ? `${fixed(valuation.value, 1)}x CAPE` : "--";
    $("#cape-status").textContent = valuation.score >= 70 ? "Extreme" : valuation.score >= 55 ? "Elevated" : valuation.score >= 35 ? "Neutral" : "Cheap";
    $("#cape-reading").textContent = valuation.reading || "No valuation read available.";
    $("#cape-chart").innerHTML = renderCapeChart(valuation.series || []);

    $("#margin-value").textContent = margin.latestDebtMillions ? `$${fixed(margin.latestDebtMillions / 1000, 0)}B debt` : "--";
    $("#margin-status").textContent = `${fixed(margin.oneYearDebtChange || 0, 1)}% YoY`;
    $("#margin-reading").textContent = margin.reading || "No leverage read available.";
    $("#margin-chart").innerHTML = renderMarginChart(margin.series || []);
  }

  async function refreshValuationLeverage(options = {}) {
    if (!location.protocol.startsWith("http")) {
      state.valuationLeverage = { status: "error", error: "Open the dashboard through http://127.0.0.1:4173/ to load live valuation feeds." };
      renderValuationLeverage();
      return;
    }
    try {
      const response = await fetch("/api/valuation-leverage", { cache: "no-store" });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || `Valuation request failed: ${response.status}`);
      state.valuationLeverage = data;
      saveState();
      renderValuationLeverage();
      if (!options.silent) toast("Valuation and leverage refreshed.");
    } catch (error) {
      state.valuationLeverage = { status: "error", error: error.message || "Valuation and leverage feeds failed." };
      renderValuationLeverage();
      if (!options.silent) toast("Valuation feeds unavailable.");
    }
  }

  function renderCapeChart(series) {
    if (!series.length) return `<div class="ai-memo-empty">No CAPE series returned.</div>`;
    const points = series.map((row) => ({ date: row.date, value: Number(row.score), label: `${row.date}: ${fixed(row.value, 1)}x` }));
    const min = 0;
    const max = 100;
    const path = chartPath(points, min, max);
    const last = points[points.length - 1];
    return `
      <svg viewBox="0 0 720 260" role="img" aria-label="S&P 500 valuation chart">
        <rect x="0" y="0" width="720" height="260" fill="#fffdf8"></rect>
        ${chartBand(70, 100, min, max, "#f8dfdc")}
        ${chartBand(55, 70, min, max, "#f7ead0")}
        ${chartBand(30, 55, min, max, "#fbf3d9")}
        ${chartBand(0, 30, min, max, "#e8f3e7")}
        ${chartGrid([70, 55, 45, 30], min, max)}
        <path d="${path}" fill="none" stroke="#235fd4" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"></path>
        ${chartDots(points, min, max)}
        <text x="54" y="${chartY(87, min, max)}" class="chart-label">Extreme greed</text>
        <text x="54" y="${chartY(62, min, max)}" class="chart-label">Greed</text>
        <text x="54" y="${chartY(43, min, max)}" class="chart-label">Neutral</text>
        <text x="54" y="${chartY(12, min, max)}" class="chart-label">Fear / value</text>
        <text x="54" y="240" class="chart-foot">${escapeHtml(points[0].date)} to ${escapeHtml(last.date)} | latest ${escapeHtml(last.label)}</text>
      </svg>
    `;
  }

  function renderMarginChart(series) {
    if (!series.length) return `<div class="ai-memo-empty">No FINRA margin series returned.</div>`;
    const debt = series.map((row) => ({ date: row.date, value: Number(row.debtIndex), label: `${row.label}: margin ${fixed(row.debtIndex, 1)}` }));
    const sp500 = series.map((row) => ({ date: row.date, value: Number(row.sp500Index), label: `${row.label}: S&P 500 ${fixed(row.sp500Index, 1)}` }));
    const values = [...debt, ...sp500].map((point) => point.value);
    const min = Math.min(...values) - 4;
    const max = Math.max(...values) + 4;
    const last = series[series.length - 1];
    return `
      <svg viewBox="0 0 720 260" role="img" aria-label="FINRA margin debt versus S&P 500 chart">
        <rect x="0" y="0" width="720" height="260" fill="#fffdf8"></rect>
        ${chartGrid([100], min, max)}
        <path d="${chartPath(debt, min, max)}" fill="none" stroke="#235fd4" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"></path>
        <path d="${chartPath(sp500, min, max)}" fill="none" stroke="#2f7a44" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"></path>
        <line x1="46" x2="696" y1="${chartY(100, min, max)}" y2="${chartY(100, min, max)}" stroke="#b55343" stroke-width="2" stroke-dasharray="8 6"></line>
        <text x="54" y="42" class="chart-label">Blue: FINRA margin debt indexed</text>
        <text x="54" y="62" class="chart-label chart-label-green">Green: S&P 500 indexed</text>
        <text x="54" y="240" class="chart-foot">${escapeHtml(series[0].label)} to ${escapeHtml(last.label)} | latest S&P 500 ${fixed(last.sp500, 2)}</text>
      </svg>
    `;
  }

  function chartX(index, count) {
    return 46 + (count <= 1 ? 0 : (index / (count - 1)) * 650);
  }

  function chartY(value, min, max) {
    return 218 - ((Number(value) - min) / (max - min || 1)) * 194;
  }

  function chartPath(points, min, max) {
    return points.map((point, index) => `${index ? "L" : "M"} ${chartX(index, points.length).toFixed(1)} ${chartY(point.value, min, max).toFixed(1)}`).join(" ");
  }

  function chartDots(points, min, max) {
    return points.map((point, index) => `<circle cx="${chartX(index, points.length).toFixed(1)}" cy="${chartY(point.value, min, max).toFixed(1)}" r="3" fill="#235fd4"></circle>`).join("");
  }

  function chartGrid(values, min, max) {
    return values.map((value) => {
      const y = chartY(value, min, max);
      return `<line x1="46" x2="696" y1="${y.toFixed(1)}" y2="${y.toFixed(1)}" stroke="#d9d1c5" stroke-width="1"></line><text x="12" y="${(y + 4).toFixed(1)}" class="chart-axis">${value}</text>`;
    }).join("");
  }

  function chartBand(low, high, min, max, color) {
    const yTop = chartY(high, min, max);
    const yBottom = chartY(low, min, max);
    return `<rect x="46" y="${yTop.toFixed(1)}" width="650" height="${(yBottom - yTop).toFixed(1)}" fill="${color}"></rect>`;
  }

  function renderCycleRead(showToast) {
    const score = cycleScore();
    const stage = cycleStage(score);
    $("#cycle-score").textContent = Math.round(score);
    $("#cycle-stage").textContent = stage.title;
    $("#cycle-marker").style.left = `${clamp(score, 0, 100)}%`;
    $("#cycle-readout").innerHTML = buildCycleRead(score, stage);
    renderCycleHistory(score);
    renderRecommendations(score, stage);
    if (showToast) refreshIcons();
  }

  function cycleScore() {
    return cycleScoreFromSignals(state.signals, state.signalMeta);
  }

  function cycleScoreFromSignals(signal, meta = {}) {
    const vixMetaScore = meta.vix && Number(meta.vix.score);
    const heat = {
      naaim: normalize(signal.naaim, 25, 105),
      fearGreed: clamp(signal.fearGreed, 0, 100),
      vix: Number.isFinite(vixMetaScore) ? clamp(vixMetaScore, 0, 100) : 100 - normalize(signal.vix, 12, 35),
      putCall: clamp(signal.putCall, 0, 100),
      creditSpread: clamp(signal.creditSpread, 0, 100),
      breadth: clamp(signal.breadth, 0, 100),
      trend: clamp(signal.trend, 0, 100),
      safeHaven: clamp(signal.safeHaven, 0, 100),
    };
    return (
      heat.naaim * 0.15 +
      heat.fearGreed * 0.2 +
      heat.vix * 0.12 +
      heat.putCall * 0.12 +
      heat.creditSpread * 0.1 +
      heat.breadth * 0.12 +
      heat.trend * 0.12 +
      heat.safeHaven * 0.07
    );
  }

  function cycleStage(score) {
    if (score < 25) return { title: "Pessimism", posture: "risk is being priced for trouble" };
    if (score < 45) return { title: "Skepticism", posture: "buyers are selective and still demanding proof" };
    if (score < 65) return { title: "Acceptance", posture: "risk appetite is constructive but not yet wild" };
    if (score < 82) return { title: "Optimism", posture: "confidence is high and mistakes become easier" };
    return { title: "Euphoria", posture: "future returns are being pulled into the present" };
  }

  function buildCycleRead(score, stage) {
    const signal = state.signals;
    const metalsWeight = getTargetWeight("Precious Metals", calculatePortfolio().total);
    const fearGreed = fearGreedLabel(signal.fearGreed);
    const posture =
      score >= 65
        ? "The useful question is less 'can this keep going?' and more 'what price am I paying for things continuing to go right?'"
        : "The useful question is whether pessimism is already reflected in price, not whether the headlines have become comfortable.";
    const marksLine =
      score >= 65
        ? "A Howard Marks read would lean defensive: the environment is not euphoric, but several signals say buyers are already being rewarded for optimism. That means the burden of proof shifts to valuation, balance-sheet strength, and downside protection."
        : "A Howard Marks read would call this a middle-ground market: neither a screaming bargain nor a mania. The edge comes from selectivity, patience, and refusing to extrapolate the strongest recent trend into a permanent truth.";
    const cycleLine =
      signal.breadth < 35 && signal.trend > 75
        ? "The biggest tension is narrow leadership: momentum is excellent, but breadth is weak. That is often a market where index-level strength can hide fragile participation."
        : "The signal mix is not one-way, so the right posture is to keep optionality rather than make a single heroic macro bet.";

    const metalsLine =
      metalsWeight < 5
        ? "Your precious-metals sleeve is below the starter floor, so it belongs on the rebalance list if you want ballast against currency, inflation, or policy shocks."
        : `Precious metals sit at ${pct(metalsWeight)}, which gives the portfolio some non-equity ballast.`;

    return `
      <p>The current read is <strong>${stage.title}</strong>: ${stage.posture}. NAAIM sits near ${num(signal.naaim)}%, Fear & Greed is ${num(signal.fearGreed)} (${fearGreed}), and VIX is ${fixed(signal.vix, 2)}.</p>
      <p>${posture}</p>
      <p>${marksLine}</p>
      <p>${cycleLine}</p>
      <ul>
        <li>Momentum is scoring ${num(signal.trend)}/100 while breadth is only ${num(signal.breadth)}/100, so the tape is supportive but not broadly healthy.</li>
        <li>Put/call options score ${num(signal.putCall)}/100 and safe-haven demand scores ${num(signal.safeHaven)}/100, which keeps the sentiment read tilted toward greed.</li>
        <li>Buying discipline: average into high-quality names, keep enough cash to exploit volatility, and make new purchases compete against your current best holding.</li>
        <li>${metalsLine}</li>
      </ul>
    `;
  }

  function renderCycleHistory(currentScore) {
    const target = $("#cycle-history");
    if (!target) return;

    const rows = buildCycleHistoryRows(currentScore);
    const closest = rows
      .filter((row) => !row.current)
      .sort((a, b) => Math.abs(a.score - currentScore) - Math.abs(b.score - currentScore))[0];

    target.innerHTML = `
      <div class="cycle-history-note">
        <strong>Closest past analogue:</strong>
        ${closest ? `${escapeHtml(closest.label)} (${Math.abs(closest.score - currentScore).toFixed(0)} pts away)` : "Not enough comparison data yet"}.
        Past rows are estimated regime scores using the same 0-100 cycle framework, not a tick-perfect backtest.
      </div>
      <div class="cycle-history-list">
        ${rows.map(renderCycleHistoryRow).join("")}
      </div>
    `;
  }

  function buildCycleHistoryRows(currentScore) {
    const currentDate = (state.signalMeta.naaim && state.signalMeta.naaim.date) || "Latest";
    const current = {
      current: true,
      label: "Now",
      date: currentDate,
      score: currentScore,
      stage: cycleStage(currentScore).title,
      note: "Live blend from the current signal board.",
    };

    const analogs = [
      {
        label: "COVID panic",
        date: "Mar 2020",
        signals: { naaim: 10, fearGreed: 5, vix: 82, putCall: 8, creditSpread: 5, breadth: 5, trend: 8, safeHaven: 95 },
        note: "Forced selling, volatility shock, and extreme fear.",
      },
      {
        label: "Inflation bear low",
        date: "Oct 2022",
        signals: { naaim: 35, fearGreed: 20, vix: 32, putCall: 25, creditSpread: 20, breadth: 18, trend: 25, safeHaven: 80 },
        note: "Rates, inflation, and recession risk dominated the tape.",
      },
      {
        label: "Rate-scare skepticism",
        date: "Oct 2023",
        signals: { naaim: 30, fearGreed: 25, vix: 22, putCall: 30, creditSpread: 35, breadth: 25, trend: 30, safeHaven: 70 },
        note: "Higher-for-longer pressure with buyers still demanding proof.",
      },
      {
        label: "AI-led optimism",
        date: "Jul 2024",
        signals: { naaim: 90, fearGreed: 62, vix: 13, putCall: 75, creditSpread: 70, breadth: 45, trend: 85, safeHaven: 35 },
        note: "Strong momentum, narrow leadership, and elevated confidence.",
      },
      {
        label: "Easy-money euphoria",
        date: "Nov 2021",
        signals: { naaim: 100, fearGreed: 85, vix: 16, putCall: 90, creditSpread: 85, breadth: 65, trend: 88, safeHaven: 20 },
        note: "Speculation was broadly rewarded and risk pricing was loose.",
      },
    ];

    return [
      current,
      ...analogs.map((row) => {
        const score = cycleScoreFromSignals(row.signals);
        return {
          ...row,
          score,
          stage: cycleStage(score).title,
          delta: currentScore - score,
        };
      }).sort((a, b) => a.score - b.score),
    ];
  }

  function renderCycleHistoryRow(row) {
    const delta = row.current ? "Current" : `Now ${row.delta >= 0 ? "+" : ""}${Math.round(row.delta)}`;
    return `
      <article class="cycle-history-row${row.current ? " current" : ""}">
        <div class="cycle-history-main">
          <strong>${escapeHtml(row.label)}</strong>
          <span>${escapeHtml(row.date)} | ${escapeHtml(row.stage)}</span>
        </div>
        <div class="cycle-history-score">
          <strong>${Math.round(row.score)}</strong>
          <span>${escapeHtml(delta)}</span>
        </div>
        <div class="cycle-history-track" aria-hidden="true">
          <div style="width:${clamp(row.score, 0, 100)}%"></div>
        </div>
        <p>${escapeHtml(row.note)}</p>
      </article>
    `;
  }

  function scheduleAutoAiCycleRead() {
    if (aiCycleReadAutoStarted || !$("#ai-cycle-memo")) return;
    aiCycleReadAutoStarted = true;
    window.setTimeout(() => generateAiCycleRead({ silent: true, auto: true }), 650);
  }

  async function generateAiCycleRead(options = {}) {
    if (aiCycleReadInFlight) return;
    aiCycleReadInFlight = true;
    const button = $("#generate-ai-cycle-read");
    const memo = $("#ai-cycle-memo");
    setAiCycleError("");
    if (button) button.disabled = true;
    if (memo) memo.innerHTML = `<article class="ai-memo-empty">${options.auto ? "Auto-generating" : "Asking"} an AI memo from the current signals and portfolio...</article>`;

    try {
      const response = await fetch("/api/ai-cycle-read", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(buildAiCyclePayload()),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || `AI request failed: ${response.status}`);
      renderAiCycleMemo(data);
      if (!options.silent) toast("AI market memo generated.");
    } catch (error) {
      const message = error.message || "AI reasoning is unavailable.";
      setAiCycleError(message);
      if (memo) {
        memo.innerHTML = `<article class="ai-memo-empty">No AI memo generated. ${escapeHtml(message)}</article>`;
      }
      if (!options.silent) toast("AI reasoning unavailable.");
    } finally {
      aiCycleReadInFlight = false;
      if (button) button.disabled = false;
      refreshIcons();
    }
  }

  function buildAiCyclePayload() {
    const analysis = calculatePortfolio();
    const score = cycleScore();
    const stage = cycleStage(score);
    const groups = {
      sector: groupHoldings("sector", analysis.holdings, analysis.total).slice(0, 8),
      industry: groupHoldings("industry", analysis.holdings, analysis.total).slice(0, 8),
      country: groupHoldings("country", analysis.holdings, analysis.total).slice(0, 8),
    };
    return {
      generatedAt: new Date().toISOString(),
      cycle: { score: Math.round(score), stage: stage.title, posture: stage.posture },
      signals: state.signals,
      signalMeta: state.signalMeta,
      valuationLeverage: state.valuationLeverage,
      market: state.market,
      portfolio: {
        totalCad: Math.round(analysis.total),
        holdingCount: analysis.holdings.length,
        topHoldings: analysis.sorted.slice(0, 12).map((holding) => ({
          symbol: holding.symbol,
          name: holding.name,
          valueCad: Math.round(holding.value),
          weight: analysis.total ? Number(((holding.value / analysis.total) * 100).toFixed(1)) : 0,
          sector: holding.sector,
          industry: holding.industry,
          region: holding.country,
        })),
        exposures: groups,
      },
    };
  }

  function renderAiCycleMemo(data) {
    const memo = $("#ai-cycle-memo");
    if (!memo) return;
    const bullets = Array.isArray(data.watchpoints) ? data.watchpoints : [];
    const actions = Array.isArray(data.actions) ? data.actions : [];
    const opportunities = Array.isArray(data.opportunities) ? data.opportunities : [];
    const risks = Array.isArray(data.risks) ? data.risks : [];
    memo.innerHTML = `
      <article class="ai-memo-card">
        <div class="ai-memo-topline">
          <span>${escapeHtml(data.model || "AI")}</span>
          <span>${escapeHtml(data.generatedAt ? formatShortDate(data.generatedAt) : "Just now")}</span>
        </div>
        <h4>${escapeHtml(data.headline || "AI market memo")}</h4>
        <p>${escapeHtml(data.summary || "No summary returned.")}</p>
        <div class="ai-memo-sections">
          <section>
            <strong>Regime read</strong>
            <p>${escapeHtml(data.regime || "No regime read returned.")}</p>
          </section>
          <section>
            <strong>Howard Marks lens</strong>
            <p>${escapeHtml(data.howardMarksRead || "No second-level read returned.")}</p>
          </section>
          <section>
            <strong>Portfolio tension</strong>
            <p>${escapeHtml(data.portfolioTension || "No portfolio tension returned.")}</p>
          </section>
          <section>
            <strong>Risk / reward</strong>
            <p>${escapeHtml(data.riskReward || "No risk-reward read returned.")}</p>
          </section>
        </div>
        <div class="ai-memo-grid">
          <div>
            <strong>What matters</strong>
            <ul>${bullets.map((item) => `<li>${escapeHtml(item)}</li>`).join("") || "<li>No watchpoints returned.</li>"}</ul>
          </div>
          <div>
            <strong>Where to look</strong>
            <ul>${opportunities.map((item) => `<li>${escapeHtml(item)}</li>`).join("") || "<li>No opportunities returned.</li>"}</ul>
          </div>
          <div>
            <strong>Main risks</strong>
            <ul>${risks.map((item) => `<li>${escapeHtml(item)}</li>`).join("") || "<li>No risks returned.</li>"}</ul>
          </div>
          <div>
            <strong>Action posture</strong>
            <ul>${actions.map((item) => `<li>${escapeHtml(item)}</li>`).join("") || "<li>No actions returned.</li>"}</ul>
          </div>
        </div>
        <p class="ai-memo-disclaimer">${escapeHtml(data.disclaimer || "AI reasoning is decision support only, not financial advice.")}</p>
      </article>
    `;
  }

  function setAiCycleError(message) {
    const banner = $("#ai-cycle-error");
    if (!banner) return;
    banner.hidden = !message;
    const text = banner.querySelector("span");
    if (text && message) text.textContent = message;
  }

  function renderRecommendations(score, stage) {
    const recommendations = stockRecommendations(score, stage);
    const target = $("#stock-recommendations");
    if (!target) return;
    target.innerHTML = recommendations
      .map(
        (item) => `
        <article class="recommendation-card ${item.kind}">
          <div>
            <span>${escapeHtml(item.label)}</span>
            <strong>${escapeHtml(item.title)}</strong>
          </div>
          <p>${escapeHtml(item.body)}</p>
        </article>
      `
      )
      .join("");
  }

  function stockRecommendations(score, stage) {
    const signal = state.signals;
    const metalsWeight = getTargetWeight("Precious Metals", calculatePortfolio().total);
    const defensive = score >= 65 || signal.fearGreed >= 60 || signal.putCall >= 75;
    const breadthWeak = signal.breadth < 40;
    const momentumStrong = signal.trend >= 75;
    const metalsNeed = metalsWeight < 5;

    const cashPosture = defensive
      ? "Keep a real cash reserve and buy in tranches; this is not a backdrop for urgent all-in buying."
      : "You can be more willing to deploy cash, but still demand a margin of safety and avoid story-driven prices.";

    const buyList = breadthWeak
      ? "Prioritize quality companies with durable cash flows, clean balance sheets, and reasonable valuations over broad index chasing."
      : "Broad exposure is more acceptable, but favor businesses where valuation still leaves room for disappointment.";

    const avoidList = momentumStrong
      ? "Avoid adding to crowded winners just because price action feels easy; Marks would call that a sign to raise standards, not lower them."
      : "Avoid low-quality cyclicals unless the price already discounts a weak outcome.";

    return [
      {
        kind: defensive ? "watch" : "go",
        label: "🧭 Overall stance",
        title: `${stage.title}: ${defensive ? "selective buying" : "measured offense"}`,
        body: cashPosture,
      },
      {
        kind: "go",
        label: "💵 Best use of new cash",
        title: breadthWeak ? "Buy quality, not the tape" : "Accumulate with valuation discipline",
        body: buyList,
      },
      {
        kind: "watch",
        label: "🚫 What to avoid",
        title: "Do not pay for perfection",
        body: avoidList,
      },
      {
        kind: metalsNeed ? "go" : "hold",
        label: "⚖️ Portfolio balance",
        title: metalsNeed ? "Add metals ballast gradually" : "Keep diversifiers funded",
        body: metalsNeed
          ? "Your metals allocation is below the starter floor, so staged GLD/IAU/GDX-style exposure belongs ahead of another high-beta growth add."
          : `Precious metals are ${pct(metalsWeight)}, so keep the sleeve intentional while directing stock buys toward underweight quality areas.`,
      },
    ];
  }

  function renderRebalancePlan() {
    const actionTarget = $("#rebalance-actions");
    if (!actionTarget) return;

    const plan = buildRebalancePlan();
    $("#rebalance-posture").textContent = `${plan.stage.title} | score ${Math.round(plan.score)}`;
    $("#rebalance-priority").textContent = plan.priority.title;
    $("#rebalance-priority-detail").textContent = plan.priority.detail;
    $("#rebalance-add-count").textContent = String(plan.adds.length);
    $("#rebalance-add-detail").textContent = plan.adds[0] ? plan.adds[0].title : "No major underweights";
    $("#rebalance-trim-count").textContent = String(plan.trims.length);
    $("#rebalance-trim-detail").textContent = plan.trims[0] ? plan.trims[0].title : "No AI trim flags";
    $("#rebalance-cash-posture").textContent = plan.cash.title;
    $("#rebalance-cash-detail").textContent = plan.cash.detail;

    actionTarget.innerHTML = renderRebalanceItems(plan.actions, "No rebalance actions needed right now.");
    $("#rebalance-trims").innerHTML = renderRebalanceItems(plan.trims, "No obvious trim candidates.");
    $("#rebalance-adds").innerHTML = renderRebalanceItems(plan.adds, "No target bands are materially underweight.");
    $("#rebalance-notes").innerHTML = `
      <p>${escapeHtml(plan.notes.posture)}</p>
      <ul>
        ${plan.notes.items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}
      </ul>
    `;
  }

  function buildRebalancePlan() {
    const analysis = calculatePortfolio();
    const score = cycleScore();
    const stage = cycleStage(score);
    const defensive = score >= 65 || state.signals.fearGreed >= 60 || state.signals.putCall >= 75;
    const targetRows = state.targets.filter(isEquityMandateTarget).map((target) => {
      const weight = getTargetWeight(target.key, analysis.total);
      const midpoint = (target.min + target.max) / 2;
      return {
        target,
        weight,
        midpoint,
        lowGap: Math.max(0, target.min - weight),
        highGap: Math.max(0, weight - target.max),
        midpointGap: midpoint - weight,
      };
    });

    const underweights = targetRows.filter((row) => row.lowGap > 0).sort((a, b) => b.lowGap - a.lowGap);
    const overweights = targetRows.filter((row) => row.highGap > 0).sort((a, b) => b.highGap - a.highGap);
    const largest = analysis.largest;
    const topFiveValue = analysis.sorted.slice(0, 5).reduce((sum, holding) => sum + holding.value, 0);
    const topFiveWeight = analysis.total ? (topFiveValue / analysis.total) * 100 : 0;
    const nonEquity = analysis.sorted.filter(isNonEquityHolding);

    const adds = underweights.slice(0, 6).map((row) => ({
      kind: "go",
      title: row.target.label,
      meta: `${pct(row.weight)} now | target ${row.target.min}-${row.target.max}%`,
      body: addRecommendationBody(row, defensive),
    }));

    const trims = buildAiTrimCandidates(analysis, targetRows, defensive).slice(0, 5);

    const actions = [
      ...(trims.length ? [trims[0]] : []),
      ...(adds.length ? [adds[0]] : []),
      {
        kind: defensive ? "hold" : "go",
        title: defensive ? "Rotate within equities" : "Add selectively",
        meta: `${stage.title} market posture`,
        body: defensive
          ? "Stay fully equity invested, but stage entries and rotate from stretched sleeves into better risk/reward equity sleeves."
          : "The cycle read allows measured equity buying, but each add should improve diversification or quality.",
      },
    ];

    const priority =
      overweights[0]
        ? { title: "Trim first", detail: `${overweights[0].target.label} is most overweight` }
        : underweights[0]
          ? { title: "Add first", detail: `${underweights[0].target.label} is most underweight` }
          : topFiveWeight >= 50
            ? { title: "Diversify", detail: `Top 5 are ${pct(topFiveWeight)}` }
            : { title: "Maintain", detail: "Portfolio is near target bands" };

    return {
      score,
      stage,
      priority,
      actions,
      adds,
      trims,
      cash: {
        title: defensive ? "Equity rotate" : "Fully invested",
        detail: defensive ? "No bond/cash sleeve" : "Favor underweights",
      },
      notes: {
        posture: `The plan assumes your mandate is 100% equities at all times. The ${stage.title} cycle read changes position sizing and rotation priorities, not whether to own bonds or cash.`,
        items: [
          topFiveWeight >= 50
            ? `Top 5 concentration is ${pct(topFiveWeight)}, so new equity additions should mostly avoid adding to the largest positions.`
            : `Top 5 concentration is ${pct(topFiveWeight)}, which is not the main rebalance problem right now.`,
          trims.length ? `AI trim screen is ranking the top ${trims.length} holdings by concentration, sleeve crowding, profitability, growth durability, debt, and valuation/execution risk.` : "AI trim screen did not find enough holding-level data to rank trim candidates.",
          defensive
            ? "Howard Marks-style posture: require a larger margin of safety, but express caution through equity selection, not bonds."
            : "Howard Marks-style posture: measured offense is acceptable, but valuation still has to carry the argument.",
          nonEquity.length ? `${nonEquity.length} non-equity holding(s) appear in the portfolio and should be reviewed for equity replacement.` : "No bond/cash sleeve is being recommended by this plan.",
          "This is a decision-support queue, not automatic trading advice; use it to decide what deserves review first.",
        ],
      },
    };
  }

  function addRecommendationBody(row, defensive) {
    const base = row.target.type === "custom" && row.target.key === "Precious Metals"
      ? "Use equity-like metals exposure such as miners if you want to stay inside a 100% equity mandate."
      : row.target.type === "asset"
        ? "Use an equity proxy only; the rebalance plan is not targeting bond or cash sleeves."
        : "Add through your highest-conviction holding or a broad ETF in this sleeve.";
    return defensive ? `${base} Because sentiment is elevated, prefer staged buys.` : base;
  }

  function buildAiTrimCandidates(analysis, targetRows, defensive) {
    const sleeveRisk = new Map(
      targetRows.map((row) => [row.target.key, { highGap: row.highGap, target: row.target }])
    );

    return analysis.sorted
      .map((holding) => {
        const weight = analysis.total ? (holding.value / analysis.total) * 100 : 0;
        const profile = aiFundamentalProfile(holding);
        const sleeve = sleeveRisk.get(holding.sector);
        const factors = [];
        let score = 0;

        if (isNonEquityHolding(holding)) {
          score += 35;
          factors.push("not equity mandate");
        }

        if (/leveraged|inverse|3x|bear/i.test(`${holding.assetClass} ${holding.industry} ${holding.name}`)) {
          score += 38;
          factors.push("leveraged/decay risk");
        }

        if (profile.profitability === "unprofitable") {
          score += 30;
          factors.push("not net profitable");
        } else if (profile.profitability === "inconsistent" || profile.profitability === "recovering" || profile.profitability === "emerging") {
          score += 16;
          factors.push(`${profile.profitability} profits`);
        }

        if (profile.growth === "slowing" || profile.growth === "weak") {
          score += 22;
          factors.push("growth slowing");
        } else if (profile.growth === "cyclical" || profile.growth === "early") {
          score += 14;
          factors.push(`${profile.growth} growth`);
        }

        if (profile.debt === "high") {
          score += 22;
          factors.push("high debt");
        } else if (profile.debt === "moderate" || profile.debt === "financial") {
          score += 10;
          factors.push(profile.debt === "financial" ? "credit sensitivity" : "debt/capex watch");
        }

        if (profile.valuation === "very rich" || profile.valuation === "speculative" || profile.valuation === "leveraged") {
          score += 20;
          factors.push(profile.valuation === "leveraged" ? "trading vehicle" : "valuation risk");
        } else if (profile.valuation === "theme" || profile.valuation === "turnaround" || profile.valuation === "cycle") {
          score += 10;
          factors.push(`${profile.valuation} risk`);
        }

        if (sleeve && sleeve.highGap > 0) {
          score += 8 + sleeve.highGap * 1.2;
          factors.push(`${sleeve.target.label} overweight`);
        }

        if (weight >= 15) {
          score += 22;
          factors.push("large position");
        } else if (weight >= 10) {
          score += 14;
          factors.push("position size");
        } else if (weight >= 5) {
          score += 7;
        }

        if (defensive && /speculative|very rich|early|unprofitable|leveraged/.test(`${profile.valuation} ${profile.growth} ${profile.profitability}`)) {
          score += 8;
          factors.push("cycle caution");
        }

        if (/ETF/i.test(holding.assetClass) && !/leveraged|inverse|bear|3x/i.test(`${holding.assetClass} ${holding.industry} ${holding.name}`)) {
          score -= 18;
          factors.push("diversified ETF");
        }

        const profileFlags = profile.flags.slice(0, 3);
        const topFactors = [...new Set([...factors, ...profileFlags])].slice(0, 5);
        return {
          kind: score >= 70 ? "watch strong" : "watch",
          title: `${holding.symbol || holding.name} ${score >= 70 ? "🚨" : "🔎"}`,
          meta: `${money(holding.value)} | ${pct(weight)} | AI score ${Math.round(clamp(score, 0, 100))}`,
          body: aiTrimBody(holding, profile, topFactors),
          factors: topFactors,
          score,
        };
      })
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score);
  }

  function aiFundamentalProfile(holding) {
    const symbol = normalizeSymbol(holding.symbol);
    if (fundamentalProfiles[symbol]) return normalizeAiProfile(fundamentalProfiles[symbol]);

    const text = `${holding.symbol} ${holding.name} ${holding.sector} ${holding.industry} ${holding.assetClass}`.toLowerCase();
    const profile = {
      growth: "unknown",
      profitability: "unknown",
      debt: "unknown",
      valuation: "unknown",
      flags: [],
    };

    if (/etf|fund|trust/.test(text)) {
      profile.growth = "index";
      profile.profitability = "etf";
      profile.debt = "n/a";
      profile.valuation = /leveraged|inverse|bear|3x/.test(text) ? "leveraged" : "broad";
      profile.flags.push(profile.valuation === "leveraged" ? "leveraged ETF decay risk" : "fund-level trim only for allocation sizing");
    } else if (/spacemobile|fuelcell|clean energy|quantum|satellite|biotech|cancer|early/.test(text)) {
      profile.growth = "early";
      profile.profitability = "unprofitable";
      profile.debt = "moderate";
      profile.valuation = "speculative";
      profile.flags.push("early-stage execution risk", "profitability needs proof");
    } else if (/semiconductor|memory|data storage|communications equipment|optical|hardware|electronic/.test(text)) {
      profile.growth = "cyclical";
      profile.profitability = "recovering";
      profile.debt = "moderate";
      profile.valuation = "cycle";
      profile.flags.push("hardware cycle risk", "margins can turn quickly");
    } else if (/software|cloud|saas/.test(text)) {
      profile.growth = "solid";
      profile.profitability = "profitable";
      profile.debt = "low";
      profile.valuation = "rich";
      profile.flags.push("valuation depends on durable growth");
    } else if (/bank|finance|fintech|consumer finance/.test(text)) {
      profile.growth = "cyclical";
      profile.profitability = "profitable";
      profile.debt = "financial";
      profile.valuation = "cycle";
      profile.flags.push("credit cycle exposure");
    } else {
      profile.flags.push("limited fundamental data; review manually");
    }

    return normalizeAiProfile(profile);
  }

  function normalizeAiProfile(profile) {
    return {
      growth: profile.growth || "unknown",
      profitability: profile.profitable || profile.profitability || "unknown",
      debt: profile.debt || "unknown",
      valuation: profile.valuation || "unknown",
      flags: Array.isArray(profile.flags) ? profile.flags : [],
    };
  }

  function aiTrimBody(holding, profile, factors) {
    const business = profile.profitability === "etf"
      ? "This is an ETF/fund position, so the trim question is mostly about mandate fit and sizing rather than company fundamentals."
      : `AI quality screen sees ${profile.growth} growth, ${profile.profitability} profitability, ${profile.debt} debt/capital intensity, and ${profile.valuation} valuation risk.`;
    return `${business} Review before adding more; trim first if the thesis no longer offsets: ${factors.join(", ")}.`;
  }

  function isEquityMandateTarget(target) {
    return !["Fixed Income", "Cash"].includes(target.key);
  }

  function isNonEquityHolding(holding) {
    const text = `${holding.assetClass} ${holding.sector} ${holding.industry} ${holding.symbol} ${holding.name}`.toLowerCase();
    if (/cash|money market|sweep|treasury|bond|fixed income/.test(text)) return true;
    return false;
  }

  function renderRebalanceItems(items, emptyMessage) {
    if (!items.length) {
      return `<article class="rebalance-item empty"><strong>${escapeHtml(emptyMessage)}</strong></article>`;
    }
    return items
      .map(
        (item) => `
        <article class="rebalance-item ${item.kind}">
          <div class="rebalance-item-head">
            <strong>${escapeHtml(item.title)}</strong>
            <span>${escapeHtml(item.meta)}</span>
          </div>
          ${item.factors ? `<div class="factor-tags">${item.factors.map((factor) => `<span>${escapeHtml(factor)}</span>`).join("")}</div>` : ""}
          <p>${escapeHtml(item.body)}</p>
        </article>
      `
      )
      .join("");
  }

  function renderMarket() {
    const market = state.market;
    const cards = [
      {
        title: "NAAIM exposure",
        value: `${num(market.naaim.value)}%`,
        detail: `${market.naaim.date} | active manager equity exposure`,
        reading: naaimReading(market.naaim.value),
        source: market.naaim.source,
      },
      {
        title: "COT S&P 500 leveraged funds",
        value: `${num(market.cftcSpx.value)}% OI`,
        detail: `${market.cftcSpx.date} | net long minus short`,
        reading: cotReading(market.cftcSpx.value, "S&P 500"),
        source: market.cftcSpx.source,
      },
      {
        title: "COT Nasdaq leveraged funds",
        value: `${num(market.cftcNasdaq.value)}% OI`,
        detail: `${market.cftcNasdaq.date} | net long minus short`,
        reading: cotReading(market.cftcNasdaq.value, "Nasdaq"),
        source: market.cftcNasdaq.source,
      },
      {
        title: "Prime brokerage net exposure",
        value: `${num(market.primeExposure.value)}%`,
        detail: `${market.primeExposure.date} | editable paid-feed slot`,
        reading: primeExposureReading(market.primeExposure.value),
        source: "",
      },
      {
        title: "CTA equity allocation",
        value: `${num(market.cta.value)}%`,
        detail: `${market.cta.date} | systematic trend proxy`,
        reading: ctaReading(market.cta.value),
        source: "",
      },
    ];

    $("#market-metric-grid").innerHTML = cards
      .map(
        (card) => `
        <article class="metric-card">
          <span>${escapeHtml(card.title)}</span>
          <strong>${escapeHtml(card.value)}</strong>
          <small>${escapeHtml(card.detail)}</small>
          <p class="metric-reading"><b>Reading:</b> ${escapeHtml(card.reading)}</p>
          ${card.source ? `<a href="${card.source}" target="_blank" rel="noreferrer">Source</a>` : "<small>Manual update</small>"}
        </article>
      `
      )
      .join("");

    $("#market-updated").textContent = market.updated || "Manual inputs";
    renderRotationBoard();
    renderInstitutionalRead();
  }

  function naaimReading(value) {
    const exposure = Number(value) || 0;
    if (exposure >= 90) return "Active managers are heavily invested, so upside can continue but dry powder is thin.";
    if (exposure >= 70) return "Risk appetite is high but not maxed out; be selective with new buys and keep some cash ready.";
    if (exposure >= 45) return "Managers are moderately exposed, which points to a balanced rather than euphoric market.";
    return "Managers are defensive; pessimism may already be priced into parts of the market.";
  }

  function cotReading(value, marketName) {
    const net = Number(value) || 0;
    if (net <= -20) return `Leveraged funds are meaningfully net short ${marketName} futures; that can create short-squeeze fuel if price holds up.`;
    if (net < -5) return `Leveraged funds are net short ${marketName} futures, so positioning is cautious rather than crowded long.`;
    if (net <= 5) return `${marketName} futures positioning is close to neutral; the signal is not strongly directional.`;
    if (net < 20) return `Leveraged funds are modestly net long ${marketName} futures, showing pro-risk positioning.`;
    return `Leveraged funds are crowded long ${marketName} futures, which raises reversal risk if momentum breaks.`;
  }

  function primeExposureReading(value) {
    const exposure = Number(value) || 0;
    if (exposure >= 70) return "Hedge funds look aggressively net long; upside is crowded and drawdowns can move fast.";
    if (exposure >= 50) return "Hedge funds are directionally long but not extreme; positioning supports risk assets.";
    if (exposure >= 30) return "Net exposure is muted, suggesting funds are cautious or hedged.";
    return "Prime-broker exposure is defensive, which can leave room for forced buying if markets improve.";
  }

  function ctaReading(value) {
    const exposure = Number(value) || 0;
    if (exposure >= 80) return "Trend followers are very long; the market has mechanical support but is vulnerable to trend-break selling.";
    if (exposure >= 60) return "Systematic funds are meaningfully long, so momentum is a tailwind while price trends hold.";
    if (exposure >= 40) return "CTA exposure is balanced, so systematic flows are not a major push either way.";
    return "CTAs are light on equities, leaving potential buying power if trends strengthen.";
  }

  function renderRotationBoard() {
    const scores = state.market.rotationScores;
    const rows = [
      { key: "semiconductors", label: "⚡ Semiconductors", value: scores.semiconductors, detail: "AI compute, memory, equipment, and capex momentum", className: "semiconductors", action: "Crowded, trim position sizing" },
      { key: "software", label: "💻 Software", value: scores.software, detail: "Quality growth, margins, recurring revenue, AI monetization", className: "software", action: "Selective adds only" },
      { key: "aiInfrastructure", label: "🏗️ AI infrastructure", value: scores.aiInfrastructure, detail: "Power, data centers, networking, cooling, grid bottlenecks", className: "infrastructure", action: "Prefer picks-and-shovels" },
      { key: "energy", label: "🛢️ Energy", value: scores.energy, detail: "Oil shock hedges, cash returns, inflation sensitivity", className: "energy", action: "Keep funded" },
      { key: "metals", label: "🥇 Gold and miners", value: scores.metals, detail: "Scarcity, policy hedge, real-rate sensitivity", className: "metals", action: "Gradual ballast" },
      { key: "industrials", label: "🏭 Industrials", value: scores.industrials, detail: "Defense, automation, electrification, reshoring spend", className: "industrials", action: "Accumulate quality" },
      { key: "banks", label: "🏦 Banks", value: scores.banks, detail: "Yield curve, credit cycle, loan growth, capital returns", className: "banks", action: "Wait for proof" },
      { key: "healthCare", label: "🧬 Health care", value: scores.healthCare, detail: "Defensive growth, policy risk, managed-care pressure", className: "health", action: "Watch for value" },
      { key: "consumer", label: "🛒 Consumer", value: scores.consumer, detail: "Discretionary demand, staples resilience, margin pressure", className: "consumer", action: "Neutral" },
      { key: "smallCaps", label: "🌱 Small caps", value: scores.smallCaps, detail: "Financing costs, breadth repair, domestic cyclicality", className: "smallcaps", action: "Need breadth confirmation" },
      { key: "utilities", label: "🔌 Utilities", value: scores.utilities, detail: "Rates, power demand, defensive income", className: "utilities", action: "Defensive watchlist" },
      { key: "reits", label: "🏢 REITs", value: scores.reits, detail: "Rate sensitivity, refinancing wall, property dispersion", className: "reits", action: "Be patient" },
      { key: "defensives", label: "🛡️ Defensives", value: scores.defensives, detail: "Staples, utilities, quality low-volatility sleeves", className: "defensive", action: "Keep as ballast" },
    ];

    $("#rotation-board").innerHTML = rows
      .map(
        (row) => `
        <div class="rotation-row">
          <div class="rotation-meta">
            <strong>${escapeHtml(row.label)} <span class="chip">${rotationLabel(row.value)}</span></strong>
            <span>${num(row.value)}/100</span>
          </div>
          <div class="rotation-track"><div class="rotation-fill ${row.className}" style="width:${clamp(row.value, 0, 100)}%"></div></div>
          <div class="rotation-note">
            <small>${escapeHtml(row.detail)}</small>
            <em>${escapeHtml(row.action)}</em>
          </div>
        </div>
      `
      )
      .join("");
  }

  async function renderWsbTrends(options = {}) {
    const list = $("#wsb-ticker-list");
    if (!list) return;
    if (!options.force && list.dataset.loaded === "true") return;

    list.dataset.loaded = "true";
    setWsbError("");
    list.innerHTML = `<article class="wsb-item empty"><strong>Scraping Reddit...</strong></article>`;
    $("#wsb-post-list").innerHTML = `<article class="wsb-item empty"><strong>Loading source posts...</strong></article>`;

    try {
      const response = await fetch("/api/wsb-trending");
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || `Reddit scrape failed: ${response.status}`);
      if (data.status !== "live") throw new Error(data.error || "Reddit did not return live data.");
      updateWsbUi(data);
    } catch (error) {
      const message = error.message || "Could not load live Reddit data.";
      setWsbError(message);
      updateWsbUi({
        fetchedAt: new Date().toISOString(),
        status: "error",
        source: "https://www.reddit.com/r/wallstreetbets/",
        error: message,
        tickers: [],
      });
      toast("WSB live Reddit data unavailable.");
    } finally {
      refreshIcons();
    }
  }

  function setWsbError(message) {
    const banner = $("#wsb-error-banner");
    if (!banner) return;
    banner.hidden = !message;
    const text = banner.querySelector("span");
    if (text && message) text.textContent = message;
  }

  function updateWsbUi(data) {
    const tickers = Array.isArray(data.tickers) ? data.tickers : [];
    const hottest = tickers[0];
    const isLive = data.status === "live";
    const totalMentions = tickers.reduce((sum, item) => sum + (Number(item.mentions) || 0), 0);
    const totalComments = tickers.reduce((sum, item) => sum + (Number(item.comments) || 0), 0);

    $("#wsb-updated").textContent = isLive ? `Live | ${formatShortDate(data.fetchedAt)}` : `Error | ${formatShortDate(data.fetchedAt)}`;
    $("#wsb-hottest").textContent = hottest ? hottest.symbol : "-";
    $("#wsb-hottest-detail").textContent = hottest ? `${hottest.mentions} mentions | ${num(hottest.comments)} comments` : "Live Reddit data unavailable";
    $("#wsb-mentions").textContent = String(totalMentions);
    $("#wsb-mentions-detail").textContent = isLive ? `${tickers.length} tickers detected` : "No dummy data shown";
    $("#wsb-attention").textContent = isLive ? (totalComments > 2500 ? "Very hot" : totalComments > 800 ? "Active" : tickers.length ? "Emerging" : "-") : "Unavailable";
    $("#wsb-attention-detail").textContent = isLive ? `${num(totalComments)} comments in matched posts` : "Refresh when Reddit is reachable";
    $("#wsb-risk").textContent = isLive ? "Live scrape" : "No live data";
    $("#wsb-risk-detail").textContent = isLive ? "Treat as sentiment only" : "No sample replacement";

    $("#wsb-ticker-list").innerHTML = tickers.length
      ? tickers.map(renderWsbTicker).join("")
      : `<article class="wsb-item empty"><strong>No live WSB ticker data loaded.</strong><p>The app is not showing dummy data. Try refreshing later.</p></article>`;

    const posts = tickers.flatMap((ticker) => (ticker.posts || []).map((post) => ({ ...post, symbol: ticker.symbol }))).slice(0, 10);
    $("#wsb-post-list").innerHTML = posts.length
      ? posts.map(renderWsbPost).join("")
      : `<article class="wsb-item empty"><strong>No live Reddit source posts available.</strong></article>`;
  }

  function renderWsbTicker(item) {
    return `
      <article class="wsb-item">
        <div class="wsb-item-head">
          <strong>$${escapeHtml(item.symbol)}</strong>
          <span>${escapeHtml(item.sentiment || "emerging")}</span>
        </div>
        <div class="signal-meter" aria-hidden="true">
          <div style="width:${clamp((Number(item.mentions) || 0) * 12, 6, 100)}%"></div>
        </div>
        <p>${num(item.mentions)} mentions, ${num(item.comments)} comments, ${num(item.score)} Reddit score.</p>
      </article>
    `;
  }

  function renderWsbPost(post) {
    return `
      <article class="wsb-item">
        <div class="wsb-item-head">
          <strong>$${escapeHtml(post.symbol)}</strong>
          <span>${num(post.comments)} comments</span>
        </div>
        <a href="${escapeHtml(post.url)}" target="_blank" rel="noreferrer">${escapeHtml(post.title)}</a>
      </article>
    `;
  }

  function renderInstitutionalRead() {
    const market = state.market;
    const equityExposure = market.naaim.value;
    const spx = market.cftcSpx.value;
    const ndx = market.cftcNasdaq.value;
    const cta = market.cta.value;
    const techCrowding = Math.max(market.rotationScores.tech || 0, market.rotationScores.semiconductors || 0, market.rotationScores.aiInfrastructure || 0);
    const metals = market.rotationScores.metals;
    const software = market.rotationScores.software;
    const semis = market.rotationScores.semiconductors;

    const exposureLine =
      equityExposure > 85
        ? "Active-manager equity exposure is high, so the market has less dry powder from that cohort."
        : equityExposure < 45
          ? "Active-manager equity exposure is muted, which can create fuel if price action improves."
          : "Active-manager equity exposure is constructive without being maxed out.";

    const futuresLine =
      spx < 0 && ndx < 0
        ? "Leveraged funds are net short index futures in the tracked contracts, which can cushion downside or create squeeze fuel."
        : spx > 0 && ndx > 0
          ? "Leveraged funds are net long the tracked equity-index futures, a sign that positioning is leaning with the tape."
          : "Leveraged-fund futures positioning is mixed, so the signal is not one-way.";

    const rotationLine =
      techCrowding > 70
        ? `Technology leadership is split but crowded: semiconductors score ${num(semis)}/100 and software scores ${num(software)}/100. Let position size, not enthusiasm, decide how much room it gets.`
        : "Technology crowding is not flashing the loudest warning in the current scorecard.";

    const metalsLine =
      metals > 55
        ? "Metals are gaining enough rotation support to deserve a deliberate allocation check."
        : "Metals are not yet showing a strong institutional rotation score, but they may still serve portfolio-balance goals.";

    $("#institutional-readout").innerHTML = `
      <p>${exposureLine} ${futuresLine}</p>
      <ul>
        <li>CTA proxy: ${num(cta)}%, which implies ${cta > 65 ? "mechanical equity demand is supportive but vulnerable to trend breaks" : "systematic demand is not fully extended"}.</li>
        <li>${rotationLine}</li>
        <li>${metalsLine}</li>
      </ul>
    `;
  }

  async function refreshMarketSources(options = {}) {
    const button = options.onlyNaaim ? $("#refresh-sentiment") : $("#refresh-market");
    if (button) button.disabled = true;
    try {
      const endpoint = options.onlyNaaim ? "/api/sentiment-sources" : "/api/market-sources";
      const response = await fetch(endpoint, { cache: "no-store" });
      if (!response.ok) throw new Error(`${response.status} ${response.statusText}`);
      const data = await response.json();

      const naaim = data.naaim || (data.value !== undefined ? data : null);
      const fearGreed = data.fearGreed || null;
      const vix = data.vix || null;
      const components = (fearGreed && fearGreed.components) || {};
      if (naaim && Number.isFinite(Number(naaim.value))) {
        state.signals.naaim = Number(naaim.value);
        state.signalMeta.naaim = {
          valueLabel: `${fixed(naaim.value, 2)}%`,
          rating: Number(naaim.value) >= 80 ? "high exposure" : Number(naaim.value) >= 55 ? "constructive" : "defensive",
          date: naaim.date || "Latest available",
          source: "NAAIM",
          cadence: "Weekly",
        };
        state.market.naaim = {
          value: Number(naaim.value),
          date: naaim.date,
          source: naaim.source,
        };
      }
      if (fearGreed && Number.isFinite(Number(fearGreed.value))) {
        state.signals.fearGreed = Number(fearGreed.value);
        state.signalMeta.fearGreed = {
          valueLabel: fixed(fearGreed.value, 1),
          rating: fearGreed.rating || fearGreedLabel(fearGreed.value),
          date: fearGreed.date || "Latest available",
          source: "CNN Fear & Greed",
          cadence: "Daily",
        };
      }
      applyComponentSignal("putCall", components.putCallOptions);
      applyComponentSignal("creditSpread", components.junkBondDemand);
      applyComponentSignal("breadth", components.stockBreadth);
      applyComponentSignal("trend", components.marketMomentum);
      applyComponentSignal("safeHaven", components.safeHavenDemand);

      if (vix && Number.isFinite(Number(vix.value))) {
        const vixComponent = components.marketVolatility || {};
        state.signals.vix = Number(vix.value);
        state.signalMeta.vix = {
          valueLabel: fixed(vix.value, 2),
          rating: vixComponent.rating || "latest Cboe print",
          date: vix.date || vixComponent.date || "Latest available",
          source: "Cboe",
          cadence: "Market daily",
          score: Number.isFinite(Number(vixComponent.score)) ? Number(vixComponent.score) : undefined,
        };
      }
      if (naaim || fearGreed) {
        state.sentimentSource = [
          naaim ? `NAAIM ${naaim.date}` : "",
          fearGreed ? `Fear & Greed ${fearGreed.date || fearGreed.rating || "live"}` : "",
          vix ? `VIX ${vix.date || "latest"}` : "",
        ]
          .filter(Boolean)
          .join(" | ");
      }

      if (!options.onlyNaaim && data.cftc && Array.isArray(data.cftc.markets)) {
        const spx = data.cftc.markets.find((market) => /S&P/i.test(market.label || market.market));
        const ndx = data.cftc.markets.find((market) => /Nasdaq/i.test(market.label || market.market));
        if (spx) {
          state.market.cftcSpx = {
            value: Number(spx.leveragedNetPctOpenInterest || 0),
            date: data.cftc.reportDate,
            source: data.cftc.source,
            status: spx.status,
          };
        }
        if (ndx) {
          state.market.cftcNasdaq = {
            value: Number(ndx.leveragedNetPctOpenInterest || 0),
            date: data.cftc.reportDate,
            source: data.cftc.source,
            status: ndx.status,
          };
        }
        state.market.updated = new Date(data.fetchedAt || Date.now()).toLocaleString();
      }

      saveState();
      renderSentiment();
      renderMarket();
      if (!options.silent) toast(options.onlyNaaim ? "Sentiment refreshed." : "Official feeds refreshed.");
    } catch (error) {
      if (!options.silent) toast("Live refresh failed. Start the local server or use manual inputs.");
    } finally {
      if (button) button.disabled = false;
    }
  }

  function applyComponentSignal(key, component) {
    if (!component || !Number.isFinite(Number(component.score))) return;
    state.signals[key] = Number(component.score);
    state.signalMeta[key] = {
      valueLabel: `${fixed(component.score, 1)}/100`,
      rating: component.rating || signalRating(component.score),
      date: component.date || "Latest available",
      source: "CNN Fear & Greed",
      cadence: "Daily",
    };
  }

  function openMarketDialog() {
    $("#metric-naaim").value = state.market.naaim.value;
    $("#metric-spx-cot").value = state.market.cftcSpx.value;
    $("#metric-ndx-cot").value = state.market.cftcNasdaq.value;
    $("#metric-prime").value = state.market.primeExposure.value;
    $("#metric-cta").value = state.market.cta.value;
    $("#metric-semis").value = state.market.rotationScores.semiconductors;
    $("#metric-software").value = state.market.rotationScores.software;
    $("#metric-ai-infrastructure").value = state.market.rotationScores.aiInfrastructure;
    $("#metric-energy").value = state.market.rotationScores.energy;
    $("#metric-metals").value = state.market.rotationScores.metals;
    $("#metric-banks").value = state.market.rotationScores.banks;
    $("#metric-health-care").value = state.market.rotationScores.healthCare;
    $("#metric-industrials").value = state.market.rotationScores.industrials;
    $("#metric-utilities").value = state.market.rotationScores.utilities;
    $("#metric-reits").value = state.market.rotationScores.reits;
    $("#metric-consumer").value = state.market.rotationScores.consumer;
    $("#metric-small-caps").value = state.market.rotationScores.smallCaps;
    $("#metric-defensives").value = state.market.rotationScores.defensives;
    $("#market-dialog").showModal();
  }

  function closeMarketDialog() {
    $("#market-dialog").close();
  }

  function saveMarketFromDialog(event) {
    event.preventDefault();
    state.market.naaim.value = toNumber($("#metric-naaim").value);
    state.market.cftcSpx.value = toNumber($("#metric-spx-cot").value);
    state.market.cftcNasdaq.value = toNumber($("#metric-ndx-cot").value);
    state.market.primeExposure.value = toNumber($("#metric-prime").value);
    state.market.cta.value = toNumber($("#metric-cta").value);
    state.market.rotationScores.semiconductors = clamp(toNumber($("#metric-semis").value), 0, 100);
    state.market.rotationScores.software = clamp(toNumber($("#metric-software").value), 0, 100);
    state.market.rotationScores.aiInfrastructure = clamp(toNumber($("#metric-ai-infrastructure").value), 0, 100);
    state.market.rotationScores.energy = clamp(toNumber($("#metric-energy").value), 0, 100);
    state.market.rotationScores.metals = clamp(toNumber($("#metric-metals").value), 0, 100);
    state.market.rotationScores.banks = clamp(toNumber($("#metric-banks").value), 0, 100);
    state.market.rotationScores.healthCare = clamp(toNumber($("#metric-health-care").value), 0, 100);
    state.market.rotationScores.industrials = clamp(toNumber($("#metric-industrials").value), 0, 100);
    state.market.rotationScores.utilities = clamp(toNumber($("#metric-utilities").value), 0, 100);
    state.market.rotationScores.reits = clamp(toNumber($("#metric-reits").value), 0, 100);
    state.market.rotationScores.consumer = clamp(toNumber($("#metric-consumer").value), 0, 100);
    state.market.rotationScores.smallCaps = clamp(toNumber($("#metric-small-caps").value), 0, 100);
    state.market.rotationScores.defensives = clamp(toNumber($("#metric-defensives").value), 0, 100);
    state.market.updated = "Manual inputs";
    saveState();
    closeMarketDialog();
    renderSentiment();
    renderMarket();
    toast("Market inputs saved.");
  }

  function downloadSampleCsv() {
    const headers = ["Ticker", "Name", "Shares", "Price", "Market Value", "Sector", "Industry", "Asset Class", "Country", "Account"];
    const lines = [
      headers.join(","),
      ...sampleHoldings.map((holding) =>
        [
          holding.symbol,
          holding.name,
          holding.quantity,
          holding.price,
          holding.value,
          holding.sector,
          holding.industry,
          holding.assetClass,
          holding.country,
          holding.account,
        ]
          .map(csvCell)
          .join(",")
      ),
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "portfolio-balance-sample.csv";
    link.click();
    URL.revokeObjectURL(link.href);
  }

  function makeHolding(input) {
    const symbol = clean(input.symbol).toUpperCase();
    const lookup = securityLookup[symbol] || [];
    const quantity = toNumber(input.quantity);
    const price = toNumber(input.price);
    const explicitValue = normalizedImportValue(input, quantity, price);
    const value = explicitValue || quantity * price;
    const inferred = inferHolding(symbol, input, lookup);
    const importedAssetClass = assetClassFromBrokerType(`${input.assetClass || ""} ${input.name || ""}`) || clean(input.assetClass);
    const classified = classifyHoldingIndustry({ ...input, symbol, assetClass: importedAssetClass });

    return {
      id: input.id || uid(),
      symbol,
      name: clean(input.name) || inferred.name || symbol || "Unknown holding",
      quantity,
      price,
      value,
      nativeValue: toNumber(input.value) || quantity * price,
      valueCurrency: clean(input.valueCurrency).toUpperCase() || "CAD",
      displayCurrency: "CAD",
      sector: clean(input.sector) || inferred.sector || classified.sector,
      industry: clean(input.industry) || inferred.industry || classified.industry,
      assetClass: lookup[3] || importedAssetClass || inferred.assetClass,
      country: clean(input.country) || inferred.country || classified.country || countryFromExchange(input) || "Unknown",
      exchange: clean(input.exchange),
      mic: clean(input.mic),
      account: clean(input.account) || "Unassigned",
    };
  }

  function normalizedImportValue(input, quantity, price) {
    const nativeValue = toNumber(input.value);
    const currency = clean(input.valueCurrency).toUpperCase();
    const exchangeRate = Number(input.exchangeRate) || estimatedExchangeRate(input);
    const shouldConvertToCad = currency === "USD" && exchangeRate > 1;
    const reportedValue = nativeValue || quantity * price;
    return shouldConvertToCad ? reportedValue * exchangeRate : reportedValue;
  }

  function estimatedExchangeRate(input) {
    const bookCad = toNumber(input.bookValueCad);
    const bookMarket = toNumber(input.bookValueMarket);
    if (bookCad > 0 && bookMarket > 0) return bookCad / bookMarket;
    return DEFAULT_USD_CAD;
  }

  function inferHolding(symbol, input, lookup) {
    const raw = `${symbol} ${input.name || ""} ${input.assetClass || ""} ${input.exchange || ""} ${input.mic || ""}`.toLowerCase();
    const importedAssetClass = clean(input.assetClass);
    const classified = classifyHoldingIndustry({ ...input, symbol });
    const exchangeCountry = countryFromExchange(input);
    const byLookup = {
      name: lookup[0],
      sector: lookup[1],
      industry: lookup[2],
      assetClass: lookup[3],
      country: lookup[4],
    };

    if (/cash|money market|sweep/.test(raw)) {
      return { name: byLookup.name || clean(input.name), sector: "Cash", industry: "Cash", assetClass: "Cash", country: exchangeCountry || "Canada" };
    }
    if (/bond|treasury|fixed|tlt|bnd|agg|ief|shy/.test(raw)) {
      return { name: byLookup.name || clean(input.name), sector: "Fixed Income", industry: byLookup.industry || "Bonds", assetClass: byLookup.assetClass || "Bond", country: byLookup.country || exchangeCountry || "United States" };
    }
    if (/gold|silver|precious|gld|iau|slv|gdx|nem/.test(raw)) {
      return { name: byLookup.name || clean(input.name), sector: "Precious Metals", industry: byLookup.industry || "Metals", assetClass: byLookup.assetClass || "Commodity", country: byLookup.country || exchangeCountry || "United States" };
    }

    return {
      name: byLookup.name || clean(input.name),
      sector: byLookup.sector || classified.sector || "Unclassified",
      industry: byLookup.industry || classified.industry || "Needs classification",
      assetClass: byLookup.assetClass || assetClassFromBrokerType(importedAssetClass) || "Equity",
      country: byLookup.country || classified.country || exchangeCountry || "Unknown",
    };
  }

  function enrichHoldingClassification(holding) {
    const classified = classifyHoldingIndustry(holding);
    const sectorMissing = !holding.sector || holding.sector === "Unclassified";
    const industryMissing = !holding.industry || holding.industry === "Needs classification";
    return {
      ...holding,
      sector: sectorMissing ? classified.sector || holding.sector || "Unclassified" : holding.sector,
      industry: industryMissing ? classified.industry || holding.industry || "Needs classification" : holding.industry,
      assetClass: holding.assetClass || classified.assetClass || "Equity",
      country: !holding.country || holding.country === "Unknown" ? classified.country || countryFromExchange(holding) || holding.country || "Unknown" : holding.country,
    };
  }

  function classifyHoldingIndustry(input) {
    const symbol = clean(input.symbol).toUpperCase();
    const lookup = securityLookup[symbol] || securityLookup[symbol.replace(/\s.+$/, "")] || [];
    if (lookup.length) {
      return { name: lookup[0], sector: lookup[1], industry: lookup[2], assetClass: lookup[3], country: lookup[4] };
    }

    const exchangeCountry = countryFromExchange(input);
    const text = normalizeClassifierText(`${symbol} ${input.name || ""} ${input.assetClass || ""} ${input.sector || ""} ${input.industry || ""} ${input.exchange || ""} ${input.mic || ""}`);
    let best = { score: 0, sector: "", industry: "" };
    industryClassifierRules.forEach((rule) => {
      const score = rule.terms.reduce((sum, term) => {
        const normalizedTerm = normalizeClassifierText(term);
        return text.includes(normalizedTerm) ? sum + Math.max(2, normalizedTerm.length / 6) : sum;
      }, 0);
      if (score > best.score) best = { score, sector: rule.sector, industry: rule.industry };
    });

    if (best.score) {
      return {
        sector: best.sector,
        industry: best.industry,
        assetClass: assetClassFromBrokerType(`${input.assetClass || ""} ${input.name || ""}`),
        country: exchangeCountry,
      };
    }

    if (/option|call|put|\d{6}[cp]\d+/i.test(text)) {
      return { sector: "Derivatives", industry: "Options", assetClass: "Option", country: exchangeCountry };
    }

    return { sector: "", industry: "", assetClass: assetClassFromBrokerType(`${input.assetClass || ""} ${input.name || ""}`), country: exchangeCountry };
  }

  function normalizeClassifierText(value) {
    return clean(value).toLowerCase().replace(/[_\-/.]+/g, " ").replace(/\s+/g, " ").trim();
  }

  function countryFromExchange(input) {
    const parts = [
      input && input.exchange,
      input && input.mic,
      input && input.market,
      input && input.exchangeCode,
    ].map(clean).filter(Boolean);
    if (!parts.length) return "";

    const exchangeText = parts.join(" ").toUpperCase();
    for (const [country, needles] of Object.entries(exchangeCountryMap)) {
      if (needles.some((needle) => exchangeText.split(/\s+/).includes(needle) || exchangeText.includes(needle))) {
        return country;
      }
    }
    return "";
  }

  function assetClassFromBrokerType(value) {
    const text = clean(value).toLowerCase();
    if (!text) return "";
    if (/exchange_traded_fund|etf|fund|trust/.test(text)) return "Equity ETF";
    if (/equity|equities|stock|share/.test(text)) return "Equity";
    if (/cash|money market/.test(text)) return "Cash";
    if (/bond|fixed|treasury/.test(text)) return "Bond";
    return clean(value);
  }

  function loadState() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
      if (!saved || !Array.isArray(saved.holdings)) return structuredClone(defaultState);
      const loaded = {
        ...structuredClone(defaultState),
        ...saved,
        targets: normalizeMandateTargets(Array.isArray(saved.targets) && saved.targets.length ? saved.targets : defaultTargets),
        market: {
          ...structuredClone(defaultState.market),
          ...(saved.market || {}),
          rotationScores: {
            ...defaultState.market.rotationScores,
            ...((saved.market && saved.market.rotationScores) || {}),
          },
        },
        signals: { ...defaultState.signals, ...(saved.signals || {}) },
        signalMeta: {
          ...structuredClone(defaultState.signalMeta),
          ...(saved.signalMeta || {}),
        },
      };
      if (isBrokenPlaceholderImport(loaded.holdings)) return structuredClone(defaultState);
      if (Number(loaded.signals.vix) === 16.8) loaded.signals.vix = 18.06;
      if (Number(loaded.signals.putCall) < 5) loaded.signals.putCall = defaultState.signals.putCall;
      if (Number(loaded.signals.creditSpread) < 10) loaded.signals.creditSpread = defaultState.signals.creditSpread;
      if (!Number.isFinite(Number(loaded.signals.safeHaven))) loaded.signals.safeHaven = defaultState.signals.safeHaven;
      if (!String(loaded.sentimentSource || "").includes("Fear & Greed")) {
        loaded.sentimentSource = `${loaded.sentimentSource || "Manual inputs"} | Fear & Greed manual`;
      }
      if (String(loaded.sentimentSource || "").includes("NAAIM undefined")) {
        loaded.sentimentSource = "NAAIM 05/13/2026 | Fear & Greed manual";
      }
      return loaded;
    } catch (error) {
      return structuredClone(defaultState);
    }
  }

  function isBrokenPlaceholderImport(holdings) {
    return (
      Array.isArray(holdings) &&
      holdings.length > 5 &&
      holdings.every((holding) => !clean(holding.symbol) && clean(holding.name) === "Unknown holding" && !toNumber(holding.value))
    );
  }

  function normalizeMandateTargets(targets) {
    const equityTargets = (targets || []).filter(isEquityMandateTarget);
    const merged = defaultTargets.map((defaultTarget) => ({
      ...defaultTarget,
      ...(equityTargets.find((target) => target.key === defaultTarget.key && target.type === defaultTarget.type) || {}),
    }));
    equityTargets.forEach((target) => {
      if (!merged.some((item) => item.key === target.key && item.type === target.type)) merged.push(target);
    });
    return merged;
  }

  function saveState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function refreshIcons() {
    if (window.lucide) window.lucide.createIcons();
  }

  function $(selector) {
    return document.querySelector(selector);
  }

  function uid() {
    if (window.crypto && window.crypto.randomUUID) return window.crypto.randomUUID();
    return `id-${Date.now()}-${Math.random().toString(16).slice(2)}`;
  }

  function clean(value) {
    return value === undefined || value === null ? "" : String(value).trim();
  }

  function normalizeKey(value) {
    return clean(value).toLowerCase().replace(/[^a-z0-9]/g, "");
  }

  function toNumber(value) {
    if (typeof value === "number") return Number.isFinite(value) ? value : 0;
    const text = clean(value);
    if (!text) return 0;
    const negative = /^\(.*\)$/.test(text);
    const parsed = Number(text.replace(/[$,%\s,()]/g, ""));
    if (!Number.isFinite(parsed)) return 0;
    return negative ? -parsed : parsed;
  }

  function money(value) {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(value || 0);
  }

  function pct(value) {
    return `${num(value)}%`;
  }

  function num(value) {
    const number = Number(value) || 0;
    return number.toLocaleString("en-US", { maximumFractionDigits: Math.abs(number) < 10 ? 1 : 0 });
  }

  function fixed(value, digits) {
    return (Number(value) || 0).toLocaleString("en-US", {
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    });
  }

  function formatShortDate(value) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "latest";
    return date.toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
  }

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, Number(value) || 0));
  }

  function normalize(value, min, max) {
    return clamp(((Number(value) - min) / (max - min)) * 100, 0, 100);
  }

  function csvCell(value) {
    const text = clean(value);
    return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
  }

  function escapeHtml(value) {
    return clean(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function logoInitials(value) {
    return (clean(value) || "?").slice(0, 3).toUpperCase();
  }

  function companyLogoUrl(symbol) {
    const normalized = clean(symbol)
      .toUpperCase()
      .replace(/\s+/g, "")
      .replace(/[^A-Z0-9.\-]/g, "");
    if (!normalized) return "";
    return `https://financialmodelingprep.com/image-stock/${encodeURIComponent(normalized)}.png`;
  }

  function normalizeSymbol(symbol) {
    return clean(symbol)
      .toUpperCase()
      .replace(/\s+/g, "")
      .replace(/[^A-Z0-9.\-]/g, "");
  }

  function breakdownLabel(field) {
    if (field === "sector") return "Sector";
    if (field === "industry") return "Industry";
    if (field === "assetClass") return "Asset";
    if (field === "country") return "Region";
    return "Mix";
  }

  function signalScore(key, kind) {
    const value = Number(state.signals[key]);
    const metaScore = state.signalMeta && state.signalMeta[key] && Number(state.signalMeta[key].score);
    if (Number.isFinite(metaScore)) return clamp(metaScore, 0, 100);
    if (kind === "exposure") return normalize(value, 25, 105);
    if (kind === "vix") return 100 - normalize(value, 12, 35);
    return clamp(value, 0, 100);
  }

  function defaultSignalValueLabel(key, kind) {
    const value = Number(state.signals[key]) || 0;
    if (kind === "exposure") return `${fixed(value, 2)}%`;
    if (kind === "vix") return fixed(value, 2);
    return `${fixed(value, 1)}/100`;
  }

  function signalRating(score) {
    if (score < 25) return "extreme fear";
    if (score < 45) return "fear";
    if (score < 55) return "neutral";
    if (score < 75) return "greed";
    return "extreme greed";
  }

  function topFiveConcentrationRead(weight) {
    if (weight >= 65) return "Very concentrated";
    if (weight >= 50) return "Concentration watch";
    if (weight >= 35) return "Moderate concentration";
    if (weight > 0) return "Well distributed";
    return "No holdings yet";
  }

  function rotationLabel(value) {
    if (value >= 75) return "Crowded";
    if (value >= 58) return "Rotating in";
    if (value >= 42) return "Neutral";
    return "Light";
  }

  function fearGreedLabel(value) {
    if (value < 25) return "extreme fear";
    if (value < 45) return "fear";
    if (value < 55) return "neutral";
    if (value < 75) return "greed";
    return "extreme greed";
  }

  function toast(message) {
    const element = $("#toast");
    element.textContent = message;
    element.classList.add("show");
    window.clearTimeout(toast.timer);
    toast.timer = window.setTimeout(() => element.classList.remove("show"), 3200);
  }
})();
