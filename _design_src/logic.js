class Component extends DCLogic {
  state = {
    capTab: 'detect',
    step: 0,
    playing: false,
    bread: '바게트',
    situation: '한산 시간 채우기',
    discount: '20%',
    tone: '정중하게',
    aiLoading: false,
    aiHeadline: '오늘만 바게트 20% 할인',
    aiCaption: '오늘 새벽 갓 구운 바게트가 아직 따끈해요.\n단골 여러분께만 살짝, 오후 3–6시 20% 할인으로 모실게요.',
    aiHashtags: ['#망원동베이커리', '#오븐베이커리', '#바게트', '#단골이벤트'],
    aiError: null,
    aiHasGenerated: false,
    aiTimestamp: '방금 전',
    weather: 'sun',
    day: 3,
  };

  componentWillUnmount() {
    if (this._timer) clearInterval(this._timer);
  }

  togglePlay = () => {
    if (this.state.playing) {
      clearInterval(this._timer);
      this._timer = null;
      this.setState({ playing: false });
    } else {
      this.setState({ playing: true });
      this._timer = setInterval(() => {
        this.setState(s => {
          if (s.step >= 5) {
            clearInterval(this._timer);
            this._timer = null;
            return { step: 5, playing: false };
          }
          return { step: s.step + 1 };
        });
      }, 2200);
    }
  };

  goStep = (n) => {
    if (this._timer) { clearInterval(this._timer); this._timer = null; }
    this.setState({ step: n, playing: false });
  };

  setField = (key, val) => () => this.setState({ [key]: val });

  generateAI = async () => {
    if (this.state.aiLoading) return;
    this.setState({ aiLoading: true, aiError: null });
    const { bread, situation, discount, tone } = this.state;

    const prompt = `당신은 망원동 동네 빵집 '베이커리 오븐'을 운영하는 사장님의 인스타그램 마케팅 어시스턴트입니다.

다음 조건에 맞는 인스타그램 게시물 한 개를 작성하세요:
- 주제 빵: ${bread}
- 상황: ${situation}
- 할인: ${discount}
- 말투: ${tone}

반드시 아래 형식의 JSON으로만 응답하세요. 다른 설명, 코드블록(\`\`\`) 모두 금지:
{
  "headline": "15자 이내의 한 줄 헤드라인",
  "caption": "2~3줄짜리 본문 (줄바꿈은 \\n으로). 따뜻하고 ${tone} 말투.",
  "hashtags": ["#해시1", "#해시2", "#해시3", "#해시4"]
}`;

    try {
      const text = await window.claude.complete(prompt);
      let parsed;
      try {
        parsed = JSON.parse(text);
      } catch (e) {
        const match = text.match(/\{[\s\S]*\}/);
        if (!match) throw new Error('JSON 형식 응답이 아님');
        parsed = JSON.parse(match[0]);
      }
      const now = new Date();
      const hh = String(now.getHours()).padStart(2, '0');
      const mm = String(now.getMinutes()).padStart(2, '0');
      this.setState({
        aiLoading: false,
        aiHeadline: parsed.headline || '',
        aiCaption: parsed.caption || '',
        aiHashtags: Array.isArray(parsed.hashtags) ? parsed.hashtags.slice(0, 5) : [],
        aiHasGenerated: true,
        aiTimestamp: `오늘 ${hh}:${mm}`,
      });
    } catch (err) {
      this.setState({
        aiLoading: false,
        aiError: '생성 중 문제가 발생했어요. 잠시 후 다시 시도해주세요.',
      });
    }
  };

  makeChips(values, currentKey, currentVal) {
    const active = 'border:none; background:#1d1d1f; color:#fff; padding:7px 13px; border-radius:980px; font-size:11.5px; font-weight:500; cursor:pointer; font-family:inherit; letter-spacing:-0.01em; white-space:nowrap; flex-shrink:0;';
    const inactive = 'border:1px solid rgba(0,0,0,0.12); background:#fff; color:#3a3a3c; padding:7px 13px; border-radius:980px; font-size:11.5px; font-weight:500; cursor:pointer; font-family:inherit; letter-spacing:-0.01em; white-space:nowrap; flex-shrink:0;';
    return values.map(v => ({
      label: v,
      style: v === currentVal ? active : inactive,
      onClick: this.setField(currentKey, v),
    }));
  }

  renderVals() {
    const s = this.state;

    const tabBase = 'flex:1; border:none; padding:9px 10px; font-size:12.5px; font-weight:500; cursor:pointer; border-radius:9px; font-family:inherit; letter-spacing:-0.01em; transition:all 0.2s;';
    const tabActive = tabBase + ' background:#fff; color:#1d1d1f; box-shadow:0 1px 3px rgba(0,0,0,0.08);';
    const tabInactive = tabBase + ' background:transparent; color:#6e6e73;';

    const pillBase = 'flex-shrink:0; border:none; padding:7px 13px; font-size:11.5px; font-weight:500; cursor:pointer; border-radius:980px; font-family:inherit; letter-spacing:-0.01em; transition:all 0.2s;';
    const pillStyle = (i) => s.step === i
      ? pillBase + ' background:#1d1d1f; color:#fff;'
      : pillBase + ' background:#f5f5f7; color:#6e6e73;';

    const scenarios = [
      { eyebrow: '01 · 이상감지', title: '평소와 다르면, 즉시 알아챕니다.', time: '2시 14분' },
      { eyebrow: '02 · AI 액션 생성', title: '문구·할인·타깃까지 자동 작성.', time: '2시 14분' },
      { eyebrow: '03 · 사장님 승인', title: '읽고, 탭 한 번이면 끝.', time: '2시 22분' },
      { eyebrow: '04 · 발송', title: '인스타·A4 동시에 나갑니다.', time: '2시 23분' },
      { eyebrow: '05 · 효과측정', title: '결과를 추측이 아니라 숫자로.', time: '3시 35분' },
      { eyebrow: '06 · 재학습', title: '잘 된 패턴은 강화됩니다.', time: '5시 02분' },
    ];
    const sc = scenarios[s.step];

    const generateActive = !s.aiLoading;
    const generateBtnStyle = 'width:100%; margin-top:18px; background:' + (generateActive ? '#1d1d1f' : '#86868b') + '; color:#fff; border:none; border-radius:980px; padding:13px; font-size:13.5px; font-weight:600; cursor:' + (generateActive ? 'pointer' : 'wait') + '; font-family:inherit; letter-spacing:-0.01em; display:inline-flex; align-items:center; justify-content:center; gap:8px;';
    const generateLabel = s.aiLoading
      ? '✨ AI가 캡션을 쓰는 중…'
      : '✨ Wingman AI로 생성하기';

    // discount sticker
    const discountSticker = s.discount === '없음' ? '오늘만!' : `−${s.discount.replace('1+1','50')}`;
    const showDiscountSticker = s.discount !== '없음';

    // ===== Forecaster =====
    const weatherMult = { sun: 1.18, cloud: 1.0, rain: 0.78 }[s.weather];
    const isWeekend = s.day === 5 || s.day === 6;
    const dayMult = isWeekend ? 1.32 : 1.0;
    const baseItems = [
      { name: '소금빵',   base: 55, price: 3800 },
      { name: '크루아상', base: 42, price: 4200 },
      { name: '바게트',   base: 24, price: 5500 },
      { name: '통밀빵',   base: 18, price: 4800 },
      { name: '단팥빵',   base: 35, price: 3200 },
    ];
    const maxPossibleQty = Math.max(...baseItems.map(it => it.base)) * 1.18 * 1.32;
    const baselineRevenue = baseItems.reduce((sum, it) => sum + it.base * it.price, 0);
    const forecast = baseItems.map(it => {
      const rawQty = it.base * weatherMult * dayMult;
      const qty = Math.round(rawQty);
      const deltaPct = Math.round((qty / it.base - 1) * 100);
      let delta, deltaColor;
      if (deltaPct >= 5)        { delta = '+' + deltaPct + '%'; deltaColor = '#0a7a3c'; }
      else if (deltaPct <= -5)  { delta = deltaPct + '%';        deltaColor = '#c03128'; }
      else                       { delta = '평소';                deltaColor = '#86868b'; }
      const pct = (rawQty / maxPossibleQty * 100) + '%';
      return { name: it.name, qty, delta, deltaColor, pct };
    });
    const totalRevenue = forecast.reduce((sum, it, i) => sum + it.qty * baseItems[i].price, 0);
    const revenueDeltaPct = Math.round((totalRevenue / baselineRevenue - 1) * 100);
    const forecastRevenue = '약 ' + Math.round(totalRevenue / 10000) + '만원';
    let forecastDelta, revenueDeltaColor;
    if (revenueDeltaPct >= 3)       { forecastDelta = '+' + revenueDeltaPct + '%'; revenueDeltaColor = '#34c759'; }
    else if (revenueDeltaPct <= -3) { forecastDelta = revenueDeltaPct + '%';        revenueDeltaColor = '#ff453a'; }
    else                            { forecastDelta = '±0%';                        revenueDeltaColor = '#a1a1a6'; }

    const wActive = 'border:none; background:#1d1d1f; color:#fff; border-radius:14px; padding:14px 10px; cursor:pointer; font-family:inherit; display:flex; flex-direction:column; align-items:center; justify-content:center; transition:all 0.2s; box-shadow:0 6px 18px -6px rgba(29,29,31,0.35);';
    const wInactive = 'border:1px solid rgba(0,0,0,0.08); background:#fff; color:#1d1d1f; border-radius:14px; padding:14px 10px; cursor:pointer; font-family:inherit; display:flex; flex-direction:column; align-items:center; justify-content:center; transition:all 0.2s;';

    const dayLabels = ['월','화','수','목','금','토','일'];
    const dayActive = 'border:none; background:#1d1d1f; color:#fff; padding:9px 0; border-radius:10px; font-size:12px; font-weight:600; cursor:pointer; font-family:inherit; letter-spacing:-0.01em;';
    const dayInactive = 'border:1px solid rgba(0,0,0,0.08); background:#fff; color:#3a3a3c; padding:9px 0; border-radius:10px; font-size:12px; font-weight:500; cursor:pointer; font-family:inherit; letter-spacing:-0.01em;';
    const dayChips = dayLabels.map((label, i) => ({
      label,
      style: i === s.day ? dayActive : dayInactive,
      onClick: this.setField('day', i),
    }));

    // ===== Circular loop dots =====
    const dotInactive = 'width:56px; height:56px; border-radius:50%; display:flex; flex-direction:column; align-items:center; justify-content:center; border:1px solid rgba(0,0,0,0.06); background:#fff; color:#1d1d1f; cursor:pointer; font-family:inherit; box-shadow:0 1px 3px rgba(0,0,0,0.06); transition:all 0.25s ease;';
    const dotActive   = 'width:56px; height:56px; border-radius:50%; display:flex; flex-direction:column; align-items:center; justify-content:center; border:none; background:#1d1d1f; color:#fff; cursor:pointer; font-family:inherit; box-shadow:0 10px 26px -6px rgba(29,29,31,0.45), 0 0 0 6px rgba(29,29,31,0.05); transform:scale(1.12); transition:all 0.25s ease;';
    const dotStyle = (i) => i === s.step ? dotActive : dotInactive;
    const circ = 2 * Math.PI * 108;
    const progressDash = ((s.step + 1) / 6 * circ).toFixed(2) + ' ' + circ.toFixed(2);
    const stepNumDisplay = String(s.step + 1).padStart(2, '0');

    return {
      // forecaster
      forecast,
      forecastRevenue,
      forecastDelta,
      revenueDeltaColor,
      dayChips,
      weatherSunStyle: s.weather === 'sun' ? wActive : wInactive,
      weatherCloudStyle: s.weather === 'cloud' ? wActive : wInactive,
      weatherRainStyle: s.weather === 'rain' ? wActive : wInactive,
      setWeatherSun: this.setField('weather', 'sun'),
      setWeatherCloud: this.setField('weather', 'cloud'),
      setWeatherRain: this.setField('weather', 'rain'),

      // circular diagram
      progressDash,
      stepNumDisplay,
      stepDotStyle0: dotStyle(0),
      stepDotStyle1: dotStyle(1),
      stepDotStyle2: dotStyle(2),
      stepDotStyle3: dotStyle(3),
      stepDotStyle4: dotStyle(4),
      stepDotStyle5: dotStyle(5),

      // capabilities
      capDetect: s.capTab === 'detect',
      capAction: s.capTab === 'action',
      capMeasure: s.capTab === 'measure',
      tabDetectStyle: s.capTab === 'detect' ? tabActive : tabInactive,
      tabActionStyle: s.capTab === 'action' ? tabActive : tabInactive,
      tabMeasureStyle: s.capTab === 'measure' ? tabActive : tabInactive,
      selectDetect: () => this.setState({ capTab: 'detect' }),
      selectAction: () => this.setState({ capTab: 'action' }),
      selectMeasure: () => this.setState({ capTab: 'measure' }),

      // scenario
      s0: s.step === 0, s1: s.step === 1, s2: s.step === 2,
      s3: s.step === 3, s4: s.step === 4, s5: s.step === 5,
      scenarioEyebrow: sc.eyebrow,
      scenarioTitle: sc.title,
      scenarioTime: sc.time,
      scenarioProgress: (((s.step + 1) / 6) * 100) + '%',
      stepPillStyle0: pillStyle(0),
      stepPillStyle1: pillStyle(1),
      stepPillStyle2: pillStyle(2),
      stepPillStyle3: pillStyle(3),
      stepPillStyle4: pillStyle(4),
      stepPillStyle5: pillStyle(5),
      scenarioGoto0: () => this.goStep(0),
      scenarioGoto1: () => this.goStep(1),
      scenarioGoto2: () => this.goStep(2),
      scenarioGoto3: () => this.goStep(3),
      scenarioGoto4: () => this.goStep(4),
      scenarioGoto5: () => this.goStep(5),
      togglePlay: this.togglePlay,
      playLabel: s.playing ? '⏸  일시정지' : '▶  자동 재생',

      // AI studio chips
      breadChips: this.makeChips(['소금빵', '크루아상', '바게트', '통밀빵', '식빵', '단팥빵'], 'bread', s.bread),
      situationChips: this.makeChips(['한산 시간 채우기', '마감 임박 할인', '신메뉴 예고', '단골 감사'], 'situation', s.situation),
      discountChips: this.makeChips(['없음', '10%', '20%', '30%', '1+1'], 'discount', s.discount),
      toneChips: this.makeChips(['정중하게', '친근하게', '감성적으로'], 'tone', s.tone),

      // AI studio result
      aiLoading: s.aiLoading,
      aiHeadline: s.aiHeadline,
      aiCaption: s.aiCaption,
      aiHashtags: s.aiHashtags,
      aiTimestamp: s.aiTimestamp,
      hasGenerated: s.aiHasGenerated,
      showError: !!s.aiError,
      aiError: s.aiError || '',
      generateAI: this.generateAI,
      generateBtnStyle,
      generateLabel,
      discountSticker,
      showDiscountSticker,
    };
  }
}
