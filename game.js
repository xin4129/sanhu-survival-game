(() => {
  'use strict';

  // ==================== CONFIG & DATA ====================
  const INITIAL_CASH = 100000;
  const TARGET_ASSETS = 1000000;
  const MAX_DAYS = 30;
  const EXPENSE_INTERVAL_DAYS = 3;
  const EXPENSE_AMOUNT = 2500;
  const TICKS_PER_DAY = 110; // ~50s per day at 1x
  const TICKS_PER_CANDLE = 6;
  const BASE_TICK_MS = 450;
  const COMMISSION_RATE = 0.0003;
  const STAMP_TAX_RATE = 0.0005;

  const STOCK_DEFS = [
    {
      id: '300888',
      name: '算力先锋',
      sector: 'AI科技',
      tag: 'AI科技 · ±20%',
      initPrice: 48.50,
      limitPct: 0.20,
      vol: 0.016,
      drift: 0.0004,
    },
    {
      id: '600519',
      name: '神州茅台',
      sector: '白酒消费',
      tag: '白马蓝筹 · ±10%',
      initPrice: 168.00,
      limitPct: 0.10,
      vol: 0.006,
      drift: 0.0002,
    },
    {
      id: '300750',
      name: '绿能电池',
      sector: '新能源',
      tag: '赛道龙头 · ±20%',
      initPrice: 82.40,
      limitPct: 0.20,
      vol: 0.012,
      drift: 0.0002,
    },
    {
      id: '000666',
      name: 'ST翻身',
      sector: '重组概念',
      tag: '高危妖股 · ±5%',
      initPrice: 6.80,
      limitPct: 0.05,
      vol: 0.022,
      drift: -0.0001,
    },
    {
      id: '601919',
      name: '红海航运',
      sector: '周期航运',
      tag: '强周期 · ±10%',
      initPrice: 15.20,
      limitPct: 0.10,
      vol: 0.011,
      drift: 0.0001,
    },
    {
      id: '688981',
      name: '中芯半导体',
      sector: '半导体',
      tag: '科创芯片 · ±20%',
      initPrice: 92.60,
      limitPct: 0.20,
      vol: 0.015,
      drift: 0.0003,
    },
    {
      id: '300059',
      name: '东方券商',
      sector: '证券金融',
      tag: '牛市旗手 · ±20%',
      initPrice: 24.80,
      limitPct: 0.20,
      vol: 0.014,
      drift: 0.0002,
    },
    {
      id: '600036',
      name: '招商银行',
      sector: '大金融',
      tag: '高股息银行 · ±10%',
      initPrice: 36.40,
      limitPct: 0.10,
      vol: 0.005,
      drift: 0.0002,
    },
    {
      id: '600276',
      name: '恒瑞医药',
      sector: '创新药',
      tag: '医药白马 · ±10%',
      initPrice: 44.10,
      limitPct: 0.10,
      vol: 0.009,
      drift: 0.0001,
    },
    {
      id: '601899',
      name: '紫金矿业',
      sector: '黄金有色',
      tag: '避险资源 · ±10%',
      initPrice: 18.90,
      limitPct: 0.10,
      vol: 0.010,
      drift: 0.0002,
    },
  ];

  const NEWS_EVENTS = [
    { text: '重磅利好！国家出台算力基建千亿补贴，AI板块全线沸腾！', sector: 'AI科技', impact: 0.014, duration: 12, sentiment: 15, type: 'bull' },
    { text: '某海外大模型发布新一代芯片，算力需求暴增！', sector: 'AI科技', impact: 0.010, duration: 10, sentiment: 10, type: 'bull' },
    { text: '监管层提示AI概念炒作过热风险，部分游资高位兑现！', sector: 'AI科技', impact: -0.013, duration: 10, sentiment: -12, type: 'bear' },
    { text: '高端白酒批价稳步回升，机构资金大举回流白马股！', sector: '白酒消费', impact: 0.008, duration: 12, sentiment: 8, type: 'bull' },
    { text: '消费数据不及预期，白酒板块承压回调。', sector: '白酒消费', impact: -0.007, duration: 10, sentiment: -8, type: 'bear' },
    { text: '固态电池技术取得重大突破，新能源产业链集体拉升！', sector: '新能源', impact: 0.012, duration: 11, sentiment: 12, type: 'bull' },
    { text: '欧盟加征电动车关税消息落地，锂电板块短线跳水！', sector: '新能源', impact: -0.012, duration: 10, sentiment: -12, type: 'bear' },
    { text: '传闻某神秘游资大佬重仓点火ST翻身，资金疯狂抢筹！', sector: '重组概念', impact: 0.018, duration: 9, sentiment: 6, type: 'bull' },
    { text: 'ST翻身发布业绩预亏及退市风险提示公告，恐慌盘涌出！', sector: '重组概念', impact: -0.020, duration: 10, sentiment: -10, type: 'bear' },
    { text: '国际航运运价指数暴涨25%，航运股迎业绩爆发预期！', sector: '周期航运', impact: 0.013, duration: 11, sentiment: 10, type: 'bull' },
    { text: '全球贸易增速放缓，航运运价全线回落。', sector: '周期航运', impact: -0.010, duration: 10, sentiment: -9, type: 'bear' },
    { text: '央行宣布降准0.5个百分点，释放长期流动性约1万亿！', sector: 'ALL', impact: 0.008, duration: 14, sentiment: 25, type: 'bull' },
    { text: '外围市场突发暴跌，北向资金早盘大幅净流出！', sector: 'ALL', impact: -0.009, duration: 12, sentiment: -25, type: 'bear' },
    { text: '神秘国家队出手护盘，权重股尾盘异动拉升！', sector: 'ALL', impact: 0.007, duration: 10, sentiment: 18, type: 'bull' },
    { text: '国产光刻机关键技术迎突破，半导体产业链掀涨停潮！', sector: '半导体', impact: 0.015, duration: 12, sentiment: 14, type: 'bull' },
    { text: '海外限制半导体设备出口升级，芯片板块短线承压！', sector: '半导体', impact: -0.013, duration: 10, sentiment: -12, type: 'bear' },
    { text: '两市成交额突破2万亿！券商板块作为牛市旗手暴力拉升！', sector: '证券金融', impact: 0.014, duration: 11, sentiment: 18, type: 'bull' },
    { text: '监管规范两融业务杠杆，券商板块冲高回落。', sector: '证券金融', impact: -0.011, duration: 10, sentiment: -10, type: 'bear' },
    { text: '险资举牌高股息银行股，银行板块稳步走强！', sector: '大金融', impact: 0.007, duration: 12, sentiment: 8, type: 'bull' },
    { text: 'LPR下调预期升温，银行净息差承压小幅回调。', sector: '大金融', impact: -0.006, duration: 9, sentiment: -6, type: 'bear' },
    { text: '重磅抗癌创新药获批上市，医药板块全线反弹！', sector: '创新药', impact: 0.011, duration: 11, sentiment: 10, type: 'bull' },
    { text: '新一轮药品集采降价超预期，仿制药与医药股承压！', sector: '创新药', impact: -0.012, duration: 10, sentiment: -10, type: 'bear' },
    { text: '国际金价再创历史新高，黄金有色板块强势领涨！', sector: '黄金有色', impact: 0.011, duration: 12, sentiment: 8, type: 'bull' },
    { text: '美元指数强势反弹，国际大宗商品与有色金属集体回调。', sector: '黄金有色', impact: -0.009, duration: 10, sentiment: -7, type: 'bear' },
  ];

  const RUMOR_EVENTS = [
    {
      initial: { text: '【小作文】网传算力先锋斩获海外百亿芯片大单，资金疯狂抢筹！', sector: 'AI科技', impact: 0.015, duration: 6, sentiment: 12, type: 'bull' },
      debunk: { text: '【官方辟谣】算力先锋紧急公告：百亿大单传闻不属实，注意追高风险！', sector: 'AI科技', impact: -0.018, duration: 8, sentiment: -15, type: 'bear' },
      delay: 7,
    },
    {
      initial: { text: '【盘中传闻】市场传言绿能电池被某大厂剔除供应链，恐慌盘涌出！', sector: '新能源', impact: -0.014, duration: 6, sentiment: -10, type: 'bear' },
      debunk: { text: '【官方澄清】绿能电池回应：与核心客户合作正常，订单饱满！', sector: '新能源', impact: 0.016, duration: 8, sentiment: 12, type: 'bull' },
      delay: 7,
    },
    {
      initial: { text: '【小作文】传闻ST翻身获神秘资本借壳重组，涨停板上封单激增！', sector: '重组概念', impact: 0.018, duration: 6, sentiment: 8, type: 'bull' },
      debunk: { text: '【交易所问询】ST翻身澄清不存在重组计划，获利盘疯狂砸盘！', sector: '重组概念', impact: -0.022, duration: 8, sentiment: -12, type: 'bear' },
      delay: 6,
    },
    {
      initial: { text: '【小作文】传闻东方券商即将与头部券商合并重组，资金疯狂扫货！', sector: '证券金融', impact: 0.016, duration: 6, sentiment: 15, type: 'bull' },
      debunk: { text: '【官方澄清】东方券商公告：目前无任何并购重组计划！', sector: '证券金融', impact: -0.016, duration: 8, sentiment: -12, type: 'bear' },
      delay: 7,
    },
  ];

  const TRADER_QUOTES = {
    idle: [
      '“今天又是充满希望的一天，满仓干！”',
      '“别人恐惧我贪婪，别人贪婪我加仓！”',
      '“只要我不卖，庄家就割不到我！”',
      '“K线已经走出黄金坑，这波稳了！”',
    ],
    profit: [
      '“会所嫩模还是下海干活，就看这一波了！”',
      '“我果然是天选交易员，巴菲特都要给我递烟！”',
      '“红彤彤的账户，看着比过年还喜庆！”',
      '“落袋为安？不，我要格局到涨停！”',
    ],
    loss: [
      '“这波只是技术性调整，问题不大……”',
      '“抄底抄在半山腰，风好大，我好冷。”',
      '“主力是不是盯着我这几千块钱在洗盘？”',
      '“关灯吃面，明天一定反弹！”',
    ],
    panic: [
      '“救命！我的心率已经突破180了！”',
      '“天台排队的人好多，我先拿个号……”',
      '“早知道买国债了，为什么要来受这个罪！”',
    ],
  };

  const ACHIEVEMENTS = [
    { id: 'first_trade', title: '初入股市', desc: '完成人生第一笔股票交易' },
    { id: 'limit_up', title: '打板客', desc: '持仓股票触及涨停板' },
    { id: 'profit_10k', title: '小赚一笔', desc: '单局总资产突破 ¥115,000' },
    { id: 'profit_200k', title: '翻倍神话', desc: '总资产突破 ¥200,000' },
    { id: 'dip_buyer', title: '黄金抄底', desc: '在单日跌幅超5%时果断买入并盈利平仓' },
    { id: 'survivor_10', title: '老韭菜', desc: '在市场中顽强存活超过 10 天' },
    { id: 'survivor_30', title: '不死鸟', desc: '成功存活完整个 30 天生存挑战' },
    { id: 'millionaire', title: '游资大佬', desc: '总资产达到 ¥1,000,000' },
  ];

  // ==================== AUDIO SYNTH ====================
  const AudioFX = {
    ctx: null,
    enabled: true,
    init() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
    },
    play(type) {
      if (!this.enabled) return;
      try {
        this.init();
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.connect(gain);
        gain.connect(this.ctx.destination);

        if (type === 'buy') {
          osc.type = 'sine';
          osc.frequency.setValueAtTime(520, now);
          osc.frequency.exponentialRampToValueAtTime(780, now + 0.09);
          gain.gain.setValueAtTime(0.08, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
          osc.start(now);
          osc.stop(now + 0.12);
        } else if (type === 'sell') {
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(660, now);
          osc.frequency.exponentialRampToValueAtTime(440, now + 0.1);
          gain.gain.setValueAtTime(0.08, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
          osc.start(now);
          osc.stop(now + 0.13);
        } else if (type === 'news') {
          osc.type = 'sine';
          osc.frequency.setValueAtTime(880, now);
          osc.frequency.setValueAtTime(1046, now + 0.08);
          gain.gain.setValueAtTime(0.06, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
          osc.start(now);
          osc.stop(now + 0.2);
        } else if (type === 'alert') {
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(300, now);
          gain.gain.setValueAtTime(0.06, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
          osc.start(now);
          osc.stop(now + 0.25);
        }
      } catch (_) {}
    },
  };

  // ==================== STATE ====================
  let state = null;
  let timerId = null;
  let hoverIndex = -1;

  function createInitialState() {
    const stocks = STOCK_DEFS.map((def) => {
      const candles = generateInitialCandles(def.initPrice, def.vol, 45);
      const lastClose = candles[candles.length - 1].close;
      return {
        ...def,
        price: lastClose,
        prevClose: lastClose,
        openPrice: lastClose,
        dayHigh: lastClose,
        dayLow: lastClose,
        candles,
        currentCandle: {
          open: lastClose,
          high: lastClose,
          low: lastClose,
          close: lastClose,
          volume: Math.floor(200 + Math.random() * 400),
          ticks: 0,
        },
        intraday: [{ price: lastClose, vol: 100 }],
        spark: candles.slice(-20).map((c) => c.close),
        newsBoost: 0,
        newsTicks: 0,
        newsDuration: 1,
        activeNewsText: '',
        momentum: 0,
        regime: 'normal',
        regimeTicks: 0,
        limitStatus: 0, // 1 = 涨停, -1 = 跌停, 0 = normal
      };
    });

    return {
      day: 1,
      tickInDay: 0,
      speed: 1,
      cash: INITIAL_CASH,
      sanity: 100,
      marketSentiment: 0, // -100 to +100
      activeStockId: stocks[0].id,
      chartMode: 'kline', // 'kline' | 'line'
      watchlistFilter: 'all', // 'all' | 'held' | 'top'
      klineCount: 60,
      leverage: 1,
      optionExpiry: 1,
      orderType: 'market', // 'market' | 'limit' | 'option'
      stocks,
      positions: {}, // stockId -> { side: 'long'|'short', shares, entryPrice, leverage, margin, boughtOnDip }
      options: [], // { id, stockId, stockName, type: 'call'|'put', strikePrice, premium, expiryDays, leverageMult, totalTicks, ticksLeft }
      orders: [], // { id, stockId, side: 'buy'|'sell', targetPrice, shares, condition: 'lte'|'gte' }
      history: [], // { time, stockName, side, price, shares, amount, pnl }
      achievements: {},
      nextOrderId: 1,
      nextOptionId: 1,
      gameOver: false,
      totalTrades: 0,
      winTrades: 0,
      maxAssets: INITIAL_CASH,
      minAssets: INITIAL_CASH,
      pendingDebunks: [],
    };
  }

  function generateInitialCandles(startPrice, vol, count) {
    const candles = [];
    let p = startPrice * (0.94 + Math.random() * 0.08);
    for (let i = 0; i < count; i++) {
      const open = p;
      let high = open;
      let low = open;
      let close = open;
      for (let t = 0; t < 6; t++) {
        const change = (Math.random() - 0.49) * vol * 1.4;
        close = Math.max(1, close * (1 + change));
        if (close > high) high = close;
        if (close < low) low = close;
      }
      candles.push({
        open: round2(open),
        high: round2(high),
        low: round2(low),
        close: round2(close),
        volume: Math.floor(800 + Math.random() * 3200),
      });
      p = close;
    }
    return candles;
  }

  function round2(n) {
    return Math.round(n * 100) / 100;
  }

  function formatMoney(n) {
    const sign = n < 0 ? '-' : '';
    const abs = Math.abs(n);
    return sign + '¥' + abs.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function getGameTimeStr() {
    // Map tickInDay (0..TICKS_PER_DAY) to 09:30 -> 15:00 (excluding lunch visually or smooth 330 mins)
    const ratio = state.tickInDay / TICKS_PER_DAY;
    let totalMinutes = Math.floor(ratio * 240); // 4 trading hours: 9:30-11:30, 13:00-15:00
    let hour, min;
    if (totalMinutes < 120) {
      hour = 9 + Math.floor((30 + totalMinutes) / 60);
      min = (30 + totalMinutes) % 60;
    } else {
      const pmMins = totalMinutes - 120;
      hour = 13 + Math.floor(pmMins / 60);
      min = pmMins % 60;
    }
    const sec = Math.floor((state.tickInDay * 17) % 60);
    return `${String(hour).padStart(2, '0')}:${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  }

  // ==================== SIMULATION ENGINE ====================
  function stepMarket() {
    if (state.gameOver || state.speed === 0) return;

    state.tickInDay++;

    // Process pending rumor debunks
    if (Array.isArray(state.pendingDebunks) && state.pendingDebunks.length > 0) {
      for (let i = state.pendingDebunks.length - 1; i >= 0; i--) {
        state.pendingDebunks[i].ticksLeft--;
        if (state.pendingDebunks[i].ticksLeft <= 0) {
          const deb = state.pendingDebunks.splice(i, 1)[0];
          applyNewsEvent(deb.event);
        }
      }
    }

    // Random breaking news
    if (Math.random() < 0.024) {
      triggerRandomNews();
    }

    // Decay market sentiment slowly
    state.marketSentiment *= 0.985;

    // Update each stock
    for (const s of state.stocks) {
      updateStockTick(s);
    }

    // Check forced liquidations for leveraged/short positions
    checkLiquidations();

    // Update active options & settle expired ones
    stepOptions();

    // Check pending limit/stop orders
    checkPendingOrders();

    // Update sanity gently based on unrealized P&L swings
    updateSanityAndQuotes();

    // End of day check
    if (state.tickInDay >= TICKS_PER_DAY) {
      endOfDay();
    }

    // Check win/loss conditions
    checkWinLoss();

    if (state.tickInDay % 5 === 0) {
      saveGameState();
    }

    // Render all UI
    renderAll();
  }

  function updateStockTick(s) {
    // Regime switching
    if (s.regimeTicks <= 0) {
      const r = Math.random();
      if (r < 0.14) s.regime = 'bull';
      else if (r < 0.28) s.regime = 'bear';
      else s.regime = 'normal';
      s.regimeTicks = 12 + Math.floor(Math.random() * 20);
    } else {
      s.regimeTicks--;
    }

    let regimeDrift = 0;
    if (s.regime === 'bull') regimeDrift = s.vol * 0.18;
    if (s.regime === 'bear') regimeDrift = -s.vol * 0.18;

    let newsDelta = 0;
    if (s.newsTicks > 0) {
      newsDelta = s.newsBoost;
      s.newsTicks--;
    }

    const sentimentDrift = (state.marketSentiment / 100) * 0.0012;
    const noise = (Math.random() + Math.random() - 1) * s.vol * 0.72;
    // Slight mean reversion to prevClose if way too far without news
    const distFromPrev = (s.price - s.prevClose) / s.prevClose;
    const meanRev = s.newsTicks === 0 ? -distFromPrev * 0.015 : 0;

    s.momentum = s.momentum * 0.55 + (noise + regimeDrift + newsDelta) * 0.45;
    const totalPct = s.drift + regimeDrift + newsDelta + sentimentDrift + noise + meanRev + s.momentum * 0.25;

    let nextPrice = s.price * (1 + totalPct);
    const upperLimit = round2(s.prevClose * (1 + s.limitPct));
    const lowerLimit = round2(s.prevClose * (1 - s.limitPct));

    if (nextPrice >= upperLimit) {
      nextPrice = upperLimit;
      s.limitStatus = 1;
      // Check limit-up achievement if player holds it
      if (state.positions[s.id] && state.positions[s.id].shares > 0) {
        unlockAchievement('limit_up');
      }
    } else if (nextPrice <= lowerLimit) {
      nextPrice = lowerLimit;
      s.limitStatus = -1;
    } else {
      s.limitStatus = 0;
    }

    s.price = Math.max(0.5, round2(nextPrice));
    if (s.price > s.dayHigh) s.dayHigh = s.price;
    if (s.price < s.dayLow) s.dayLow = s.price;

    // Volume spike on big moves
    const moveMag = Math.abs(totalPct) / s.vol;
    const tickVol = Math.floor((80 + Math.random() * 220) * (1 + moveMag * 1.8));

    // Update current candle
    const cc = s.currentCandle;
    cc.close = s.price;
    if (s.price > cc.high) cc.high = s.price;
    if (s.price < cc.low) cc.low = s.price;
    cc.volume += tickVol;
    cc.ticks++;

    if (cc.ticks >= TICKS_PER_CANDLE) {
      s.candles.push({
        open: cc.open,
        high: cc.high,
        low: cc.low,
        close: cc.close,
        volume: cc.volume,
        newsMarker: cc.newsMarker || null,
      });
      if (s.candles.length > 90) s.candles.shift();
      s.currentCandle = {
        open: s.price,
        high: s.price,
        low: s.price,
        close: s.price,
        volume: 0,
        ticks: 0,
        newsMarker: null,
      };
    }

    // Update intraday & sparkline
    s.intraday.push({ price: s.price, vol: tickVol });
    s.spark.push(s.price);
    if (s.spark.length > 28) s.spark.shift();
  }

  function triggerRandomNews() {
    if (Math.random() < 0.25) {
      const r = RUMOR_EVENTS[Math.floor(Math.random() * RUMOR_EVENTS.length)];
      applyNewsEvent(r.initial);
      if (!Array.isArray(state.pendingDebunks)) state.pendingDebunks = [];
      state.pendingDebunks.push({ ticksLeft: r.delay, event: r.debunk });
      return;
    }
    const ev = NEWS_EVENTS[Math.floor(Math.random() * NEWS_EVENTS.length)];
    applyNewsEvent(ev);
  }

  function applyNewsEvent(ev) {
    state.marketSentiment = Math.max(-100, Math.min(100, state.marketSentiment + ev.sentiment));

    let firstAffected = null;
    for (const s of state.stocks) {
      if (ev.sector === 'ALL' || ev.sector === s.sector) {
        if (!firstAffected) firstAffected = s;
        s.newsBoost = ev.impact;
        s.newsTicks = ev.duration;
        s.newsDuration = ev.duration;
        s.activeNewsText = ev.text;
        s.currentCandle.newsMarker = { type: ev.type, text: ev.text };
      }
    }

    const tickerEl = document.getElementById('news-ticker-text');
    const barEl = document.querySelector('.news-ticker-bar');
    const tagEl = document.querySelector('.news-tag');
    if (tickerEl) tickerEl.textContent = ev.text;
    if (tagEl) tagEl.textContent = ev.type === 'bull' ? '🔥 突发利好' : '💥 突发利空';
    if (barEl) {
      barEl.classList.remove('flash-bull', 'flash-bear');
      void barEl.offsetWidth;
      barEl.classList.add(ev.type === 'bull' ? 'flash-bull' : 'flash-bear');
      setTimeout(() => {
        barEl.classList.remove('flash-bull', 'flash-bear');
        if (tagEl) tagEl.textContent = '⚡ 实时快讯';
      }, 4500);
    }

    const targetStockId = ev.sector === 'ALL' ? null : firstAffected?.id || null;
    const targetLabel = ev.sector === 'ALL' ? '全市场' : firstAffected?.name || ev.sector;
    showToast(`${ev.type === 'bull' ? '🔥 突发利好' : '💥 突发利空'}：${ev.text}`, ev.type === 'bull' ? 'up' : 'down');
    addNewsLog(ev.text, ev.type, targetStockId, targetLabel);
    AudioFX.play('news');
  }

  function addNewsLog(text, type = 'warn', targetStockId = null, targetLabel = '') {
    const logEl = document.getElementById('news-log');
    if (!logEl) return;
    const item = document.createElement('div');
    item.className = `news-log-item ${type}${targetStockId ? ' clickable' : ''}`;
    const pillHtml = targetLabel ? `<span class="news-stock-pill">${targetStockId ? '查看 ' : ''}${targetLabel}</span>` : '';
    item.innerHTML = `
      <div class="news-log-meta">
        <span class="news-log-time">第${state.day}天 ${getGameTimeStr()}</span>
        ${pillHtml}
      </div>
      <div>${text}</div>
    `;
    if (targetStockId) {
      item.addEventListener('click', () => {
        state.activeStockId = targetStockId;
        document.getElementById('limit-price-input').value = getActiveStock().price.toFixed(2);
        renderAll();
      });
    }
    logEl.prepend(item);
    while (logEl.children.length > 25) {
      logEl.removeChild(logEl.lastChild);
    }
  }

  function endOfDay() {
    state.day++;
    state.tickInDay = 0;

    if (state.day > 10) unlockAchievement('survivor_10');

    // A-share T+1: unlock all shares bought yesterday
    for (const id of Object.keys(state.positions)) {
      if (state.positions[id]) {
        state.positions[id].todayBought = 0;
      }
    }

    // Reset daily reference prices with occasional overnight gaps
    const hasOvernightEvent = Math.random() < 0.45;
    const overnightBias = hasOvernightEvent ? (Math.random() - 0.48) * 0.05 : 0;

    for (const s of state.stocks) {
      s.prevClose = s.price;
      let gapPct = 0;
      if (hasOvernightEvent) {
        gapPct = overnightBias + (Math.random() - 0.5) * s.vol * 1.4;
        gapPct = Math.max(-s.limitPct * 0.6, Math.min(s.limitPct * 0.6, gapPct));
      }
      const openP = Math.max(0.5, round2(s.prevClose * (1 + gapPct)));
      s.price = openP;
      s.openPrice = openP;
      s.dayHigh = openP;
      s.dayLow = openP;
      s.limitStatus = 0;
      s.intraday = [{ price: openP, vol: 120 }];
      s.currentCandle = {
        open: openP,
        high: openP,
        low: openP,
        close: openP,
        volume: 120,
        ticks: 0,
      };
    }

    if (hasOvernightEvent) {
      const dirText = overnightBias >= 0 ? '偏暖，多只个股跳空高开！' : '偏冷，部分个股跳空低开！';
      addNewsLog(`【隔夜开盘】外围及盘后消息面${dirText}`, overnightBias >= 0 ? 'bull' : 'bear');
    }

    // Living expense deduction every EXPENSE_INTERVAL_DAYS
    const daysSinceStart = state.day - 1;
    if (daysSinceStart > 0 && daysSinceStart % EXPENSE_INTERVAL_DAYS === 0 && state.day <= MAX_DAYS) {
      if (state.cash >= EXPENSE_AMOUNT) {
        state.cash -= EXPENSE_AMOUNT;
        showToast(`🏠 扣除房租与生活费 ${formatMoney(EXPENSE_AMOUNT)}`, 'warn');
        addNewsLog(`【生活账单】支付房租与生活费 ${formatMoney(EXPENSE_AMOUNT)}`, 'warn');
      } else {
        // Force partial liquidation if possible, else debt
        const shortfall = EXPENSE_AMOUNT - state.cash;
        state.cash = -shortfall;
        state.sanity = Math.max(0, state.sanity - 15);
        showToast(`⚠️ 现金不足支付房租！账户负债 ${formatMoney(Math.abs(state.cash))}`, 'down');
        addNewsLog(`【警告】现金不足支付生活费，心态大受打击！`, 'bear');
        AudioFX.play('alert');
      }
    } else {
      showToast(`📅 第 ${state.day} 个交易日开盘`, 'up');
    }

    saveGameState();
  }

  function getPosPnl(pos, currentPrice) {
    const entry = pos.entryPrice ?? pos.avgCost;
    if (pos.side === 'short') {
      return (entry - currentPrice) * pos.shares;
    }
    return (currentPrice - entry) * pos.shares;
  }

  function calcOptionValue(opt, currentPrice) {
    const pctMove = (currentPrice - opt.strikePrice) / opt.strikePrice;
    const favMove = opt.type === 'call' ? pctMove : -pctMove;
    const timeRatio = Math.max(0.02, opt.ticksLeft / (opt.totalTicks || 1));
    const intrinsic = Math.max(0, favMove * opt.leverageMult * opt.premium);
    const timeVal = opt.ticksLeft > 0 ? opt.premium * 0.85 * timeRatio * Math.exp(-Math.max(0, -favMove) * 18) : 0;
    return round2(Math.max(0, intrinsic + timeVal));
  }

  function getTotalAssets() {
    let holdingsVal = 0;
    for (const id of Object.keys(state.positions)) {
      const pos = state.positions[id];
      const stock = state.stocks.find((s) => s.id === id);
      if (stock && pos.shares > 0) {
        const entry = pos.entryPrice ?? pos.avgCost;
        const margin = pos.margin ?? pos.shares * entry;
        holdingsVal += margin + getPosPnl(pos, stock.price);
      }
    }
    if (Array.isArray(state.options)) {
      for (const opt of state.options) {
        const stock = state.stocks.find((s) => s.id === opt.stockId);
        if (stock) holdingsVal += calcOptionValue(opt, stock.price);
      }
    }
    return state.cash + holdingsVal;
  }

  function updateSanityAndQuotes() {
    const assets = getTotalAssets();
    if (assets > state.maxAssets) state.maxAssets = assets;
    if (assets < state.minAssets) state.minAssets = assets;

    if (assets >= 115000) unlockAchievement('profit_10k');
    if (assets >= 200000) unlockAchievement('profit_200k');
    if (assets >= TARGET_ASSETS) unlockAchievement('millionaire');

    const totalReturn = (assets - INITIAL_CASH) / INITIAL_CASH;
    if (totalReturn < -0.15) {
      state.sanity = Math.max(0, state.sanity - 0.15);
    } else if (totalReturn > 0.05) {
      state.sanity = Math.min(100, state.sanity + 0.08);
    }

    // Update quote occasionally
    if (state.tickInDay % 15 === 0) {
      let pool = TRADER_QUOTES.idle;
      if (state.sanity < 35) pool = TRADER_QUOTES.panic;
      else if (totalReturn >= 0.05) pool = TRADER_QUOTES.profit;
      else if (totalReturn <= -0.05) pool = TRADER_QUOTES.loss;
      const qEl = document.getElementById('trader-quote');
      if (qEl) qEl.textContent = pool[Math.floor(Math.random() * pool.length)];
    }
  }

  function checkWinLoss() {
    const assets = getTotalAssets();
    if (assets >= TARGET_ASSETS) {
      endGame(true, `恭喜！你在第 ${state.day} 天达成百万资产目标（${formatMoney(assets)}），成功晋升游资大佬！`);
      return;
    }
    if (assets <= 500) {
      endGame(false, `资产跌破 ¥500，本金彻底亏光！天台风好大……`);
      return;
    }
    if (state.sanity <= 0) {
      endGame(false, `连续亏损导致心态彻底崩溃，你选择了销户退市！`);
      return;
    }
    if (state.day > MAX_DAYS) {
      unlockAchievement('survivor_30');
      const profit = assets - INITIAL_CASH;
      const won = profit >= 0;
      endGame(
        won,
        won
          ? `30天生存挑战完成！最终资产 ${formatMoney(assets)}（净赚 ${formatMoney(profit)}），你跑赢了90%的散户！`
          : `勉强活过30天，但本金亏损 ${formatMoney(Math.abs(profit))}，获得了“慈善家”称号。`
      );
    }
  }

  function endGame(isWin, message) {
    state.gameOver = true;
    state.speed = 0;
    const assets = getTotalAssets();
    const pnl = assets - INITIAL_CASH;
    const pct = ((pnl / INITIAL_CASH) * 100).toFixed(2);
    const winRate = state.totalTrades > 0 ? ((state.winTrades / state.totalTrades) * 100).toFixed(1) : '0.0';

    let title = isWin ? '🏆 生存挑战成功！' : '💀 散户生存失败';
    let rank = '合格韭菜';
    if (assets >= TARGET_ASSETS) rank = '游资传奇';
    else if (pnl > 50000) rank = '短线高手';
    else if (pnl > 0) rank = '稳健散户';
    else if (pnl < -50000) rank = '天台VIP';

    updateCareerRecords(isWin, assets, parseFloat(pct), rank);
    clearSavedState();

    showModal(
      title,
      `
      <p style="font-size:14px;color:#f1f5f9;margin-bottom:12px;">${message}</p>
      <ul>
        <li>最终总资产：<strong class="mono">${formatMoney(assets)}</strong></li>
        <li>累计收益率：<strong class="mono ${pnl >= 0 ? 'up' : 'down'}">${pnl >= 0 ? '+' : ''}${pct}%</strong></li>
        <li>存活天数：<strong>${Math.min(state.day, MAX_DAYS)} 天</strong></li>
        <li>交易胜率：<strong>${winRate}%</strong>（共平仓 ${state.totalTrades} 次）</li>
        <li>历史最高资产：<strong class="mono">${formatMoney(state.maxAssets)}</strong></li>
        <li>最终称号：<strong style="color:#f59e0b">${rank}</strong></li>
      </ul>
      `,
      true
    );
  }

  // ==================== TRADING ENGINE ====================
  function getActiveStock() {
    return state.stocks.find((s) => s.id === state.activeStockId);
  }

  function executeBuy(stock, shares) {
    if (state.gameOver) return false;
    if (shares <= 0 || shares % 100 !== 0) {
      showToast('交易股数必须是 100 的整数倍（1手=100股）', 'warn');
      return false;
    }

    const pos = state.positions[stock.id];
    // If holding a short position, buying closes the short
    if (pos && pos.shares > 0 && pos.side === 'short') {
      if (stock.limitStatus === 1) {
        showToast(`${stock.name} 已涨停封板，无法买回平空！`, 'warn');
        return false;
      }
      const closeShares = Math.min(shares, pos.shares);
      const ratio = closeShares / pos.shares;
      const closeMargin = (pos.margin ?? pos.shares * pos.entryPrice) * ratio;
      const entry = pos.entryPrice ?? pos.avgCost;
      const grossPnl = (entry - stock.price) * closeShares;
      const fee = Math.max(5, stock.price * closeShares * COMMISSION_RATE);
      const realizedPnl = grossPnl - fee;

      state.cash += closeMargin + realizedPnl;
      pos.shares -= closeShares;
      pos.margin = (pos.margin ?? 0) - closeMargin;
      if (pos.shares <= 0) delete state.positions[stock.id];

      state.totalTrades++;
      if (realizedPnl > 0) {
        state.winTrades++;
        state.sanity = Math.min(100, state.sanity + 4);
      } else {
        state.sanity = Math.max(0, state.sanity - 5);
      }

      state.history.unshift({
        time: `D${state.day} ${getGameTimeStr()}`,
        stockName: stock.name,
        side: '平空',
        price: stock.price,
        shares: closeShares,
        amount: closeMargin + realizedPnl,
        pnl: realizedPnl,
      });
      if (state.history.length > 60) state.history.pop();

      unlockAchievement('first_trade');
      AudioFX.play('buy');
      const pnlText = `${realizedPnl >= 0 ? '+' : ''}${formatMoney(realizedPnl)}`;
      showToast(`平空 ${stock.name} ${closeShares} 股，盈亏 ${pnlText}`, realizedPnl >= 0 ? 'up' : 'down');
      renderAll();
      return true;
    }

    // Otherwise open/add Long position
    if (stock.limitStatus === 1) {
      showToast(`${stock.name} 已涨停封板，买盘排队中无法买入！`, 'warn');
      return false;
    }

    const lev = state.leverage || 1;
    const gross = stock.price * shares;
    const marginNeeded = gross / lev;
    const fee = Math.max(5, gross * COMMISSION_RATE);
    const totalCost = marginNeeded + fee;

    if (totalCost > state.cash) {
      showToast(`可用资金不足！需要保证金+手续费 ${formatMoney(totalCost)}`, 'warn');
      return false;
    }

    state.cash -= totalCost;
    const prev = pos || { side: 'long', shares: 0, entryPrice: 0, margin: 0, leverage: lev, boughtOnDip: false };
    const prevEntry = prev.entryPrice ?? prev.avgCost ?? 0;
    const prevMargin = prev.margin ?? prev.shares * prevEntry;
    const newShares = prev.shares + shares;
    const newEntry = (prev.shares * prevEntry + gross) / newShares;
    const dayPct = (stock.price - stock.prevClose) / stock.prevClose;

    state.positions[stock.id] = {
      side: 'long',
      shares: newShares,
      entryPrice: newEntry,
      avgCost: newEntry,
      margin: prevMargin + marginNeeded,
      leverage: Math.max(prev.leverage || 1, lev),
      boughtOnDip: prev.boughtOnDip || dayPct <= -0.05,
    };

    state.history.unshift({
      time: `D${state.day} ${getGameTimeStr()}`,
      stockName: stock.name,
      side: lev > 1 ? `做多${lev}x` : '买入',
      price: stock.price,
      shares,
      amount: -totalCost,
      pnl: null,
    });
    if (state.history.length > 60) state.history.pop();

    unlockAchievement('first_trade');
    AudioFX.play('buy');
    showToast(`${lev > 1 ? `${lev}x杠杆做多` : '买入'} ${stock.name} ${shares} 股 @ ${formatMoney(stock.price)}`, 'up');
    renderAll();
    return true;
  }

  function getAvailableShares(stockId) {
    const pos = state.positions[stockId];
    return pos ? pos.shares : 0;
  }

  function executeSell(stock, shares) {
    if (state.gameOver) return false;
    if (shares <= 0 || shares % 100 !== 0) {
      showToast('交易股数必须是 100 的整数倍（1手=100股）', 'warn');
      return false;
    }

    const pos = state.positions[stock.id];
    // If holding a long position, sell closes the long
    if (pos && pos.shares > 0 && pos.side !== 'short') {
      if (shares > pos.shares) {
        showToast(`可卖股数不足（当前多头持仓 ${pos.shares} 股）`, 'warn');
        return false;
      }
      if (stock.limitStatus === -1) {
        showToast(`${stock.name} 已跌停封死，卖盘积压无法成交！`, 'warn');
        return false;
      }

      const ratio = shares / pos.shares;
      const entry = pos.entryPrice ?? pos.avgCost;
      const closeMargin = (pos.margin ?? pos.shares * entry) * ratio;
      const gross = stock.price * shares;
      const fee = Math.max(5, gross * COMMISSION_RATE) + gross * STAMP_TAX_RATE;
      const grossPnl = (stock.price - entry) * shares;
      const realizedPnl = grossPnl - fee;

      state.cash += closeMargin + realizedPnl;
      pos.shares -= shares;
      pos.margin = (pos.margin ?? 0) - closeMargin;
      const wasDipBuy = pos.boughtOnDip;
      if (pos.shares <= 0) delete state.positions[stock.id];

      state.totalTrades++;
      if (realizedPnl > 0) {
        state.winTrades++;
        state.sanity = Math.min(100, state.sanity + 4);
        if (wasDipBuy) unlockAchievement('dip_buyer');
      } else {
        state.sanity = Math.max(0, state.sanity - 5);
      }

      state.history.unshift({
        time: `D${state.day} ${getGameTimeStr()}`,
        stockName: stock.name,
        side: '卖出',
        price: stock.price,
        shares,
        amount: closeMargin + realizedPnl,
        pnl: realizedPnl,
      });
      if (state.history.length > 60) state.history.pop();

      unlockAchievement('first_trade');
      AudioFX.play('sell');
      const pnlText = `${realizedPnl >= 0 ? '+' : ''}${formatMoney(realizedPnl)}`;
      showToast(`卖出 ${stock.name} ${shares} 股，盈亏 ${pnlText}`, realizedPnl >= 0 ? 'up' : 'down');
      renderAll();
      return true;
    }

    // Otherwise open/add Short position
    if (stock.limitStatus === -1) {
      showToast(`${stock.name} 已跌停封死，无法融券做空！`, 'warn');
      return false;
    }

    const lev = state.leverage || 1;
    const gross = stock.price * shares;
    const marginNeeded = gross / lev;
    const fee = Math.max(5, gross * COMMISSION_RATE) + gross * STAMP_TAX_RATE;
    const totalCost = marginNeeded + fee;

    if (totalCost > state.cash) {
      showToast(`可用资金不足！做空需要保证金+税费 ${formatMoney(totalCost)}`, 'warn');
      return false;
    }

    state.cash -= totalCost;
    const prev = pos && pos.side === 'short' ? pos : { side: 'short', shares: 0, entryPrice: 0, margin: 0, leverage: lev };
    const newShares = prev.shares + shares;
    const newEntry = (prev.shares * prev.entryPrice + gross) / newShares;

    state.positions[stock.id] = {
      side: 'short',
      shares: newShares,
      entryPrice: newEntry,
      avgCost: newEntry,
      margin: prev.margin + marginNeeded,
      leverage: Math.max(prev.leverage || 1, lev),
      boughtOnDip: false,
    };

    state.history.unshift({
      time: `D${state.day} ${getGameTimeStr()}`,
      stockName: stock.name,
      side: `做空${lev}x`,
      price: stock.price,
      shares,
      amount: -totalCost,
      pnl: null,
    });
    if (state.history.length > 60) state.history.pop();

    unlockAchievement('first_trade');
    AudioFX.play('sell');
    showToast(`融券做空(${lev}x) ${stock.name} ${shares} 股 @ ${formatMoney(stock.price)}`, 'down');
    renderAll();
    return true;
  }

  function checkLiquidations() {
    for (const id of Object.keys(state.positions)) {
      const pos = state.positions[id];
      const stock = state.stocks.find((s) => s.id === id);
      if (!stock || !pos || pos.shares <= 0) continue;
      if ((pos.leverage || 1) <= 1 && pos.side !== 'short') continue;

      const margin = pos.margin ?? pos.shares * (pos.entryPrice ?? pos.avgCost);
      const pnl = getPosPnl(pos, stock.price);
      if (margin + pnl <= margin * 0.15) {
        const remaining = Math.max(0, margin + pnl);
        state.cash += remaining;
        state.sanity = Math.max(0, state.sanity - 18);
        state.totalTrades++;
        delete state.positions[id];

        state.history.unshift({
          time: `D${state.day} ${getGameTimeStr()}`,
          stockName: stock.name,
          side: '强平爆仓',
          price: stock.price,
          shares: pos.shares,
          amount: remaining,
          pnl: pnl,
        });
        AudioFX.play('alert');
        showToast(`💥 爆仓强平！${stock.name} 亏损 ${formatMoney(Math.abs(pnl))}`, 'down');
        addNewsLog(`【爆仓警报】${stock.name} ${pos.side === 'short' ? '空单' : '杠杆多单'}触发强平，亏损 ${formatMoney(Math.abs(pnl))}`, 'bear');
      }
    }
  }

  function buyOption(stock, type, expiryDays, premium) {
    if (state.gameOver) return false;
    if (!premium || premium < 500) {
      showToast('期权权利金最低为 ¥500', 'warn');
      return false;
    }
    if (premium > state.cash) {
      showToast(`可用资金不足！需要权利金 ${formatMoney(premium)}`, 'warn');
      return false;
    }

    const totalTicks =
      expiryDays === 1 ? Math.max(15, TICKS_PER_DAY - state.tickInDay) : expiryDays * TICKS_PER_DAY;
    const leverageMult = expiryDays === 1 ? 25 : 14;

    state.cash -= premium;
    if (!Array.isArray(state.options)) state.options = [];
    state.options.push({
      id: state.nextOptionId++,
      stockId: stock.id,
      stockName: stock.name,
      type,
      strikePrice: stock.price,
      premium,
      expiryDays,
      leverageMult,
      totalTicks,
      ticksLeft: totalTicks,
    });

    state.history.unshift({
      time: `D${state.day} ${getGameTimeStr()}`,
      stockName: stock.name,
      side: type === 'call' ? '买看涨期权' : '买看跌期权',
      price: stock.price,
      shares: 1,
      amount: -premium,
      pnl: null,
    });
    if (state.history.length > 60) state.history.pop();

    unlockAchievement('first_trade');
    AudioFX.play('buy');
    showToast(`买入 ${stock.name} ${type === 'call' ? '看涨Call' : '看跌Put'}（权利金 ${formatMoney(premium)}）`, type === 'call' ? 'up' : 'down');
    renderAll();
    return true;
  }

  function closeOption(optId, isExpired = false) {
    if (!Array.isArray(state.options)) return;
    const idx = state.options.findIndex((o) => o.id === optId);
    if (idx === -1) return;
    const opt = state.options[idx];
    const stock = state.stocks.find((s) => s.id === opt.stockId);
    const val = stock ? calcOptionValue(opt, stock.price) : 0;
    const realizedPnl = val - opt.premium;

    state.cash += val;
    state.options.splice(idx, 1);
    state.totalTrades++;
    if (realizedPnl > 0) {
      state.winTrades++;
      state.sanity = Math.min(100, state.sanity + 5);
    } else {
      state.sanity = Math.max(0, state.sanity - 4);
    }

    state.history.unshift({
      time: `D${state.day} ${getGameTimeStr()}`,
      stockName: opt.stockName,
      side: isExpired ? '期权到期' : '平仓期权',
      price: stock ? stock.price : opt.strikePrice,
      shares: 1,
      amount: val,
      pnl: realizedPnl,
    });
    if (state.history.length > 60) state.history.pop();

    AudioFX.play(realizedPnl >= 0 ? 'buy' : 'sell');
    const prefix = isExpired ? '⏰ 期权到期结算' : '⚡ 平仓期权';
    showToast(`${prefix} ${opt.stockName}：收回 ${formatMoney(val)}（盈亏 ${realizedPnl >= 0 ? '+' : ''}${formatMoney(realizedPnl)}）`, realizedPnl >= 0 ? 'up' : 'down');
    renderAll();
  }

  function stepOptions() {
    if (!Array.isArray(state.options) || state.options.length === 0) return;
    for (let i = state.options.length - 1; i >= 0; i--) {
      state.options[i].ticksLeft--;
      if (state.options[i].ticksLeft <= 0) {
        state.options[i].ticksLeft = 0;
        closeOption(state.options[i].id, true);
      }
    }
  }

  function placeConditionOrder(stock, side, targetPrice, shares) {
    if (!targetPrice || targetPrice <= 0) {
      showToast('请输入有效的触发价格', 'warn');
      return;
    }
    if (!shares || shares <= 0 || shares % 100 !== 0) {
      showToast('委托股数必须是 100 的整数倍', 'warn');
      return;
    }

    let condition, label;
    if (side === 'buy') {
      condition = targetPrice <= stock.price ? 'lte' : 'gte';
      label = condition === 'lte' ? '低吸买入' : '追涨买入';
    } else {
      const pos = state.positions[stock.id];
      const available = getAvailableShares(stock.id);
      if (!pos || pos.shares < shares) {
        showToast('持仓不足，无法下达卖出条件单', 'warn');
        return;
      }
      if (available < shares) {
        showToast(`A股 T+1 限制：当前仅 ${available} 股今日可卖，无法挂单 ${shares} 股`, 'warn');
        return;
      }
      condition = targetPrice >= stock.price ? 'gte' : 'lte';
      label = condition === 'gte' ? '止盈卖出' : '止损卖出';
    }

    state.orders.push({
      id: state.nextOrderId++,
      stockId: stock.id,
      stockName: stock.name,
      side,
      label,
      targetPrice: round2(targetPrice),
      shares,
      condition,
    });

    showToast(`已挂单：${stock.name} ${label} ${shares}股 @ ¥${targetPrice.toFixed(2)}`, 'up');
    renderAll();
  }

  function checkPendingOrders() {
    for (let i = state.orders.length - 1; i >= 0; i--) {
      const o = state.orders[i];
      const stock = state.stocks.find((s) => s.id === o.stockId);
      if (!stock) continue;

      const hit =
        (o.condition === 'lte' && stock.price <= o.targetPrice) ||
        (o.condition === 'gte' && stock.price >= o.targetPrice);

      if (hit) {
        state.orders.splice(i, 1);
        if (o.side === 'buy') executeBuy(stock, o.shares);
        else executeSell(stock, o.shares);
      }
    }
  }

  function unlockAchievement(id) {
    if (state.achievements[id]) return;
    state.achievements[id] = true;
    const ach = ACHIEVEMENTS.find((a) => a.id === id);
    if (ach) {
      showToast(`🏅 解锁成就：【${ach.title}】`, 'warn');
    }
  }

  // ==================== RENDERING ====================
  function renderAll() {
    renderHeader();
    renderWatchlist();
    renderChartHeader();
    renderChart();
    renderOrderBook();
    renderTradeHints();
    renderBottomTabs();
  }

  function renderHeader() {
    const assets = getTotalAssets();
    const pnl = assets - INITIAL_CASH;
    const pct = (pnl / INITIAL_CASH) * 100;

    document.getElementById('day-display').textContent = `第 ${Math.min(state.day, MAX_DAYS)} / ${MAX_DAYS} 天`;
    const ratio = state.tickInDay / TICKS_PER_DAY;
    const sessionTag = ratio < 0.5 ? '早盘' : ratio < 0.88 ? '午盘' : '尾盘';
    document.getElementById('time-display').textContent = `${getGameTimeStr()} ${sessionTag}`;

    // Simulated SSE Composite Index based on all stocks
    const avgPct =
      state.stocks.reduce((acc, s) => acc + (s.price - s.prevClose) / s.prevClose, 0) / state.stocks.length;
    const sseVal = 3300 * (1 + avgPct);
    const sseEl = document.getElementById('sse-index');
    if (sseEl) {
      const pctNum = avgPct * 100;
      sseEl.textContent = `上证 ${sseVal.toFixed(2)} ${pctNum >= 0 ? '+' : ''}${pctNum.toFixed(2)}%`;
      sseEl.className = `sentiment-badge mono ${pctNum > 0 ? 'up' : pctNum < 0 ? 'down' : 'neutral'}`;
    }

    // Sector leader & laggard
    const leaderEl = document.getElementById('sector-leader');
    if (leaderEl && state.stocks.length > 0) {
      const sorted = [...state.stocks].sort(
        (a, b) => (b.price - b.prevClose) / b.prevClose - (a.price - a.prevClose) / a.prevClose
      );
      const best = sorted[0];
      const worst = sorted[sorted.length - 1];
      const bPct = (((best.price - best.prevClose) / best.prevClose) * 100).toFixed(1);
      const wPct = (((worst.price - worst.prevClose) / worst.prevClose) * 100).toFixed(1);
      leaderEl.innerHTML = `领涨 <span class="up">${best.sector} ${bPct >= 0 ? '+' : ''}${bPct}%</span> | 领跌 <span class="down">${worst.sector} ${wPct >= 0 ? '+' : ''}${wPct}%</span>`;
    }

    const daysUntilExpense = EXPENSE_INTERVAL_DAYS - ((state.day - 1) % EXPENSE_INTERVAL_DAYS);
    document.getElementById('expense-display').textContent = `${daysUntilExpense}天后 -¥${EXPENSE_AMOUNT.toLocaleString()}`;

    document.getElementById('total-assets').textContent = formatMoney(assets);
    document.getElementById('available-cash').textContent = formatMoney(state.cash);

    const pnlEl = document.getElementById('total-pnl');
    pnlEl.textContent = `${pnl >= 0 ? '+' : ''}${formatMoney(pnl)} (${pnl >= 0 ? '+' : ''}${pct.toFixed(2)}%)`;
    pnlEl.className = `value mono ${pnl > 0 ? 'up' : pnl < 0 ? 'down' : 'neutral'}`;

    const sanity = Math.round(state.sanity);
    document.getElementById('sanity-val').textContent = sanity;
    document.getElementById('sanity-bar').style.width = `${sanity}%`;

    const sentEl = document.getElementById('market-sentiment');
    if (state.marketSentiment > 12) {
      sentEl.textContent = '市场情绪: 亢奋';
      sentEl.className = 'sentiment-badge up';
    } else if (state.marketSentiment < -12) {
      sentEl.textContent = '市场情绪: 恐慌';
      sentEl.className = 'sentiment-badge down';
    } else {
      sentEl.textContent = '市场情绪: 平稳';
      sentEl.className = 'sentiment-badge neutral';
    }
  }

  function renderWatchlist() {
    const listEl = document.getElementById('stock-list');
    listEl.innerHTML = '';

    let displayStocks = [...state.stocks];
    if (state.watchlistFilter === 'held') {
      displayStocks = displayStocks.filter((s) => state.positions[s.id] && state.positions[s.id].shares > 0);
    } else if (state.watchlistFilter === 'top') {
      displayStocks.sort(
        (a, b) => (b.price - b.prevClose) / b.prevClose - (a.price - a.prevClose) / a.prevClose
      );
    }

    if (displayStocks.length === 0) {
      listEl.innerHTML = '<div class="empty-state" style="padding:18px 10px;">暂无持仓标的</div>';
      return;
    }

    for (const s of displayStocks) {
      const diff = s.price - s.prevClose;
      const pct = (diff / s.prevClose) * 100;
      const cls = diff > 0 ? 'up' : diff < 0 ? 'down' : 'neutral';
      const activeCls = s.id === state.activeStockId ? 'active' : '';
      const limitTag =
        s.limitStatus === 1
          ? '<span class="limit-badge up-limit" style="font-size:9px;padding:1px 4px;">涨停</span>'
          : s.limitStatus === -1
          ? '<span class="limit-badge down-limit" style="font-size:9px;padding:1px 4px;">跌停</span>'
          : '';
      const newsTag =
        s.newsTicks > 0
          ? `<span class="news-badge-hot ${s.newsBoost >= 0 ? 'bull' : 'bear'}">${s.newsBoost >= 0 ? '🔥利好' : '💥利空'}</span>`
          : '';

      const item = document.createElement('div');
      item.className = `stock-item ${activeCls}`;
      item.innerHTML = `
        <div class="stock-item-left">
          <div class="stock-item-name">${s.name} ${limitTag} ${newsTag}</div>
          <div class="stock-item-code mono">${s.id} · ${s.sector}</div>
        </div>
        <div class="stock-item-right">
          <div class="stock-item-price mono ${cls}">¥${s.price.toFixed(2)}</div>
          <div class="stock-item-pct mono ${cls}">${pct >= 0 ? '+' : ''}${pct.toFixed(2)}%</div>
        </div>
        <canvas class="mini-spark" width="240" height="22"></canvas>
      `;

      item.addEventListener('click', () => {
        state.activeStockId = s.id;
        document.getElementById('limit-price-input').value = s.price.toFixed(2);
        renderAll();
      });

      listEl.appendChild(item);
      drawMiniSpark(item.querySelector('canvas'), s.spark, s.prevClose);
    }
  }

  function drawMiniSpark(canvas, data, refPrice) {
    if (!canvas || data.length < 2) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const min = Math.min(...data);
    const max = Math.max(...data);
    const range = max - min || 1;
    const isUp = data[data.length - 1] >= refPrice;
    const styles = getComputedStyle(document.body);
    const color = styles.getPropertyValue(isUp ? '--up' : '--down').trim();

    ctx.strokeStyle = color;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    data.forEach((val, idx) => {
      const x = (idx / (data.length - 1)) * w;
      const y = h - 2 - ((val - min) / range) * (h - 4);
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();
  }

  function renderChartHeader() {
    const s = getActiveStock();
    const diff = s.price - s.prevClose;
    const pct = (diff / s.prevClose) * 100;
    const cls = diff > 0 ? 'up' : diff < 0 ? 'down' : 'neutral';

    document.getElementById('active-stock-name').textContent = s.name;
    document.getElementById('active-stock-code').textContent = s.id;
    document.getElementById('active-stock-tag').textContent = s.tag;

    const badge = document.getElementById('active-limit-badge');
    if (s.limitStatus === 1) {
      badge.textContent = '涨停板';
      badge.className = 'limit-badge up-limit';
    } else if (s.limitStatus === -1) {
      badge.textContent = '跌停板';
      badge.className = 'limit-badge down-limit';
    } else {
      badge.className = 'limit-badge hidden';
    }

    const priceEl = document.getElementById('active-price');
    priceEl.textContent = `¥${s.price.toFixed(2)}`;
    priceEl.className = `big-price mono ${cls}`;

    const chgEl = document.getElementById('active-change');
    chgEl.textContent = `${diff >= 0 ? '+' : ''}${diff.toFixed(2)} (${pct >= 0 ? '+' : ''}${pct.toFixed(2)}%)`;
    chgEl.className = `big-change mono ${cls}`;

    const cc = s.currentCandle;
    document.getElementById('chart-ohlc').textContent =
      `今开:${s.openPrice.toFixed(2)} 最高:${s.dayHigh.toFixed(2)} 最低:${s.dayLow.toFixed(2)} 现量:${cc.volume}`;

    const catEl = document.getElementById('chart-catalyst');
    if (catEl) {
      if (s.newsTicks > 0 && s.activeNewsText) {
        const isBull = s.newsBoost >= 0;
        catEl.className = `chart-catalyst ${isBull ? 'bull' : 'bear'}`;
        document.getElementById('catalyst-badge').textContent = isBull ? '🔥 利好催化中' : '💥 利空压制中';
        document.getElementById('catalyst-text').textContent = s.activeNewsText;
        const pct = Math.max(5, Math.min(100, Math.round((s.newsTicks / (s.newsDuration || 10)) * 100)));
        document.getElementById('catalyst-progress').style.width = `${pct}%`;
      } else {
        catEl.className = 'chart-catalyst hidden';
      }
    }
  }

  function renderChart() {
    const container = document.getElementById('canvas-container');
    const canvas = document.getElementById('market-canvas');
    if (!container || !canvas) return;

    const rect = container.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    if (canvas.width !== Math.floor(rect.width * dpr) || canvas.height !== Math.floor(rect.height * dpr)) {
      canvas.width = Math.floor(rect.width * dpr);
      canvas.height = Math.floor(rect.height * dpr);
    }

    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const w = rect.width;
    const h = rect.height;
    ctx.clearRect(0, 0, w, h);

    if (w < 50 || h < 50) return;

    const styles = getComputedStyle(document.body);
    const upColor = styles.getPropertyValue('--up').trim();
    const downColor = styles.getPropertyValue('--down').trim();

    if (state.chartMode === 'kline') {
      drawKlineChart(ctx, w, h, upColor, downColor);
    } else {
      drawIntradayChart(ctx, w, h, upColor, downColor);
    }
  }

  function drawKlineChart(ctx, w, h, upColor, downColor) {
    const s = getActiveStock();
    const allCandles = [...s.candles, s.currentCandle];
    const count = state.klineCount || 60;
    const candles = allCandles.slice(-count);
    const padLeft = 10;
    const padRight = 64;
    const padTop = 14;
    const volHeight = Math.floor(h * 0.2);
    const priceHeight = h - padTop - volHeight - 24;

    let minP = Infinity;
    let maxP = -Infinity;
    let maxV = 1;
    for (const c of candles) {
      if (c.low < minP) minP = c.low;
      if (c.high > maxP) maxP = c.high;
      if (c.volume > maxV) maxV = c.volume;
    }
    const pRange = maxP - minP || 1;
    minP -= pRange * 0.06;
    maxP += pRange * 0.06;
    const totalRange = maxP - minP;

    const chartW = w - padLeft - padRight;
    const step = chartW / candles.length;
    const candleW = Math.max(3, Math.min(14, step * 0.68));

    const yForPrice = (p) => padTop + ((maxP - p) / totalRange) * priceHeight;

    // Grid lines
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.1)';
    ctx.lineWidth = 1;
    ctx.font = '11px JetBrains Mono, monospace';
    ctx.fillStyle = '#64748b';
    for (let i = 0; i <= 4; i++) {
      const y = padTop + (i / 4) * priceHeight;
      const pVal = maxP - (i / 4) * totalRange;
      ctx.beginPath();
      ctx.moveTo(padLeft, y);
      ctx.lineTo(w - padRight, y);
      ctx.stroke();
      ctx.fillText(pVal.toFixed(2), w - padRight + 6, y + 4);
    }

    // Candles + Volume
    const volTop = padTop + priceHeight + 12;
    candles.forEach((c, idx) => {
      const cx = padLeft + idx * step + step / 2;
      const isUp = c.close >= c.open;
      const col = isUp ? upColor : downColor;

      // Wick
      ctx.strokeStyle = col;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(cx, yForPrice(c.high));
      ctx.lineTo(cx, yForPrice(c.low));
      ctx.stroke();

      // Body
      const yOpen = yForPrice(c.open);
      const yClose = yForPrice(c.close);
      const bodyTop = Math.min(yOpen, yClose);
      const bodyH = Math.max(1.5, Math.abs(yClose - yOpen));
      ctx.fillStyle = col;
      ctx.fillRect(cx - candleW / 2, bodyTop, candleW, bodyH);

      // Volume bar
      const vh = (c.volume / maxV) * volHeight;
      ctx.globalAlpha = 0.45;
      ctx.fillRect(cx - candleW / 2, volTop + volHeight - vh, candleW, vh);
      ctx.globalAlpha = 1;

      // News event marker on candle
      if (c.newsMarker) {
        const isBull = c.newsMarker.type === 'bull';
        const markerY = isBull ? Math.max(padTop + 10, yForPrice(c.high) - 10) : Math.min(padTop + priceHeight - 6, yForPrice(c.low) + 12);
        ctx.fillStyle = isBull ? upColor : downColor;
        ctx.beginPath();
        ctx.arc(cx, markerY, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 9px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(isBull ? '利' : '空', cx, markerY + 3);
        ctx.textAlign = 'left';
        ctx.font = '11px JetBrains Mono, monospace';
      }
    });

    // MA5 & MA10
    drawMALine(ctx, candles, 5, '#f59e0b', padLeft, step, yForPrice);
    drawMALine(ctx, candles, 10, '#38bdf8', padLeft, step, yForPrice);

    // Current price dashed line
    const curY = yForPrice(s.price);
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = s.price >= s.prevClose ? upColor : downColor;
    ctx.beginPath();
    ctx.moveTo(padLeft, curY);
    ctx.lineTo(w - padRight, curY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Price tag on right axis
    ctx.fillStyle = s.price >= s.prevClose ? upColor : downColor;
    ctx.fillRect(w - padRight + 2, curY - 9, 58, 18);
    ctx.fillStyle = '#fff';
    ctx.fillText(s.price.toFixed(2), w - padRight + 6, curY + 4);

    // Crosshair tooltip
    const tooltip = document.getElementById('chart-tooltip');
    if (hoverIndex >= 0 && hoverIndex < candles.length) {
      const hc = candles[hoverIndex];
      const cx = padLeft + hoverIndex * step + step / 2;
      ctx.strokeStyle = 'rgba(255,255,255,0.25)';
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(cx, padTop);
      ctx.lineTo(cx, h - 10);
      ctx.stroke();
      ctx.setLineDash([]);

      tooltip.classList.remove('hidden');
      const newsLine = hc.newsMarker
        ? `<div style="margin-top:3px;color:${hc.newsMarker.type === 'bull' ? '#fca5a5' : '#6ee7b7'};max-width:240px;">📰 ${hc.newsMarker.text}</div>`
        : '';
      tooltip.innerHTML = `
        <div class="mono">开: ${hc.open.toFixed(2)} &nbsp; 高: ${hc.high.toFixed(2)}</div>
        <div class="mono">低: ${hc.low.toFixed(2)} &nbsp; 收: ${hc.close.toFixed(2)}</div>
        <div class="mono">量: ${hc.volume}</div>
        ${newsLine}
      `;
    } else {
      tooltip.classList.add('hidden');
    }
  }

  function drawMALine(ctx, candles, period, color, padLeft, step, yForPrice) {
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    let started = false;
    for (let i = period - 1; i < candles.length; i++) {
      let sum = 0;
      for (let j = 0; j < period; j++) sum += candles[i - j].close;
      const ma = sum / period;
      const x = padLeft + i * step + step / 2;
      const y = yForPrice(ma);
      if (!started) {
        ctx.moveTo(x, y);
        started = true;
      } else {
        ctx.lineTo(x, y);
      }
    }
    ctx.stroke();
  }

  function drawIntradayChart(ctx, w, h, upColor, downColor) {
    const s = getActiveStock();
    const pts = s.intraday;
    const padLeft = 10;
    const padRight = 64;
    const padTop = 16;
    const chartH = h - padTop - 24;
    const chartW = w - padLeft - padRight;

    const prices = pts.map((p) => p.price);
    const maxDev = Math.max(
      s.prevClose * 0.02,
      ...prices.map((p) => Math.abs(p - s.prevClose))
    );
    const minP = s.prevClose - maxDev * 1.15;
    const maxP = s.prevClose + maxDev * 1.15;
    const range = maxP - minP || 1;

    const yForPrice = (p) => padTop + ((maxP - p) / range) * chartH;

    // PrevClose center line
    const refY = yForPrice(s.prevClose);
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = '#64748b';
    ctx.beginPath();
    ctx.moveTo(padLeft, refY);
    ctx.lineTo(w - padRight, refY);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.font = '11px JetBrains Mono, monospace';
    ctx.fillStyle = '#94a3b8';
    ctx.fillText(maxP.toFixed(2), w - padRight + 6, padTop + 8);
    ctx.fillText(s.prevClose.toFixed(2), w - padRight + 6, refY + 4);
    ctx.fillText(minP.toFixed(2), w - padRight + 6, padTop + chartH);

    if (pts.length < 2) return;

    // Price line
    const lineColor = s.price >= s.prevClose ? upColor : downColor;
    ctx.strokeStyle = lineColor;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    pts.forEach((pt, idx) => {
      const x = padLeft + (idx / Math.max(TICKS_PER_DAY, pts.length)) * chartW;
      const y = yForPrice(pt.price);
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // Average line (yellow)
    const avgSeries = [];
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    let cumSum = 0;
    pts.forEach((pt, idx) => {
      cumSum += pt.price;
      const avg = cumSum / (idx + 1);
      avgSeries.push(avg);
      const x = padLeft + (idx / Math.max(TICKS_PER_DAY, pts.length)) * chartW;
      const y = yForPrice(avg);
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // Intraday crosshair tooltip
    const tooltip = document.getElementById('chart-tooltip');
    if (hoverIndex >= 0 && hoverIndex < pts.length) {
      const hp = pts[hoverIndex].price;
      const havg = avgSeries[hoverIndex];
      const hpct = ((hp - s.prevClose) / s.prevClose) * 100;
      const cx = padLeft + (hoverIndex / Math.max(TICKS_PER_DAY, pts.length)) * chartW;
      ctx.strokeStyle = 'rgba(255,255,255,0.25)';
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(cx, padTop);
      ctx.lineTo(cx, padTop + chartH);
      ctx.stroke();
      ctx.setLineDash([]);

      tooltip.classList.remove('hidden');
      tooltip.innerHTML = `
        <div class="mono">现价: ¥${hp.toFixed(2)} (${hpct >= 0 ? '+' : ''}${hpct.toFixed(2)}%)</div>
        <div class="mono" style="color:#f59e0b">均价: ¥${havg.toFixed(2)}</div>
      `;
    } else {
      tooltip.classList.add('hidden');
    }
  }

  function renderOrderBook() {
    const s = getActiveStock();
    const asksEl = document.getElementById('asks-list');
    const bidsEl = document.getElementById('bids-list');
    const step = s.price >= 50 ? 0.05 : 0.01;

    let asksHtml = '';
    for (let i = 5; i >= 1; i--) {
      if (s.limitStatus === 1) {
        asksHtml += `
          <div class="ob-row">
            <span class="ob-label">卖${i}</span>
            <span class="ob-price mono neutral">--</span>
            <span class="ob-vol mono">--</span>
          </div>
        `;
      } else if (s.limitStatus === -1 && i === 1) {
        const sealVol = Math.floor(15000 + Math.random() * 25000);
        asksHtml += `
          <div class="ob-row" data-price="${s.price.toFixed(2)}">
            <div class="ob-bar" style="width:100%"></div>
            <span class="ob-label">卖1</span>
            <span class="ob-price mono down">${s.price.toFixed(2)}</span>
            <span class="ob-vol mono down">封 ${sealVol}</span>
          </div>
        `;
      } else {
        const p = round2(s.price + i * step);
        const vol = Math.floor(15 + Math.random() * 140);
        const barW = Math.min(100, Math.round((vol / 160) * 100));
        asksHtml += `
          <div class="ob-row" data-price="${p}">
            <div class="ob-bar" style="width:${barW}%"></div>
            <span class="ob-label">卖${i}</span>
            <span class="ob-price mono down">${p.toFixed(2)}</span>
            <span class="ob-vol mono">${vol}</span>
          </div>
        `;
      }
    }
    asksEl.innerHTML = asksHtml;

    let bidsHtml = '';
    for (let i = 1; i <= 5; i++) {
      if (s.limitStatus === -1) {
        bidsHtml += `
          <div class="ob-row">
            <span class="ob-label">买${i}</span>
            <span class="ob-price mono neutral">--</span>
            <span class="ob-vol mono">--</span>
          </div>
        `;
      } else if (s.limitStatus === 1 && i === 1) {
        const sealVol = Math.floor(15000 + Math.random() * 25000);
        bidsHtml += `
          <div class="ob-row" data-price="${s.price.toFixed(2)}">
            <div class="ob-bar" style="width:100%"></div>
            <span class="ob-label">买1</span>
            <span class="ob-price mono up">${s.price.toFixed(2)}</span>
            <span class="ob-vol mono up">封 ${sealVol}</span>
          </div>
        `;
      } else {
        const p = Math.max(0.01, round2(s.price - i * step));
        const vol = Math.floor(15 + Math.random() * 140);
        const barW = Math.min(100, Math.round((vol / 160) * 100));
        bidsHtml += `
          <div class="ob-row" data-price="${p}">
            <div class="ob-bar" style="width:${barW}%"></div>
            <span class="ob-label">买${i}</span>
            <span class="ob-price mono up">${p.toFixed(2)}</span>
            <span class="ob-vol mono">${vol}</span>
          </div>
        `;
      }
    }
    bidsEl.innerHTML = bidsHtml;

    const midEl = document.getElementById('ob-mid-price');
    midEl.textContent = s.price.toFixed(2);
    midEl.className = `mono ${s.price >= s.prevClose ? 'up' : 'down'}`;
    document.getElementById('spread-display').textContent = `价差: ${step.toFixed(2)}`;

    // Click order book price to fill limit input
    document.querySelectorAll('.ob-row').forEach((row) => {
      row.addEventListener('click', () => {
        document.getElementById('limit-price-input').value = row.dataset.price;
      });
    });
  }

  function renderTradeHints() {
    const s = getActiveStock();
    const lev = state.leverage || 1;
    const sharesInput = document.getElementById('trade-shares-input');
    const shares = Math.max(0, parseInt(sharesInput.value, 10) || 0);
    const gross = shares * s.price;
    const margin = gross / lev;
    document.getElementById('est-amount').textContent = `市值 ${formatMoney(gross)}`;
    const marginHint = document.getElementById('margin-hint');
    if (marginHint) {
      marginHint.textContent = lev > 1 ? `保证金(${lev}x) ≈ ${formatMoney(margin)}` : `(100股=1手)`;
    }

    const maxOpen = Math.floor((state.cash * lev) / (s.price * (1 + lev * COMMISSION_RATE)) / 100) * 100;
    const pos = state.positions[s.id];

    const buyLabel = document.getElementById('btn-buy-label');
    const sellLabel = document.getElementById('btn-sell-label');
    if (pos && pos.shares > 0 && pos.side === 'short') {
      if (buyLabel) buyLabel.textContent = '买回 / 平空';
      if (sellLabel) sellLabel.textContent = lev > 1 ? `加空 (${lev}x)` : '加空';
      document.getElementById('max-buy-hint').textContent = `可平 ${pos.shares} 股`;
      document.getElementById('max-sell-hint').textContent = `可空 ${Math.max(0, maxOpen)} 股`;
    } else if (pos && pos.shares > 0) {
      if (buyLabel) buyLabel.textContent = lev > 1 ? `加仓做多 (${lev}x)` : '买入 / 做多';
      if (sellLabel) sellLabel.textContent = '卖出 / 平仓';
      document.getElementById('max-buy-hint').textContent = `可买 ${Math.max(0, maxOpen)} 股`;
      document.getElementById('max-sell-hint').textContent = `可卖 ${pos.shares} 股`;
    } else {
      if (buyLabel) buyLabel.textContent = lev > 1 ? `做多 (${lev}x)` : '买入 / 做多';
      if (sellLabel) sellLabel.textContent = lev > 1 ? `做空 (${lev}x)` : '融券做空';
      document.getElementById('max-buy-hint').textContent = `可多 ${Math.max(0, maxOpen)} 股`;
      document.getElementById('max-sell-hint').textContent = `可空 ${Math.max(0, maxOpen)} 股`;
    }
  }

  function renderBottomTabs() {
    // Positions
    const posIds = Object.keys(state.positions).filter((id) => state.positions[id].shares > 0);
    document.getElementById('pos-count').textContent = posIds.length;
    const posTbody = document.getElementById('positions-tbody');
    const posEmpty = document.getElementById('positions-empty');

    if (posIds.length === 0) {
      posTbody.innerHTML = '';
      posEmpty.classList.remove('hidden');
    } else {
      posEmpty.classList.add('hidden');
      posTbody.innerHTML = posIds
        .map((id) => {
          const pos = state.positions[id];
          const s = state.stocks.find((x) => x.id === id);
          const entry = pos.entryPrice ?? pos.avgCost;
          const margin = pos.margin ?? pos.shares * entry;
          const mktVal = pos.shares * s.price;
          const pnl = getPosPnl(pos, s.price);
          const pnlPct = (pnl / (margin || 1)) * 100;
          const cls = pnl >= 0 ? 'up' : 'down';
          const isShort = pos.side === 'short';
          const lev = pos.leverage || 1;
          const sideBadge = `<span class="side-badge ${isShort ? 'short' : 'long'}">${isShort ? '空' : '多'}${lev > 1 ? ` ${lev}x` : ''}</span>`;
          return `
            <tr>
              <td><strong>${s.name}</strong>${sideBadge} <span class="hint mono">${s.id}</span></td>
              <td class="mono">${pos.shares}</td>
              <td class="mono">¥${entry.toFixed(2)}</td>
              <td class="mono ${cls}">¥${s.price.toFixed(2)}</td>
              <td class="mono">${formatMoney(mktVal)}</td>
              <td class="mono ${cls}">${pnl >= 0 ? '+' : ''}${formatMoney(pnl)} (${pnlPct >= 0 ? '+' : ''}${pnlPct.toFixed(2)}%)</td>
              <td>
                <div class="pos-actions-wrap">
                  ${
                    isShort
                      ? `<button class="mini-action-btn sell" data-close-short="${s.id}">平空</button>`
                      : `<button class="mini-action-btn" data-tp="${s.id}" title="在当前价+5%挂止盈单">+5%止盈</button>
                         <button class="mini-action-btn" data-sl="${s.id}" title="在当前价-3%挂止损单">-3%止损</button>
                         <button class="mini-action-btn sell" data-sell-all="${s.id}">清仓</button>`
                  }
                </div>
              </td>
            </tr>
          `;
        })
        .join('');

      posTbody.querySelectorAll('[data-close-short]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.getAttribute('data-close-short');
          const s = state.stocks.find((x) => x.id === id);
          const pos = state.positions[id];
          if (s && pos) executeBuy(s, pos.shares);
        });
      });

      posTbody.querySelectorAll('[data-tp]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.getAttribute('data-tp');
          const s = state.stocks.find((x) => x.id === id);
          const avail = getAvailableShares(id);
          if (s) placeConditionOrder(s, 'sell', round2(s.price * 1.05), avail);
        });
      });

      posTbody.querySelectorAll('[data-sl]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.getAttribute('data-sl');
          const s = state.stocks.find((x) => x.id === id);
          const avail = getAvailableShares(id);
          if (s) placeConditionOrder(s, 'sell', round2(s.price * 0.97), avail);
        });
      });

      posTbody.querySelectorAll('[data-sell-all]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.getAttribute('data-sell-all');
          const s = state.stocks.find((x) => x.id === id);
          const avail = getAvailableShares(id);
          if (s) executeSell(s, avail);
        });
      });
    }

    // Options
    const opts = Array.isArray(state.options) ? state.options : [];
    const optCountEl = document.getElementById('opt-count');
    if (optCountEl) optCountEl.textContent = opts.length;
    const optTbody = document.getElementById('options-tbody');
    const optEmpty = document.getElementById('options-empty');
    if (optTbody && optEmpty) {
      if (opts.length === 0) {
        optTbody.innerHTML = '';
        optEmpty.classList.remove('hidden');
      } else {
        optEmpty.classList.add('hidden');
        optTbody.innerHTML = opts
          .map((o) => {
            const s = state.stocks.find((x) => x.id === o.stockId);
            const curVal = s ? calcOptionValue(o, s.price) : 0;
            const pnl = curVal - o.premium;
            const pct = (pnl / o.premium) * 100;
            const cls = pnl >= 0 ? 'up' : 'down';
            return `
              <tr>
                <td><strong>${o.stockName}</strong></td>
                <td><span class="side-badge ${o.type === 'call' ? 'long' : 'short'}">${o.type === 'call' ? '看涨Call' : '看跌Put'} (${o.leverageMult}x)</span></td>
                <td class="mono">¥${o.strikePrice.toFixed(2)}</td>
                <td class="mono">${formatMoney(o.premium)}</td>
                <td class="mono ${cls}">${formatMoney(curVal)}</td>
                <td class="mono ${cls}">${pnl >= 0 ? '+' : ''}${formatMoney(pnl)} (${pct >= 0 ? '+' : ''}${pct.toFixed(1)}%)</td>
                <td class="mono hint">${o.ticksLeft} tick</td>
                <td><button class="mini-action-btn sell" data-close-opt="${o.id}">平仓兑现</button></td>
              </tr>
            `;
          })
          .join('');

        optTbody.querySelectorAll('[data-close-opt]').forEach((btn) => {
          btn.addEventListener('click', () => {
            closeOption(parseInt(btn.getAttribute('data-close-opt'), 10), false);
          });
        });
      }
    }

    // Orders
    document.getElementById('order-count').textContent = state.orders.length;
    const ordTbody = document.getElementById('orders-tbody');
    const ordEmpty = document.getElementById('orders-empty');
    if (state.orders.length === 0) {
      ordTbody.innerHTML = '';
      ordEmpty.classList.remove('hidden');
    } else {
      ordEmpty.classList.add('hidden');
      ordTbody.innerHTML = state.orders
        .map(
          (o) => `
          <tr>
            <td>${o.stockName}</td>
            <td class="${o.side === 'buy' ? 'up' : 'down'}">${o.label}</td>
            <td class="mono">¥${o.targetPrice.toFixed(2)}</td>
            <td class="mono">${o.shares}</td>
            <td>监控中</td>
            <td><button class="mini-action-btn" data-cancel-order="${o.id}">撤单</button></td>
          </tr>
        `
        )
        .join('');

      ordTbody.querySelectorAll('[data-cancel-order]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const oid = parseInt(btn.getAttribute('data-cancel-order'), 10);
          state.orders = state.orders.filter((x) => x.id !== oid);
          renderAll();
        });
      });
    }

    // History
    document.getElementById('hist-count').textContent = state.history.length;
    const histTbody = document.getElementById('history-tbody');
    const histEmpty = document.getElementById('history-empty');
    if (state.history.length === 0) {
      histTbody.innerHTML = '';
      histEmpty.classList.remove('hidden');
    } else {
      histEmpty.classList.add('hidden');
      histTbody.innerHTML = state.history
        .map((h) => {
          const pnlHtml =
            h.pnl !== null
              ? `<span class="${h.pnl >= 0 ? 'up' : 'down'}">${h.pnl >= 0 ? '+' : ''}${formatMoney(h.pnl)}</span>`
              : formatMoney(Math.abs(h.amount));
          return `
            <tr>
              <td class="mono hint">${h.time}</td>
              <td>${h.stockName}</td>
              <td class="${h.side === '买入' ? 'up' : 'down'}">${h.side}</td>
              <td class="mono">¥${h.price.toFixed(2)}</td>
              <td class="mono">${h.shares}</td>
              <td class="mono">${pnlHtml}</td>
            </tr>
          `;
        })
        .join('');
    }

    // Achievements
    const unlockedCount = Object.keys(state.achievements).length;
    document.getElementById('ach-count').textContent = unlockedCount;
    const achGrid = document.getElementById('achievements-grid');
    achGrid.innerHTML = ACHIEVEMENTS.map((a) => {
      const unlocked = !!state.achievements[a.id];
      return `
        <div class="ach-card ${unlocked ? 'unlocked' : ''}">
          <div class="ach-title">${unlocked ? '🏅 ' : '🔒 '}${a.title}</div>
          <div class="ach-desc">${a.desc}</div>
        </div>
      `;
    }).join('');

    renderCareerRecords();
  }

  // ==================== UI HELPERS & EVENTS ====================
  function showToast(msg, type = 'up') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = msg;
    container.appendChild(toast);
    setTimeout(() => {
      toast.remove();
    }, 3200);
  }

  function showModal(title, html, showRestart = false) {
    document.getElementById('modal-title').textContent = title;
    document.getElementById('modal-body').innerHTML = html;
    const restartBtn = document.getElementById('modal-restart-btn');
    const closeBtn = document.getElementById('modal-close-btn');
    if (showRestart) {
      restartBtn.classList.remove('hidden');
      closeBtn.textContent = '查看盘面';
    } else {
      restartBtn.classList.add('hidden');
      closeBtn.textContent = '继续交易';
    }
    document.getElementById('modal-overlay').classList.remove('hidden');
  }

  function setSpeed(speed) {
    state.speed = speed;
    document.querySelectorAll('.speed-btn').forEach((b) => {
      b.classList.toggle('active', parseInt(b.dataset.speed, 10) === speed);
    });
    if (timerId) clearInterval(timerId);
    if (speed > 0 && !state.gameOver) {
      timerId = setInterval(stepMarket, Math.floor(BASE_TICK_MS / speed));
    }
  }

  function bindEvents() {
    // Speed buttons
    document.querySelectorAll('.speed-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        setSpeed(parseInt(btn.dataset.speed, 10));
      });
    });

    // Color mode toggle
    document.getElementById('btn-color-mode').addEventListener('click', (e) => {
      const isUS = document.body.classList.toggle('theme-us');
      document.body.classList.toggle('theme-cn', !isUS);
      e.target.textContent = isUS ? '绿涨红跌' : '红涨绿跌';
      renderAll();
    });

    // Sound toggle
    document.getElementById('btn-sound').addEventListener('click', (e) => {
      AudioFX.enabled = !AudioFX.enabled;
      e.target.classList.toggle('active', AudioFX.enabled);
      e.target.textContent = AudioFX.enabled ? '🔊 音效' : '🔇 静音';
    });

    // Help modal
    document.getElementById('btn-help').addEventListener('click', () => {
      showModal(
        '📖 《散户生存战》生存指南',
        `
        <ul>
          <li><strong>实时波动</strong>：所有股票行情每秒自动跳动，支持 1x / 2x / 5x 加速与暂停（快捷键 <code>Space</code>）。</li>
          <li><strong>A股行情 · T+0 交易</strong>：当日买入即可当日卖出，随时做T冲浪（100股=1手）；主板 ±10%、创业板 ±20%、ST ±5%，涨停无法买入、跌停无法卖出！</li>
          <li><strong>生存压力</strong>：初始资金 <strong>¥100,000</strong>，每 3 天需缴纳 <strong>¥2,500</strong> 房租与生活费。</li>
          <li><strong>胜利条件</strong>：资产突破 <strong>¥1,000,000</strong>，或成功存活 <strong>30 天</strong>且保持盈利！</li>
          <li><strong>条件挂单</strong>：可切换“条件挂单”设置低吸买入、止盈或止损单，盘面到达价格自动触发。</li>
        </ul>
        `,
        false
      );
    });

    // Restart
    const restartGame = () => {
      document.getElementById('modal-overlay').classList.add('hidden');
      document.getElementById('news-log').innerHTML = '';
      clearSavedState();
      state = createInitialState();
      document.getElementById('limit-price-input').value = getActiveStock().price.toFixed(2);
      setSpeed(1);
      addNewsLog('新的一局开始！初始资金 ¥100,000，祝你在股海乘风破浪！', 'warn');
      renderAll();
    };

    document.getElementById('btn-restart').addEventListener('click', restartGame);
    document.getElementById('modal-restart-btn').addEventListener('click', restartGame);
    document.getElementById('modal-close-btn').addEventListener('click', () => {
      document.getElementById('modal-overlay').classList.add('hidden');
    });

    // Chart mode tabs
    document.querySelectorAll('.chart-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('.chart-tab').forEach((t) => t.classList.remove('active'));
        tab.classList.add('active');
        state.chartMode = tab.dataset.chart;
        renderChart();
      });
    });

    // Bottom tabs
    document.querySelectorAll('.bottom-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('.bottom-tab').forEach((t) => t.classList.remove('active'));
        document.querySelectorAll('.tab-pane').forEach((p) => p.classList.remove('active'));
        tab.classList.add('active');
        document.getElementById(`tab-${tab.dataset.tab}`).classList.add('active');
      });
    });

    // Order type tabs
    document.querySelectorAll('.otype-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.otype-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        state.orderType = btn.dataset.otype;
        const stockPanel = document.getElementById('stock-order-panel');
        const optPanel = document.getElementById('option-order-panel');
        const limitGroup = document.getElementById('limit-price-group');

        if (state.orderType === 'option') {
          stockPanel.classList.add('hidden');
          optPanel.classList.remove('hidden');
        } else {
          stockPanel.classList.remove('hidden');
          optPanel.classList.add('hidden');
          if (state.orderType === 'limit') {
            limitGroup.classList.remove('hidden');
            document.getElementById('limit-price-input').value = getActiveStock().price.toFixed(2);
          } else {
            limitGroup.classList.add('hidden');
          }
        }
      });
    });

    // Leverage buttons
    document.querySelectorAll('.lev-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.lev-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        state.leverage = parseInt(btn.dataset.lev, 10) || 1;
        renderTradeHints();
      });
    });

    // Option expiry & premium buttons
    document.querySelectorAll('.exp-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.exp-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        state.optionExpiry = parseInt(btn.dataset.exp, 10) || 1;
      });
    });

    document.querySelectorAll('.prem-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.getElementById('opt-premium-input').value = btn.dataset.prem;
      });
    });

    document.getElementById('btn-opt-call').addEventListener('click', () => {
      const prem = parseFloat(document.getElementById('opt-premium-input').value) || 0;
      buyOption(getActiveStock(), 'call', state.optionExpiry || 1, prem);
    });

    document.getElementById('btn-opt-put').addEventListener('click', () => {
      const prem = parseFloat(document.getElementById('opt-premium-input').value) || 0;
      buyOption(getActiveStock(), 'put', state.optionExpiry || 1, prem);
    });

    // Quick position % buttons
    document.querySelectorAll('.pct-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const pct = parseFloat(btn.dataset.pct);
        const s = getActiveStock();
        const lev = state.leverage || 1;
        const maxOpen = Math.floor((state.cash * lev) / (s.price * (1 + lev * COMMISSION_RATE)) / 100) * 100;
        const maxSell = getAvailableShares(s.id);

        let targetShares = Math.floor((maxOpen * pct) / 100) * 100;
        if (targetShares < 100 && maxSell > 0) {
          targetShares = Math.max(100, Math.floor((maxSell * pct) / 100) * 100);
        }
        document.getElementById('trade-shares-input').value = Math.max(100, targetShares);
        renderTradeHints();
      });
    });

    document.getElementById('trade-shares-input').addEventListener('input', renderTradeHints);

    // Buy / Sell
    document.getElementById('btn-buy').addEventListener('click', () => {
      const s = getActiveStock();
      const shares = parseInt(document.getElementById('trade-shares-input').value, 10) || 0;
      if (state.orderType === 'market') {
        executeBuy(s, shares);
      } else {
        const target = parseFloat(document.getElementById('limit-price-input').value);
        placeConditionOrder(s, 'buy', target, shares);
      }
    });

    document.getElementById('btn-sell').addEventListener('click', () => {
      const s = getActiveStock();
      const shares = parseInt(document.getElementById('trade-shares-input').value, 10) || 0;
      if (state.orderType === 'market') {
        executeSell(s, shares);
      } else {
        const target = parseFloat(document.getElementById('limit-price-input').value);
        placeConditionOrder(s, 'sell', target, shares);
      }
    });

    // Canvas hover crosshair (both K-line and Intraday)
    const canvas = document.getElementById('market-canvas');
    canvas.addEventListener('mousemove', (e) => {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const s = getActiveStock();
      const chartW = rect.width - 74;
      if (state.chartMode === 'kline') {
        const total = Math.min(s.candles.length + 1, state.klineCount || 60);
        const idx = Math.floor(((x - 10) / chartW) * total);
        hoverIndex = idx >= 0 && idx < total ? idx : -1;
      } else {
        const total = Math.max(TICKS_PER_DAY, s.intraday.length);
        const idx = Math.round(((x - 10) / chartW) * total);
        hoverIndex = idx >= 0 && idx < s.intraday.length ? idx : -1;
      }
      renderChart();
    });

    canvas.addEventListener(
      'wheel',
      (e) => {
        if (state.chartMode !== 'kline') return;
        e.preventDefault();
        const cur = state.klineCount || 60;
        state.klineCount = Math.max(20, Math.min(90, cur + (e.deltaY > 0 ? 10 : -10)));
        document.querySelectorAll('.kz-btn').forEach((b) => {
          b.classList.toggle('active', parseInt(b.dataset.kz, 10) === state.klineCount);
        });
        renderChart();
      },
      { passive: false }
    );

    // Watchlist filter buttons
    document.querySelectorAll('.wf-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.wf-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        state.watchlistFilter = btn.dataset.wf;
        renderWatchlist();
      });
    });

    // K-line zoom buttons
    document.querySelectorAll('.kz-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.kz-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        state.klineCount = parseInt(btn.dataset.kz, 10);
        renderChart();
      });
    });

    canvas.addEventListener('mouseleave', () => {
      hoverIndex = -1;
      renderChart();
    });

    // Keyboard shortcuts
    window.addEventListener('keydown', (e) => {
      if (e.target.tagName === 'INPUT') return;
      if (e.code === 'Space') {
        e.preventDefault();
        setSpeed(state.speed === 0 ? 1 : 0);
      } else if (e.key >= '1' && e.key <= '5') {
        const idx = parseInt(e.key, 10) - 1;
        if (state.stocks[idx]) {
          state.activeStockId = state.stocks[idx].id;
          renderAll();
        }
      }
    });

    window.addEventListener('resize', () => renderChart());
  }

  // ==================== PERSISTENCE ====================
  const SAVE_KEY = 'sanhu_survival_v1';
  const RECORD_KEY = 'sanhu_survival_records_v1';

  function loadRecords() {
    try {
      const raw = localStorage.getItem(RECORD_KEY);
      if (raw) return JSON.parse(raw);
    } catch (_) {}
    return { gamesPlayed: 0, wins: 0, bestAssets: INITIAL_CASH, bestPct: 0, bestRank: '暂无' };
  }

  function updateCareerRecords(isWin, assets, pct, rank) {
    try {
      const rec = loadRecords();
      rec.gamesPlayed += 1;
      if (isWin) rec.wins += 1;
      if (assets > rec.bestAssets) {
        rec.bestAssets = assets;
        rec.bestRank = rank;
      }
      if (pct > rec.bestPct) rec.bestPct = pct;
      localStorage.setItem(RECORD_KEY, JSON.stringify(rec));
    } catch (_) {}
  }

  function renderCareerRecords() {
    const grid = document.getElementById('records-grid');
    if (!grid) return;
    const rec = loadRecords();
    const winRate = rec.gamesPlayed > 0 ? ((rec.wins / rec.gamesPlayed) * 100).toFixed(1) : '0.0';
    grid.innerHTML = `
      <div class="record-card">
        <div class="record-label">累计挑战局数</div>
        <div class="record-val mono">${rec.gamesPlayed} 局</div>
      </div>
      <div class="record-card">
        <div class="record-label">成功生存次数</div>
        <div class="record-val mono up">${rec.wins} 次 (${winRate}%)</div>
      </div>
      <div class="record-card">
        <div class="record-label">历史最高资产</div>
        <div class="record-val mono">${formatMoney(rec.bestAssets)}</div>
      </div>
      <div class="record-card">
        <div class="record-label">最佳单局收益率</div>
        <div class="record-val mono ${rec.bestPct >= 0 ? 'up' : 'down'}">${rec.bestPct >= 0 ? '+' : ''}${rec.bestPct.toFixed(2)}%</div>
      </div>
      <div class="record-card">
        <div class="record-label">最高散户称号</div>
        <div class="record-val warn">${rec.bestRank}</div>
      </div>
    `;
  }

  function saveGameState() {
    try {
      if (!state || state.gameOver) return;
      localStorage.setItem(SAVE_KEY, JSON.stringify(state));
    } catch (_) {}
  }

  function createStockInstance(def) {
    const candles = generateInitialCandles(def.initPrice, def.vol, 45);
    const lastClose = candles[candles.length - 1].close;
    return {
      ...def,
      price: lastClose,
      prevClose: lastClose,
      openPrice: lastClose,
      dayHigh: lastClose,
      dayLow: lastClose,
      candles,
      currentCandle: {
        open: lastClose,
        high: lastClose,
        low: lastClose,
        close: lastClose,
        volume: Math.floor(200 + Math.random() * 400),
        ticks: 0,
      },
      intraday: [{ price: lastClose, vol: 100 }],
      spark: candles.slice(-20).map((c) => c.close),
      newsBoost: 0,
      newsTicks: 0,
      newsDuration: 1,
      activeNewsText: '',
      momentum: 0,
      regime: 'normal',
      regimeTicks: 0,
      limitStatus: 0,
    };
  }

  function loadGameState() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || parsed.gameOver || !Array.isArray(parsed.stocks)) return null;
      const existingIds = new Set(parsed.stocks.map((s) => s.id));
      for (const def of STOCK_DEFS) {
        if (!existingIds.has(def.id)) {
          parsed.stocks.push(createStockInstance(def));
        }
      }
      return parsed;
    } catch (_) {
      return null;
    }
  }

  function clearSavedState() {
    try {
      localStorage.removeItem(SAVE_KEY);
    } catch (_) {}
  }

  // ==================== BOOT ====================
  const restored = loadGameState();
  state = restored || createInitialState();
  bindEvents();
  if (restored) {
    addNewsLog(`已恢复第 ${state.day} 天交易进度，行情继续！`, 'warn');
    showToast(`💾 已自动恢复第 ${state.day} 天存档`, 'up');
  } else {
    addNewsLog('欢迎来到《散户生存战》！行情实时波动，祝你早日实现百万小目标！', 'warn');
  }
  renderAll();
  setSpeed(state.speed > 0 ? state.speed : 1);
})();
