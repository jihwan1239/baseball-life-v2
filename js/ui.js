// ===== 화면 UI (시뮬레이션 전용) =====

const UI = (() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const G = () => Game.S;
  const view = { tab: 'home', season: 'cur', chart: 'auto', sprayF: 'all', pitchF: 'all', pitchMode: 'dot', phoneApp: 'home', phoneFrom: 'home', phonePerson: null, asset: 'house' };
  let busy = false, autoStop = false, lastFocus = null;
  let inboxPage = 0;
  let seasonSection='mine';
  const foldPrefs=(()=>{try{return JSON.parse(localStorage.getItem('careerHigh.fold.v1')||'{}')||{};}catch{return {};}})();
  function foldCard(key,html,caption,urgent=false){if(!html)return '';const m=html.match(/<h3>([\s\S]*?)<\/h3>/);return `<details class="card fold-card" data-fold="${key}" ${urgent||foldPrefs[key]===true?'open':''}><summary><span><b>${m?m[1]:esc(caption)}</b><small>${esc(caption)}</small></span><span class="fold-arrow">⌄</span></summary><div class="fold-content">${html}</div></details>`;}


  // ---------- 아이콘 ----------
  const P = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const IC = {
    home: P('<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>'),
    swap: P('<path d="M7 4 3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7"/>'),
    plane: P('<path d="M2 16l20-7-20-7 4 7-4 7zM6 9h8"/>'),
    season: P('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'),
    player: P('<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>'),
    life: P('<path d="M12 21s-7.5-4.6-9.3-9.2C1.4 8.5 3.6 5 7 5c2 0 3.4 1.1 5 3 1.6-1.9 3-3 5-3 3.4 0 5.6 3.5 4.3 6.8C19.5 16.4 12 21 12 21z"/>'),
    record: P('<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4"/>'),
    gear: P('<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/>'),
    train: P('<path d="M6 7v10M18 7v10M3 10v4M21 10v4M6 12h12"/>'),
    rest: P('<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>'),
    star: P('<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z"/>'),
    coin: P('<circle cx="12" cy="12" r="9"/><path d="M8 9l2 6 2-5 2 5 2-6M7 12h10"/>'),
    fan: P('<path d="M3 11v2a2 2 0 0 0 2 2h1l5 4V5L6 9H5a2 2 0 0 0-2 2zM16 8a5 5 0 0 1 0 8M19 5a9 9 0 0 1 0 14"/>'),
    video: P('<rect x="3" y="6" width="13" height="12" rx="2"/><path d="m16 10 5-3v10l-5-3"/>'),
    book: P('<path d="M4 4h6a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4zM20 4h-6a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h7z"/>'),
    heart: P('<path d="M12 21s-7.5-4.6-9.3-9.2C1.4 8.5 3.6 5 7 5c2 0 3.4 1.1 5 3 1.6-1.9 3-3 5-3 3.4 0 5.6 3.5 4.3 6.8C19.5 16.4 12 21 12 21z"/>'),
    house: P('<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/><path d="M9 21v-6h6v6"/>'),
    car: P('<path d="M5 17H3v-5l2-5h14l2 5v5h-2M5 12h14"/><circle cx="7.5" cy="17" r="2"/><circle cx="16.5" cy="17" r="2"/>'),
    flag: P('<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>'),
    chev: P('<path d="m9 6 6 6-6 6"/>'),
    phone: P('<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>'),
    gift: P('<rect x="3" y="8" width="18" height="13" rx="1"/><path d="M3 12h18M12 8v13M12 8S10 3 7.5 4 9 8 12 8zM12 8s2-5 4.5-4S15 8 12 8z"/>'),
    play: P('<path d="M6 4l14 8-14 8z"/>'),
  };
  IC.love = IC.heart;

  // ---------- 팀 컬러 ----------
  function lum(hex) { const n = parseInt(hex.slice(1), 16); return (0.299 * (n >> 16 & 255) + 0.587 * (n >> 8 & 255) + 0.114 * (n & 255)) / 255; }
  function applyTeam() {
    try { const t = localStorage.getItem('baseballLife.theme'); if (t) document.documentElement.dataset.theme = t; else delete document.documentElement.dataset.theme; } catch (e) { /* */ }
    const S = G(); if (!S) return;
    if (S.phase === 'RETIRED' && !S.team) return;
    const c = Game.myColors();
    let col = c.c1;
    if (lum(col) < 0.12 && lum(c.c2) > 0.12 && lum(c.c2) < 0.85) col = c.c2;
    if (lum(col) < 0.12) col = '#4a5568';
    const r = document.documentElement.style;
    r.setProperty('--team', col);
    r.setProperty('--team-ink', lum(col) > 0.62 ? '#191f28' : '#ffffff');
  }

  // ---------- 공통 ----------
  function bar(v, max = 100, cls = '') { return `<div class="bar ${cls}"><i style="width:${Math.max(0, Math.min(100, v / max * 100))}%"></i></div>`; }
  function gradeTag(v) { const g = Game.grade(v); return `<span class="gr gr-${g}">${g}</span>`; }
  function starStr(n) { return '★'.repeat(n) + '☆'.repeat(5 - n); }
  // 공공장소 모드: 데이트/특급 데이트 사진 대신 일반 사진만
  function publicMode() { try { return localStorage.getItem('baseballLife.public') === '1'; } catch (e) { return false; } }
  function assetPhoto(id, name) {
    const key = id === 'parents' ? 'apt' : id;
    return `<img class="asset-photo" src="images/assets/${key}.webp" alt="${esc(name)}" decoding="async" onerror="if(!this.dataset.r){this.dataset.r=1;this.src='images/assets/${key}.webp?r='+Date.now()}else this.remove()">`;
  }
  function playerStage(age) {
    return age < 19 ? 'young' : age < 26 ? 'rookie' : age < 33 ? 'prime' : age < 40 ? 'veteran' : 'senior';
  }
  function playerPortraitSrc() {
    const S = G() || {};
    const stage = playerStage(S.age || 16);
    let seed = Number(S.look?.profileSeed);
    if (!Number.isFinite(seed) || seed <= 0) {
      seed = 0;
      for (const ch of `${S.name || 'player'}|${S.num || 0}`) seed = (Math.imul(seed, 31) + ch.charCodeAt(0)) >>> 0;
    }
    // Keep the same face set throughout a career, including after loading.
    return seed % 2 === 0 ? `images/player/${stage}.webp` : `images/player/real/${stage}.webp`;
  }
  function photo(id, night) {
    if (id === 'player') {
      const age = G()?.age || 16;
      const stage = playerStage(age);
      return `<img src="${playerPortraitSrc()}?v=2.1.1" alt="${age}세 야구 선수 프로필" decoding="async" onerror="if(!this.dataset.fallback){this.dataset.fallback='1';this.src='images/player/${stage}.webp?v=2.1.1'}else{this.remove()}">`;
    }
    const sfx = publicMode() ? '' : night === 'date' ? '_date' : night ? '_night' : '';
    return sfx ? `<img src="images/${id}${sfx}.jpg" alt="" onerror="this.onerror=null;this.src='images/${id}.jpg'">` : `<img src="images/${id}.jpg" alt="" onerror="this.remove()">`;
  }
  function toast(t) { const e = $('#toast'); e.textContent = t; e.className = 'on'; clearTimeout(e._t); e._t = setTimeout(() => (e.className = ''), 1800); }

  // ---------- 시트 ----------
  const mq = []; let open = false;
  function sheet(o) { mq.push(o); if (!open) { lastFocus = document.activeElement; nextSheet(); } }
  function nextSheet() {
    const o = mq.shift();
    const root = $('#modal-root');
    if (!o) { open = false; root.className = ''; root.innerHTML = ''; $('#app').inert = false; document.body.classList.remove('modal-open'); if(lastFocus?.isConnected) lastFocus.focus({preventScroll:true}); return; }
    open = true; root.className = 'on'; $('#app').inert = true; document.body.classList.add('modal-open');
    root.innerHTML = `<div class="sheet ${o.className||''}" role="dialog" aria-modal="true" aria-label="${esc(o.title ? String(o.title).replace(/<[^>]*>/g,'') : '게임 알림')}" tabindex="-1">${o.title ? `<h2>${o.title}</h2>` : ''}<div class="s-body"></div><div class="s-btns ${o.row ? 'row' : ''}"></div></div>`;
    const body = $('.s-body', root);
    if (typeof o.body === 'string') body.innerHTML = o.body; else if (o.body) body.appendChild(o.body);
    const close = () => nextSheet();
    if (o.onRender) o.onRender(body, close);
    (o.buttons || [{ label: '확인' }]).forEach((b) => {
      const e = document.createElement('button');
      e.className = 'btn ' + (b.cls || '');
      e.innerHTML = b.label; if (b.disabled) e.disabled = true;
      e.onclick = () => { close(); if (b.onClick) b.onClick(); };
      $('.s-btns', root).appendChild(e);
    });
    root.onclick = (e) => { if (e.target === root && o.dismiss) close(); };
    root.onkeydown = e => { if(e.key === 'Escape' && o.dismiss) { e.preventDefault(); close(); } if(e.key === 'Tab'){ const f=$$('button:not(:disabled),input:not(:disabled),select,textarea,[tabindex="0"]',root).filter(x=>x.getClientRects().length); if(!f.length){e.preventDefault();return;} if(e.shiftKey && (document.activeElement===f[0] || document.activeElement=== $('.sheet',root))){e.preventDefault();f.at(-1).focus();}else if(!e.shiftKey && document.activeElement===f.at(-1)){e.preventDefault();f[0].focus();}} };
    $('.sheet',root).focus({preventScroll:true});
  }
  function clearSheets() { mq.length = 0; nextSheet(); }

  // ---------- 렌더 ----------
  function render() {
    const S = G();
    applyTeam();
    if (!S) return intro();
    if (S.phase === 'RETIRED') return ending();
    const s = $('#screen');
    s.className = 'screen' + (view.tab==='home'?' has-week-dock':view.tab==='phone'?' smart-screen':'');
    s.innerHTML = view.tab==='phone'?phoneApp():({ home, season, player, record })[view.tab]() + (view.tab==='home'?weekDock():'') + tabbar();
    s.onclick = onClick;
    const history=s.querySelector?.('.smart-chat-history');if(history)history.scrollTop=history.scrollHeight;
    $$('[data-fold]',s).forEach(d=>d.addEventListener('toggle',()=>{foldPrefs[d.dataset.fold]=d.open;try{localStorage.setItem('careerHigh.fold.v1',JSON.stringify(foldPrefs));}catch{}}));
    $$('.seg button,.chips button',s).forEach(b=>b.setAttribute('aria-pressed',String(b.classList.contains('on'))));
    $$('.tbl-wrap',s).forEach(el=>{el.tabIndex=0;el.setAttribute('aria-label','기록 표 · 좌우 스크롤');});
  }
  function tabbar() {
    const t = [['home', '홈'], ['season', '시즌'], ['player', '선수'], ['phone', '스마트폰'], ['record', '기록']];
    return `<div class="tabbar"><nav aria-label="주 메뉴">${t.map(([k, n]) => `<button data-tab="${k}" aria-current="${view.tab===k?'page':'false'}" class="${view.tab === k ? 'on' : ''}">${IC[k]}${n}${k==='phone'?phoneBadge(Game.phoneInfo().total):''}</button>`).join('')}</nav></div>`;
  }
  function header(title) {
    return `<div class="hdr"><div><h1>${title}</h1><div class="date">${Game.dateStr()} · ${esc(Game.affiliation())}</div></div><button class="icon-btn" data-a="settings" aria-label="설정">${IC.gear}</button></div>`;
  }

  // ---------- 기간 표시 ----------
  function pcol(c) { return c === 'team' ? 'var(--team)' : c; }
  function periodCard() {
    const S = G();
    const P = Game.period();
    const tl = Game.timeline();
    const segs = tl.map((t) => `<i style="flex:${t.n};background:${pcol(t.color)}" title="${t.name}"></i>`).join('');
    const pos = (S.week + 0.5) / 48 * 100;
    const seen = {};
    const labels = tl.filter((t) => !seen[t.name] && (seen[t.name] = 1)).map((t) => `<span class="${t.name === P.name || (P.name.startsWith(t.name)) ? 'on' : ''}"><i style="background:${pcol(t.color)}"></i>${t.name}</span>`).join('');
    const cur = tl.find((t) => S.week >= t.from && S.week < t.from + t.n);
    const nxt = cur && tl[tl.indexOf(cur) + 1];
    const left = cur ? cur.from + cur.n - S.week : 0;
    const nextTxt = nxt ? `${nxt.name}까지 ${left}주` : '';
    return `<div class="card period">
      <div class="pd-top"><span class="pd-pill" style="background:${pcol(P.color)}">${P.name}</span><small>${nextTxt}</small></div>
      <p class="pd-desc">${P.desc}</p>
      <div class="pd-bar">${segs}<b style="left:${pos}%"></b></div>
      <div class="pd-lbl">${labels}</div>
    </div>`;
  }

  // ---------- 홈 ----------
  function seasonKpis(t) {
    const R = Game.estRanks() || {};
    const rt = (r, q) => (r ? `리그 ${r}위` : q === false ? '규정 미달' : '');
    const out = [['경기', Math.max(t.G, t.PG), R.games ? `팀 ${R.games}경기` : '']];
    if (Game.isBatter()) out.push(['타율', Game.fmtAvg(t.H, t.AB), rt(R.avg, R.avgQ)], ['홈런', t.HR, rt(R.hr)]);
    if (Game.isPitcher()) { const sv = t.SV > t.W; out.push(['평균자책', Game.fmtEra(t), rt(R.era, R.eraQ)], [sv ? '세이브' : '승', sv ? t.SV : t.W, rt(sv ? R.sv : R.w)]); }
    return Game.isBatter() && Game.isPitcher() ? [out[1], out[2], out[3]] : out;
  }
  const BADGE_IC = { gold: '🏆', ring: '💍', glove: '🧤', title: '👑', green: '🌱', star: '⭐', school: '🎖' };
  function badges(limit) {
    const list = Game.awardBadges();
    if (!list.length) return '';
    const shown = limit ? list.slice(0, limit) : list;
    return `<div class="badges">${shown.map((b) => `<span class="badge b-${b.kind}">${BADGE_IC[b.kind]} ${esc(b.label)}${b.n > 1 ? ` <em>×${b.n}</em>` : ''}</span>`).join('')}${limit && list.length > limit ? `<span class="badge b-more">+${list.length - limit}</span>` : ''}</div>`;
  }
  function draftWatchCard(){const S=G();if(!Game.amateur()||S.hs.path!=='KBO'||S.hs.draftDone)return '';const left=Math.max(0,34-S.week);return `<div class="card draft-watch"><div class="card-t"><h3>드래프트 카운트다운</h3><small>${S.year+1} 신인 지명</small></div><div class="draft-kicker">ROAD TO THE DRAFT</div><div class="draft-count">${left?'D-'+left+'주':'D-DAY'}</div><div class="kv"><span>스카우트 전망</span><b>${esc(S.hs.draftWatch?.outlook||Game.draftOutlook())}</b></div><p class="hint">예상 순위는 확정 지명이 아닙니다. 마지막까지 구단의 판단을 기다립니다.</p></div>`;}
  function strategyCard() {
    const s=Game.strategyInfo();
    const names={rest:Game.campActive()?'컨디션 조절':'휴식',video:Game.campActive()?'컨디션 조절':'영상 분석',train:Game.campActive()?'캠프 계획에 따른 훈련':'감독 선호·약점 보완 훈련'};
    const fav=Game.trainingList().filter(t=>s.fav.includes(t.id)).map(t=>t.name).join(' · ');
    const line=(name,score,target,rival)=>`<div class="kv"><span>${name}</span><b>${score.toFixed(1)} / ${target}</b></div>${rival?`<div class="kv"><span>경쟁 선수 · ${esc(rival.name)}</span><b>OVR ${rival.skill} · ${rival.count}명 경쟁</b></div>`:''}`;
    return `<div class="card strategy-card"><div class="card-t"><h3>경기 컨디션 · 기용 경쟁</h3><small>${s.slump?'슬럼프':s.strain>=25?'주의':'안정'}</small></div>
    <div class="gauges" style="margin-top:6px"><div class="gauge">부담${bar(s.strain,100,s.slump?'bad':s.strain>=25?'warn':'good')}<em>${Math.round(s.strain)}</em></div></div>
    <div class="kv"><span>경기력 보정</span><b style="color:var(--${s.perf>=1?'good':'bad'})">${s.perf>=1?'+':''}${((s.perf-1)*100).toFixed(1)}%</b></div>
    <div class="kv"><span>감독 성향</span><b>${esc(s.manager)}</b></div><p class="small muted" style="margin:4px 0 8px">${esc(s.desc)}<br>선호 훈련: ${esc(fav)}</p><p class="strategy-note">선호 훈련에는 부족한 핵심 능력치의 연계 훈련이 포함됩니다. 성장 한도에 가까우면 남는 시간을 약점 보완에 배분합니다.</p>
    ${s.major?(Game.isBatter()?line('주전 경쟁 점수',s.batScore,s.targetBat,s.batRival):'')+(Game.isPitcher()?line('선발 경쟁 점수',s.pitScore,s.targetPit,s.pitRival):'')+'<p class="hint" style="margin:4px 0 8px">'+(G().phase==='KBO'?'현재 NPC 로스터 기반 경쟁 기준':'구단·포지션별 가상 경쟁 기준')+(Game.isPitcher()?' · 선발은 스태미나 조건도 적용':'')+'</p>':''}
    <div class="kv"><span>이번 주 추천</span><b>${names[s.recommended]}</b></div><p class="hint" style="margin:4px 0 0">피로가 높거나 같은 훈련을 반복하면 부담이 누적됩니다. 휴식·영상 분석·훈련 교체로 관리하세요.</p></div>`;
  }
  function militaryCard(){const S=G(),m=Game.militaryInfo();if(S.age<19||Game.amateur())return '';const duration=m.kind==='sports'?136:72;const elapsed=m.start==null?0:duration-m.remaining;return `<div class="card military-card"><div class="card-t"><h3>병역 관리</h3><small>${esc(m.label)}</small></div>${m.active||m.status==='sports'?`<div class="kv"><span>복무 진행</span><b>${elapsed}/${duration}주</b></div>${bar(elapsed,duration,'blue')}<div class="kv"><span>남은 복무 기간</span><b>${m.remaining}주</b></div>${m.status==='sports'?`<div class="kv"><span>공익복무</span><b>${m.hours}/544시간</b></div><p class="hint">게임 내 매주 4시간 이행 · 야구 활동 계속</p>`:'<p class="hint">원소속 구단 보류 · 공식 경기 및 구단 급여 없음 · FA 등록 연차 미산입</p><button class="btn full sub" data-a="autoMilitary">전역까지 자동 진행</button>'}`:m.status==='applying'?'<p class="hint">상무 지원 완료 · 선발 결과가 나오면 자동 진행이 멈춥니다.</p>':m.status==='unserved'?`<div class="kv"><span>상무 지원 가능</span><b>${m.canApply?'예 · 19~27세':'아니오'}</b></div><div class="kv"><span>예상 선발 확률 (게임)</span><b>${m.odds}%</b></div><div class="kv"><span>입대 연기 부담</span><b>${m.pressure===0?'낮음':m.pressure>=4?'매우 높음':'높음'}</b></div><p class="hint">비시즌 병역 계획 선택 · 게임에서는 28세부터 연기 제한</p>`:'<p class="hint">'+(m.kind==='legacy'?'기존 저장의 병역 이력을 확인할 수 없어 소급 입대하지 않습니다.':'병역 의무 이행 완료 · 정상 선수 활동')+'</p>'}</div>`;}
  function brandCard(){const S=G();if(!['KBO','MLB'].includes(S.phase))return '';const a=Game.brandInfo(),e=Game.faEligibility(),c=S.contract;return `<div class="card brand-card"><div class="card-t"><h3>선수 브랜드</h3><small class="brand-tier">${esc(a.tier)}</small></div><div class="brand-metrics"><div><small>현 구단 1군 시즌</small><b>${a.seasons}시즌</b></div><div><small>현 구단 WAR</small><b>${a.clubWar.toFixed(1)}</b></div></div><div class="kv"><span>출신 학교 지역</span><b>${esc(a.region)}${a.home?' · 연고 일치':''}</b></div><div class="kv"><span>광고 누적 수입</span><b>${Game.won(a.adEarned)}</b></div>${a.sponsor?`<div class="brand-offer"><b>${esc(a.sponsor.name)}</b><small>연 ${Game.won(a.sponsor.amount)} · ${a.sponsor.end}년까지 · ${S.flags.adYear===S.year?'올해 촬영 완료':'올해 촬영 가능'}</small></div>`:''}${S.phase==='KBO'?`<div class="kv"><span>FA 인정 시즌</span><b>${e.earned}/${e.required}${e.eligible&&c?.kind==='multi'&&c.years>0?' · 계약 종료까지 유보':''}</b></div>`:''}${a.extension?'<p class="hint">비FA 장기계약 협상 중 · 구단 회신 대기</p>':c?.preFA&&c.kind==='multi'?`<p class="hint">비FA 다년계약 · 잔여 ${Math.max(0,c.years)}시즌</p>`:''}${a.honors.length?`<p class="hint">${a.honors.map(h=>esc(h.replace(/^\S+ /,''))).join(' · ')}</p>`:''}<p class="hint">지역 연고와 장기 활약은 광고 가치 및 재계약에 영향을 줍니다.</p></div>`;}
  // v4.0.3: compact, always-visible season dashboard. The calendar is the
  // league calendar (not time played), including while a player is unavailable.
  function homeSeasonCard(){
    const S=G(),p=Game.period(),tl=Game.timeline(),cur=tl.find(t=>S.week>=t.from&&S.week<t.from+t.n),nxt=cur&&tl[tl.indexOf(cur)+1];
    const military=Game.militaryInfo(),unavailable=military.active||S.flags.faUnsigned;
    const phaseWeek=cur?S.week-cur.from+1:0,remaining=cur?cur.from+cur.n-S.week:0;
    const pos=(S.week+.5)/48*100;
    const progress=cur?phaseWeek+' / '+cur.n+'주차':'';
    let context=military.active?'복무 중 · 공식 경기 제외':S.flags.faUnsigned?'FA 미계약 · 개인 훈련 중':'';
    if(!unavailable){
      context=nextEventText().replace(/\s*·\s*정규시즌 \d+주 남음/,'');
      if(p.k==='reg'&&S.phase==='KBO'){
        const t=S.teams?.[S.team];
        if(t&&t.w+t.l+(t.d||0)===0)context=context.replace(/팀 \d+위 \(0승 0패\)/,'팀 순위 미정 (0승 0패)');
        if(S.level!=='KBO1')context=context.replace(/^팀 /,'1군 ');
      }
    }
    const next=nxt?nxt.name+'까지 '+remaining+'주':'다음 해까지 '+Math.max(0,48-S.week)+'주';
    const kpis=seasonKpis(S.st);
    return `<section class="card home-season" aria-label="현재 시즌 진행 상황">
      <div class="home-season-header"><div><small>${S.year} 시즌${unavailable?' · 리그 일정 기준':''}</small><h2>${esc(p.name)}</h2></div><button class="home-link" data-home-season="team">시즌 상세 ${IC.chev}</button></div>
      <div class="home-phase-line"><b>${esc(progress)}</b><span>${esc(next)}</span></div>
      <div class="home-timeline" role="img" aria-label="${esc(S.year+'년 '+p.name+' '+progress)}">${tl.map(t=>`<i style="flex:${t.n};background:${pcol(t.color)};opacity:${t===cur?1:.38}" title="${esc(t.name)}"></i>`).join('')}<b style="left:${pos}%"></b></div>
      <div class="home-months" aria-hidden="true"><span>1월</span><span>4월</span><span>7월</span><span>10월</span><span>12월</span></div>
      ${context?`<div class="home-schedule">${context}</div>`:''}
      <div class="home-season-kpis">${kpis.map(([k,v,r])=>`<div><small>${esc(k)}</small><b>${esc(v)}</b>${r?`<span>${esc(r)}</span>`:''}</div>`).join('')}</div>
    </section>`;
  }
  function homeProfileCard(){
    const S=G(),o=Game.ovr();
    if(S.ovrMark==null||S.ovrMarkYear!==S.year){S.ovrMark=o;S.ovrMarkYear=S.year;}
    const d=o-S.ovrMark,role=Game.amateur()?(S.pos==='P'?'투수':S.pos==='TW'?Game.fpos().name+' / 투수':Game.fpos().name):Game.roleLabel();
    const state=Game.strategyInfo(),military=Game.militaryInfo();
    const g=(name,n,c)=>`<div class="gauge">${name}${bar(n,100,c)}<em>${Math.round(n)}</em></div>`;
    return `<section class="card profile-card home-player">
      <div class="home-player-head"><div class="avatar">${esc(S.name.slice(-2))}${photo('player')}</div><div class="home-player-name"><b>${esc(S.name)}</b><small>#${S.num} · ${S.age}세 · ${esc(role)}</small></div><div class="home-player-ovr"><small>OVR</small><b>${o} ${gradeTag(o)}</b>${d?`<small class="delta ${d>0?'up':'down'}">올해 ${d>0?'+':''}${d}</small>`:''}</div></div>
      ${S.injury?`<div class="home-warning">부상 · ${S.injury}주 결장</div>`:''}
      ${!military.active&&(state.slump||state.strain>=25)?`<button class="home-warning home-warning-link" data-tab="player">${state.slump?'슬럼프 · 관리 필요':'경기 부담 누적 · 관리 필요'} ${IC.chev}</button>`:''}
      <div class="gauges home-gauges">${g('피로',S.fat,S.fat>70?'bad':S.fat>45?'warn':'good')}${g('멘탈',S.mental,'blue')}${['KBO','MLB'].includes(S.phase)?g('신뢰',S.trust,S.trust<35?'bad':''):''}</div>
    </section>`;
  }
  function homeWeeklyCard(){
    const hist=G().weekReportsV1||[],row=(e,i)=>{
      const r=e.report,w=r.week||{},games=r.games||[],wins=games.filter(x=>x.ours>x.theirs).length,loss=games.filter(x=>x.ours<x.theirs).length,draw=games.length-wins-loss;
      const text=[w.PA?Game.fmtAvg(w.H,w.AB)+' · '+w.HR+'홈런 · '+w.RBI+'타점':'',w.PG?Game.fmtIp(w.OUTS)+'이닝 · ERA '+Game.fmtEra(w)+' · '+w.PSO+'K':''].filter(Boolean).join(' / ')||'경기 기록 없음';
      return `<button class="home-result" data-week-report="${i}"><div><b>${esc(r.title)}</b><small>${esc(text)}</small></div><span>${games.length?wins+'승 '+loss+'패'+(draw?' '+draw+'무':''):'경기 없음'}</span>${IC.chev}</button>`;
    };
    const latest=Game.noticeInbox()[0];
    return `<section class="card home-weekly"><div class="card-t"><h3>최근 주간 결과</h3><button class="home-link" data-a="inbox">뉴스센터 ${IC.chev}</button></div>
      ${hist.length?row(hist[0],0):'<p class="small muted home-empty">첫 주 진행 후 결과가 표시됩니다.</p>'}
      ${hist.length>1?`<details class="home-history"><summary>이전 주간 결과 ${hist.length-1}건</summary>${hist.slice(1).map((e,i)=>row(e,i+1)).join('')}</details>`:''}
      ${latest?`<div class="home-notice"><span>최근 소식</span><b>${esc(latest.title)}</b></div>`:''}
    </section>`;
  }
  function homeOtherActions(){
    const regular=Game.actions().filter(a=>!['train','rest','camp','campLight','campPlan','military'].includes(a.id));
    const iconOf={train:'train',rest:'rest',star:'star',coin:'coin',heart:'fan',chart:'video',cal:'book'};
    if(!regular.length)return '';
    return `<section class="card action-card home-actions"><div class="card-t"><h3>기타 주간 행동</h3></div><div class="tiles">${regular.map(a=>`<button class="tile ${a.disabled?'off':''}" data-act="${a.id}" aria-disabled="${!!a.disabled}">${IC[iconOf[a.icon]||a.icon]||IC.star}<b>${esc(a.name)}</b><small>${esc(a.disabled||a.sub)}</small></button>`).join('')}</div></section>`;
  }
  function home(){
    const S=G(),military=Game.militaryInfo();
    const urgent=military.active||military.status==='applying'||(military.status==='unserved'&&S.age>=27);
    return `${header('커리어 하이')}
      ${homeSeasonCard()}
      ${S.faV2?.market?`<div class="card home-urgent"><div class="card-t"><h3>FA 협상 중</h3><small>${S.faV2.market.profile.grade}등급 · 미계약</small></div><p class="small">${esc(S.faV2.market.notice||'유효한 계약 제안을 검토 중입니다.')}</p><div class="kv"><span>다음 회신</span><b>${Math.max(0,S.faV2.market.next-S.stats.weeks)}주 후</b></div><small class="muted">계약 전 개인 훈련 · 구단 급여 및 공식 경기 없음</small></div>`:''}
      ${urgent?militaryCard():''}
      ${draftWatchCard()}
      ${homeProfileCard()}
      ${homeWeeklyCard()}
      ${homeOtherActions()}`;
  }
  const AUTO_STRATEGIES={balanced:'균형 육성',weakness:'약점 집중',manager:'감독 선호',condition:'컨디션 우선',competition:'주전 경쟁 우선'};
  const AUTO_PERIODS={'4':'4주','12':'12주',season:'시즌 종료까지',event:'다음 이벤트까지'};
  const AUTO_STOPS={injury:'새로운 부상 발생',demotion:'2군·마이너 강등',slump:'슬럼프 진입',key:'중요 경기 전략 선택',recovery:'군 복무 종료'};
  const DEFAULT_AUTO={period:'4',strategy:'balanced',stops:['injury','demotion','slump','recovery']};
  function autoPrefs(){const a=G().settings.autoPlay;return {period:Object.hasOwn(AUTO_PERIODS,a?.period)?a.period:DEFAULT_AUTO.period,strategy:Object.hasOwn(AUTO_STRATEGIES,a?.strategy)?a.strategy:'balanced',stops:Array.isArray(a?.stops)?a.stops.filter(k=>Object.hasOwn(AUTO_STOPS,k)):DEFAULT_AUTO.stops.slice()};}
  function recommendedWeek(policy='balanced'){
    const S=G(),st=Game.strategyInfo(),acts=Game.actions().filter(a=>!a.disabled),has=id=>acts.some(a=>a.id===id);
    if(has('military'))return {act:'military',label:'복무 진행'};
    if(has('campPlan'))return {act:'campPlan',label:'캠프 계획'};
    if(has('camp')){const light=st.recommended!=='train'||S.fat>(policy==='condition'?38:60)||S.injury>0;return {act:light?'campLight':'camp',label:light?'컨디션 조절':'캠프 훈련'};}
    if(S.injury>0||st.recommended==='rest'||(policy==='condition'&&(S.fat>=38||st.strain>=22)))return {act:'rest',label:'휴식'};
    if(has('video')&&(st.recommended==='video'||(policy==='condition'&&st.form<0)))return {act:'video',label:'영상 분석'};
    if(!has('train'))return {act:'rest',label:'휴식'};
    const list=Game.trainingList().filter(t=>t.attr!=='pitch'||Object.keys(S.pit.pitches).length<3||Object.values(S.pit.pitches).some(v=>v<7));
    const gap=t=>{if(t.attr==='vel')return Math.max(0,S.caps.vel-S.pit.vel)*3;if(t.attr==='pitch')return Object.keys(S.pit.pitches).length<3?25:Object.values(S.pit.pitches).reduce((a,v)=>a+Math.max(0,7-v),0)*3;const ob=['ctl','stf','sta'].includes(t.attr)?S.pit:S.bat;return Math.max(0,S.caps[t.attr]-ob[t.attr])*({con:1.3,pow:1.2,ctl:1.3,stf:1.2}[t.attr]||1);};
    const priority=t=>gap(t)+(st.fav.includes(t.id)?({weakness:0,manager:35,competition:22}[policy]??12):0)-(st.last===t.id?15:0)+(policy==='competition'&&['con','pow','eye','ctl','stf','vel'].includes(t.attr)?12:0);
    const t=list.slice().sort((a,b)=>priority(b)-priority(a))[0];
    if(!t)return {act:'rest',label:'휴식'};
    let sub=t;
    if(t.id==='pitch'){const own=Object.entries(S.pit.pitches).filter(([,v])=>v<7).sort((a,b)=>a[1]-b[1]);const pk=Object.keys(S.pit.pitches).length<3?Game.PITCH_ORDER.find(k=>!S.pit.pitches[k]):own[0]?.[0];if(!pk)return {act:'rest',label:'휴식'};sub={...t,pitch:pk,name:`${PITCHES[pk].name} 연마`};}
    return {act:'train',sub,label:sub.name};
  }
  function weekDock(){
    const a=recommendedWeek(autoPrefs().strategy),pending=G().pending.length>0,acts=Game.actions();
    const tr=acts.find(x=>['train','camp','campPlan'].includes(x.id)),rest=acts.find(x=>['rest','campLight'].includes(x.id));
    const compact=pending||a.act==='campPlan'||a.act==='military';
    return `<section class="week-dock${compact?' compact-dock':''}" aria-label="주간 행동"><div class="week-dock-inner">
      ${compact?'':`<div class="week-dock-row"><button class="dock-secondary" data-act="${tr?.id||'train'}" ${!tr||tr.disabled?'disabled':''}>${IC.train}<span>${tr?.id==='camp'?'캠프':'훈련'}</span></button><button class="dock-secondary" data-act="${rest?.id||'rest'}" ${!rest||rest.disabled?'disabled':''}>${IC.rest}<span>휴식</span></button><button class="dock-secondary" data-a="autoSetup">${IC.play}<span>자동 진행</span></button></div>`}
      <button class="btn dock-next" data-a="${pending?'pendingNow':'recommendedNow'}"><span>${pending?'중요 이벤트 확인':a.act==='campPlan'?'캠프 계획 설정':a.act==='military'?'복무 진행':'추천 · '+esc(a.label)}</span><span>${pending?'열기':a.act==='campPlan'?'설정':'1주 진행'} →</span></button></div></section>`;
  }
  function recentWeeksCard(){const hist=G().weekReportsV1||[];return `<div class="card recent-weeks"><div class="card-t"><h3>최근 주간 결과</h3><small>최대 4주</small></div>${hist.length?hist.map((e,i)=>{const r=e.report,w=r.week||{},g=r.games||[];const wins=g.filter(x=>x.ours>x.theirs).length,loss=g.filter(x=>x.ours<x.theirs).length,draw=g.length-wins-loss;const text=[w.PA?`${Game.fmtAvg(w.H,w.AB)} · ${w.HR}홈런 · ${w.RBI}타점`:'',w.PG?`${Game.fmtIp(w.OUTS)}이닝 · ERA ${Game.fmtEra(w)} · ${w.PSO}K`:''].filter(Boolean).join(' / ')||'경기 기록 없음';return `<button class="li" data-week-report="${i}"><div class="tx"><b>${esc(r.title)}</b><small>${esc(text)}</small></div><span class="recent-score">${g.length?`${wins}승 ${loss}패${draw?' '+draw+'무':''}`:'경기 없음'}</span><span class="chev">${IC.chev}</span></button>`;}).join(''):'<p class="small muted">업데이트 이후 진행한 주부터 결과가 저장됩니다.</p>'}</div>`;}
  function autoSetup(){let form;const a=autoPrefs(),target=Game.autoSeasonTarget();sheet({title:'자동 진행 설정',dismiss:true,body:`<div class="auto-config"><div class="field"><label for="auto-period">진행 기간</label><select id="auto-period">${Object.entries(AUTO_PERIODS).map(([k,v])=>`<option value="${k}" ${a.period===k?'selected':''} ${k==='season'&&!target?'disabled':''}>${v}${k==='event'?' (최대 60주)':''}</option>`).join('')}</select></div><div class="field"><label for="auto-strategy">육성 전략</label><select id="auto-strategy">${Object.entries(AUTO_STRATEGIES).map(([k,v])=>`<option value="${k}" ${a.strategy===k?'selected':''}>${v}</option>`).join('')}</select><small class="muted">피로·부상 시에는 모든 전략이 회복을 우선합니다.</small></div><h3>중단 조건</h3><div class="auto-required">계약 · 이적 · 드래프트 · 병역 · 연애 등 대기 선택은 항상 중단</div>${Object.entries(AUTO_STOPS).map(([k,v])=>`<label class="auto-check"><input type="checkbox" value="${k}" ${a.stops.includes(k)?'checked':''}>${v}</label>`).join('')}<p class="hint">설정은 이 선수의 저장에 포함됩니다. 직접 진행하는 중요 경기 설정은 그대로 유지됩니다.</p></div>`,row:true,buttons:[{label:'취소',cls:'sub'},{label:'설정 저장',cls:'sub',onClick:()=>commit(false)},{label:'진행 시작',onClick:()=>commit(true)}],onRender:b=>{form=b;}});function commit(start){if(!form)return;const period=$('#auto-period',form).value,strategy=$('#auto-strategy',form).value,stops=$$('.auto-check input:checked',form).map(x=>x.value);if(!Object.hasOwn(AUTO_PERIODS,period))return toast('진행 기간을 선택하세요');G().settings.autoPlay={period,strategy,stops};if(!Game.save())return;render();if(!start)return toast('자동 진행 설정 저장 완료');const t=period==='season'?Game.autoSeasonTarget():null;if(period==='season'&&!t)return toast('이번 시즌이 종료됐어요');startAuto(t?t.week-G().week:period==='event'?60:Number(period),t,autoPrefs());}}
  function ownCard() {
    const S = G();
    const h = HOUSES.find((x) => x.id === S.house);
    const c = S.car ? CARS.find((x) => x.id === S.car) : null;
    return `<div class="card own-card" data-own="1"><div class="card-t"><h3>내 집 · 내 차</h3><small>${S.houses.length - 1 + S.cars.length ? `집 ${S.houses.length}채 · 차 ${S.cars.length}대` : '스마트폰에서 살 수 있어요'}</small></div>
      <div class="own-grid"><div class="own-it">${assetPhoto(h.id, h.name)}<b>${h.name}</b></div><div class="own-it">${c ? assetPhoto(c.id, c.name) : '<div class="own-empty">차 없음</div>'}<b>${c ? c.name : '뚜벅이'}</b></div></div></div>`;
  }
  const momentKinds=['school','draft','debut','homer','win','injury','comeback','family','contract','trophy','award','rival','national','retire','game'];
  function momentImage(kind){return `<img class="career-art" src="images/career/${momentKinds.includes(kind)?kind:'game'}.webp" alt="가상 야구 커리어 사진">`;}
  function albumCard(){const L=Game.careerLife();return `<div class="card"><div class="card-t"><h3>인생 앨범</h3><small>${L.album.length}장</small></div><div class="career-album">${L.album.map(x=>`<div>${momentImage(x.kind)}<b>${esc(x.text)}</b><small>${esc(x.date)} · ${x.age}세</small></div>`).join('')||'<p class="muted">새로운 순간을 기록해 보세요.</p>'}</div></div>`;}
  function journeyCard(){const L=Game.careerLife(), R=L.rival;return `<div class="card"><div class="card-t"><h3>${esc(Game.chapter())}</h3><small>${G().flags.faUnsigned?'FA 미계약':'커리어'}</small></div><div class="kv"><span>동세대 라이벌 · ${esc(R.name)}</span><b>${R.strength} OVR${R.team?' · '+esc(Game.teamInfo(R.team).name):''}</b></div><div class="kv"><span>선수 특성</span><b>${esc(L.traits.join(' · ')||'아직 없음')}</b></div><div class="kv"><span>대표팀 참가 (가상)</span><b>${L.national.length}회</b></div></div>`;}
  function newsList(list) {
    return `<div class="news">${list.map((n) => `<div class="news-it">${momentImage(n.kind || (/부상/.test(n.h)?'injury':/계약|FA|연봉/.test(n.h)?'contract':/홈런/.test(n.h)?'homer':'game'))}<b>${esc(n.h)}</b>${n.b ? `<p>${esc(n.b)}</p>` : ''}<small>${esc(n.m)} · ${esc(n.d)}</small></div>`).join('')}</div>`;
  }
  function inboxSheet() {
    const S=G(),team=id=>Game.teamInfo(id)?.name||id||'—';
    const keyDate=d=>{const a=String(d).match(/(\d+)년\s*(\d+)월\s*(\d+)주/);return a?+a[1]*48+(+a[2]-1)*4+(+a[3]-1):0;};
    const rows=[];const add=(source,title,text,date,order)=>{title=String(title||'');text=String(text||'');date=String(date||'');const all=title+' '+text;const cat=/FA|트레이드|계약|보상선수|이적|재계약/.test(all)?'moves':/연애|결혼|데이트|가족|광고|병역|군입대|전역/.test(all)?'life':source==='move'?'league':/순위|우승|포스트시즌|구단|팀|시리즈/.test(all)?'team':'mine';rows.push({source,title,text,date,order:order??keyDate(date),cat});};
    (S.news||[]).forEach(n=>add('article',n.h,n.b,n.d));Game.noticeInbox().forEach(n=>add('notice',n.title,n.text,n.date));(S.log||[]).forEach(n=>add('log',n.t,'',n.d));
    if(['KBO','MLB'].includes(S.phase)){const lg=S.phase;const names={retire:'은퇴',draft:'신인 지명',fa:'FA 이적',renew:'FA 잔류',extend:'비FA 다년계약',trade:'트레이드',comp:'FA 보상','npc-comp':'FA 보상','fa-compensation':'FA 보상 결정','mil-enter':'군입대','mil-return':'전역 복귀','mil-sports':'체육요원 편입','mil-sports-done':'체육요원 복무 완료'};Game.npcWorld(lg).moves.forEach(m=>add('move',`${names[m.kind]||m.kind} · ${Game.npcSnapshotName(m)}`,`${team(m.from)} → ${team(m.to)}${m.reason?' · '+m.reason:''}`,`${m.year}년 · 오프시즌`,m.year*48));}
    const unique=new Map();for(const n of rows){const k=n.date+'|'+n.title+'|'+n.text;if(!unique.has(k))unique.set(k,n);}const items=[...unique.values()].sort((a,b)=>b.order-a.order);
    const cats=[['all','전체'],['mine','내 선수'],['team','구단'],['league','리그'],['moves','FA·이적'],['life','라이프']];let cat='all',page=0;const size=15;
    sheet({title:'뉴스센터',body:`<div class="access-tools"><input id="news-query" aria-label="뉴스 검색" placeholder="제목·내용 검색"><div class="access-tabs" id="news-tabs">${cats.map(([k,l])=>`<button data-cat="${k}" class="${k==='all'?'on':''}">${l}</button>`).join('')}</div></div><div id="news-results"></div><div class="access-pagination"><button class="btn sub" id="news-prev">이전</button><small id="news-page"></small><button class="btn sub" id="news-next">다음</button></div>`,buttons:[{label:'닫기'}],onRender:b=>{const draw=()=>{const q=$('#news-query',b).value.trim().toLowerCase();const found=items.filter(n=>(cat==='all'||n.cat===cat)&&(!q||(n.title+' '+n.text).toLowerCase().includes(q)));page=Math.max(0,Math.min(page,Math.ceil(found.length/size)-1));$('#news-results',b).innerHTML=`<p class="hint">${found.length}건 · 최신순 · 기존 보관 기록 기준</p>${found.slice(page*size,(page+1)*size).map(n=>`<details class="news-entry"><summary><small>${({article:'기사',notice:'알림',log:'소식',move:'리그 이동'})[n.source]} · ${esc(n.date)}</small><b>${esc(n.title)}</b></summary><p class="pre">${esc(n.text||n.title)}</p></details>`).join('')||'<p class="empty">해당 뉴스가 없습니다.</p>'}`;$('#news-page',b).textContent=`${page+1} / ${Math.max(1,Math.ceil(found.length/size))}`;$('#news-prev',b).disabled=page===0;$('#news-next',b).disabled=(page+1)*size>=found.length;};$('#news-query',b).oninput=()=>{page=0;draw();};$('#news-tabs',b).onclick=e=>{const x=e.target.closest('[data-cat]');if(!x)return;cat=x.dataset.cat;page=0;$$('[data-cat]',b).forEach(z=>z.classList.toggle('on',z===x));draw();};$('#news-prev',b).onclick=()=>{page--;draw();};$('#news-next',b).onclick=()=>{page++;draw();};draw();}});
  }
  function newsBlock(list, title) { return `<div class="news-box"><div class="news-t">📰 ${title}</div>${newsList(list)}</div>`; }
  function nextTitle() {
    const S = G();
    if(Game.militaryInfo().active)return '복무 중 · 전역 대기';
    if (Game.amateur()) { const dy = (S.phase === 'HS' && S.grade === 3) || (S.phase === 'UNI' && (S.grade === 2 || S.grade === 4)); return dy && S.week < 34 ? '드래프트가 다가와요' : `${S.phase === 'UNI' ? '대학' : '고교'} 대회 일정`; }
    if (S.phase === 'INDY') return Game.inRegular() ? '독립리그 시즌 중' : '독립리그 비시즌';
    if (S.flags.faUnsigned) return 'FA 미계약 · 개인 훈련';
    if (Game.inRegular()) return '정규시즌 진행 중';
    const pk = Game.period().name;
    if (/스프링캠프|마무리 훈련/.test(pk)) return `${pk} 중`;
    return Game.isOffseason() ? '비시즌' : '시즌 준비';
  }
  function nextEventText() {
    const S = G();
    const w = S.week;
    if(Game.militaryInfo().active)return `전역까지 ${Game.militaryInfo().remaining}주`;
    if(S.faV2?.market) return `다음 구단 회신까지 ${Math.max(0,S.faV2.market.next-S.stats.weeks)}주 · 구단 급여 없음`;
    if (Game.amateur()) {
      if(S.hs.path==='KBO'&&!S.hs.draftDone)return `신인 드래프트까지 ${Math.max(0,34-w)}주 · 지명 미확정`;
      const CAL = Game.amCal();
      const cal = CAL[w];
      if (S.hs.tourn && S.hs.tourn.alive && cal && cal.t === 'tourn') return `${S.hs.tourn.name} 진행 중 · 다음 ${Game.ROUNDS[S.hs.tourn.round] || ''}`;
      const ups = Object.entries(CAL).map(([k, v]) => [+k, v]).filter(([k, v]) => k >= w && v.start);
      const parts = [];
      if (ups.length) parts.push(`다음 대회 ${ups[0][1].name} (${Math.floor(ups[0][0] / 4) + 1}월 ${(ups[0][0] % 4) + 1}주)`);
      if (((S.phase === 'HS' && S.grade === 3) || (S.phase === 'UNI' && S.grade === 4)) && w < 34) parts.push('9월 3주 KBO 신인 드래프트');
      if (S.phase === 'UNI' && S.grade === 2 && w < 34) parts.push('8월 말 얼리 드래프트 신청 가능');
      if (!parts.length) parts.push(w >= 40 || w < 8 ? '동계 훈련 기간이라 훈련 효과가 15% 높아요' : (S.phase === 'UNI' ? 'U-리그 진행 중' : '주말리그 진행 중'));
      return parts.join(' · ');
    }
    const c = Game.seasonCfg();
    const ci = Game.campInfo();
    if (ci.name) return Game.campActive() ? `${ci.camp.name} 집중 · ${ci.camp.packName} · 남은 ${ci.weeks}주` : '집중 훈련 계획을 먼저 세워주세요';
    if (w < c.reg[0]) return (w >= c.camp[0] && w <= c.camp[1]) ? '스프링캠프 중이라 훈련 효과가 30% 높아요' : `시즌 개막까지 ${c.reg[0] - w}주`;
    if (w <= c.reg[1]) {
      const ws = (S.level === 'KBO1' || S.level === 'MLB') ? Game.weekSeries() : [];
      const vs = ws.length ? `<br>이번 주 ${ws.map((x, i) => `${i ? '금~일' : '화~목'} ${x.home ? 'vs' : '@'} ${esc(Game.teamInfo(x.opp).short || Game.teamInfo(x.opp).name)}`).join(' · ')}` : '';
      if (S.phase === 'KBO') { const st = Game.standings(); const r = st.findIndex((t) => t.id === S.team) + 1; const t = st[r - 1]; return `팀 ${r}위 (${t.w}승 ${t.l}패) · 정규시즌 ${c.reg[1] - w + 1}주 남음${vs}`; }
      return `${Game.LEVEL_LABEL[S.level]} · 팀 ${S.teamRec.w}승 ${S.teamRec.l}패${vs}`;
    }
    if (w <= c.post[1]) return S.post && S.post.alive ? '포스트시즌 진행 중' : '포스트시즌 (팀 탈락)';
    return '휴식과 훈련으로 다음 시즌을 준비해요';
  }

  // ---------- 시즌 ----------
  function season() {
    const S = G();
    const ch = view.season === 'prev' && S.chartPrev ? S.chartPrev : S.chart;
    const both = Game.isBatter() && Game.isPitcher();
    let kind = view.chart;
    if (kind === 'auto' || (kind === 'spray' && !Game.isBatter()) || (kind === 'pitch' && !Game.isPitcher())) kind = Game.isBatter() ? 'spray' : 'pitch';
    const t = S.st;
    const sl = (arr) => `<div class="statline">${arr.map(([k, v]) => `<div><small>${k}</small><b>${v}</b></div>`).join('')}</div>`;
    let statCard = '';
    if (Game.isBatter()) statCard += sl([['타율', Game.fmtAvg(t.H, t.AB)], ['홈런', t.HR], ['타점', t.RBI], ['OPS', Game.fmtOps(t)], ['경기', t.G], ['안타', t.H], ['볼넷', t.BB], ['도루', t.SB]]);
    if (Game.isPitcher()) statCard += (statCard ? '<div style="height:14px"></div>' : '') + sl([['평균자책', Game.fmtEra(t)], ['승-패', `${t.W}-${t.L}`], ['이닝', Game.fmtIp(t.OUTS)], ['탈삼진', t.PSO], ['경기', t.PG], ['세이브', t.SV], ['홀드', t.HLD], ['WHIP', t.OUTS ? ((t.PH + t.PBB) * 3 / t.OUTS).toFixed(2) : '-']]);
    const nav=`<div class="access-tabs season-nav" aria-label="시즌 메뉴">${[['mine','내 기록'],['team','팀 현황'],['rank','개인 순위'],['roster','선수단']].map(([k,l])=>`<button data-season-section="${k}" class="${seasonSection===k?'on':''}" aria-pressed="${seasonSection===k}">${l}</button>`).join('')}</div>`;
    const top=header('시즌')+nav;
    if(seasonSection==='team')return top+leagueCard();
    if(seasonSection==='rank')return top+rankingCard();
    if(seasonSection==='roster')return top+(['KBO','MLB'].includes(S.phase)?`<div class="card"><button class="btn full" data-a="npcSearch">리그 전체 선수 검색</button></div>${npcRosterCard()}${npcWorldCard()}`:'<div class="card empty">프로 진출 이후 선수단을 확인할 수 있습니다.</div>');
    return `${top}
      <div class="card"><div class="card-t"><h3>${S.year} 시즌 기록</h3><small>${Game.chartLabel(S.chart).replace(/^\d+ /, '') || (Game.amateur() ? '공식전' : Game.LEVEL_LABEL[S.level])}</small></div>${statCard}</div>
      <div class="card">
        <div class="card-t"><h3>${kind === 'spray' ? '타구 분포도' : '투구 분포도'}</h3><small>${esc(Game.chartLabel(ch))}</small></div>
        ${S.chartPrev ? `<div class="seg" style="margin-bottom:10px"><button data-season="cur" class="${view.season !== 'prev' ? 'on' : ''}">이번 시즌</button><button data-season="prev" class="${view.season === 'prev' ? 'on' : ''}">지난 시즌</button></div>` : ''}
        ${both ? `<div class="seg" style="margin-bottom:10px"><button data-chart="spray" class="${kind === 'spray' ? 'on' : ''}">타구</button><button data-chart="pitch" class="${kind === 'pitch' ? 'on' : ''}">투구</button></div>` : ''}
        ${kind === 'spray' ? sprayChart(ch.spray) : pitchChart(ch.pitches)}
      </div>
      `;
  }

  // v2.7.1: read-only fictional club roster and historical compensation decisions.
  function npcPos(pos){return Game.FPOS[pos]?.name||({SP:'선발투수',RP:'불펜투수',CL:'마무리투수'}[pos]||pos);}
  function npcRosterCard(){
    const S=G();if(S.phase!=='KBO'&&!S.lifeV2?.leagues?.KBO?.rosterV1)return '';
    const history=Game.npcCompHistory(),clubs=KBO_TEAMS.map(t=>({t,count:Game.npcRoster(t.id).length,power:Game.npcPower(t.id)}));
    return `<div class="card"><div class="card-t"><h3>구단별 NPC 로스터</h3><small>가상 선수 ${clubs.reduce((a,b)=>a+b.count,0)}명</small></div><p class="hint" style="margin-top:0">보상선수는 실제 소속이 바뀌며 팀 전력과 포지션 경쟁에 반영됩니다. 플레이어 본인은 NPC 집계에서 제외됩니다.</p><div class="tbl-wrap"><table><tr><th>구단</th><th>인원</th><th>전력</th></tr>${clubs.map(({t,count,power})=>`<tr class="${S.team===t.id?'me':''}"><td style="text-align:left"><button class="chip" data-npc-team="${esc(t.id)}">${esc(t.short||t.name)}</button></td><td>${count}명</td><td>${power.toFixed(1)}</td></tr>`).join('')}</table></div><button class="btn full sub" style="margin-top:10px" data-npc-team="${esc(KBO_TEAMS.some(t=>t.id===S.team)?S.team:KBO_TEAMS[0].id)}">구단 선수 명단 보기</button>${history.length?`<button class="btn full sub" style="margin-top:8px" data-a="npcCompHistory">FA 보호명단 · 보상 이력 (${history.length})</button>`:''}</div>`;
  }
  function npcWorldCard(){
    if(Game.amateur()||G().phase==='INDY')return '';
    const lg=G().phase==='MLB'?'MLB':'KBO',w=Game.npcWorld(lg);
    return `<div class="card"><div class="card-t"><h3>리그 세대교체</h3><small>${lg} · ${w.year}년</small></div><div class="kv"><span>전체 소속 NPC</span><b>${w.players}명</b></div><div class="kv"><span>군보류 NPC</span><b>${w.serving}명</b></div><div class="kv"><span>체육요원 NPC</span><b>${w.sports}명</b></div><div class="kv"><span>보존된 은퇴 선수</span><b>${w.retired}명</b></div>${lg==='MLB'?'<button class="btn full sub" data-a="npcRoster" style="margin-top:8px">MLB 구단 선수 명단</button>':''}<button class="btn full sub" data-a="npcWorld" style="margin-top:8px">신인 · FA · 트레이드 · 은퇴 이력</button><button class="btn full sub" data-a="npcRetired" style="margin-top:6px">역대 은퇴 선수 기록</button></div>`;
  }
  function npcWorldSheet(){const lg=G().phase==='MLB'?'MLB':'KBO',w=Game.npcWorld(lg),kind={retire:'은퇴',draft:'신인 지명',fa:'FA 이적',renew:'FA 잔류',extend:'비FA 다년계약',trade:'트레이드',comp:'플레이어 FA 보상','npc-comp':'NPC FA 보상','fa-compensation':'FA 보상 결정','mil-enter':'군입대','mil-return':'전역 복귀','mil-sports':'체육요원 편입','mil-sports-done':'체육요원 복무 완료'},team=id=>id?Game.teamInfo(id)?.name||id:'—';
    sheet({title:'리그 인사 이동',body:`<p class="hint">최근 ${w.moves.length}건 · 가상 선수의 오프시즌 이동 기록</p><div class="list">${w.moves.map(m=>`<div class="li"><div class="tx"><b>${m.year}년 · ${esc(kind[m.kind]||m.kind)} · ${esc(Game.npcSnapshotName(m))}</b><small>${esc(team(m.from))} → ${esc(team(m.to))}${m.reason?' · '+esc(m.reason):''}</small>${m.grade?`<small>${m.grade}등급 · ${Game.won(m.cash)} · ${m.selectedId?'선수 보상 '+esc(m.selectedId):'금전 보상'}</small>`:''}</div></div>`).join('')||'<p>아직 오프시즌 이동이 없습니다.</p>'}</div>`,buttons:[{label:'닫기'}]});}
  function npcRetiredSheet(){const lg=G().phase==='MLB'?'MLB':'KBO',rows=Game.npcRetiredList(lg);sheet({title:'역대 은퇴 NPC',body:`<p class="hint">총 ${rows.length}명 · 저장된 시즌 기록의 통산 합계</p><div class="field"><label>선수 이름 또는 ID 검색</label><input id="npc-ret-filter" placeholder="검색"></div><div id="npc-ret-list"></div>`,buttons:[{label:'닫기'}],onRender:b=>{const draw=()=>{const q=$('#npc-ret-filter',b).value.trim().toLowerCase(),found=rows.filter(n=>!q||n.name.toLowerCase().includes(q)||n.id.toLowerCase().includes(q));$('#npc-ret-list',b).innerHTML=`<p class="hint">${found.length}명 중 최대 100명 표시</p><div class="list">${found.slice(0,100).map(n=>`<details><summary>${esc(n.name)} · ${n.retiredYear}년 · ${n.age}세</summary><div class="kv"><span>${esc(n.id)} · ${esc(npcPos(n.position))}</span><b>OVR ${n.skill}</b></div><div class="kv"><span>통산 기록</span><b>${n.tot.PA?`${n.tot.H}안타 · ${n.tot.HR}홈런`:`${n.tot.W}승 · ${n.tot.SV}세이브`}</b></div><p class="hint">${esc(n.reason||'은퇴')} · 기록 ${new Set(n.seasons.map(a=>a[0])).size}시즌</p><div class="tbl-wrap"><table><tr><th>시즌</th><th>구단</th><th>안타/승</th><th>홈런/SV</th></tr>${n.seasons.map(a=>`<tr><td>${a[0]}</td><td>${esc(Game.teamInfo(a[1])?.short||a[1])}</td><td>${n.tot.PA?a[5]:a[23]}</td><td>${n.tot.PA?a[8]:a[25]}</td></tr>`).join('')}</table></div></details>`).join('')||'<p>검색 결과 없음</p>'}</div>`;};$('#npc-ret-filter',b).oninput=draw;draw();}});}
  function leagueRows(){const S=G(),clubs=S.phase==='MLB'?MLB_TEAMS:KBO_TEAMS;return clubs.flatMap(t=>Game.npcRoster(t.id).map(n=>({...n,club:Game.teamInfo(t.id)?.name||t.name})));}
  function rankingCard(){const S=G();if(!['KBO','MLB'].includes(S.phase))return '<div class="card empty">프로 진출 이후 개인 순위를 확인할 수 있습니다.</div>';const all=leagueRows().filter(n=>!n.military),top=S.level==='KBO1'||S.level==='MLB';if(top){if(Game.isBatter())all.push({id:'self-b',name:S.name,club:Game.teamInfo(S.team)?.name||'',role:'B',st:S.st,self:true});if(Game.isPitcher())all.push({id:'self-p',name:S.name,club:Game.teamInfo(S.team)?.name||'',role:'P',st:S.st,self:true});}const list=(label,rows,val)=>`<div class="card"><div class="card-t"><h3>${label}</h3><small>상위 10명</small></div>${rows.slice(0,10).map((n,i)=>`<div class="kv ${n.self?'rank-self':''}"><span>${i+1}. ${esc(n.name)}<br><small class="muted">${esc(n.club)}</small></span><b>${val(n)}</b></div>`).join('')||'<p class="hint">아직 기록이 없습니다.</p>'}</div>`;const bat=all.filter(n=>n.role==='B'&&n.st?.PA>0),pit=all.filter(n=>n.role!=='B'&&n.st?.OUTS>0);return '<p class="hint access-hint">현재 리그 가상 로스터 기준 · 공식 규정타석/이닝 순위 아님 · 1군/MLB 소속 플레이어 포함</p>'+list('홈런',bat.slice().sort((a,b)=>b.st.HR-a.st.HR),n=>n.st.HR)+list('타율 (30타수 이상)',bat.filter(n=>n.st.AB>=30).sort((a,b)=>b.st.H/b.st.AB-a.st.H/a.st.AB),n=>Game.fmtAvg(n.st.H,n.st.AB))+list('탈삼진',pit.slice().sort((a,b)=>b.st.PSO-a.st.PSO),n=>n.st.PSO)+list('평균자책 (10이닝 이상)',pit.filter(n=>n.st.OUTS>=30).sort((a,b)=>a.st.ER/a.st.OUTS-b.st.ER/b.st.OUTS),n=>Game.fmtEra(n.st));}
  function npcSearchSheet(){const S=G();if(!['KBO','MLB'].includes(S.phase))return;const rows=leagueRows(),clubs=S.phase==='MLB'?MLB_TEAMS:KBO_TEAMS,positions=[...new Set(rows.map(n=>n.position))];let page=0;const size=25;
    sheet({title:'리그 선수 검색',body:`<div class="access-tools"><input id="npc-q" aria-label="선수 이름 또는 ID" placeholder="이름 또는 고유 ID 검색"><div class="access-filter"><select id="npc-club" aria-label="구단"><option value="">전체 구단</option>${clubs.map(t=>`<option value="${esc(t.id)}">${esc(Game.teamInfo(t.id)?.name||t.name)}</option>`).join('')}</select><select id="npc-pos" aria-label="포지션"><option value="">전체 포지션</option>${positions.map(p=>`<option value="${esc(p)}">${esc(npcPos(p))}</option>`).join('')}</select><select id="npc-sort" aria-label="정렬"><option value="skill">OVR 높은 순</option><option value="age">나이 어린 순</option><option value="name">이름 순</option><option value="salary">연봉 높은 순</option></select></div></div><div id="npc-search-list"></div><div class="access-pagination"><button class="btn sub" id="npc-prev">이전</button><small id="npc-page"></small><button class="btn sub" id="npc-next">다음</button></div>`,buttons:[{label:'닫기'}],onRender:b=>{const draw=()=>{const q=$('#npc-q',b).value.trim().toLowerCase(),club=$('#npc-club',b).value,pos=$('#npc-pos',b).value,sort=$('#npc-sort',b).value;const filtered=rows.filter(n=>(!q||(n.name+' '+n.id).toLowerCase().includes(q))&&(!club||n.team===club)&&(!pos||n.position===pos)).sort((a,c)=>sort==='age'?a.age-c.age:sort==='name'?a.name.localeCompare(c.name,'ko'):sort==='salary'?(c.deal?.salary||0)-(a.deal?.salary||0):c.skill-a.skill);page=Math.max(0,Math.min(page,Math.ceil(filtered.length/size)-1));$('#npc-search-list',b).innerHTML=`<p class="hint">${filtered.length}명 · 현역/군보류 NPC · 이름을 눌러 상세 확인</p>${filtered.slice(page*size,(page+1)*size).map(n=>`<details class="news-entry npc-result"><summary><span><b>${esc(n.name)}</b><small>${esc(n.club)} · ${esc(npcPos(n.position))} · ${n.age}세${n.military?' · 군보류':''}${n.realName&&nameMode('players')==='real'?' · 실명 연결':''}</small></span><strong>${n.skill}</strong></summary><div class="kv"><span>고유 ID</span><b>${esc(n.id)}</b></div><div class="kv"><span>연봉</span><b>${n.deal?(S.phase==='MLB'?Game.usd(n.deal.salary):Game.won(n.deal.salary)):'—'}</b></div><div class="kv"><span>계약 만료</span><b>${n.deal?.until??'—'}</b></div><div class="kv"><span>시즌 성적</span><b>${n.role==='B'?`${Game.fmtAvg(n.st.H,n.st.AB)} · ${n.st.HR}홈런`:`${Game.fmtEra(n.st)} ERA · ${n.st.PSO}K`}</b></div><div class="kv"><span>보존된 시즌 기록</span><b>${(n.career||[]).length+(n.older||[]).length}건</b></div><div class="kv"><span>이적 이력</span><b>${(n.transfers||[]).length}건</b></div></details>`).join('')||'<p class="empty">검색 결과 없음</p>'}`;$('#npc-page',b).textContent=`${page+1} / ${Math.max(1,Math.ceil(filtered.length/size))}`;$('#npc-prev',b).disabled=page===0;$('#npc-next',b).disabled=(page+1)*size>=filtered.length;};for(const id of ['npc-q','npc-club','npc-pos','npc-sort'])$('#'+id,b).addEventListener(id==='npc-q'?'input':'change',()=>{page=0;draw();});$('#npc-prev',b).onclick=()=>{page--;draw();};$('#npc-next',b).onclick=()=>{page++;draw();};draw();}});
  }
  function npcRosterSheet(id){
    const S=G(),mlb=S.phase==='MLB'&&!KBO_TEAMS.some(t=>t.id===id),clubs=mlb?MLB_TEAMS:KBO_TEAMS,team=clubs.some(t=>t.id===id)?id:clubs.some(t=>t.id===S.team)?S.team:clubs[0].id;
    const body=`<div class="field"><label for="npc-team-select">구단 선택</label><select id="npc-team-select">${clubs.map(t=>`<option value="${esc(t.id)}" ${t.id===team?'selected':''}>${esc(t.name)}</option>`).join('')}</select></div><div id="npc-roster-detail"></div>`;
    sheet({title:'구단 선수 명단',body,buttons:[{label:'닫기',cls:'sub'}],onRender:b=>{const select=$('#npc-team-select',b),detail=$('#npc-roster-detail',b);const draw=()=>{const tid=select.value,rows=Game.npcRoster(tid);detail.innerHTML=`<div class="kv"><span>NPC 인원${mlb?'':' · 구단 전력'}</span><b>${rows.length}명 · 군보류 ${rows.filter(n=>n.military).length}명${mlb?'':' · '+Game.npcPower(tid).toFixed(1)}</b></div><p class="hint">개인 기록과 고유 ID는 이적 전후 유지됩니다. 가상의 축약 로스터이며 모든 선수가 매주 출전하지는 않습니다.</p><div class="tbl-wrap"><table><tr><th>선수</th><th>포지션</th><th>OVR</th><th>나이</th></tr>${rows.map(n=>`<tr><td style="text-align:left"><b>${esc(n.name)}</b>${Game.npcBrand(n).label?`<br><small class="brand-tier">${esc(Game.npcBrand(n).label)}</small>`:''}${n.transfers.length?'<br><small class="muted">이적 이력 '+n.transfers.length+'건</small>':''}<br><small class="muted">연봉 ${mlb?Game.usd(n.deal.salary):Game.won(n.deal.salary)} · ${n.deal.until}년까지</small><br><small class="muted">${esc(n.id)}</small>${n.duty?`<br><small class="${n.military?'military-badge':'muted'}">${esc(Game.militaryLabel(n.duty))}</small>`:''}</td><td>${esc(npcPos(n.position))}</td><td>${n.skill}</td><td>${n.age}</td></tr>`).join('')}</table></div>`;};select.onchange=draw;draw();}});
  }
  function npcCompHistorySheet(){
    const history=Game.npcCompHistory();const rows=history.map((h,i)=>`<button class="li" data-comp-index="${i}"><div class="tx"><b>${h.year}년 · ${h.grade}등급 보상</b><small>${esc(Game.teamInfo(h.team)?.name||h.team)} → ${esc(Game.teamInfo(h.origin)?.name||h.origin)}</small><small>${h.compensation.selected?esc(Game.npcSnapshotName(h.compensation.selected))+' · ':''}${Game.won(h.cash)}</small></div><span class="chev">${IC.chev}</span></button>`).join('');
    sheet({title:'FA 보상 이력',body:`<p class="hint">보호명단과 후보는 계약 체결 당시의 기록입니다. v2.7.1 이전 계약은 상세 명단이 없습니다.</p><div class="list">${rows||'<p>보상 이력이 없습니다.</p>'}</div>`,buttons:[{label:'닫기',cls:'sub'}],onRender:(b,close)=>{b.onclick=e=>{const x=e.target.closest('[data-comp-index]');if(x){close();npcCompDetail(history[+x.dataset.compIndex]);}};}});
  }
  function npcCompDetail(h){const c=h.compensation,src=Game.teamInfo(h.team)?.name||h.team,dst=Game.teamInfo(h.origin)?.name||h.origin;
    const list=rows=>rows.map(n=>`<div class="kv"><span>${esc(Game.npcSnapshotName(n))} · ${esc(npcPos(n.position))}<br><small class="muted">${esc(n.id)}</small></span><b>${n.skill}</b></div>`).join('')||'<p class="muted">없음</p>';
    const detail=(label,rows)=>`<details style="margin:12px 0"><summary><b>${label} (${rows.length}명)</b></summary>${list(rows)}</details>`;
    sheet({title:'FA 보호명단 · 보상 결과',body:`${momentImage('contract')}<div class="kv"><span>FA 등급</span><b>${h.grade}등급 · ${h.year}년</b></div><div class="kv"><span>영입 구단</span><b>${esc(src)}</b></div><div class="kv"><span>원소속팀</span><b>${esc(dst)}</b></div><div class="kv"><span>금전 보상</span><b>${Game.won(c.cash)}</b></div>${c.selected?`<div class="strategy-note"><b>보상선수 ${esc(Game.npcSnapshotName(c.selected))}</b><p class="small">${esc(npcPos(c.selected.position))} · ${c.selected.age}세 · OVR ${c.selected.skill}<br>${esc(src)} → ${esc(dst)}<br>ID ${esc(c.selected.id)} · 기존 성적 보존</p></div>`:'<p class="strategy-note">원소속 구단이 금전 보상을 선택했습니다. 선수 이동 없음.</p>'}${detail('보호선수',c.protected)}${detail('보상 가능 후보',c.available)}${detail('규정상 지명 제외',c.excluded)}<p class="hint">게임 내 가상 구단의 선정 결과입니다. 명단은 계약 당시 스냅샷이며, 일 단위 절차는 주간 게임에 맞춰 계약 시점에 처리합니다.</p>`,buttons:[{label:'이력 목록',cls:'sub',onClick:npcCompHistorySheet},{label:'닫기'}],row:true});
  }
  function sprayChart(data) {
    const F = view.sprayF;
    const pts = data.filter((p) => F === 'all' || (F === 'hit' ? p[2] > 0 : F === 'xbh' ? p[2] >= 2 : p[2] === 0));
    const W = 320, H = 280, hx = 160, hy = 270, k = 1.75;
    const xy = (a, d) => [hx + d * Math.sin(a * Math.PI / 180) * k, hy - d * Math.cos(a * Math.PI / 180) * k];
    const arc = []; for (let a = -45; a <= 45; a += 3) arc.push(xy(a, Game.fenceDist(a)));
    const fieldPath = `M${hx},${hy} ` + arc.map((p) => `L${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ') + ' Z';
    const inf = []; for (let a = -45; a <= 45; a += 5) inf.push(xy(a, 29));
    const infPath = `M${hx},${hy} ` + inf.map((p) => `L${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ') + ' Z';
    const b1 = xy(45, 27.4), b2 = xy(0, 38.8), b3 = xy(-45, 27.4), md = xy(0, 18.4);
    const col = ['var(--faint)', '#3182f6', '#f08c00', '#f08c00', '#e5484d'];
    const dots = pts.slice().sort((a, b) => a[2] - b[2]).map((p) => { const [x, y] = xy(p[0], p[1]); return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${p[2] === 4 ? 4.2 : 3.4}" fill="${col[p[2]]}" fill-opacity="${p[2] ? 0.9 : 0.55}"/>`; }).join('');
    const svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="타구 분포도">
      <path d="${fieldPath}" fill="var(--field)" stroke="var(--line)" stroke-width="2"/>
      <path d="${infPath}" fill="var(--dirt)"/>
      <path d="M${hx},${hy} L${b1[0].toFixed(1)},${b1[1].toFixed(1)} L${b2[0].toFixed(1)},${b2[1].toFixed(1)} L${b3[0].toFixed(1)},${b3[1].toFixed(1)} Z" fill="var(--field)" stroke="var(--card)" stroke-width="1.5"/>
      <circle cx="${md[0].toFixed(1)}" cy="${md[1].toFixed(1)}" r="5" fill="var(--dirt)"/>
      <line x1="${hx}" y1="${hy}" x2="${arc[0][0].toFixed(1)}" y2="${arc[0][1].toFixed(1)}" stroke="var(--card)" stroke-width="1.5"/>
      <line x1="${hx}" y1="${hy}" x2="${arc[arc.length - 1][0].toFixed(1)}" y2="${arc[arc.length - 1][1].toFixed(1)}" stroke="var(--card)" stroke-width="1.5"/>
      ${dots}
    </svg>`;
    const n = data.length || 1;
    const side = (f) => Math.round(data.filter(f).length / n * 100);
    const q = (v) => Math.round(data.filter((p) => p[3] === v).length / n * 100);
    const hr = data.filter((p) => p[2] === 4);
    const chips = [['all', '전체'], ['hit', '안타'], ['xbh', '장타'], ['out', '아웃']];
    return `<div class="chips" style="margin-bottom:10px">${chips.map(([k2, v]) => `<button class="chip ${F === k2 ? 'on' : ''}" data-sprayf="${k2}">${v}</button>`).join('')}</div>
      ${data.length ? `<div class="chart-box">${svg}</div>
      <div class="legend"><span><i style="background:#e5484d"></i>홈런</span><span><i style="background:#f08c00"></i>2·3루타</span><span><i style="background:#3182f6"></i>단타</span><span><i style="background:var(--faint)"></i>아웃</span></div>
      <div class="summary"><div><small>좌측</small><b>${side((p) => p[0] < -15)}%</b></div><div><small>중앙</small><b>${side((p) => Math.abs(p[0]) <= 15)}%</b></div><div><small>우측</small><b>${side((p) => p[0] > 15)}%</b></div>
      <div><small>땅볼</small><b>${q(0)}%</b></div><div><small>라인드라이브</small><b>${q(1)}%</b></div><div><small>뜬공</small><b>${q(2) + q(3)}%</b></div></div>
      <p class="hint">인플레이 타구 ${data.length}개${hr.length ? ` · 홈런 평균 비거리 ${Math.round(hr.reduce((a, p) => a + p[1], 0) / hr.length)}m` : ''}</p>`
      : '<div class="empty">아직 기록된 타구가 없어요.<br>경기를 치르면 여기에 쌓여요.</div>'}`;
  }

  const PCOL = { FF: '#e5484d', SI: '#f08c00', FC: '#9c6644', SL: '#e6b800', SW: '#12b886', CU: '#3182f6', CH: '#12a150', FS: '#7048e8' };
  function pitchChart(data) {
    const F = view.pitchF, mode = view.pitchMode;
    const keys = Game.PKEYS;
    const pts = data.filter((p) => F === 'all' || keys[p[2]] === F);
    const W = 300, H = 330, cx = 150, cy = 150, ux = 56, uy = 70;
    const X = (u) => cx + u / 100 * ux, Y = (v) => cy + v / 100 * uy;
    let inner = '';
    if (mode === 'heat') {
      const n = 5, step = 3.4 / n, cnt = Array(n * n).fill(0);
      pts.forEach((p) => { const i = Math.floor((p[0] / 100 + 1.7) / step), j = Math.floor((p[1] / 100 + 1.7) / step); if (i >= 0 && i < n && j >= 0 && j < n) cnt[j * n + i]++; });
      const mx = Math.max(1, ...cnt), tot = Math.max(1, pts.length);
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
        const c = cnt[j * n + i];
        const x0 = cx + (-1.7 + i * step) * ux, y0 = cy + (-1.7 + j * step) * uy;
        inner += `<rect x="${x0.toFixed(1)}" y="${y0.toFixed(1)}" width="${(step * ux).toFixed(1)}" height="${(step * uy).toFixed(1)}" fill="var(--team)" fill-opacity="${(0.05 + 0.85 * c / mx).toFixed(2)}"/>`;
        inner += `<text x="${(x0 + step * ux / 2).toFixed(1)}" y="${(y0 + step * uy / 2 + 4).toFixed(1)}" text-anchor="middle" font-size="12" font-weight="600" fill="${c / mx > 0.55 ? 'var(--team-ink)' : 'var(--text)'}">${Math.round(c / tot * 100)}%</text>`;
      }
    } else {
      inner = pts.map((p) => `<circle cx="${X(p[0]).toFixed(1)}" cy="${Y(p[1]).toFixed(1)}" r="3" fill="${PCOL[keys[p[2]]]}" fill-opacity="0.5"/>`).join('');
    }
    const zone = `<rect x="${cx - ux}" y="${cy - uy}" width="${ux * 2}" height="${uy * 2}" fill="none" stroke="var(--text)" stroke-width="2"/>
      ${[1, 2].map((i) => `<line x1="${(cx - ux + ux * 2 * i / 3).toFixed(1)}" y1="${cy - uy}" x2="${(cx - ux + ux * 2 * i / 3).toFixed(1)}" y2="${cy + uy}" stroke="var(--text)" stroke-opacity="0.25"/><line x1="${cx - ux}" y1="${(cy - uy + uy * 2 * i / 3).toFixed(1)}" x2="${cx + ux}" y2="${(cy - uy + uy * 2 * i / 3).toFixed(1)}" stroke="var(--text)" stroke-opacity="0.25"/>`).join('')}`;
    const plate = `<path d="M${cx - 40},${H - 34} L${cx + 40},${H - 34} L${cx + 40},${H - 26} L${cx},${H - 12} L${cx - 40},${H - 26} Z" fill="var(--card2)" stroke="var(--faint)"/>`;
    const svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="투구 분포도"><rect x="0" y="0" width="${W}" height="${H - 40}" rx="12" fill="var(--card2)"/>${inner}${zone}${plate}</svg>`;
    const tot = Math.max(1, data.length);
    const used = keys.map((k, i) => [k, data.filter((p) => p[2] === i).length]).filter(([, c]) => c > 0);
    const n = Math.max(1, pts.length);
    const inZ = Math.round(pts.filter((p) => Math.abs(p[0]) <= 100 && Math.abs(p[1]) <= 100).length / n * 100);
    const str = Math.round(pts.filter((p) => p[3] >= 1 && p[3] <= 3).length / n * 100);
    const kp = {}; data.filter((p) => p[3] === 3).forEach((p) => (kp[p[2]] = (kp[p[2]] || 0) + 1));
    const best = Object.entries(kp).sort((a, b) => b[1] - a[1])[0];
    return `<div class="seg" style="margin-bottom:10px"><button data-pmode="dot" class="${mode === 'dot' ? 'on' : ''}">점</button><button data-pmode="heat" class="${mode === 'heat' ? 'on' : ''}">히트맵</button></div>
      <div class="chips" style="margin-bottom:10px"><button class="chip ${F === 'all' ? 'on' : ''}" data-pitchf="all">전체</button>${used.map(([k, c]) => `<button class="chip ${F === k ? 'on' : ''}" data-pitchf="${k}"><i style="background:${PCOL[k]}"></i>${PITCHES[k].name} ${Math.round(c / tot * 100)}%</button>`).join('')}</div>
      ${data.length ? `<div class="chart-box">${svg}</div>
      <div class="summary"><div><small>존 안 비율</small><b>${inZ}%</b></div><div><small>스트라이크</small><b>${str}%</b></div><div><small>삼진 결정구</small><b style="font-size:15px">${best ? PITCHES[keys[best[0]]].name : '-'}</b></div></div>
      <p class="hint">포수 시점 · ${F === 'all' ? '전체' : PITCHES[F].name} ${pts.length.toLocaleString()}구</p>`
      : '<div class="empty">아직 던진 공이 없어요.<br>마운드에 오르면 여기에 쌓여요.</div>'}`;
  }

  function leagueCard() {
    const S = G();
    if (S.phase === 'INDY') {
      return `<div class="card"><div class="card-t"><h3>${Game.teamInfo(S.team).name}</h3><small>${S.teamRec.w}승 ${S.teamRec.l}패</small></div>
        <p class="hint" style="margin-top:0">독립리그에는 연봉이 없어요. 시즌 중 성적이 좋거나 비시즌에 실력이 충분하면 KBO 구단이 신고선수 계약을 제안해요.</p></div>`;
    }
    if (Game.amateur()) {
      const ev = Object.entries(Game.amCal()).filter(([, v]) => v.start).map(([k, v]) => {
        const k2 = +k;
        let status = k2 < S.week ? '종료' : '예정';
        if (S.hs.tourn && S.hs.tourn.name === v.name) status = S.hs.tourn.alive ? '진행 중' : (S.trophies.includes(`${S.year} ${v.name} 우승`) ? '우승' : `${Game.ROUNDS[Math.min(S.hs.tourn.round, 5)]} 탈락`);
        return `<div class="kv"><span>${Math.floor(k2 / 4) + 1}월 ${(k2 % 4) + 1}주 ${v.name}</span><b>${status}</b></div>`;
      }).join('');
      return `<div class="card"><div class="card-t"><h3>${S.phase === 'UNI' ? '대학 대회' : '고교 대회'}</h3><small>${S.year}</small></div>${ev}</div>
        <div class="card"><div class="card-t"><h3>스카우트 관심도</h3></div>
          <div class="gauge">KBO${bar(S.hs.scoutK, 100)}<em>${Math.round(S.hs.scoutK)}</em></div>
          <div class="gauge" style="margin-top:8px">MLB${bar(S.hs.scoutM, 100, 'blue')}<em>${Math.round(S.hs.scoutM)}</em></div>
          <p class="hint">${S.phase === 'UNI' ? '2학년(얼리)과 4학년 때 드래프트에 나갈 수 있어요.' : '3학년 8월 말에 진로를 정하고 9월 3주에 KBO 신인 드래프트가 열려요.'} 구속 145km 이상이거나 종합 능력치가 높으면 메이저리그 스카우트가 찾아와요.</p></div>`;
    }
    if (S.phase === 'KBO') {
      const st = Game.standings();
      return `<div class="card"><div class="card-t"><h3>KBO 순위</h3><small>${S.year}</small></div><div class="tbl-wrap"><table><tr><th>순위</th><th>팀</th><th>승</th><th>패</th><th>승률</th></tr>
        ${st.map((t, i) => `<tr class="${t.id === S.team ? 'me' : ''}"><td>${i + 1}</td><td style="text-align:left"><span class="tdot" style="background:${t.c1}"></span>${t.name}</td><td>${t.w}</td><td>${t.l}</td><td>${(t.w / Math.max(1, t.w + t.l)).toFixed(3).replace(/^0/, '')}</td></tr>`).join('')}</table></div></div>`;
    }
    const ladder = ['RK', 'A', 'A+', 'AA', 'AAA', 'MLB'];
    return `<div class="card"><div class="card-t"><h3>${Game.teamInfo(S.team).name}</h3><small>${S.teamRec.w}승 ${S.teamRec.l}패</small></div>
      <div class="chips">${ladder.map((l) => `<span class="chip ${l === S.level ? 'on' : ''}">${Game.LEVEL_LABEL[l]}</span>`).join('')}</div>
      <p class="hint">종합 능력치와 최근 성적이 좋으면 한 단계씩 올라가요.</p></div>`;
  }

  // ---------- 선수 ----------
  function player() {
    const S = G();
    const pot = Math.max(1, Math.min(5, Math.round((S.pot - 50) / 9)));
    let h = `${header('선수')}
      <div class="card"><div class="profile"><div class="avatar">${esc(S.name.slice(-2))}${photo('player')}</div><div>
        <div class="who">${Game.POS_LABEL[S.pos]}${Game.isBatter() ? ` (${Game.fpos().name})` : ''} · ${S.throws === 'L' ? '좌투' : '우투'}${S.bats === 'L' ? '좌타' : S.bats === 'S' ? '양타' : '우타'} · #${S.num}</div>
        <div class="ovr">${esc(S.name)}</div><div class="small muted">잠재력 <span class="stars">${starStr(pot)}</span></div></div></div>${badges()}</div>`;
    h += strategyCard();
    if (Game.isBatter()) {
      const b = S.bat;
      const canMove = Game.amateur() || Game.isOffseason();
      h += `<div class="card"><div class="kv"><span>수비 포지션</span><b>${Game.fpos().name}</b></div><button class="btn full sub" data-a="fpos" ${canMove ? '' : 'disabled'}>${canMove ? '포지션 바꾸기' : '포지션은 비시즌에 바꿀 수 있어요'}</button></div>`;
      h += `<div class="card"><div class="card-t"><h3>타격</h3><small>종합 ${Game.batOVR()}</small></div>
        ${[['con', '컨택'], ['pow', '파워'], ['eye', '선구안'], ['spd', '주력'], ['def', '수비'], ['arm', '송구']].map(([k, n]) => `<div class="ab"><span>${n}</span>${bar(b[k])}<em>${Math.round(b[k])}</em>${gradeTag(b[k])}</div>`).join('')}</div>`;
    }
    if (Game.isPitcher()) {
      const p = S.pit;
      h += `<div class="card"><div class="card-t"><h3>투구</h3><small>종합 ${Game.pitOVR()}</small></div>
        <div class="ab"><span>구속</span>${bar(p.vel - 115, 50)}<em>${p.vel.toFixed(0)}</em><span class="small muted">km</span></div>
        ${[['ctl', '제구'], ['stf', '구위'], ['sta', '체력']].map(([k, n]) => `<div class="ab"><span>${n}</span>${bar(p[k])}<em>${Math.round(p[k])}</em>${gradeTag(p[k])}</div>`).join('')}
        <div style="margin-top:10px">${Object.entries(p.pitches).map(([k, v]) => `<div class="kv"><span><span class="tdot" style="background:${PCOL[k]}"></span>${PITCHES[k].full}</span><span class="pips">${Array.from({ length: 7 }, (_, i) => `<i class="${i < v ? 'on' : ''}"></i>`).join('')}</span></div>`).join('')}</div></div>`;
    }
    const c = S.contract;
    h += `<div class="card"><div class="card-t"><h3>계약</h3></div>
      <div class="kv"><span>소속</span><b>${esc(Game.affiliation())}</b></div>
      <div class="kv"><span>역할</span><b>${Game.amateur() ? (S.phase === 'UNI' ? '대학 선수' : '고교 선수') : Game.roleLabel()}</b></div>
      ${c ? `<div class="kv"><span>연봉</span><b>${c.kind === 'milb' && !c.arb ? (S.level === 'MLB' ? Game.usd(780000) + ' (최저)' : '마이너 계약') : Game.won(c.salary)}${c.years ? ` · ${c.years}년 남음` : ''}</b></div>` : ''}
      ${S.phase === 'KBO' ? (()=>{const f=Game.faEligibility();return `<div class="kv"><span>${f.count?'FA 재자격':'최초 FA 자격'}</span><b>${f.earned} / ${f.required}시즌${f.eligible?' · 충족':''}</b></div>${S.flags.faUnsigned?'<p class="hint">미계약 상태 · 개인 훈련 중</p>':''}`})() : ''}
      ${S.phase === 'MLB' ? `<div class="kv"><span>FA까지</span><b>서비스 타임 ${S.mlbService} / 6년</b></div>` : ''}
      ${c && Game.clauseText(Object.assign({ lg: c.lg }, c, { optAmt: c.optAmt ? (c.lg === 'MLB' ? c.optAmt / USD : c.optAmt) : 0 })) ? `<div class="kv"><span>특약</span><b>${esc(Game.clauseText(Object.assign({ lg: c.lg }, c, { optAmt: c.optAmt ? (c.lg === 'MLB' ? c.optAmt / USD : c.optAmt) : 0 })))}</b></div>` : ''}</div>`;
    if (S.phase === 'KBO' || S.phase === 'MLB') {
      const rq = Game.requestState();
      h += `<div class="card"><div class="card-t"><h3>구단에 요청</h3><small>감독 신뢰 ${Math.round(S.trust)}</small></div>
        <div class="list">
          <button class="li" data-rq="trade" ${rq.trade ? 'disabled' : ''}><div class="ic">${IC.swap}</div><div class="tx"><b>트레이드 요청</b><small>${rq.trade || '다른 팀에서 새 출발 · 감독 신뢰 크게 하락'}</small></div></button>
          ${rq.postShow ? `<button class="li" data-rq="post" ${rq.post ? 'disabled' : ''}><div class="ic">${IC.plane}</div><div class="tx"><b>메이저리그 포스팅 요청</b><small>${rq.post || '구단 허락을 받으면 시즌 후 MLB 구단과 협상'}</small></div></button>` : ''}
        </div></div>`;
    }
    h += '<div class="card"><div class="card-t"><h3>선수 인지도</h3></div><div class="gauge">인기'+bar(S.fame,100,'pink')+'<em>'+Math.round(S.fame)+'</em></div></div>';
    h += foldCard('brand',brandCard(),['KBO','MLB'].includes(S.phase)?Game.brandInfo().tier:'');
    h += foldCard('military',militaryCard(),Game.militaryInfo().label,Game.militaryInfo().active);
    return h;
  }

  // ---------- 라이프 ----------
  // CLUBHOUSE: optional player feed inside Life, existing theme tokens only.
  let snsLimit=10;
  const snsNumber=n=>Number(n).toLocaleString('ko-KR');
  function snsCard(){const s=Game.snsInfo(),S=G();return `<div class="card sns-profile"><div class="card-t"><h3>내 프로필</h3><small>선수 개인 SNS</small></div><div class="sns-identity"><div class="sns-avatar">${photo('player')}</div><div><b>${esc(S.name)} <span class="sns-verified" aria-label="선수 계정">✓</span></b><small>@player_${S.num} · ${esc(Game.affiliation())}</small></div></div><div class="sns-metrics"><div><small>팔로워 ${s.active?'':'(예상)'}</small><b>${snsNumber(s.followers)}</b></div><div><small>팬 호감도</small><b>${s.approval}<small> / 100</small></b></div><div><small>게시물</small><b>${s.nextId-1}</b></div></div><button class="btn sns-write" data-sns-compose ${!s.canPost||s.hasPending?'disabled':''}>＋ 새 게시물 작성</button><p class="hint">${s.hasPending?'중요 이벤트를 먼저 확인하세요.':!s.canPost?'이번 주 게시물을 이미 작성했습니다.':'게시물은 주 1회 · 선택 사항이며 게임 시간이 지나지 않습니다.'}</p><p class="hint">${esc(Game.difficulty().name)} 난이도 · 최근 성적과 게시물 종류에 따라 팬 반응 변화${s.active?' · 광고 가치 '+Math.round((s.approval-60)*.2)+'% 보정':''}</p></div>`;}
  function snsPostCard(p,readOnly=false){const s=G(),crit=p.count?Math.round(100*p.critic/p.count):0;return `<article class="card sns-post"><div class="sns-identity"><div class="sns-avatar small">${photo('player')}</div><div><b>${esc(s.name)}</b><small>${esc(p.date)} · ${esc(Game.SNS_KINDS[p.kind])}</small></div><span class="sns-tag">${esc(Game.SNS_KINDS[p.kind])}</span></div><p class="sns-text">${esc(p.text)}</p>${p.image?`<div class="sns-art">${momentImage(p.image)}<small>가상 커리어 이미지</small></div>`:''}<div class="sns-post-metrics"><span>♡ ${snsNumber(p.likes)}</span><span>댓글 ${snsNumber(p.count)}</span><span class="${crit>=35?'sns-negative':''}">비판 ${crit}%</span></div><details class="sns-comments"><summary>대표 댓글 ${p.comments.length}개 보기 <span>⌄</span></summary>${p.comments.map(c=>`<div class="sns-comment"><span class="sns-user-icon">${esc(c.user.charAt(0).toUpperCase())}</span><div><b>${esc(c.user)}</b> <small>${c.negative?'비판':'응원'}</small><p>${esc(c.text)}</p><small>좋아요 ${snsNumber(c.likes)}</small></div></div>`).join('')}</details>${p.response?`<div class="sns-response"><small>선택한 대응</small><b>${esc(Game.SNS_REPLIES[p.response])}</b></div>`:p.critic&&!readOnly?`<button class="btn sub sns-reply" data-sns-reply="${p.id}" ${G().pending.length||!Game.snsInfo().canReply?'disabled':''}>댓글 대응 선택</button>`:''}</article>`;}
  function snsFeed(){const s=Game.snsInfo();return snsCard()+(Game.phoneInfo().sns?`<button class="btn sub full" data-sns-read>새 댓글 ${Game.phoneInfo().sns}개 · 알림 읽음 처리</button>`:'')+`<div class="sns-feed-heading"><b>내 게시물</b><small>최근 ${s.posts.length}개 보관</small></div>${s.posts.slice(0,snsLimit).map(p=>snsPostCard(p)).join('')||'<div class="card empty">첫 게시물을 작성해 보세요.<br>계약, 경기, 일상 이야기를 팬들과 나눌 수 있습니다.</div>'}${s.posts.length>snsLimit?'<button class="btn sub" data-sns-more>이전 게시물 더 보기</button>':''}<p class="hint">팔로워와 댓글은 게임에서 생성된 가상 반응입니다. 실제 인터넷에 게시되지 않습니다.</p>`;}
  function snsCompose(){const choices=Game.snsSources();let selected='daily';sheet({title:'새 게시물',body:`<div class="sns-compose"><label for="sns-source">게시물 소재</label><select id="sns-source"><option value="daily">직접 작성 · 일상</option>${choices.map(c=>`<option value="${c.id}">${esc(Game.SNS_KINDS[c.kind])} · ${esc(c.label)}</option>`).join('')}</select><label for="sns-text">본문</label><textarea id="sns-text" rows="5" maxlength="280" placeholder="팬들에게 전하고 싶은 이야기를 적어 보세요."></textarea><small id="sns-length">0 / 280</small><label class="sns-image-option" hidden><input id="sns-image" type="checkbox"> 기존 커리어 이미지 첨부</label><div id="sns-preview"></div><p class="hint">한 주에 한 번 작성할 수 있습니다. 사생활 공개 여부는 직접 결정하세요.</p><button class="btn" id="sns-publish">게시하기</button></div>`,buttons:[{label:'취소',cls:'sub'}],onRender:(body,close)=>{const sel=$('#sns-source',body),text=$('#sns-text',body),img=$('#sns-image',body),preview=$('#sns-preview',body),count=$('#sns-length',body);const sync=()=>{count.textContent=text.value.length+' / 280';};const update=()=>{selected=sel.value;const c=choices.find(x=>x.id===selected);text.value=c?.text?.slice(0,280)||'';img.checked=false;img.parentElement.hidden=!c?.img;preview.innerHTML='';sync();};sel.onchange=update;text.oninput=sync;img.onchange=()=>{const c=choices.find(x=>x.id===selected);preview.innerHTML=img.checked&&c?.img?`<div class="sns-art">${momentImage(c.img)}</div>`:'';};$('#sns-publish',body).onclick=()=>{const r=Game.snsPost(selected,text.value,img.checked);if(!r.ok)return toast(r.error);close();snsLimit=10;render();toast('게시물이 등록됐습니다.');};}});}
  function snsReply(id){const p=Game.snsInfo().posts.find(p=>p.id===id);if(!p)return;sheet({title:'팬 댓글에 대응하기',body:`<p class="small">댓글 ${snsNumber(p.count)}개 중 비판 여론 ${p.count?Math.round(p.critic/p.count*100):0}%</p><p class="hint">게시물마다 한 번, 주당 한 번만 선택할 수 있습니다. 대응에 따라 팬 호감도, 멘탈, 인기 또는 감독 신뢰가 변합니다.</p>`,buttons:[...Object.entries(Game.SNS_REPLIES).map(([k,label])=>({label:esc(label),cls:k==='pushback'?'sub':'',onClick:()=>{const r=Game.snsRespond(id,k);render();toast(r.ok?r.text:r.error);}})),{label:'나중에',cls:'sub'}]});}

  const PHONE_APPS=[
    ['sns','슈퍼스타그램'],['chat','가가오톡'],['date','데이트맵'],['house','집구석'],['car','카마켓'],['finance','토스볼'],['donate','나눔온'],['news','스포츠데일리'],['calendar','캘린더']
  ];
  const phoneName=k=>PHONE_APPS.find(a=>a[0]===k)?.[1]||'스마트폰';
  const phoneIcon=k=>`<img class="smart-app-icon" src="images/phone/${k}.png" alt="" width="64" height="64" decoding="async">`;
  function phoneBadge(n){return n?`<span class="smart-badge" aria-label="새 알림 ${n}건">${n>99?'99+':n}</span>`:'';}
  function openPhone(app='home',id=null){
    if(busy||open)return;
    if(view.tab!=='phone')view.phoneFrom=view.tab;
    view.tab='phone';view.phoneApp=app;view.phonePerson=id;
    if(app==='sns'){snsLimit=10;}
    if(app==='house'||app==='car')view.asset=app;
    if(app==='news')Game.phoneRead('news');
    render();window.scrollTo(0,0);
  }
  function closePhone(){view.tab=['home','season','player','record'].includes(view.phoneFrom)?view.phoneFrom:'home';view.phoneApp='home';view.phonePerson=null;render();window.scrollTo(0,0);}
  function phoneStatus(){return `<div class="smart-status"><span>MY PHONE</span><span class="smart-status-right" aria-label="게임 내 스마트폰"><i class="smart-signal"></i><i class="smart-battery"></i></span></div>`;}
  function phoneHome(){
    const S=G(),p=Game.phoneInfo();
    const alerts=[];
    if(p.chat)alerts.push(`<button data-phone-open="chat" class="smart-notice">${phoneIcon('chat')}<span><b>가가오톡 · ${esc(p.invite.name)}</b><small>${esc(p.invite.text)}</small></span>${phoneBadge(1)}</button>`);
    if(p.sns)alerts.push(`<button data-phone-open="sns" class="smart-notice">${phoneIcon('sns')}<span><b>슈퍼스타그램</b><small>새 대표 댓글 ${p.sns}개</small></span>${phoneBadge(p.sns)}</button>`);
    if(p.calendar)alerts.push(`<button data-phone-open="calendar" class="smart-notice">${phoneIcon('calendar')}<span><b>캘린더 · 이번 주 일정</b><small>${esc(p.plans.find(v=>v.week===S.stats.weeks).text)}</small></span>${phoneBadge(p.calendar)}</button>`);
    if(p.news)alerts.push(`<button data-phone-open="news" class="smart-notice">${phoneIcon('news')}<span><b>스포츠데일리</b><small>이번 주 뉴스 및 일반 알림 ${p.news}건</small></span>${phoneBadge(p.news)}</button>`);
    return `<div class="smart-home">${phoneStatus()}<div class="smart-home-head"><div><small>${S.year} 시즌 · ${esc(Game.period().name)}</small><h1>${Math.floor(S.week/4)+1}월 ${S.week%4+1}주</h1></div><button data-phone-close class="smart-close">닫기</button></div>
    <div class="smart-owner"><div class="smart-portrait">${photo('player')}</div><div><small>${esc(S.name)} · ${esc(Game.affiliation())}</small><strong>${Game.won(S.money)}</strong><small>보유 현금${p.invested?' · 금융자산 '+Game.won(p.invested):''}</small></div><span class="smart-owner-count">알림 ${p.total}건</span></div>
    <div class="smart-app-grid">${PHONE_APPS.map(([k,name])=>`<button data-phone-open="${k}" class="smart-app"><span class="smart-app-art">${phoneIcon(k)}${phoneBadge(p[k]||0)}</span><span>${name}</span></button>`).join('')}</div>
    <section class="smart-notices"><h2>최근 알림</h2>${alerts.join('')||'<p>새로운 알림이 없습니다.</p>'}</section>
    <button class="smart-return" data-phone-close>야구 화면으로 돌아가기 ${IC.chev}</button><div class="smart-gesture"></div></div>`;
  }
  function phoneApp(){
    const k=view.phoneApp||'home';if(k==='home')return phoneHome();
    const map={sns:snsFeed,chat:phoneContacts,date:phoneDates,house:phoneAssets,car:phoneAssets,finance:phoneFinance,donate:()=>spendView('donate'),news:phoneNews,calendar:phoneCalendar};
    const inChat=k==='chat'&&view.phonePerson;
    return `<div class="smart-shell app-${k}"><header class="smart-app-head">${phoneStatus()}<div class="smart-app-title"><button class="smart-back" data-phone-back aria-label="${inChat?'대화 목록':'스마트폰 홈'}">‹</button>${phoneIcon(k)}<h1>${phoneName(k)}</h1><button class="smart-exit" data-phone-close aria-label="스마트폰 닫기">닫기</button></div></header>
    <div class="smart-app-body">${(map[k]||phoneHome)()}</div>
    <nav class="smart-bottom" aria-label="스마트폰 메뉴"><button data-phone-back>${IC.chev}<span>뒤로</span></button><button data-phone-open="home">${IC.home}<span>휴대폰 홈</span></button><button data-phone-close>${IC.phone}<span>야구 복귀</span></button></nav></div>`;
  }
  function phoneContacts(){
    const S=G(),p=Game.phoneInfo(),id=view.phonePerson;

    if(id==='family'||id==='club'){
      const family=id==='family',label=family?'가족 소식':'구단 소식',rows=(S.log||[]).filter(l=>family?/부모|가족|결혼|효도|용돈/.test(l.t):/구단|계약|훈련|감독|경기|입단/.test(l.t)).slice(0,6).reverse();
      return `<section class="card"><div class="card-t"><h3>${label}</h3><small>커리어 기록</small></div><p class="hint">실제 게임 진행 중 기록된 소식입니다.</p></section><div class="smart-chat-area">${rows.map(l=>`<small class="smart-chat-date">${esc(l.d)}</small><div class="smart-bubble her">${esc(l.t)}</div>`).join('')||'<p class="hint">아직 새로운 소식이 없어요.</p>'}</div><button class="btn full" data-phone-open="${family?'donate':'calendar'}">${family?'효도 · 가족 지원':'팀 일정 확인'}</button><button class="btn sub full" data-phone-open="news">뉴스 보기</button>`;
    }
    const h=HEROINES.find(h=>h.id===id&&S.rel[id]);
    if(h){const r=S.rel[id],rows=p.chats[id]||[],invite=p.invite?.id===id?p.invite:null;
      return `<section class="card smart-chat-profile"><div class="smart-chat-avatar">${photo(id)}</div><div><b>${esc(h.name)}</b><small>${r.ended?'인연 끝':Game.STAGE_NAME[Game.relStage(r.aff,id)]+' · 친밀도 '+Math.round(r.aff)+'/100'}</small></div><button class="mini sub" data-hero="${id}">프로필</button></section>
      <div class="smart-chat-area smart-chat-history" role="log" aria-label="지난 대화">${phoneChatHistory(rows,invite,h)}${!rows.length&&!invite?'<p class="hint">아직 저장된 대화가 없습니다.</p>':''}</div>
      <section class="card smart-chat-actions">${r.ended?`<button class="btn sub full" data-hero="${id}">인연 다시 확인하기</button>`:`<button class="btn full" data-phone-call="${id}" ${Game.canContact(id)&&!S.pending.length?'':'disabled'}>${Game.canContact(id)?'답장 · 대화하기':'이번 주 대화 완료'}</button><button class="btn sub" data-phone-date="${id}" ${Game.dateBlocked(id)||S.pending.length?'disabled':''}>데이트 약속 잡기</button><button class="btn sub" data-hero="${id}">선물 · 고백 · 관계 관리</button>`}<p class="hint">연락은 사람마다 주 1회 무료, 데이트는 한 주의 행동을 사용합니다.</p></section>`;
    }
    const known=HEROINES.filter(h=>S.rel[h.id]),unknown=HEROINES.filter(h=>!S.rel[h.id]),main=Game.mainLove(),secN=Object.keys(S.secret||{}).filter(k=>S.secret[k]).length;
    return `${main?`<section class="card"><div class="kv"><span>${S.spouse?'배우자':'연인'}</span><b>${esc(HEROINES.find(h=>h.id===main).name)}</b></div>${secN||S.sus>0?`<div class="gauge sus">의심${bar(S.sus,100,'bad')}<em>${Math.round(S.sus)}</em></div><p class="hint">${secN?'비밀 연인 '+secN+'명 · 의심도가 높아지면 들킬 위험이 커져요.':'의심이 조금씩 가라앉는 중이에요.'}</p>`:''}</section>`:''}
      <section class="card smart-contacts"><div class="card-t"><h3>대화 목록</h3><small>${known.length}명</small></div>${known.map(h=>{const r=S.rel[h.id],last=p.chats[h.id]?.at(-1),v=p.invite?.id===h.id;return `<button class="smart-contact" data-phone-chat="${h.id}"><div class="smart-chat-avatar">${photo(h.id)}</div><div><b>${esc(h.name)} <small>${r.ended?'인연 끝':Game.STAGE_NAME[Game.relStage(r.aff,h.id)]}</small></b><span>${esc(v?p.invite.text:last?.text||h.job+' · 대화 시작하기')}</span></div>${phoneBadge(v&&p.chat?1:0)}</button>`;}).join('')||'<p class="empty">아직 대화할 수 있는 인연이 없습니다.</p>'}</section>
      <section class="card"><div class="card-t"><h3>가족 · 소속팀</h3><small>기록 채널</small></div><button class="smart-contact" data-phone-chat="family"><div class="smart-chat-avatar smart-channel">${IC.house}</div><div><b>가족</b><span>가족 소식 · 효도 관리</span></div>${IC.chev}</button><button class="smart-contact" data-phone-chat="club"><div class="smart-chat-avatar smart-channel">${IC.flag}</div><div><b>${esc(Game.affiliation())}</b><span>구단 소식 · 일정</span></div>${IC.chev}</button></section>
      ${unknown.length?`<section class="card"><h3>아직 만나지 않은 인연</h3>${unknown.map(x=>`<div class="kv"><span>???</span><small>${x.mlbOnly?'메이저리그에서 만나요':x.kboOnly?'KBO 구단에서 만나요':x.injury?'부상 시 만나요':x.fame?'인기 상승 후 만나요':'커리어 진행 중 만나요'}</small></div>`).join('')}</section>`:''}`;
  }
  function phoneCall(id){
    const S=G(),h=HEROINES.find(h=>h.id===id);
    if(!h||!S.rel[id]||!Game.canContact(id))return toast('이번 주 대화를 시작할 수 없어요.');
    if(S.pending.length)return processPending();
    const inv=Game.phoneInfo().invite,r=Game.contact(id);
    chat(h,Game.talkTopics(id,3),'연락',(gain,fx)=>{const g=Game.talkFinish(id,gain,'call',fx);const ex=fx?Object.entries(fx).map(([k,v])=>`${{mental:'멘탈',fat:'피로',fame:'인기'}[k]||k} ${v>0?'+':''}${v}`).join(' · '):'';return `대화 끝 · 호감 ${g>=0?'+':''}${g}${ex?' · '+ex:''}`;},()=>{view.phonePerson=id;render();},[inv?.id===id?inv.text:r.line]);
  }
  function phoneDates(){
    const S=G(),known=HEROINES.filter(h=>S.rel[h.id]&&!S.rel[h.id].ended);
    return `<section class="card smart-date-lead"><div class="card-t"><h3>함께 보낼 시간</h3><small>${esc(Game.dateStr())}</small></div><p class="hint">상대를 고른 뒤 장소와 대화 선택을 통해 데이트를 진행합니다. 한 주가 지나갑니다.</p>${known.map(h=>`<button class="smart-contact" data-phone-date="${h.id}" ${Game.dateBlocked(h.id)||S.pending.length?'disabled':''}><div class="smart-chat-avatar">${photo(h.id)}</div><div><b>${esc(h.name)}</b><span>${esc(Game.dateBlocked(h.id)||Game.STAGE_NAME[Game.relStage(S.rel[h.id].aff,h.id)]+' · 호감 '+Math.round(S.rel[h.id].aff))}</span></div><span>${IC.chev}</span></button>`).join('')||'<p class="empty">아직 데이트 가능한 인연이 없습니다.</p>'}</section><section class="card"><div class="card-t"><h3>데이트 장소</h3></div><div class="smart-destinations">${DATE_PLACES.filter(p=>!p.special).map(p=>`<div><span>${esc(p.name)}</span><b>${Game.won(p.cost)}</b><small>${p.offseason?'비시즌 전용':p.needCar?'차량 필요':'피로 -'+p.cond}</small></div>`).join('')}</div><p class="hint">관계 단계가 높아지면 추가 장소가 열립니다.</p></section>`;
  }
  function phoneFinance(){
    const S=G(),p=Game.phoneInfo(),locked=S.phase==='HS'||!!S.pending.length;
    return `<section class="card smart-bank"><small>보유 금융자산</small><strong>${Game.won(p.invested+S.money)}</strong><div class="kv"><span>사용 가능 현금</span><b>${Game.won(S.money)}</b></div><div class="kv"><span>저축 · 투자 평가액</span><b>${Game.won(p.invested)}</b></div></section>
      ${Object.entries(Game.PHONE_FUNDS).map(([k,v])=>{const f=p.funds[k],profit=f.value-f.cost;return `<section class="card smart-fund"><div class="card-t"><h3>${v.name}</h3><small>${k==='saving'?'저축':'가상 투자'}</small></div><p class="hint">${v.desc}</p><strong>${Game.won(f.value)}</strong><p class="smart-profit ${profit<0?'loss':'gain'}">${profit>=0?'+':'−'}${Game.won(Math.abs(profit))} ${f.cost?'('+((profit/f.cost)*100).toFixed(1)+'%)':''}</p><div class="row"><button class="btn full" data-phone-invest="${k}:deposit" ${locked||S.money<100000?'disabled':''}>입금 · 매수</button><button class="btn sub full" data-phone-invest="${k}:withdraw" ${locked||!f.value?'disabled':''}>출금 · 매도</button></div></section>`;}).join('')}
      <section class="card"><div class="card-t"><h3>최근 거래</h3><small>${p.transactions.length}건</small></div>${p.transactions.slice(0,10).map(t=>`<div class="kv"><span>${Game.PHONE_FUNDS[t.fund].name} · ${t.action==='deposit'?'입금':t.action==='withdraw'?'출금':'은퇴 정산'}</span><b>${Game.won(t.amount)}</b></div>`).join('')||'<p class="hint">거래 기록이 없습니다.</p>'}<p class="hint">게임 내 가상 상품입니다. 현역 은퇴 시 금융상품은 현금으로 자동 정산되어 은퇴 자산에 포함됩니다.</p></section>${spendView('finance')}`;
  }
  function phoneInvestSheet(key,action){
    const p=Game.phoneInfo(),max=action==='deposit'?Math.min(Math.floor(G().money),1e12):p.funds[key].value;
    if(max<=0)return toast('거래할 금액이 없습니다.');
    sheet({title:Game.PHONE_FUNDS[key].name+' · '+(action==='deposit'?'입금 / 매수':'출금 / 매도'),body:`<p>최대 ${Game.won(max)}</p><div class="field"><label for="smart-amount">거래 금액 (원)</label><input id="smart-amount" inputmode="numeric" type="number" min="${action==='deposit'?100000:1}" max="${max}" step="1" value="${Math.min(max,1000000)}"></div><div class="smart-presets"><button class="mini sub" data-amount="1000000">100만원</button><button class="mini sub" data-amount="10000000">1천만원</button><button class="mini sub" data-amount="${max}">최대</button></div><p class="hint">시간은 지나가지 않으며 해당 금액만 현금 잔고와 교환됩니다.</p><button id="smart-confirm" class="btn full">거래 확인</button>`,buttons:[{label:'취소',cls:'sub'}],onRender:(b,close)=>{const a=$('#smart-amount',b);$$('[data-amount]',b).forEach(x=>x.onclick=()=>a.value=Math.min(max,+x.dataset.amount));$('#smart-confirm',b).onclick=()=>{const r=Game.phoneInvest(key,action,Number(a.value));if(!r.ok)return toast(r.error);close();render();toast('거래가 완료되었습니다.');};}});
  }
  function phoneNews(){
    const r=G().weekReportsV1?.[0]?.report,articles=r?.reportNews||[],notices=r?.reportNotices||[];
    return `<section class="card"><div class="card-t"><h3>최근 주간 뉴스</h3><small>${esc(r?.title||Game.dateStr())}</small></div>${articles.length?newsList(articles):'<p class="hint">최근 주간 기사가 없습니다.</p>'}${notices.map(n=>`<div class="wr-notice"><b>${esc(n.title)}</b><p>${esc(n.text)}</p></div>`).join('')}</section><button class="btn full" data-a="inbox">통합 뉴스센터 · 검색 및 이적 소식</button>${G().news?.length?`<section class="card"><h3>전체 최신 기사</h3>${newsList(G().news.slice(0,10))}</section>`:''}`;
  }
  function phonePlanSheet(key){
    const S=G(),p=key==='new'?null:Game.phoneInfo().plans.find(v=>v.week===Number(key));
    sheet({title:'개인 일정 메모',body:`<div class="field"><label for="phone-plan-week">시점</label><select id="phone-plan-week" ${p?'disabled':''}>${Array.from({length:25},(_,i)=>`<option value="${S.stats.weeks+i}" ${p?.week===S.stats.weeks+i?'selected':''}>${i?i+'주 뒤':'이번 주'}</option>`).join('')}</select></div><div class="field"><label for="phone-plan-text">일정</label><input id="phone-plan-text" maxlength="60" placeholder="예: 데이트, 가족식사, 개인 훈련" value="${esc(p?.text||'')}"></div><button class="btn full" id="phone-plan-save">저장</button>`,buttons:[{label:'취소',cls:'sub'}],onRender:(b,close)=>{$('#phone-plan-save',b).onclick=()=>{const text=$('#phone-plan-text',b).value.trim();if(!text)return toast('일정 내용을 입력하세요.');const r=Game.phoneSchedule(Number($('#phone-plan-week',b).value),text);if(!r.ok)return toast(r.error);close();render();toast('일정을 저장했습니다.');};}});
  }
  function phoneCalendar(){
    const S=G(),plans=Game.phoneInfo().plans,w=S.week,month=Math.floor(w/4),cal=Game.amateur()?Game.amCal():null,tl=Game.timeline();
    return `<section class="card smart-calendar"><div class="card-t"><h3>${S.year}년 ${month+1}월</h3><small>${esc(Game.period().name)}</small></div><div class="smart-calendar-grid">${Array.from({length:4},(_,i)=>{const wk=month*4+i,p=tl.find(t=>wk>=t.from&&wk<t.from+t.n);return `<div class="${wk===w?'current':''}"><b>${i+1}주</b><small>${esc(cal?.[wk]?.name||p?.name||'일정')}</small>${wk===w?'<span>현재</span>':''}</div>`;}).join('')}</div><p>${esc(nextEventText())}</p></section>${periodCard()}<section class="card"><div class="card-t"><h3>개인 일정 메모</h3><button class="mini" data-phone-plan="new">추가</button></div>${plans.map(v=>`<div class="smart-plan-row"><div><b>${v.week===S.stats.weeks?'이번 주':(v.week-S.stats.weeks)+'주 뒤'}</b><small>${esc(v.text)}</small></div><button class="mini sub" data-phone-plan="${v.week}">수정</button><button class="mini sub" data-phone-plan-delete="${v.week}">삭제</button></div>`).join('')||'<p class="hint">예정된 개인 일정이 없습니다.</p>'}<p class="hint">메모는 자동으로 행동을 실행하지 않습니다. 이번 주 일정은 휴대폰 홈에 알림으로 표시됩니다.</p></section><section class="card"><div class="card-t"><h3>이번 주 계획</h3></div>${S.pending.length?'<button class="btn full" data-a="pendingNow">중요 이벤트 먼저 확인</button>':`<button class="btn full" data-a="recommendedNow">추천 훈련 · 주간 행동</button><button class="btn sub full" data-phone-open="date">데이트 일정 잡기</button><button class="btn sub full" data-a="autoSetup">자동 진행 설정</button>`}<p class="hint">훈련·휴식·데이트는 게임의 기존 주간 행동과 연동됩니다.</p></section>${S.weekReportsV1?.length?`<section class="card"><h3>최근 완료한 일정</h3>${S.weekReportsV1.map((v,i)=>`<button class="li" data-week-report="${i}"><span class="tx"><b>${esc(v.report.title)}</b><small>${esc(v.report.period.name)}</small></span>${IC.chev}</button>`).join('')}</section>`:''}`;
  }

  function phoneAssets() {
    const S=G();let h='';
    if(S.phase==='HS')return '<div class="card empty">성인이 되어 계약금과 연봉을 모으면 구매할 수 있어요.</div>';
    const tab = view.asset;
    const items = tab === 'house' ? HOUSES : CARS;
    h += `<div class="card"><div class="kv"><span>보유 자산</span><b>${Game.won(S.money)}</b></div>${S.phase === 'MLB' ? `<div class="kv"><span>달러 환산</span><b>${Game.usd(S.money / USD)}</b></div>` : ''}</div>
      <div class="card"><div class="card-t"><h3>${tab==='house'?'주거 매물':'자동차 매물'}</h3></div>
      ${items.map((it) => {
        const own = tab === 'house' ? S.houses.includes(it.id) : S.cars.includes(it.id);
        const cur = tab === 'house' ? S.house === it.id : S.car === it.id;
        const eff = tab === 'house' ? `회복 +${it.cond} · 멘탈 +${it.mental}` : `인기 +${it.fame} · 데이트 +${it.date}`;
        let act;
        if (cur) act = `<span class="tag team">${tab === 'house' ? '거주 중' : '타는 중'}</span>${it.id !== 'home' ? `<button class="mini sub" data-sell="${it.id}">팔기</button>` : ''}`;
        else if (own) act = `<button class="mini" data-buy="${it.id}">${tab === 'house' ? '이사' : '타기'}</button>${it.id !== 'home' ? `<button class="mini sub" data-sell="${it.id}">팔기</button>` : ''}`;
        else act = `<button class="mini" data-buy="${it.id}" ${S.money < it.price || (it.mlbOnly && S.phase !== 'MLB') ? 'disabled' : ''}>구매</button>`;
        return `<div class="shop-row asset-row">${assetPhoto(it.id, it.name)}<div class="ic">${tab === 'house' ? IC.house : IC.car}</div><div class="tx"><b>${it.name}</b><small>${it.desc}</small><small>${eff}</small><span class="price">${it.price ? Game.won(it.price) : '무료'}</span></div><div class="act">${act}</div></div>`;
      }).join('')}</div>
      <p class="hint">매달 생활비와 유지비가 나가요. 집은 90%, 차는 60% 가격에 팔 수 있어요.</p>`;
    return h;
  }

  function spendView(section) {
    const S = G();
    const I = Game.spendInfo();
    const row = (ic, name, desc, price, act, imageId) => `<div class="shop-row ${imageId ? 'asset-row' : ''}">${imageId ? assetPhoto(imageId, name) : ''}<div class="ic">${ic}</div><div class="tx"><b>${name}</b><small>${desc}</small><span class="price">${price}</span></div><div class="act">${act}</div></div>`;
    if(S.phase==='HS')return section==='finance'?'':'<div class="card empty">성인이 된 뒤 기부와 효도를 할 수 있어요.</div>';
    return `<div class="card"><div class="kv"><span>보유 현금</span><b>${Game.won(S.money)}</b></div>${I.fee ? `<div class="kv"><span>스태프 연봉 합계</span><b>연 ${Game.won(I.fee)}</b></div>` : ''}${I.donated ? `<div class="kv"><span>누적 기부</span><b>${Game.won(I.donated)}</b></div>` : ''}</div>
      ${section==='finance'?`<div class="card"><div class="card-t"><h3>전담 스태프</h3><small>매달 급여가 나가요</small></div>
        ${I.pro ? I.staff.map((x) => row(IC.player, x.name, x.desc, `연 ${Game.won(x.fee)}`, x.on ? `<span class="tag team">고용 중</span><button class="mini sub" data-staff="${x.id}">해고</button>` : `<button class="mini" data-staff="${x.id}" ${S.money < x.fee / 12 ? 'disabled' : ''}>고용</button>`)).join('') : '<div class="empty">프로 구단 소속일 때 고용할 수 있어요.</div>'}</div>
      <div class="card"><div class="card-t"><h3>개인 시설</h3><small>한 번 지으면 평생</small></div>
        ${I.fac.map((x) => row(IC.house, x.name, x.desc, Game.won(x.price), x.own ? '<span class="tag team">보유</span>' : `<button class="mini" data-fac="${x.id}" ${S.money < x.price ? 'disabled' : ''}>짓기</button>`, x.id)).join('')}</div>
      `: ''}${section==='donate'?`<div class="card"><div class="card-t"><h3>기부 · 효도</h3><small>올해 기부 ${Game.won(I.donYear)}</small></div>
        ${I.give.map((x) => row(IC.heart || IC.star, x.name, x.desc, Game.won(x.cost), x.done ? `<span class="tag">${x.once ? '완료' : '올해 완료'}</span>` : `<button class="mini" data-give="${x.id}" ${S.money < x.cost ? 'disabled' : ''}>${x.donate ? '기부' : '하기'}</button>`, ['watch', 'parents'].includes(x.id) ? x.id : null)).join('')}
        <p class="hint" style="margin-top:8px">한 해에 5억원 이상 기부하면 시즌이 끝난 뒤 ${S.phase === 'MLB' ? '로베르토 클레멘테상' : '사랑의 골든글러브'}을 받아요.</p></div>`:''}`;
  }

  // ---------- 기록 ----------
  function careerGraph(){const rows=G().career.filter(c=>['KBO','MLB'].includes(c.lg));if(!rows.length)return '<div class="card"><h3>성적 추이</h3><p class="hint">프로 시즌 종료 후 표시됩니다.</p></div>';const metrics=[['war','WAR',c=>c.war],...((Game.isBatter()||rows.some(c=>c.st.PA>0))?[['avg','타율',c=>c.st.AB?c.st.H/c.st.AB:null],['hr','홈런',c=>c.st.PA?c.st.HR:null]]:[]),...((Game.isPitcher()||rows.some(c=>c.st.PG>0))?[['era','ERA',c=>c.st.OUTS?c.st.ER*27/c.st.OUTS:null]]:[]),['ovr','OVR',c=>c.ovr]];return `<div class="card career-graph"><div class="card-t"><h3>성적 추이</h3><small>완료된 프로 시즌</small></div>${metrics.map(([k,label,fn])=>{const pts=rows.map(c=>({y:c.year,v:fn(c)})).filter(c=>Number.isFinite(c.v));if(!pts.length)return `<details><summary>${label}</summary><p class="hint">기록 없음 · OVR은 업데이트 이후 시즌부터 수집</p></details>`;const lo=Math.min(0,...pts.map(c=>c.v)),hi=Math.max(lo+0.01,...pts.map(c=>c.v)),x=i=>35+i*260/Math.max(1,pts.length-1),y=v=>100-(v-lo)/(hi-lo)*75;return `<details ${k==='war'?'open':''}><summary>${label} · 최근 ${pts.at(-1).v.toFixed(k==='avg'?3:k==='era'||k==='war'?1:0)}</summary><svg viewBox="0 0 320 125" role="img" aria-label="${label} 시즌별 추이"><path d="M35 25V100H300" fill="none" stroke="currentColor" opacity=".25"/><polyline points="${pts.map((c,i)=>x(i)+','+y(c.v)).join(' ')}" fill="none" stroke="var(--accent,#3577bd)" stroke-width="2"/>${pts.map((c,i)=>`<circle cx="${x(i)}" cy="${y(c.v)}" r="3" fill="currentColor"><title>${c.y}: ${c.v.toFixed(3)}</title></circle>`).join('')}<text x="35" y="119" font-size="10" fill="currentColor">${pts[0].y}</text><text x="300" y="119" text-anchor="end" font-size="10" fill="currentColor">${pts.at(-1).y}</text></svg><div class="tbl-wrap"><table><tr><th>시즌</th><th>${label}</th></tr>${pts.map(c=>`<tr><td>${c.y}</td><td>${c.v.toFixed(k==='avg'?3:k==='era'||k==='war'?1:0)}</td></tr>`).join('')}</table></div></details>`;}).join('')}</div>`;}
  function storyCard(){const rows=Game.storyInfo();return `<div class="card story-card"><div class="card-t"><h3>나의 선택과 인연</h3><small>${rows.filter(a=>a.status==='complete').length} / ${rows.length} 완료</small></div><p class="hint">과거의 선택은 몇 년 뒤 새로운 이야기로 이어질 수 있어요. 후속 사건의 시점과 내용은 공개하지 않습니다.</p>${rows.length?rows.slice().reverse().map(a=>`<details class="story-thread"><summary><span><b>${esc(a.title)}</b><small>${a.originYear}년 시작</small></span><span class="story-status">${a.status==='complete'?'완결':a.status==='closed'?'마무리':G().phase==='RETIRED'?'미완결':a.status==='queued'?'선택 대기':'이어지는 인연'}</span></summary><div class="story-history"><p><small>${a.originYear}년 · 첫 선택</small>${esc(a.origin)}</p>${a.history.map(v=>`<p><small>${v.year}년 · 후속 선택</small>${esc(v.label)}</p>`).join('')}${a.legacy?`<p class="story-legacy">${esc(a.legacy)}</p>`:''}</div></details>`).join(''):'<div class="empty">아직 이어지는 인연이 없어요. 선수 생활의 선택을 통해 기록이 시작됩니다.</div>'}</div>`;}
  function record() {
    const S = G();
    const rows = S.career.slice().reverse();
    const tot = Game.careerTotals();
    let table = '';
    if (rows.length) {
      if (Game.isBatter()||rows.some(c=>c.st.PA>0)) table += `<div class="tbl-wrap"><table><tr><th>시즌</th><th>G</th><th>타율</th><th>HR</th><th>타점</th><th>OPS</th><th>WAR</th></tr>${rows.map((c) => `<tr><td>${c.year} ${esc(c.team.split(' ')[0])}<small>${c.level}</small></td><td>${c.st.G}</td><td>${Game.fmtAvg(c.st.H, c.st.AB)}</td><td>${c.st.HR}</td><td>${c.st.RBI}</td><td>${Game.fmtOps(c.st)}</td><td>${c.war ?? '-'}</td></tr>`).join('')}</table></div>`;
      if (Game.isPitcher()||rows.some(c=>c.st.PG>0)) table += `<div class="tbl-wrap" style="margin-top:10px"><table><tr><th>시즌</th><th>G</th><th>승</th><th>패</th><th>세</th><th>이닝</th><th>ERA</th><th>K</th></tr>${rows.map((c) => `<tr><td>${c.year} ${esc(c.team.split(' ')[0])}<small>${c.level}</small></td><td>${c.st.PG}</td><td>${c.st.W}</td><td>${c.st.L}</td><td>${c.st.SV}</td><td>${Game.fmtIp(c.st.OUTS)}</td><td>${Game.fmtEra(c.st)}</td><td>${c.st.PSO}</td></tr>`).join('')}</table></div>`;
    }
    const c = S.phase === 'KBO' || S.phase === 'MLB' ? Game.seasonCfg() : null;
    const wk = (w) => `${Math.floor(w / 4) + 1}월 ${(w % 4) + 1}주`;
    return `${header('기록')}
      ${careerGraph()}${Game.positionInfo().history.length?`<div class="card"><div class="card-t"><h3>포지션 전향 이력</h3></div>${Game.positionInfo().history.map(h=>`<div class="kv"><span>${h.year}년 · ${Game.positionName(h.from)} → ${Game.positionName(h.to)}</span><b>${h.choice==='accept'?'수락':'거절'}</b></div>`).join('')}</div>`:''}${storyCard()}${albumCard()}${Game.npcLeaders().length?`<div class="card"><div class="card-t"><h3>가상 리그 홈런 리더</h3><small>NPC 표본</small></div>${Game.npcLeaders().map(n=>`<div class="kv"><span>${esc(n.name)} · ${esc(Game.teamInfo(n.team).name)}</span><b>${n.st.HR}홈런</b></div>`).join('')}</div>`:''}<div class="card"><h3>역대 은퇴 선수</h3>${Game.archives().map(a=>`<details><summary>${esc(a.name)} · ${a.year}년 은퇴 · WAR ${a.tot.war}</summary><div class="career-album">${(a.album||[]).map(x=>`<div>${momentImage(x.kind)}<b>${esc(x.text)}</b><small>${esc(x.date)}</small></div>`).join('')}</div></details>`).join('')||'<p class="muted">아직 기록이 없습니다.</p>'}</div>
      ${tot.seasons ? `<div class="card"><div class="card-t"><h3>프로 통산</h3><small>${tot.seasons}시즌</small></div><p class="muted small">신규 기록은 1군·MLB 기준 · 이전 기록은 그대로 유지</p><p class="pre" style="margin:0">${Game.seasonSummary(tot)}</p><div class="kv" style="margin-top:6px"><span>통산 WAR</span><b>${tot.war}</b></div></div>` : ''}
      ${(S.news || []).length ? `<div class="card"><div class="card-t"><h3>뉴스</h3><small>최근 ${Math.min(10, S.news.length)}건</small></div>${newsList(S.news.slice(0, 10))}</div>` : ''}
      <div class="card"><div class="card-t"><h3>시즌별 기록</h3></div><p class="muted small">경기 기록은 시즌 전체, 신규 WAR는 1군·MLB 정규시즌 기준입니다. 이전 시즌 WAR는 저장된 값을 유지합니다.</p>${table || '<div class="empty">시즌이 끝나면 기록이 쌓여요.</div>'}</div>
      <div class="card"><div class="card-t"><h3>우승 · 수상</h3><small>${S.trophies.length + S.awards.length}개</small></div>
        ${S.trophies.length || S.awards.length ? `<div class="list">${S.trophies.map((t) => `<div class="li"><div class="ic team">${IC.record}</div><div class="tx"><b>${esc(t)}</b></div></div>`).join('')}${S.awards.map((t) => `<div class="li"><div class="ic">${IC.star}</div><div class="tx"><b>${esc(t)}</b></div></div>`).join('')}</div>` : '<div class="empty">아직 없어요.</div>'}</div>
      ${foldCard('journey',journeyCard(),Game.chapter())}
      ${periodCard()}
      ${c ? `<div class="card"><div class="card-t"><h3>${S.year} 일정</h3></div>
        <div class="kv"><span>스프링캠프</span><b>${wk(c.camp[0])}부터</b></div><div class="kv"><span>정규시즌</span><b>${wk(c.reg[0])} ~ ${wk(c.reg[1])}</b></div>
        <div class="kv"><span>올스타전</span><b>${wk(c.allstar)}</b></div><div class="kv"><span>포스트시즌</span><b>${wk(c.post[0])}부터</b></div>
        <div class="kv"><span>시상식</span><b>${wk(c.awards)}</b></div><div class="kv"><span>FA 시장</span><b>${wk(c.fa)}</b></div></div>` : ''}`;
  }

  // ---------- 클릭 ----------
  function onClick(e) {
    const t = (sel) => e.target.closest(sel);
    if (busy) return;
    let b;
    if ((b = t('[data-home-season]'))) {view.tab='season';seasonSection=b.dataset.homeSeason==='team'?'team':'mine';render();window.scrollTo(0,0);return;}
    if ((b = t('[data-tab]'))) { if(b.dataset.tab==='phone')return openPhone();view.tab = b.dataset.tab; render(); window.scrollTo(0, 0); return; }
    if ((b = t('[data-season-section]'))) {seasonSection=b.dataset.seasonSection;render();window.scrollTo(0,0);return;}
    if ((b = t('[data-npc-team]'))) return npcRosterSheet(b.dataset.npcTeam);
    if ((b = t('[data-rq]'))) { if (!b.disabled) requestSheet(b.dataset.rq); return; }
    if ((b=t('[data-week-report]'))) {const r=G().weekReportsV1?.[Number(b.dataset.weekReport)]?.report;if(r)report(r,null,true);return;}
    if ((b = t('[data-a]'))) { if(b.disabled)return; const a = b.dataset.a; if(a==='autoSetup')return autoSetup();if(a==='pendingNow')return processPending();if(a==='recommendedNow'){if(G().pending.length)return processPending();const r=recommendedWeek(autoPrefs().strategy);return r.act==='campPlan'?campPlanSheet():runWeek(r.act,r.sub);}  if (a === 'settings') return settings(); if (a === 'fpos') return fposSheet(); if (a === 'autoMilitary') {const m=Game.militaryInfo();if(m.active)return startAuto(m.remaining);return;} if (a === 'auto4') return startAuto(4); if (a === 'autoS') return startAuto(60); if (a === 'autoSeason') { const target=Game.autoSeasonTarget(); if(target)return startAuto(target.week-G().week,target); return toast('이번 시즌이 종료됐어요'); } if (a === 'inbox') return inboxSheet(); if(a==='npcSearch')return npcSearchSheet();if(a==='npcWorld')return npcWorldSheet();if(a==='npcRetired')return npcRetiredSheet();if(a==='npcRoster')return npcRosterSheet();if(a==='npcCompHistory')return npcCompHistorySheet(); }
    if ((b = t('[data-act]'))) return onAction(b.dataset.act, b.classList.contains('off'));
    if ((b = t('[data-season]'))) { view.season = b.dataset.season; return render(); }
    if ((b = t('[data-chart]'))) { view.chart = b.dataset.chart; return render(); }
    if ((b = t('[data-sprayf]'))) { view.sprayF = b.dataset.sprayf; return render(); }
    if ((b = t('[data-pitchf]'))) { view.pitchF = b.dataset.pitchf; return render(); }
    if ((b = t('[data-pmode]'))) { view.pitchMode = b.dataset.pmode; return render(); }
    if ((b=t('[data-phone-close]'))) return closePhone();
    if ((b=t('[data-phone-back]'))) {if(view.phoneApp==='chat'&&view.phonePerson)return openPhone('chat');return openPhone();}
    if ((b=t('[data-phone-open]'))) return openPhone(b.dataset.phoneOpen);
    if ((b=t('[data-phone-chat]'))) {if(!['family','club'].includes(b.dataset.phoneChat))Game.phoneRead('chat',b.dataset.phoneChat);return openPhone('chat',b.dataset.phoneChat);}
    if ((b=t('[data-phone-call]'))) {if(!b.disabled)return phoneCall(b.dataset.phoneCall);return;}
    if ((b=t('[data-phone-date]'))) {if(b.disabled)return;if(G().pending.length)return processPending();const h=HEROINES.find(x=>x.id===b.dataset.phoneDate);if(h&&G().rel[h.id]&&!Game.dateBlocked(h.id))return datePicker(h);return;}
    if ((b=t('[data-phone-plan]'))) return phonePlanSheet(b.dataset.phonePlan);
    if ((b=t('[data-phone-plan-delete]'))) {const r=Game.phoneSchedule(Number(b.dataset.phonePlanDelete),'');if(!r.ok)return toast(r.error);render();return;}
    if ((b=t('[data-phone-invest]'))) {if(!b.disabled){const [k,a]=b.dataset.phoneInvest.split(':');return phoneInvestSheet(k,a);}return;}
    if ((b=t('[data-sns-open]'))) return openPhone('sns');
    if ((b=t('[data-sns-read]'))) {Game.phoneRead('sns');render();return;}
    if ((b=t('[data-sns-compose]'))) {if(!b.disabled)snsCompose();return;}
    if ((b=t('[data-sns-reply]'))) {if(!b.disabled)snsReply(Number(b.dataset.snsReply));return;}
    if ((b=t('[data-sns-more]'))) {snsLimit+=10;render();return;}
    if ((b=t('[data-own]'))) return openPhone('house');
    if ((b = t('[data-staff]'))) { if(b.disabled)return;if(G().pending.length)return processPending(); const m = Game.toggleStaff(b.dataset.staff); if (m) toast(m); return render(); }
    if ((b = t('[data-fac]'))) { if(b.disabled)return;if(G().pending.length)return processPending();const id = b.dataset.fac; const x = FACILITIES.find((q) => q.id === id); return sheet({ title: `${x.name} 짓기`, body: `${assetPhoto(x.id, x.name)}<p>${Game.won(x.price)}을 들여 지을까요?</p><p class="hint">${x.desc}</p>`, row: true, buttons: [{ label: '취소', cls: 'sub' }, { label: '짓기', onClick: () => { const m = Game.buyFacility(id); if (m) toast(m); render(); } }] }); }
    if ((b = t('[data-give]'))) { if(b.disabled)return;if(G().pending.length)return processPending();const id = b.dataset.give; const x = GIVING.find((q) => q.id === id); return sheet({ title: x.name, body: `<p>${Game.won(x.cost)}을 쓸까요?</p><p class="hint">${x.desc}</p>`, row: true, buttons: [{ label: '취소', cls: 'sub' }, { label: x.donate ? '기부하기' : '하기', onClick: () => { const m = Game.doGive(id); if (m) sheet({ title: '고마워요', body: `<p class="pre">${esc(m)}</p>`, buttons: [{ label: '확인', onClick: render }] }); } }] }); }
    if ((b = t('[data-hero]'))) return heroDetail(b.dataset.hero);
    if ((b = t('[data-buy]')) && !b.disabled) {if(G().pending.length)return processPending();return buy(b.dataset.buy);}
    if ((b = t('[data-sell]'))) {if(G().pending.length)return processPending();return sell(b.dataset.sell);}
  }

  // ---------- 주간 진행 ----------
  function onAction(id, off) {
    if (busy || open) return;
    if (G().pending.length) return processPending();
    if (off) { toast(Game.actions().find((a) => a.id === id)?.disabled || '지금은 선택할 수 없어요'); return; }
    if (id === 'train' || id === 'lesson') return trainPicker(id);
    if (id === 'campPlan') return campPlanSheet();
    if (id === 'campAll') return startAuto(Game.campInfo().weeks);
    if (id === 'date') return openPhone('date');
    runWeek(id);
  }
  // ---------- 캠프 계획 ----------
  function campPlanSheet(then) {
    const S = G();
    const info = Game.campInfo();
    const cur = (x) => {
      if (x.attr === 'vel') return `${S.pit.vel.toFixed(1)}km`;
      if (x.attr === 'pitch') return `${Object.keys(S.pit.pitches).length}구종`;
      return Math.round((['ctl', 'stf', 'sta'].includes(x.attr) ? S.pit : S.bat)[x.attr]);
    };
    const pickPack = (focus, pitch, label) => {
      sheet({
        title: '훈련 프로그램', body: `<p class="small muted">${info.name} ${info.weeks}주 동안 <b>${esc(label)}</b>에 집중해요. 비용은 한 번만 내요.</p>
          <div class="list">${info.packs.map((p) => { const no = S.money < p.cost; return `<button class="li pack" data-pk="${p.id}" ${no ? 'disabled' : ''}><div class="tx"><b>${p.name}</b><small>${no ? '돈이 부족해요' : p.desc}</small><small class="pk-eff">훈련 효과 ${p.mult.toFixed(1)}배${p.sub ? ' · 약점 보완' : ''}${p.burst ? ' · 돌파 기회' : ''} · 주당 피로 +${p.fat}</small></div><span class="val">${p.cost ? Game.won(p.cost) : '무료'}</span></button>`; }).join('')}</div>
          <p class="hint">보유 자산 ${Game.won(S.money)}</p>`,
        buttons: [{ label: '뒤로', cls: 'sub', onClick: () => campPlanSheet(then) }],
        onRender: (b, close) => { b.onclick = (e) => { const x = e.target.closest('[data-pk]'); if (!x || x.disabled) return; close(); const r = Game.setCamp(focus, pitch, x.dataset.pk); toast(r.ok ? `${label} 집중 캠프 시작!` : r.msg); render(); if (then) then(); }; },
      });
    };
    sheet({
      title: `${info.name} 집중 훈련`, body: `<p class="small muted">이 기간엔 매주 할 일을 고르는 대신, 한 가지 훈련에 집중해요. ${info.weeks}주 동안 이어져요.</p>
        <div class="list">${info.focus.map((x) => `<button class="li" data-fc="${x.id}"><div class="tx"><b>${x.name}</b><small>${x.desc}</small></div><span class="val">${cur(x)}</span></button>`).join('')}</div>`,
      buttons: [],
      onRender: (b, close) => {
        b.onclick = (e) => {
          const x = e.target.closest('[data-fc]'); if (!x) return;
          const t = info.focus.find((q) => q.id === x.dataset.fc);
          close();
          if (t.id !== 'pitch') return pickPack(t.id, null, t.name);
          const all = ['FF', ...Game.PITCH_ORDER];
          sheet({ title: '어떤 구종에 집중할까요?', body: `<div class="list">${all.map((k) => { const lv = S.pit.pitches[k]; return `<button class="li" data-k="${k}" ${lv >= 7 ? 'disabled' : ''}><div class="tx"><b><span class="tdot" style="background:${PCOL[k]}"></span>${PITCHES[k].full}</b><small>${lv ? '레벨 올리기' : '새 구종 도전'}</small></div><span class="val">${lv ? `Lv ${lv}` : '-'}</span></button>`; }).join('')}</div>`,
            buttons: [{ label: '뒤로', cls: 'sub', onClick: () => campPlanSheet(then) }],
            onRender: (b2, close2) => { b2.onclick = (e2) => { const y = e2.target.closest('[data-k]'); if (!y || y.disabled) return; close2(); pickPack('pitch', y.dataset.k, `${PITCHES[y.dataset.k].name} 연마`); }; } });
        };
      },
    });
  }

  function trainPicker(act) {
    const S = G();
    const list = Game.trainingList();
    const st=Game.strategyInfo();
    const val = (x) => {
      if (x.attr === 'vel') return `${S.pit.vel.toFixed(1)}km`;
      if (x.attr === 'pitch') return `${Object.keys(S.pit.pitches).length}구종`;
      const v = (['ctl', 'stf', 'sta'].includes(x.attr) ? S.pit : S.bat)[x.attr];
      return `${Math.round(v)}`;
    };
    sheet({
      title: act === 'lesson' ? `개인 레슨 (${Game.won(Game.lessonCost())})` : '어떤 훈련을 할까요?', dismiss: true,
      body: `<div class="list">${list.map((x) => `<button class="li ${st.fav.includes(x.id)?'strategy-preferred':''}" data-tr="${x.id}"><div class="tx"><b>${x.name}</b><small>${x.desc}${st.fav.includes(x.id)?" · 감독 선호 · 연계 기본기":""}${st.last===x.id?" · 지난 훈련":""}</small></div><span class="val">${val(x)}</span></button>`).join('')}</div>
        <p class="hint">${st.slump ? '슬럼프 상태예요. 휴식 또는 영상 분석으로 부담을 줄이는 편이 좋습니다.' : S.fat > 70 ? '피로가 높아 효과가 떨어지고 부상 위험이 있어요.' : S.fat > 50 ? '피로가 쌓여 효과가 조금 줄어요.' : st.recommended==='video' ? '최근 경기 감각을 회복하려면 영상 분석을 고려하세요.' : '감독 선호와 지난 훈련을 참고해 선택하세요.'}</p>`,
      buttons: [{ label: '취소', cls: 'sub' }],
      onRender: (b, close) => { b.onclick = (e) => { const x = e.target.closest('[data-tr]'); if (!x) return; const tr = list.find((q) => q.id === x.dataset.tr); close(); if (tr.id === 'pitch') pitchPicker(act, tr); else runWeek(act, tr); }; },
    });
  }
  function pitchPicker(act, tr) {
    const S = G();
    const all = ['FF', ...Game.PITCH_ORDER];
    sheet({
      title: '어떤 구종을 연마할까요?', dismiss: true,
      body: `<div class="list">${all.map((k) => { const lv = S.pit.pitches[k]; return `<button class="li" data-k="${k}" ${lv >= 7 ? 'disabled' : ''}><div class="tx"><b><span class="tdot" style="background:${PCOL[k]}"></span>${PITCHES[k].full}</b><small>${lv ? '레벨 올리기' : '새 구종 도전 (실패할 수도 있어요)'}</small></div><span class="val">${lv ? `Lv ${lv}` : '-'}</span></button>`; }).join('')}</div>`,
      buttons: [{ label: '취소', cls: 'sub' }],
      onRender: (b, close) => { b.onclick = (e) => { const x = e.target.closest('[data-k]'); if (!x || x.disabled) return; close(); runWeek(act, Object.assign({}, tr, { pitch: x.dataset.k, name: `${PITCHES[x.dataset.k].name} 연마` })); }; },
    });
  }
  function runWeek(act, sub) {
    if(busy||open)return;
    if(G().pending.length)return processPending();
    let K = Game.planWeek(act, sub); if (!K) K=Game.preSimFinal();
    if (!K || !G().settings.askKey) return report(finishReportedWeek());
    showAutoKey(K);
  }
  function showAutoKey(K){
    const choices=K.mode==='pitch'?[['control','제구 중심','볼넷 억제, 구속 감소'],['attack','공격적인 승부','구위 강화, 제구 부담']]:[['contact','컨택 중심','정확도 상승, 장타력 감소'],['power','장타 노리기','장타력 상승, 컨택 감소'],['patient','신중한 타석','선구안 상승']];
    if(K.mode==='both') choices.push(['control','투구 제구 중심','볼넷 억제'],['attack','투구 공격 중심','구위 강화']);
    sheet({title:K.title,body:`${momentImage('game')}<p>중요 경기에서 오늘의 경기 전략을 선택하세요. 실제 출전 여부는 기용과 컨디션에 따릅니다.</p>`,buttons:[...choices.map(c=>({label:`${c[1]}<small>${c[2]}</small>`,cls:'sub opt',onClick:()=>{K.g.strategy=c[0];report(finishReportedWeek());}})),{label:'자동 진행',onClick:()=>report(finishReportedWeek())}]});
  }
  // Keep the report's news snapshot independent of the rolling career news archive.
  function finishReportedWeek() { return Game.finishWeek(); }
  function report(rep, auto, historical=false) {
    const w = rep.week, games = rep.games || [], parts = [];
    const tally = rep.tally || { w:games.filter(g=>g.ours>g.theirs).length, l:games.filter(g=>g.ours<g.theirs).length, d:games.filter(g=>g.ours===g.theirs).length };
    const articles = rep.reportNews || rep.news || [], notices = rep.reportNotices || [];
    const count = articles.length + notices.length;
    const metric = (label, value) => `<div><small>${label}</small><b>${value}</b></div>`;
    const score = g => g.ours===g.theirs?'무':g.ours>g.theirs?'승':'패';
    if(auto) parts.push(`<p class="muted small pre">${esc(auto)}</p>`);
    if(tally.w+tally.l+tally.d) parts.push(`<div class="wr-team"><span>팀 성적 · ${tally.w+tally.l+tally.d}경기</span><strong>${tally.w}승 ${tally.l}패${tally.d?' '+tally.d+'무':''}</strong></div>`);
    if(w && (w.PA || w.G)) parts.push(`<section class="wr-stat"><h3>개인 타격 <small>${w.G}경기 · ${w.PA}타석</small></h3><div class="wr-metrics">${metric('타율',w.AB?Game.fmtAvg(w.H,w.AB):'—')}${metric('타수 / 안타',`${w.AB} / ${w.H}`)}${metric('홈런',w.HR)}${metric('타점',w.RBI)}${metric('득점',w.R)}${metric('볼넷 / 삼진',`${w.BB} / ${w.SO}`)}${metric('도루',w.SB)}${metric('OPS',w.PA?Game.fmtOps(w):'—')}</div></section>`);
    if(w && w.PG) parts.push(`<section class="wr-stat"><h3>개인 투구 <small>${w.PG}등판 · 선발 ${w.GS}</small></h3><div class="wr-metrics">${metric('평균자책',Game.fmtEra(w))}${metric('이닝',Game.fmtIp(w.OUTS))}${metric('자책점',w.ER)}${metric('탈삼진',w.PSO)}${metric('승 / 패',`${w.W} / ${w.L}`)}${metric('세이브 / 홀드',`${w.SV} / ${w.HLD}`)}${metric('피안타',w.PH)}${metric('볼넷',w.PBB)}</div></section>`);
    if(games.length && !(w && (w.PA || w.PG || w.G))) parts.push('<p class="weekline">이번 주는 경기에 나서지 못했어요.</p>');
    const tile = g => `<div class="wr-game ${score(g)==='승'?'won':score(g)==='무'?'draw':'lost'}"><small>${esc(g.label)}</small><b>${g.ours}:${g.theirs} <em>${score(g)}</em></b></div>`;
    const groups = rep.series?.length ? rep.series.map((x,i)=>({title:x.opp,meta:`${x.when} · ${x.home?'홈':'원정'} · ${x.tag} ${x.w}승 ${x.l}패`,games:games.filter(g=>g.ser?.i===i)})) : games.length?[{title:'경기별 결과',meta:'',games}]:[];
    groups.forEach(x=>parts.push(`<section class="wr-series"><h3>${esc(x.title)} <small>${esc(x.meta)}</small></h3><div class="wr-scores">${x.games.map(tile).join('')}</div></section>`));
    if(games.length) parts.push(`<details class="wr-detail"><summary>경기별 개인 기록 및 상대 선발</summary>${games.map(g=>`<div class="wr-game-line"><b>${esc(g.ser?g.ser.opp+' '+g.label:g.label)} · ${g.ours}:${g.theirs} ${score(g)}</b><small>${esc([g.sp?'상대 선발 '+g.sp:'',g.me||'개인 기록 없음'].filter(Boolean).join(' · '))}</small></div>`).join('')}</details>`);
    const anim=rep.anim, showS=!auto&&anim?.spray?.length>0, showP=!auto&&anim?.pitches?.length>0;
    const replay=(showS||showP)&&games.some(g=>g.gi!=null);
    if(replay) parts.push(`<details class="wr-detail" id="wr-replay"><summary>타구·투구 분포 및 경기 리플레이</summary><div class="replay"><div class="rp-cap" id="rp-cap">경기 시작</div><div class="rp-charts ${showS&&showP?'two':''}">${showS?miniField():''}${showP?miniZone():''}</div><button class="mini sub" id="rp-skip">결과 바로 보기</button></div></details>`);
    if(rep.gains?.length) parts.push(`<div class="chips wr-gains">${rep.gains.map(g=>`<span class="chip">${esc(g)}</span>`).join('')}</div>`);
    if(rep.dateLine&&rep.dateHid){const h=HEROINES.find(x=>x.id===rep.dateHid);if(h)parts.push(rep.dateNarr?`<div class="night full"><div class="night-img">${photo(h.id,rep.dateNight?true:'date')}</div><p>${esc(rep.dateLine)}</p></div>`:`<div class="date-card"><div class="night-img">${photo(h.id,'date')}</div><div class="bubble"><div class="who">${esc(h.name)}</div>${esc(rep.dateLine)}</div></div>`);}
    (rep.lines||[]).forEach(l=>parts.push(`<p class="small muted">${esc(l)}</p>`));
    (rep.events||[]).forEach(l=>parts.push(`<p style="color:var(--bad)">${esc(l)}</p>`));
    if(!parts.length)parts.push('<p class="muted">조용한 한 주가 지나갔어요.</p>');
    const newsTitle=auto?'진행 기간 뉴스':'이번 주 뉴스';
    const newsContent=(articles.length?newsList(articles):'')+notices.map(n=>`<div class="wr-notice"><small>일반 알림 · ${esc(n.date)}</small><b>${esc(n.title)}</b><p class="pre">${esc(n.text)}</p></div>`).join('')+(!count?'<p class="muted">새로운 뉴스나 일반 알림이 없어요.</p>':'');
    sheet({title:auto?'자동 진행 결과':`${esc(rep.title)} 결과`,body:`<div class="wr-toolbar">${rep.period&&!auto?`<span class="pd-pill sm" style="background:${pcol(rep.period.color)}">${esc(rep.period.name)}</span>`:'<span class="small muted">진행 결과</span>'}<button class="wr-news-btn" id="wr-news-toggle" aria-expanded="false" aria-controls="wr-news">${IC.book}<span>${newsTitle}</span><b>${count}</b></button></div><div id="wr-results">${parts.join('')}</div><section id="wr-news" hidden><h3 class="wr-news-heading">${newsTitle} · ${count}건</h3>${newsContent}</section>`,buttons:[{label:historical?'닫기':'확인',onClick:()=>{clearTimeout(rpTimer);if(!historical){render();processPending();}}}],onRender:b=>{
      const toggle=$('#wr-news-toggle',b), results=$('#wr-results',b), news=$('#wr-news',b);
      toggle.onclick=()=>{const opening=news.hidden;news.hidden=!opening;results.hidden=opening;toggle.setAttribute('aria-expanded',String(opening));toggle.querySelector('span').textContent=opening?'성적 돌아가기':newsTitle;b.scrollTop=0;};
      const detail=$('#wr-replay',b);if(detail)detail.addEventListener('toggle',()=>{if(detail.open&&!detail.dataset.started){detail.dataset.started='1';runReplay(b,rep);}});
    }});
  }

  // ---------- 경기 리플레이 (주간 결과에서 경기마다 점이 찍힘) ----------
  let rpTimer = null;
  const SPRAY_COL = ['#9aa3ae', '#3182f6', '#f08c00', '#f08c00', '#e5484d'];
  function miniField() {
    const hx = 120, hy = 206, k = 1.32;
    const xy = (a, d) => [hx + d * Math.sin(a * Math.PI / 180) * k, hy - d * Math.cos(a * Math.PI / 180) * k];
    const arc = []; for (let a = -45; a <= 45; a += 5) arc.push(xy(a, Game.fenceDist(a)));
    const inf = []; for (let a = -45; a <= 45; a += 9) inf.push(xy(a, 29));
    const P2 = (pts) => `M${hx},${hy} ` + pts.map((p) => `L${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ') + ' Z';
    return `<svg viewBox="0 0 240 214" class="rp-svg" data-kind="spray"><path d="${P2(arc)}" fill="var(--field)" stroke="var(--line)" stroke-width="1.5"/><path d="${P2(inf)}" fill="var(--dirt)"/><g class="dots"></g></svg>`;
  }
  function miniZone() {
    return `<svg viewBox="0 0 240 214" class="rp-svg" data-kind="pitch"><rect x="0" y="0" width="240" height="214" rx="10" fill="var(--card)"/><rect x="${120 - 44}" y="${105 - 55}" width="88" height="110" fill="none" stroke="var(--text)" stroke-width="1.5"/><g class="dots"></g></svg>`;
  }
  function dotFor(kind, p) {
    const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    if (kind === 'spray') {
      const k = 1.32;
      c.setAttribute('cx', (120 + p[1] * Math.sin(p[0] * Math.PI / 180) * k).toFixed(1));
      c.setAttribute('cy', (206 - p[1] * Math.cos(p[0] * Math.PI / 180) * k).toFixed(1));
      c.setAttribute('r', p[2] === 4 ? 4.6 : 3.6);
      c.setAttribute('fill', SPRAY_COL[p[2]]);
    } else {
      c.setAttribute('cx', (120 + p[0] / 100 * 44).toFixed(1));
      c.setAttribute('cy', (105 + p[1] / 100 * 55).toFixed(1));
      c.setAttribute('r', 2.8);
      c.setAttribute('fill', PCOL[Game.PKEYS[p[2]]]);
      c.setAttribute('fill-opacity', '0.7');
    }
    return c;
  }
  function runReplay(body, rep) {
    clearTimeout(rpTimer);
    const games = rep.games.filter((g) => g.gi != null);
    const order = games.map((g) => g.gi);
    const cap = $('#rp-cap', body);
    const svgs = $$('.rp-svg', body);
    let step = 0;
    const show = (gi, instant) => {
      const g = rep.games.find((x) => x.gi === gi);
      svgs.forEach((sv) => {
        const kind = sv.dataset.kind;
        const list = (kind === 'spray' ? rep.anim.spray : rep.anim.pitches).filter((p) => p[p.length - 1] === gi);
        const grp = sv.querySelector('.dots');
        list.forEach((p, i) => { const d = dotFor(kind, p); if (!instant) { d.classList.add('pop'); d.style.animationDelay = Math.min(i * (kind === 'spray' ? 120 : 8), 600) + 'ms'; } grp.appendChild(d); });
      });
      const row = body.querySelector(`.games [data-gi="${gi}"]`);
      if (row) row.classList.remove('pend');
      if (g && cap) cap.innerHTML = `<b>${esc(g.ser ? `${g.ser.opp} ${g.label}` : g.label)}</b> ${g.win ? '승' : '패'} ${g.ours}:${g.theirs}${g.sp ? ` · 상대 선발 ${esc(g.sp)}` : ''}${g.me ? ` · ${esc(g.me)}` : ''}`;
    };
    const tick = () => {
      if (step >= order.length) { if (cap) cap.innerHTML += ' <span class="muted">· 이번 주 끝</span>'; $('#rp-skip', body)?.remove(); return; }
      show(order[step++]);
      rpTimer = setTimeout(tick, 900);
    };
    $('#rp-skip', body).onclick = () => { clearTimeout(rpTimer); while (step < order.length) show(order[step++], true); $('#rp-skip', body)?.remove(); if (cap) cap.textContent = '이번 주 전체 결과'; };
    rpTimer = setTimeout(tick, 300);
  }

  // ---------- 자동 진행 ----------
  function startAuto(max, target=null, prefs=autoPrefs()) {
    if (busy || open || max<=0) return;
    const initial=Game.collectNotices();
    if (initial && !Game.save()) {render();return;}
    if (G().pending.length) {render();processPending();return;}
    busy = true; autoStop = false;
    const progress=document.createElement('div');progress.className='auto-progress';progress.setAttribute('role','status');progress.innerHTML='<div><b>자동 진행 중</b><small></small></div><button class="btn sub">중단</button>';document.body.appendChild(progress);progress.querySelector('button').onclick=()=>{autoStop=true;};
    const endAuto=()=>{busy=false;progress.remove();};
    let n = 0, w = 0, l = 0, d = 0, last = null, notices=initial, optionalReason="";
    const autoNews=[], autoNotices=[];
    const agg = Game._sim.blankStats();
    const evs = [];
    const step = () => {
      const S = G();
      const reason = last?.saved===false ? '저장 실패로 중단' : S.phase==='RETIRED' ? '은퇴' : S.pending.length ? '중요한 이벤트가 있어 중단' : autoStop ? '직접 중단' : optionalReason ? optionalReason : Game.autoTargetReached(target) ? '시즌 종료 지점 도달' : n>=max ? '설정한 기간 완료' : Game.campNeedsPlan() ? '훈련 계획 선택 필요' : '';
      if (reason) {
        endAuto();
        if (!last) { render(); if(S.pending.length)processPending();else if(Game.campNeedsPlan()&&!autoStop)campPlanSheet(); return; }
        report({ title: '', week: agg, games: [], gains: [], lines: [], events: evs, notices, tally:{w,l,d}, reportNews:autoNews, reportNotices:autoNotices }, `${reason}\n${n}주 진행 · ${w + l + d ? `팀 ${w}승 ${l}패${d?` ${d}무`:``} · ` : ''}지금 ${Game.dateStr()}`);
        return;
      }
      const before={injury:S.injury,level:S.level,phase:S.phase,slump:Game.strategyInfo().slump,military:Game.militaryInfo().active};
      const choice=recommendedWeek(prefs.strategy);
      let K=Game.planWeek(choice.act,choice.sub);
      if(prefs.stops.includes('key')){
        if(!K)K=Game.preSimFinal();
        if(K){endAuto();const summary=`중요 경기 전략 선택 · 이전 ${n}주 진행`;if(n)report({title:'',week:agg,games:[],gains:[],lines:[],events:evs,tally:{w,l,d},reportNews:autoNews,reportNotices:autoNotices},summary,true);showAutoKey(K);return;}
      }
      last=finishReportedWeek();
      const levelRank={RK:0,A:1,'A+':2,AA:3,AAA:4,MLB:5,KBO2:0,KBO1:1};
      if(prefs.stops.includes('injury')&&G().injury>before.injury)optionalReason='새 부상 발생으로 중단';
      else if(prefs.stops.includes('demotion')&&before.phase===G().phase&&levelRank[G().level]<levelRank[before.level])optionalReason='하위 리그 강등으로 중단';
      else if(prefs.stops.includes('slump')&&!before.slump&&Game.strategyInfo().slump)optionalReason='슬럼프 진입으로 중단';
      else if(prefs.stops.includes('recovery')&&before.military&&!Game.militaryInfo().active)optionalReason='군 복무 종료로 중단';
      notices += last.notices || 0;
      Object.keys(agg).forEach((k) => (agg[k] += (last.week && last.week[k]) || 0));
      last.games.forEach(g=>{if(g.ours===g.theirs)d++;else if(g.ours>g.theirs)w++;else l++;});
      autoNews.unshift(...last.reportNews);autoNotices.unshift(...last.reportNotices);
      (last.events || []).forEach((x) => evs.push(x));
      n++;
      progress.querySelector('small').textContent=`${n}/${max}주 · ${Game.dateStr()}`;
      setTimeout(step, 60);
    };
    step();
  }

  // ---------- 대기 이벤트 ----------
  function processPending() {
    const S = G();
    if (!S) return;
    if (open) { setTimeout(processPending, 250); return; }
    if (S.phase === 'RETIRED') return ending();
    const moved=Game.collectNotices();
    if(moved) { Game.save(); render(); }
    const ev = S.pending[0];
    if (!ev) { if(!moved) Game.save(); return; }
    const consume=()=>{if(S.pending[0]!==ev)return false; S.pending.shift();return true;};
    const after = () => { if (G().phase === 'RETIRED') return ending(); render(); processPending(); };
    const done = (choice) => {
      if(!consume()) return;
      const fol = Game.resolve(ev, choice);
      Game.save();
      if (fol) sheet({ title: fol.title, body: `<p class="pre">${esc(fol.text)}</p>`, buttons: [{ label: '확인', onClick: after }] });
      else after();
    };
    const d = ev.data;
    const heroBlock = (h, lines, extra) => `<div class="hd-ph">${h.name.slice(-2)}${photo(h.id)}</div>${lines.map((l, i) => `<div class="bubble">${i === 0 ? `<div class="who">${h.name} · ${h.age}세 ${h.job}</div>` : ''}${esc(l)}</div>`).join('')}${extra ? `<p style="color:var(--bad);font-weight:600">${extra}</p>` : ''}`;
    switch (ev.type) {
      case 'positionOffer': {
        const name=Game.positionName, pitch=d.to==='P';
        sheet({title:'감독의 포지션 전향 제안',body:`<p class="small muted">${esc(Game.dateStr())} · ${esc(Game.affiliation())}</p><div class="story-context"><small>기존 포지션 → 추천 포지션</small><h3>${esc(name(d.from))} → ${esc(name(d.to))}</h3><p>${pitch?'수비와 송구가 돋보이고, 투수로 발전할 가능성이 보인다.':'타격에 강점이 있어 수비 부담이 상대적으로 낮은 포지션을 제안한다.'}</p></div><div class="kv"><span>타격 적성 / 수비 적성</span><b>${d.bat} / ${d.defense}</b></div><div class="kv"><span>송구력</span><b>${d.arm}</b></div>${pitch?`<div class="kv"><span>현재 투수 OVR / 잠재력 추정</span><b>${d.pitch} / ${d.potential}</b></div>`:`<div class="kv"><span>새 포지션 예상 OVR</span><b>${d.projected}</b></div>`}<p class="hint">수락 시 실제 경기·훈련이 새 역할로 변경됩니다. 신뢰도 -5, 폼 및 최근 평가 초기화. 기존 성적과 계약은 보존되며 거절에 대한 불이익은 없습니다.</p>`,buttons:[{label:name(d.to)+' 전향 수락',onClick:()=>done('accept')},{label:'기존 포지션 유지',cls:'sub',onClick:()=>done('reject')}]});break;
      }
      case 'story': {const a=Game.storyEvent(d);if(!a){done();break;}sheet({title:a.title,body:`<div class="story-context"><small>${a.year}년의 선택${a.elapsed?' · '+a.elapsed+'년 전':''}</small><p>${esc(a.origin)}</p></div><p class="pre">${esc(a.text)}</p><p class="hint">이번 선택도 이후의 인연과 커리어에 남습니다.</p>`,buttons:a.options.map((label,i)=>({label:esc(label),cls:'sub opt',onClick:()=>done(i)}))});break;}
      case 'sponsorOffer': {
        sheet({title:'광고 모델 제안',body:`<div class="brand-deal"><small>${esc(d.tier)} 광고 · ${d.end-d.start+1}년</small><h2>${esc(d.name)}</h2><strong>연 ${Game.won(d.amount)}</strong></div><div class="kv"><span>계약 기간</span><b>${d.start}~${d.end}년</b></div><div class="kv"><span>촬영 횟수</span><b>매년 1회</b></div><p class="hint">계약 체결 즉시 지급되지 않습니다. 매년 광고 촬영 행동을 선택하면 수입이 발생합니다. 시즌 중에는 감독 신뢰도와 인기가 감소할 수 있습니다.</p>`,buttons:[{label:'광고 계약 수락',onClick:()=>done('accept')},{label:'야구에 집중하기',cls:'sub opt',onClick:()=>done('decline')}]});break;
      }
      case 'extensionOffer': {
        const e=Game.faEligibility();sheet({title:d.round?'비FA 다년계약 · 구단 회신':'비FA 다년계약 제안',body:`<div class="brand-deal"><small>${esc(Game.teamInfo(d.team)?.name||d.team)} · ${d.years}년</small><h2>구단과의 장기 동행</h2><strong>최대 ${Game.won(d.total+d.optAmt*d.years)}</strong></div><div class="kv"><span>보장 총액</span><b>${Game.won(d.total)}</b></div><div class="kv"><span>계약금</span><b>${Game.won(d.bonus)}</b></div><div class="kv"><span>연간 보장 연봉</span><b>${Game.won((d.total-d.bonus)/d.years)}</b></div><div class="kv"><span>연간 성적 옵션</span><b>${Game.won(d.optAmt)} (WAR ${d.optWar})</b></div><div class="kv"><span>최초 FA까지</span><b>${Math.max(0,e.required-e.earned)} 인정 시즌</b></div><p class="hint">FA 인정 연차는 계속 쌓이지만 계약이 남아 있으면 FA 권리 행사는 유보됩니다. 계약 기간을 보장받을지 FA 시장을 노릴지 선택하세요.</p>`,buttons:[{label:'장기계약 수락',onClick:()=>done('accept')},...(!d.round?[{label:'계약 금액 역제안',cls:'sub opt',onClick:()=>done('counter')}]:[]),{label:'FA 시장을 기다리기',cls:'sub opt',onClick:()=>done('decline')}]});break;
      }
      case 'militaryChoice': {
        sheet({title:d.forced?'입대 시기 도래':'병역 계획 선택',body:`<p class="pre">${d.forced?'게임의 연기 제한 연령에 도달했습니다. 현역 입대를 진행합니다.':'야구 커리어와 병역 일정을 함께 계획하세요.'}</p><div class="kv"><span>상무 선발 가능성 (게임)</span><b>${d.canApply?d.odds+'%':'지원 연령 초과'}</b></div><p class="hint">상무 지원 19~27세 · 육군 18개월 · 불합격 가능 · 군보류 중 FA 등록일수 및 급여 없음</p>`,buttons:[...(d.canApply?[{label:'상무 지원',onClick:()=>done('apply')}]:[]),{label:'현역 입대',cls:'sub opt',onClick:()=>done('army')},...(!d.forced?[{label:'입대 연기',cls:'sub opt',onClick:()=>done('defer')}]:[])]});break;
      }
      case 'msg': sheet({ title: d.title, body: `<p class="pre">${esc(d.text)}</p>`, buttons: [{ label: '확인', onClick: () => done() }] }); break;
      case 'love': {
        const L = Game.loveInfo(d);
        const h = HEROINES.find((x) => x.id === L.hid);
        sheet({ title: L.title, body: (L.news ? `<div class="news-flash">${esc(L.news)}</div>` : '') + heroBlock(h, L.lines), buttons: L.opts.map((o, i) => ({ label: esc(o), cls: 'sub opt', onClick: () => done(i) })) });
        break;
      }
      case 'herCall': {
        const h = HEROINES.find((x) => x.id === d.hid);
        const casual = Game.relStage(G().rel[h.id].aff, h.id) >= 4;
        const open1 = Game.talkGreeting(h.id);
        sheet({ title: '', body: `<div class="call-in"><div class="call-av">${photo(h.id)}</div><b>${h.name}</b><small>${G().obsess && G().obsess[h.id] ? '부재중 전화 3통 · 지금 또 전화 중' : '먼저 전화가 왔어요'}</small></div>`, row: true,
          buttons: [{ label: '나중에', cls: 'sub', onClick: () => done('skip') }, { label: '받기', onClick: () => {Game.contact(h.id);chat(h, Game.talkTopics(h.id, 3), '걸려 온 전화', (gain, fx) => { const g = Game.talkFinish(h.id, gain, 'call', fx); return `통화 끝 · 호감 ${g >= 0 ? '+' : ''}${g}`; }, () => done(), [open1]);} }] });
        break;
      }
      case 'obsess': {
        const L = Game.obsessInfo(d);
        const h = HEROINES.find((x) => x.id === L.hid);
        sheet({ title: L.title, body: `<div class="obs-bar">집착${bar(L.level, 100, 'bad')}<em>${Math.round(L.level)}</em></div>` + heroBlock(h, L.lines), buttons: L.opts.map((o, i) => ({ label: esc(o), cls: 'sub opt', onClick: () => done(i) })) });
        break;
      }
      case 'obsStart': {
        const h = HEROINES.find((x) => x.id === d.hid);
        sheet({ title: '이상한 예감', body: heroBlock(h, ['[오전 7:02] 일어났어?', '[오전 7:05] 왜 답이 없어', '[오전 7:06] 나 너 없으면 진짜 안 돼. 알지?']) + `<p class="hint">${h.name}의 연락이 하루 50통을 넘기 시작했어요. 집착이 시작됐어요. 차분히 안심시키면 가라앉고, 밀어내거나 다른 사람을 만나면 심해져요.</p>`, buttons: [{ label: '확인', onClick: () => done() }] });
        break;
      }
      case 'obsCrisis': {
        const h = HEROINES.find((x) => x.id === d.hid);
        sheet({ title: '선을 넘었다', body: heroBlock(h, ['[경기장 선수 출입구]', '왜 나 피해? 나 여기서 세 시간 기다렸어.', '오늘 나랑 같이 안 가면 나 진짜 무슨 짓 할지 몰라.']) + '<p class="hint">기자들이 이 장면을 찍었어요. 인기와 감독 신뢰가 떨어져요.</p>', row: true, buttons: [{ label: '끝내자고 한다', cls: 'danger', onClick: () => done('end') }, { label: '한 번 더 믿어본다', cls: 'sub', onClick: () => done('stay') }] });
        break;
      }
      case 'campPlan':
        if (!Game.campNeedsPlan()) { done(); break; }
        campPlanSheet(() => done());
        break;
      case 'meet': { const h = HEROINES.find((x) => x.id === d.hid); sheet({ title: '새로운 만남', body: `<p class="muted">${h.meet}에서</p>` + heroBlock(h, h.intro), buttons: [{ label: '확인', onClick: () => done() }] }); break; }
      case 'path': {
        const o = Game.ovr();
        const btns = d.offers.map((of, i) => ({ label: `${Game.teamInfo(of.team).name}<small>마이너리그 계약금 ${Game.usd(of.bonus)} (약 ${Game.won(of.bonus * USD)})</small>`, onClick: () => done(i) }));
        btns.push({ label: 'KBO 신인 드래프트 참가', cls: d.offers.length ? 'sub' : '', onClick: () => done('KBO') });
        if (d.uni != null) btns.push({ label: `대학 진학<small>${UNIVS[d.uni].name} 입학 제안</small>`, cls: 'sub', onClick: () => done('UNI') });
        sheet({ title: '진로를 정할 차례예요', body: `<p>${S.phase==='UNI'?'대학에서의 마지막 여름이 끝났어요.':'고교 마지막 여름이 끝났어요.'}</p><div class="kv"><span>종합 능력치</span><b>${o}</b></div><div class="kv"><span>KBO 스카우트 관심</span><b>${Math.round(S.hs.scoutK)}</b></div><div class="kv"><span>MLB 스카우트 관심</span><b>${Math.round(S.hs.scoutM)}</b></div><p>${d.offers.length ? `MLB 구단 ${d.offers.length}곳에서 마이너리그 국제 아마추어 계약을 제안했어요. 메이저리그 진출은 보장되지 않아요.` : '메이저리그 구단의 제안은 없었어요.'}</p>`, buttons: btns });
        break;
      }
      case 'draftWait': {
        sheet({title:'드래프트를 일주일 앞두고',body:`<div class="draft-kicker">SCOUTING REPORT · D-1주</div><h2>${esc(S.hs.draftWatch?.outlook||Game.draftOutlook())}</h2><p>친구들의 예상 지명 이야기가 들린다. 휴대전화는 조용하고, 감독도 확답은 하지 못한다.</p><p class="hint">구단의 관심은 지명 약속이 아닙니다. 결과는 드래프트 당일 결정됩니다.</p>`,buttons:[{label:'감독에게 조언을 구한다',onClick:()=>done('talk')},{label:'평소처럼 훈련에 집중한다',cls:'sub',onClick:()=>done('focus')},{label:'예상 지명 기사를 찾아본다',cls:'sub',onClick:()=>done('rumors')}]});break;
      }
      case 'draftReveal': {
        const cursor=d.cursor, next=[10,30,60,90,110].find(v=>v>cursor)||110;
        const lines=cursor===0?'드래프트가 시작된다. 첫 번째 구단의 발표를 기다린다.':cursor<=10?'1라운드가 끝났다. 아직 내 이름은 불리지 않았다.':cursor<=60?'지명이 이어진다. 함께 뛰었던 선수들의 이름이 들릴 때마다 마음이 복잡하다.':'남은 자리가 얼마 없다. 전화기를 내려놓기가 어렵다.';
        sheet({title:'신인 드래프트 LIVE',body:`<div class="draft-watch-live"><div class="draft-kicker">${S.year+1} KBO ROOKIE DRAFT</div><div class="draft-count">${cursor}<span> / 110</span></div><div class="draft-progress"><i style="width:${cursor/110*100}%"></i></div><p>${cursor?`${Math.ceil(cursor/10)}라운드 종료 · 아직 미지명`:'지명 시작 직전'}</p></div><p class="pre">${lines}</p><p class="hint">다음 구간을 확인하면 지명되는 순간 바로 멈춥니다.</p>`,buttons:[{label:`${Math.ceil(next/10)}라운드까지 지명 확인`,onClick:()=>done('next')},{label:'최종 결과 바로 보기',cls:'sub',onClick:()=>done('skip')}]});break;
      }
      case 'draft': {
        let body;
        if (d.undrafted) body = `<p>마지막 110번째 지명까지 끝났습니다.</p><p>끝내 내 이름은 불리지 않았습니다. 아직 남은 길이 있는지 확인해야 합니다.</p>`;
        else { const t = Game.teamInfo(d.team); body = `<div class="draft" style="background:${t.c1}"><small>${S.year + 1} KBO 신인 드래프트 · ${d.round}라운드 ${d.inRound}순위 (전체 ${d.pick}번)</small><b>${t.name}</b></div><div class="kv"><span>계약금</span><b>${Game.won(d.bonus)}</b></div><div class="kv"><span>신인 연봉</span><b>3,300만원</b></div>`; }
        sheet({ title: d.undrafted?'드래프트 종료':'내 이름이 불렸다!', body, buttons: [{ label: d.undrafted?'다음 진로 확인':'계약하기', onClick: () => done() }] });
        break;
      }
      case 'unidraft':
        sheet({ title: '얼리 드래프트', body: `<p>대학 2학년은 KBO 얼리 드래프트에 나갈 수 있어요.</p><div class="kv"><span>종합 능력치</span><b>${Game.ovr()}</b></div><p class="hint">지명을 못 받아도 4학년 때 다시 도전할 수 있어요.</p>`, row: true, buttons: [{ label: '4학년까지 다닌다', cls: 'sub', onClick: () => done('stay') }, { label: '신청한다', onClick: () => done('apply') }] });
        break;
      case 'undrafted': {
        const it = Game.teamInfo(d.indy);
        const btns = [];
        if (d.shingo) btns.push({ label: `육성선수 입단<small>${Game.teamInfo(d.shingo).name} · 연봉 3,300만원, 퓨처스(2군)부터</small>`, onClick: () => done('SHINGO') });
        if (d.stage === 'HS') btns.push({ label: `대학 진학<small>${UNIVS[d.uni].name} 입학 제안</small>`, cls: d.shingo ? 'sub' : '', onClick: () => done('UNI') });
        if (d.stage === 'UNI2') btns.push({ label: '4학년 드래프트에 다시 도전', onClick: () => done('STAY') });
        else btns.push({ label: `독립리그 입단<small>${it.name} · 성적을 내면 신고선수로 프로 입단</small>`, cls: d.stage === 'HS' ? 'sub' : '', onClick: () => done('INDY') });
        sheet({ title: '지명을 받지 못했어요', body: `<p>${S.year + 1} KBO 신인 드래프트에서 끝내 이름이 불리지 않았어요.</p><p>여기서 끝낼 수는 없어요. 어떻게 할까요?</p>`, buttons: btns });
        break;
      }
      case 'tryout': {
        const t = Game.teamInfo(d.team);
        sheet({ title: '프로 구단의 연락', body: `<div class="draft" style="background:${t.c1}"><small>신고선수(육성선수) 계약 제안</small><b>${t.name}</b></div><p>독립리그에서의 활약을 지켜봤다고 해요. 연봉 3,300만원, 퓨처스(2군)부터 시작해요.</p>`, row: true, buttons: [{ label: '거절', cls: 'sub', onClick: () => done('no') }, { label: '계약한다', onClick: () => done('yes') }] });
        break;
      }
      case 'indyAsk': sheet({ title: '꿈을 계속 좇을까?', body: `<p>${S.age}세. 독립리그에서 또 한 시즌이 끝났어요.</p><p>한 시즌 더 도전할까요?</p>`, row: true, buttons: [{ label: '꿈을 접는다', cls: 'danger', onClick: () => done('retire') }, { label: '한 시즌 더', onClick: () => done('stay') }] }); break;
      case 'indyEnd': sheet({ title: '마지막 시즌', body: '<p>프로의 문은 끝내 열리지 않았어요. 그래도 끝까지 그라운드에 섰어요.</p>', buttons: [{ label: '은퇴', onClick: () => done() }] }); break;
      case 'nego': sheet({ title: `${S.year} 연봉 협상`, body: `${d.agent ? '<p class="small muted">에이전트가 협상 테이블에 함께 앉았어요.</p>' : ''}<div class="kv"><span>작년 연봉</span><b>${Game.won(d.prev)}</b></div><div class="kv"><span>작년 WAR</span><b>${d.war}</b></div><div class="kv"><span>구단 제시액</span><b>${Game.won(d.offer)}</b></div><p class="hint">더 요구하면 15% 인상을 노려볼 수 있지만, 실패하면 멘탈이 떨어져요.</p>`, row: true, buttons: [{ label: '더 요구하기', cls: 'sub', onClick: () => done('ask') }, { label: '수락', onClick: () => done('ok') }] }); break;
      case 'faDeclare': {const f=Game.faEligibility(),p=Game.faProfile();sheet({title:'FA 자격 공시',body:`${momentImage('contract')}<div class="kv"><span>FA 구분</span><b>${f.count?'재자격':'신규'} · ${p.grade}등급</b></div><div class="kv"><span>인정 시즌</span><b>${f.earned} / ${f.required}</b></div><div class="kv"><span>직전 연봉</span><b>${Game.won(p.salary)}</b></div><div class="kv"><span>가상 보수 순위</span><b>구단 ${p.clubRank}위 · 리그 ${p.leagueRank}위</b></div><p class="hint">연봉 순위 및 구단 재정은 게임 내 추정값입니다. FA 신청 후 계약 전에는 개인 훈련을 진행합니다.</p><p>권리를 행사하면 원소속팀을 포함한 구단과 교섭할 수 있습니다. 미신청 시 원소속팀에 남아 연봉을 협의합니다.</p>`,buttons:[{label:'FA 신청',onClick:()=>done('declare')},{label:'권리 행사 유보 · 원소속팀 협의',cls:'sub',onClick:()=>done('stay')}]}); break;}
      case 'fa':
      case 'posting': {
        // 협상 도중 새로고침해도 이어지도록 대기열에 다시 넣어둔다
        Game.save();
        market(ev, (i) => done(i));
        break;
      }
      case 'trade':
        sheet({ title: '트레이드 후보', body: '<p>구단이 트레이드 상대를 찾아왔어요. 어디로 갈까요?</p>', buttons: d.offers.map((o, i) => ({ label: `${Game.teamInfo(o.team).name}<small>${o.note}</small>`, cls: 'sub', onClick: () => done(i) })).concat([{ label: '요청 철회하고 남기', cls: 'sub', onClick: () => done('stay') }]) });
        break;
      case 'traded':
        sheet({ title: d.big ? '블록버스터 트레이드' : '트레이드 통보', body: `<div class="draft" style="background:${Game.teamInfo(d.team).c1}"><small>${d.big ? '대형 트레이드' : '트레이드'}</small><b>${Game.teamInfo(d.team).name}</b></div><p>${{ rebuild: '리빌딩에 들어간 구단이 당신을 보내고 유망주를 받기로 했어요.', contend: '우승을 노리는 구단이 당신을 강하게 원했어요.', salary: '연봉 부담을 줄이려는 구단 사정으로 트레이드가 결정됐어요.', trust: '감독과의 관계가 끝내 트레이드로 이어졌어요.' }[d.reason] || ''} ${Game.teamInfo(d.team).name}와 합의가 끝났다고 알려왔어요.</p>${d.ntc ? '<p class="hint">계약서에 트레이드 거부권이 있어서 거절할 수 있어요.</p>' : ''}`, row: d.ntc, buttons: d.ntc ? [{ label: '거부권 행사', cls: 'sub', onClick: () => done('refuse') }, { label: '받아들인다', onClick: () => done('ok') }] : [{ label: '짐 싸기', onClick: () => done('ok') }] });
        break;
      case 'optout':
        sheet({ title: '옵트아웃 선택', body: `<p>계약서의 옵트아웃 조항을 쓸 수 있어요. 남은 계약은 ${d.left}년이에요. FA 시장에 다시 나갈까요?</p>`, row: true, buttons: [{ label: '남는다', cls: 'sub', onClick: () => done('stay') }, { label: '옵트아웃', onClick: () => done('out') }] });
        break;
      case 'choice': {
        const c2 = Game.choiceInfo(d.id);
        if (!c2) { done(); break; }
        sheet({ title: c2.title, body: `<p class="small muted">${esc(Game.dateStr())} · ${esc(Game.affiliation())} · ${S.age}세</p><p class="pre">${esc(c2.text)}</p>`, buttons: c2.opts.map((o, i) => ({ label: esc(o.label), cls: 'sub opt', onClick: () => done(i) })) });
        break;
      }
      case 'invest': sheet({ title: '투자 제안', body: `<p>지인이 ${Game.won(d.amt)} 투자를 권해요. 오를 수도, 날릴 수도 있어요.</p>`, row: true, buttons: [{ label: '거절', cls: 'sub', onClick: () => done('no') }, { label: '투자', cls: 'danger', onClick: () => done('yes') }] }); break;
      case 'parents': sheet({ title: '부모님께 용돈', body: `<p>뒷바라지해 주신 부모님께 ${Game.won(d.amt)}을 드릴까요?</p>`, row: true, buttons: [{ label: '다음에', cls: 'sub', onClick: () => done('no') }, { label: '드린다', onClick: () => done('yes') }] }); break;
      case 'allstar':
        sheet({
          title: '올스타에 뽑혔어요', body: `<p>팬 투표로 올스타에 선정됐어요.${Game.isBatter() ? ' 홈런더비에도 초대받았어요.' : ''}</p>`, row: Game.isBatter(),
          buttons: Game.isBatter() ? [{ label: '올스타전만', cls: 'sub', onClick: () => done() }, { label: '홈런더비 참가', onClick: () => { if(!consume())return; const hr = Game.simDerby(); const r = Game.derbyResult(hr); sheet({ title: r.win ? '홈런더비 우승!' : '홈런더비 결과', body: `<div class="big-score">${hr}개</div><p class="muted" style="text-align:center">다른 참가자 ${r.ai.join('개, ')}개</p>`, buttons: [{ label: '확인', onClick: after }] }); } }] : [{ label: '확인', onClick: () => done() }],
        });
        break;
      case 'retireAsk': { const t = Game.careerTotals(); sheet({ title: '은퇴를 고민할 때', body: `<p>${S.age}세. 프로 ${t.seasons}시즌, 통산 WAR ${t.war}.</p><p>유니폼을 벗을까요?</p>`, row: true, buttons: [{ label: '은퇴', cls: 'danger', onClick: () => done('retire') }, { label: '현역 연장', onClick: () => done('stay') }] }); break; }
      case 'forcedRetire': sheet({ title: '은퇴', body: '<p>더 이상 나를 원하는 팀이 없어요. 그라운드를 떠날 시간이에요.</p>', buttons: [{ label: '은퇴식으로', onClick: () => done() }] }); break;
      case 'wedding': { const h = HEROINES.find((x) => x.id === S.partner); sheet({ title: '결혼식', body: heroBlock(h, ['드디어 오늘이네.', '마운드에 있든 타석에 있든, 제일 가까운 자리에서 응원할게.'], '결혼했어요! 멘탈이 크게 올랐어요.'), buttons: [{ label: '확인', onClick: () => done() }] }); break; }
      case 'breakup': { const h = HEROINES.find((x) => x.id === d.hid); sheet({ title: '이별', body: heroBlock(h, ['요즘 우리 너무 멀어진 것 같아.', '우리 그만하자. 응원은 계속할게.']), buttons: [{ label: '확인', onClick: () => done() }] }); break; }
      default: done();
    }
  }

  // ---------- 연애 상세 ----------
  function heroDetail(id) {
    const S = G();
    const h = HEROINES.find((x) => x.id === id);
    const r = S.rel[id];
    if (r.ended) {
      const wait = Game.reconnectWait(id);
      sheet({ title: h.name, dismiss: true, body: `<div class="hd-ph ended-ph">${h.name.slice(-2)}${photo(h.id)}</div><p class="muted" style="margin-top:10px">인연을 정리한 사람이에요.</p><p class="hint">${wait ? `${wait}주 뒤에 다시 연락해 볼 수 있어요.` : '시간이 꽤 흘렀어요. 다시 연락해 볼 수 있어요.'}</p>`,
        buttons: [{ label: '닫기', cls: 'sub' }].concat(wait ? [] : [{ label: '다시 연락해 보기', onClick: () => { const l = Game.reconnect(id); talk(h, l, '다시 아는 사이가 됐어요', render); } }]) });
      return;
    }
    const st = Game.relStage(r.aff, id);
    const blocked = Game.dateBlocked(id);
    const propose = Game.proposeCheck(id);
    const canConfess = st === 3;
    const sneak = Game.cheating(id);
    const body = `<div class="hd-ph">${h.name.slice(-2)}${photo(h.id)}</div>
      <div class="kv" style="margin-top:10px"><span>${h.age}세 · ${h.job}</span><b>${Game.STAGE_NAME[st]}</b></div>
      <div class="gauge">호감${bar(r.aff, 100, 'pink')}<em>${r.aff >= 100 ? 'MAX' : Math.round(r.aff)}</em></div>${S.obsess && S.obsess[id] ? `<div class="gauge">집착${bar(S.obsess[id], 100, 'bad')}<em>${Math.round(S.obsess[id])}</em></div>` : r.aff >= 100 ? '<p class="hint" style="margin:4px 0 0">호감 MAX라 가끔 먼저 연락이 와요.</p>' : ''}
      <div class="list" style="margin-top:8px">
        <button class="li" data-h="call" ${Game.canContact(id) ? '' : 'disabled'}><div class="ic">${IC.phone}</div><div class="tx"><b>연락하기</b><small>${Game.canContact(id) ? '무료 · 호감 조금 상승' : '이번 주에 이미 연락했어요'}</small></div></button>
        <button class="li" data-h="date" ${blocked ? 'disabled' : ''}><div class="ic">${IC.heart}</div><div class="tx"><b>데이트</b><small>${blocked || (sneak ? '몰래 데이트 · 들킬 위험이 있어요' : '이번 주 행동을 써요')}</small></div></button>
        <button class="li" data-h="gift"><div class="ic">${IC.gift}</div><div class="tx"><b>선물</b><small>돈을 써서 호감 상승</small></div></button>
        ${canConfess ? `<button class="li" data-h="confess" ${r.aff >= 70 ? '' : 'disabled'}><div class="ic">${IC.star}</div><div class="tx"><b>고백하기</b><small>${r.aff >= 70 ? (sneak ? '성공하면 비밀 연인이 돼요' : '성공하면 연인이 돼요') : '호감 70부터 할 수 있어요'}</small></div></button>` : ''}
        ${S.partner === id && !S.engaged && !S.spouse ? `<button class="li" data-h="propose" ${propose ? 'disabled' : ''}><div class="ic">${IC.star}</div><div class="tx"><b>프러포즈</b><small>${propose || '반지와 신혼집 준비 완료'}</small></div></button>` : ''}
        <button class="li end-li" data-h="end"><div class="ic">${IC.swap}</div><div class="tx"><b>인연 끝내기</b><small>${S.spouse === id ? '이혼 · 위자료로 재산 30%' : st >= 4 ? '이별 통보' : '더 이상 만나지 않기'}</small></div></button>
      </div>`;
    sheet({
      title: h.name, body, dismiss: true, buttons: [{ label: '닫기', cls: 'sub' }],
      onRender: (b, close) => {
        b.onclick = (e) => {
          const x = e.target.closest('[data-h]'); if (!x || x.disabled) return;
          const a = x.dataset.h; close(); if(G().pending.length)return processPending();
          if (a === 'call') return phoneCall(id);
          else if (a === 'date') datePicker(h);
          else if (a === 'gift') giftPicker(h);
          else if (a === 'confess') { const ok = Game.confess(id); const sec = ok && Game.relStage(G().rel[id].aff, id) === 7; talk(h, ok ? (sec ? ['…너 만나는 사람 있는 거 알아.', '그래도 좋아. 우리 둘만 아는 걸로 하자.'] : ['사실 나도 같은 마음이었어요.', '오늘부터 1일이에요.']) : ['미안해요, 아직은 잘 모르겠어요.', '조금만 더 시간을 줄래요?'], ok ? (sec ? '비밀 연인이 됐어요. 들키지 않게 조심하세요.' : '연인이 됐어요!') : '호감 -10', render); }
          else if (a === 'end') endSheet(h);
          else if (a === 'propose') { const ok = Game.propose(id); talk(h, ok ? ['이거 반지야?', '응. 평생 옆에 있을게.'] : ['조금만 생각할 시간을 줘.'], ok ? '프러포즈 성공! 6주 뒤에 결혼식이에요.' : '호감 -8', render); }
        };
      },
    });
  }
  // 대화 티키타카: 그녀 말 → 내 선택 → 그녀 반응, 여러 번
  // Keep one dialogue mounted; update only messages and responses.
  function chat(h, topics, where, finish, then, pre) {
    if (!topics.length) return then();
    const records=(pre||[]).map(text=>({side:'her',text})),log=records.map(m=>conversationBubble(m.side,m.text,h));
    const fx={};let i=0,gain=0,ended=false,answering=false;
    const dating=!/연락|전화/.test(where),stage=Game.STAGE_NAME[Game.relStage(G().rel[h.id].aff,h.id)];
    const head='<header class="dialogue-head"><div class="chat-av">'+photo(h.id,dating?'date':false)+'</div><div class="dialogue-person"><b>'+esc(h.name)+'</b><small>'+esc(where==='연락'?'가가오톡':where)+' · '+esc(stage)+'</small></div><span class="dialogue-progress"></span></header>';
    sheet({title:'',className:'conversation-sheet',body:head+'<div class="dialogue-log" role="log" aria-label="대화 내역" aria-live="polite"></div><section class="dialogue-replies" aria-label="답변 선택"></section>',buttons:[],onRender:(b,close)=>{
      const messages=$('.dialogue-log',b),replies=$('.dialogue-replies',b),progress=$('.dialogue-progress',b);
      const paint=()=>{messages.innerHTML=log.join('');messages.scrollTop=messages.scrollHeight;progress.textContent=ended?'완료':(i+1)+' / '+topics.length;};
      const next=()=>{
        const t=topics[i];Game.talkMark(h.id,t);
        if(t.type)log.push('<div class="dialogue-topic">'+esc(t.type)+'</div>');
        log.push(conversationBubble('her',t.q,h));records.push({side:'her',text:t.q});
        replies.innerHTML='<div class="dialogue-reply-label">어떻게 답장할까요?</div>'+shuffle(t.a.map((o,index)=>({o,index}))).map(({o,index})=>'<button class="dialogue-choice" data-answer="'+index+'">'+esc(o[0])+'</button>').join('');
        paint();answering=false;
      };
      const end=()=>{ended=true;const msg=finish(gain,Object.keys(fx).length?fx:null);const r=Game.phoneLog(h.id,records);if(!r.ok)toast(r.error);log.push('<div class="dialogue-result">'+esc(msg)+'</div>');replies.innerHTML='<button class="btn full dialogue-done" data-dialogue-done>대화 마치기</button>';paint();};
      b.onclick=e=>{
        const done=e.target.closest('[data-dialogue-done]');if(done&&ended){close();then();return;}
        const el=e.target.closest('[data-answer]');if(!el||ended||answering)return;
        const t=topics[i],index=Number(el.dataset.answer),o=t.a[index];if(!o)return;answering=true;
        log.push(conversationBubble('me',o[0],h),conversationBubble('her',o[1],h));records.push({side:'me',text:o[0]},{side:'her',text:o[1]});gain+=o[2];if(o[3])Object.entries(o[3]).forEach(([k,v])=>fx[k]=(fx[k]||0)+v);
        const f=Game.talkFollow(t,index);if(f&&i+1<topics.length)topics[i+1]=f;
        if(++i<topics.length)next();else end();
      };
      next();
    }});
  }
  function conversationBubble(side,text,h){return '<div class="dialogue-row '+side+'">'+(side==='her'?'<div class="dialogue-avatar">'+photo(h.id)+'</div>':'')+'<div class="dialogue-message">'+(side==='her'?'<small>'+esc(h.name)+'</small>':'')+'<div class="dialogue-bubble '+side+'">'+esc(text)+'</div></div></div>';}
  function phoneChatHistory(rows,invite,h){
    let last=null;const current=G().stats.weeks;
    return rows.map(m=>{const day=m.week!==last?'<div class="smart-chat-date">'+esc(m.date||(m.week===current?'이번 주':(current-m.week)+'주 전'))+'</div>':'';last=m.week;return day+conversationBubble(m.side,m.text,h);}).join('')+(invite?(last!==current?'<div class="smart-chat-date">이번 주</div>':'')+conversationBubble('her',invite.text,h):'');
  }
  function shuffle(a) { for (let k = a.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [a[k], a[j]] = [a[j], a[k]]; } return a; }
  function endSheet(h) {
    const S = G();
    const r = S.rel[h.id];
    const st = Game.relStage(r.aff, h.id);
    const close = st >= 4;
    const wife = S.spouse === h.id;
    const obs = S.obsess && S.obsess[h.id] > 0;
    const opt = (k, t, d) => `<button class="li" data-how="${k}"><div class="tx"><b>${t}</b><small>${d}</small></div></button>`;
    sheet({
      title: `${h.name}와의 인연 끝내기`, dismiss: true,
      body: `<p>${wife ? '이혼하면 위자료로 재산의 30%를 잃고 인기와 멘탈이 크게 떨어져요.' : close ? '헤어지면 다시 만나기 어려워요.' : '더 이상 연락하지 않고 만나지 않아요.'} 1년이 지나면 다시 연락해 볼 수 있어요.</p>${obs ? '<p class="hint" style="color:var(--bad)">집착 중이라 순순히 받아들이지 않을 수도 있어요.</p>' : ''}
        <div class="list">${opt('meet', '직접 만나서 정중하게', close ? '멘탈 -10 · 가장 깔끔한 마무리' : '멘탈 -3')}${opt('text', '문자로 통보', close ? '멘탈 -5 · 인기가 높으면 SNS 저격글이 올라올 수도' : '멘탈 -1')}${opt('ghost', '말없이 연락 끊기 (잠수)', close ? '멘탈 손실 없음 · 절반 확률로 폭로 글 (인기 -8)' : '가끔 뒷말이 나와요')}</div>`,
      buttons: [{ label: '그만두기', cls: 'sub', onClick: () => heroDetail(h.id) }],
      onRender: (b, closeS) => { b.onclick = (e) => { const x = e.target.closest('[data-how]'); if (!x) return; closeS(); const res = Game.endRelation(h.id, x.dataset.how); const fin = () => sheet({ title: '인연을 정리했어요', body: `<p class="pre">${esc(res.text)}</p>`, buttons: [{ label: '확인', onClick: render }] }); if (res.lines.length) talk(h, res.lines, '', fin); else fin(); }; },
    });
  }
  function talk(h, lines, extra, then) {
    sheet({ title: h.name, body: `<div class="hd-ph" style="aspect-ratio:1/1;max-height:30vh">${h.name.slice(-2)}${photo(h.id)}</div>${lines.map((l) => `<div class="bubble">${esc(l)}</div>`).join('')}${extra ? `<p style="color:var(--bad);font-weight:600">${extra}</p>` : ''}`, buttons: [{ label: '확인', onClick: then }] });
  }
  function datePicker(h) {
    const S = G(); if(S.pending.length)return processPending();if(Game.dateBlocked(h.id)||!S.rel[h.id]||S.rel[h.id].ended)return toast('지금은 데이트할 수 없어요.');
    const off = Game.isOffseason();
    sheet({
      title: `${h.name}와 어디 갈까요?`, dismiss: true,
      body: `<div class="list">${DATE_PLACES.filter((p) => !p.special || Game.relStage(S.rel[h.id].aff, h.id) >= p.stage).map((p) => { const rk = Game.cheating(h.id) ? ` · 들킬 위험 +${Game.dateRiskOf(p.id)}` : ''; const why = p.needCar && !S.car ? '차가 있어야 해요' : p.needHouse && HOUSES.find((q) => q.id === S.house).tier < p.needHouse ? '아파트 이상 집이 있어야 해요' : p.offseason && !off ? '비시즌에만 가능' : S.money < p.cost ? '돈이 부족해요' : ''; return `<button class="li ${p.special ? 'special' : ''}" data-p="${p.id}" ${why ? 'disabled' : ''}><div class="tx"><b>${p.name}${h.fav === p.id ? ' ♥' : ''}</b><small>${why || (p.special ? `둘만의 밤 · 피로 +${p.fat} · 멘탈 +${p.mental}` : `피로 -${p.cond}`) + (why ? '' : rk)}</small></div><span class="val">${Game.won(p.cost)}</span></button>`; }).join('')}</div><p class="hint">♥ 표시는 ${h.name}이(가) 좋아하는 곳이에요.${Game.cheating(h.id) ? ' 연인 몰래 만나면 의심도가 쌓이고, 높을수록 들킬 확률이 올라가요.' : ''}</p>`,
      buttons: [{ label: '취소', cls: 'sub' }],
      onRender: (b, close) => { b.onclick = (e) => { const x = e.target.closest('[data-p]'); if (!x || x.disabled) return; close(); const place = x.dataset.p; let bonus = 0; chat(h, Game.talkTopics(h.id, 2, place), DATE_PLACES.find((q) => q.id === place).name, (gain) => { bonus = Game.talkFinish(h.id, gain, 'date'); return `분위기 ${bonus >= 3 ? '최고' : bonus >= 1 ? '좋음' : '어색'} · 데이트 호감 보너스 ${bonus >= 0 ? '+' : ''}${bonus}`; }, () => runWeek('date', { hid: h.id, place, bonus })); }; },
    });
  }
  function giftPicker(h) {
    const S = G();
    sheet({
      title: '선물하기', dismiss: true,
      body: `<div class="list">${GIFTS.map((g) => `<button class="li" data-g="${g.id}" ${S.money < g.cost || (g.ring && (S.ring || S.spouse)) ? 'disabled' : ''}><div class="tx"><b>${g.name}</b><small>${g.ring ? (S.ring ? '이미 준비했어요' : '프러포즈용') : `호감 +${g.aff}`}</small></div><span class="val">${Game.won(g.cost)}</span></button>`).join('')}</div>`,
      buttons: [{ label: '취소', cls: 'sub', onClick: () => heroDetail(h.id) }],
      onRender: (b, close) => { b.onclick = (e) => { const x = e.target.closest('[data-g]'); if (!x || x.disabled) return; close(); const r = Game.gift(h.id, x.dataset.g); toast(r.msg); heroDetail(h.id); }; },
    });
  }

  // ---------- 자산 ----------
  function buy(id) {
    const S = G();
    const tab = view.asset;
    const it = (tab === 'house' ? HOUSES : CARS).find((x) => x.id === id);
    const own = tab === 'house' ? S.houses.includes(id) : S.cars.includes(id);
    const go = () => {
      const r = tab === 'house' ? Game.buyHouse(id) : Game.buyCar(id);
      render();
      if (!r.ok || own) return toast(r.msg);
      const house = tab === 'house';
      sheet({ title: house ? '입주를 축하해요!' : '새 차 출고!', body: `<div class="own-cele">${assetPhoto(it.id, it.name)}<div class="own-key">${house ? '🔑' : '🚗'}</div></div><h3 class="own-name">${it.name}</h3><p class="muted" style="text-align:center">${house ? `오늘부터 내 집이에요. 회복 +${it.cond} · 멘탈 +${it.mental}` : `오늘부터 내 차예요. 인기 +${it.fame} · 데이트 +${it.date}`}</p>${house && it.tier >= 2 ? '<p class="hint" style="text-align:center">이제 데이트 장소에 \'우리 집 데이트\'가 생겨요.</p>' : ''}`, buttons: [{ label: '확인' }] });
    };
    if (own) return go();
    sheet({ title: `${it.name} 구매`, body: `${assetPhoto(it.id, it.name)}<p>${Game.won(it.price)}을 쓸까요? 남는 돈은 ${Game.won(S.money - it.price)}이에요.</p>`, row: true, buttons: [{ label: '취소', cls: 'sub' }, { label: '구매', onClick: go }] });
  }
  function sell(id) {
    const tab = view.asset;
    const it = (tab === 'house' ? HOUSES : CARS).find((x) => x.id === id);
    sheet({ title: `${it.name} 팔기`, body: `<p>${Game.won(it.price * (tab === 'house' ? 0.9 : 0.6))}에 팔 수 있어요.</p>`, row: true, buttons: [{ label: '취소', cls: 'sub' }, { label: '팔기', cls: 'danger', onClick: () => { const r = tab === 'house' ? Game.sellHouse(id) : Game.sellCar(id); if (r.msg) toast(r.msg); render(); } }] });
  }

  function downloadJson(raw,name){if(!raw)return toast('백업 데이터를 읽지 못했어요');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([raw],{type:'application/json'}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);}
  function enterSlot(i){if(!Game.selectSlot(i))return toast('저장 슬롯을 열지 못했어요. 백업과 저장 공간을 확인하세요.');clearSheets();view.tab='home';view.season='cur';if(!G())create();else{render();window.scrollTo(0,0);processPending();}}
  function slotsSheet(){const slots=Game.slotList();sheet({title:'커리어 관리',dismiss:true,body:`<p class="hint">5개 독립 슬롯 · 기존 저장은 슬롯 1에서 유지됩니다.</p>${slots.map(v=>`<div class="slot-card"><div class="kv"><span>슬롯 ${v.i+1}${v.active?' · 현재':''}</span><b>${v.occupied?esc(v.name):'빈 슬롯'}</b></div>${v.occupied?`<p class="hint">${v.age}세 · ${v.year}년 · ${esc(v.phase)} · ${esc(Game.DIFFICULTIES[v.difficulty]?.name||"노멀")}</p>`:''}<div class="row"><button class="btn ${v.occupied?'':'sub'}" data-slot-open="${v.i}">${v.occupied?'이어하기':'새 선수'}</button>${v.occupied?`<button class="btn sub" data-slot-back="${v.i}">백업</button><button class="btn sub" data-slot-del="${v.i}">삭제</button>`:''}</div></div>`).join('')||'<p>저장 목록을 읽을 수 없습니다.</p>'}`,buttons:[{label:'전체 슬롯 백업',cls:'sub',onClick:()=>downloadJson(Game.allBackup(),'career-high-all.json')},{label:'백업 불러오기',cls:'sub',onClick:restoreSheet},{label:'닫기'}],onRender:(b,close)=>{b.onclick=e=>{const x=e.target.closest('button');if(!x)return;if(x.dataset.slotOpen!=null){close();enterSlot(+x.dataset.slotOpen);}else if(x.dataset.slotBack!=null){downloadJson(Game.slotBackup(+x.dataset.slotBack),`career-high-slot-${+x.dataset.slotBack+1}.json`);}else if(x.dataset.slotDel!=null){const i=+x.dataset.slotDel;close();sheet({title:'슬롯 삭제',body:'<p>선택한 커리어만 삭제합니다. 먼저 백업을 권장합니다.</p>',buttons:[{label:'취소',cls:'sub',onClick:slotsSheet},{label:'삭제',cls:'danger',onClick:()=>{if(!Game.deleteSlot(i))return toast('삭제 실패');render();slotsSheet();}}]});}};}});}
  function restoreSheet() {
    sheet({title:'저장 데이터 불러오기',dismiss:true,
      body:`<p class="hint">이전에 다운로드한 JSON 백업 파일을 선택하세요. 검증과 확인을 마치기 전에는 기존 저장을 변경하지 않습니다.</p><div class="field"><label for="restore-file">백업 파일 (JSON, 개별 8MB / 전체 40MB)</label><input id="restore-file" type="file" accept=".json,application/json"><p id="restore-status" class="hint" role="status">선택된 파일 없음</p></div>`,
      buttons:[{label:'닫기',cls:'sub'}],onRender:(b,close)=>{
        const inp=$('#restore-file',b), status=$('#restore-status',b);
        inp.onchange=async()=>{
          const file=inp.files[0];if(!file)return;inp.disabled=true;status.textContent='파일 검사 중…';
          try{
            if(file.size>40*1024*1024)throw Error('40MB 이하 파일만 지원합니다.');
            const raw=await file.text();if(!b.isConnected)return;
            let parsed;try{parsed=JSON.parse(raw.replace(/^\uFEFF/,''));}catch{throw Error('올바른 JSON 파일이 아닙니다.');}
            if(parsed?.format==='career-high-slots-v1'){
              const r=Game.inspectAll(raw);if(!r.ok)throw Error(r.error);close();sheet({title:'전체 슬롯 복원',body:`<p>${r.count}개 커리어를 포함한 백업입니다. 현재 5개 슬롯 전체를 교체합니다. 먼저 전체 백업을 권장합니다.</p>`,buttons:[{label:'취소',cls:'sub'},{label:'전체 복원',cls:'danger',onClick:()=>{const q=Game.restoreAll(raw);if(!q.ok)return toast(q.error);clearSheets();view.tab='home';render();processPending();}}]});return;
            }
            const r=Game.inspectBackup(raw);if(!r.ok)throw Error(r.error);const slots=Game.slotList();let target=slots.find(v=>!v.occupied)?.i??0;
            close();sheet({title:'백업 복원 확인',body:`<p>${esc(r.name)} · ${r.age}세 · ${r.year}년 ${r.week}주</p><div class="field"><label>복원 대상 슬롯</label><select id="restore-slot">${slots.map(v=>`<option value="${v.i}" ${v.i===target?'selected':''}>슬롯 ${v.i+1} · ${v.occupied?esc(v.name)+' (덮어쓰기)':'빈 슬롯'}</option>`).join('')}</select></div><p class="hint">기존 슬롯을 선택하면 해당 커리어만 교체합니다.</p>`,buttons:[{label:'취소',cls:'sub'},{label:'복원하기',onClick:()=>{const v=slots[target];const run=()=>{const result=Game.restoreToSlot(raw,target);if(!result.ok)return toast(result.error);clearSheets();view.tab='home';render();toast('저장 데이터를 복원했어요');processPending();};if(v?.occupied)sheet({title:'기존 커리어 교체',body:`<p>${esc(v.name)}의 저장을 덮어쓸까요?</p>`,buttons:[{label:'취소',cls:'sub'},{label:'교체',cls:'danger',onClick:run}]});else run();}}],onRender:b=>{$('#restore-slot',b).onchange=e=>target=+e.target.value;}});
          }catch(e){if(b.isConnected){status.textContent=e.message+' 기존 저장은 변경하지 않았습니다.';status.style.color='var(--bad)';inp.disabled=false;inp.value='';}}
        };
      }});
  }
  window.addEventListener('baseball-save-status',e=>{
    let notice=document.getElementById('save-failure-notice');if(e.detail?.ok){notice?.remove();return;}if(notice)return;
    notice=document.createElement('div');notice.id='save-failure-notice';notice.setAttribute('role','alert');
    notice.style.cssText='position:fixed;top:max(8px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);width:min(92%,460px);padding:12px 15px;border-radius:12px;background:#9d2633;color:#fff;z-index:1000;font-size:13px;box-shadow:0 4px 14px #0003;pointer-events:none';
    notice.textContent='저장 실패 · 브라우저 저장 공간 또는 권한을 확인하세요. 종료하기 전에 설정에서 JSON 백업을 다운로드하세요.';document.body.appendChild(notice);
  });
  // ---------- 설정 ----------
  function nameSettingsHTML(){return `<div class="field"><label>구단·학교 명칭</label><div class="seg" id="name-teams">${[['fiction','가상 명칭'],['real','실제 명칭']].map(([k,n])=>`<button data-v="${k}" class="${nameMode('teams')===k?'on':''}">${n}</button>`).join('')}</div></div><div class="field"><label>선수 명칭</label><div class="seg" id="name-players">${[['fiction','가상 선수'],['real','실제 선수']].map(([k,n])=>`<button data-v="${k}" class="${nameMode('players')===k?'on':''}">${n}</button>`).join('')}</div><p class="hint">실제 선수는 2025년 일부 예시 또는 개인용 명단의 이름을 사용합니다. 최신 전체 로스터가 아닙니다. 미등록 선수는 가상 이름으로 표시합니다. 과거 뉴스·기록의 명칭은 당시 기록을 유지합니다. 모든 경기·뉴스는 가상 시뮬레이션입니다.</p></div>`;}
  function bindNameSettings(b,refresh){for(const key of ['teams','players']){$('#name-'+key,b).onclick=e=>{const x=e.target.closest('button');if(!x)return;setNameMode(key,x.dataset.v);if(G())Game.save();$$('#name-'+key+' button',b).forEach(q=>q.classList.toggle('on',q===x));refresh?.();if(key==='players'&&x.dataset.v==='real'&&!Game.rosterInfo().players)toast('실제 선수 명단을 등록하면 적용됩니다.');};}}
  function settings() {
    let cur = 'system';
    try { cur = localStorage.getItem('baseballLife.theme') || 'system'; } catch (e) { /* */ }
    sheet({
      title: '설정', dismiss: true,
      body: `${nameSettingsHTML()}<div class="field"><label>화면 테마</label><div class="seg" id="th">${[['system', '시스템'], ['light', '라이트'], ['dark', '다크']].map(([k, n]) => `<button data-v="${k}" class="${cur === k ? 'on' : ''}">${n}</button>`).join('')}</div></div><div class="field"><label>공공장소 모드</label><div class="seg" id="pubm"><button data-v="0" class="${publicMode() ? '' : 'on'}">끄기</button><button data-v="1" class="${publicMode() ? 'on' : ''}">켜기</button></div><p class="hint" style="margin:4px 0 0">켜면 데이트·특급 데이트 사진 대신 일반 사진만 나와요.</p></div><div class="field"><label>중요 경기 전략 선택</label><div class="seg" id="keymode"><button data-v="1" class="${G().settings.askKey?'on':''}">직접 선택</button><button data-v="0" class="${G().settings.askKey?'':'on'}">자동 진행</button></div><p class="hint">직접 선택은 중요 경기의 전략 결정 화면을 표시합니다.</p></div><p class="hint">게임은 매주 자동 저장돼요.</p><p class="hint">현재 난이도: ${esc(Game.difficulty().name)} · 커리어 시작 후 고정</p><p class="hint">버전 v3.9.1 · 실제 선수 포지션 수정</p>`,
      buttons: [
        { label:'커리어 관리 · 저장 슬롯',cls:'sub',onClick:slotsSheet },
        { label: '사용자 선수 명단(개인용)', cls: 'sub', onClick: () => rosterSheet() },
        { label: '저장 데이터 백업', cls: 'sub', onClick: () => {Game.save();const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(G())],{type:'application/json'}));a.download='baseball-life-save.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);} },
        { label: '저장 데이터 불러오기', cls: 'sub', onClick: restoreSheet },
        { label: '은퇴하기', cls: 'sub', onClick: () => sheet({ title: '정말 은퇴할까요?', body: '<p>커리어가 끝나고 엔딩으로 넘어가요.</p>', row: true, buttons: [{ label: '취소', cls: 'sub' }, { label: '은퇴', cls: 'danger', onClick: () => { Game.resolve({ type: 'forcedRetire', data: {} }); Game.save(); ending(); } }] }) },
        { label: '새로 시작하기', cls:'sub',onClick:slotsSheet },
        { label: '닫기' }],
      onRender: (b) => { bindNameSettings(b,render); $('#keymode',b).onclick=e=>{const x=e.target.closest('button');if(!x)return;G().settings.askKey=x.dataset.v==='1';Game.save();$$('#keymode button',b).forEach(q=>q.classList.toggle('on',q===x));}; $('#pubm', b).onclick = (e) => { const x = e.target.closest('button'); if (!x) return; try { localStorage.setItem('baseballLife.public', x.dataset.v); } catch (er) { /* */ } $$('#pubm button', b).forEach((q) => q.classList.toggle('on', q === x)); toast(x.dataset.v === '1' ? '공공장소 모드를 켰어요' : '공공장소 모드를 껐어요'); render(); }; $('#th', b).onclick = (e) => { const x = e.target.closest('button'); if (!x) return; try { if (x.dataset.v === 'system') localStorage.removeItem('baseballLife.theme'); else localStorage.setItem('baseballLife.theme', x.dataset.v); } catch (er) { /* */ } $$('#th button', b).forEach((q) => q.classList.toggle('on', q === x)); applyTeam(); }; },
    });
  }

  function rosterSheet() {
    const info = Game.rosterInfo();
    let txt = Game.rosterText();
    sheet({
      title: '실제 선수 명단', dismiss: true,
      body: `<p class="hint">기본 제공 명단은 2025년 일부 예시입니다. 등록 명단은 이 브라우저 공통 설정이며 실제 선수 모드에서 표시됩니다. 현재 모드: ${info.realMode?'실제 선수':'가상 선수'}.</p><div class="kv"><span>현재 커리어 실명 연결</span><b>KBO ${info.boundKBO??'미생성'} / MLB ${info.boundMLB??'미생성'}</b></div><p class="hint">기존 실명 NPC의 고유 ID·소속·기록은 보존하며, 동일 인물에 세부 포지션이 지정되면 현재 포지션을 수정합니다. 신규 이름은 빈 초기 슬롯에 추가합니다. 전체 교체는 새 커리어에서 적용하세요. 실제 성적이나 최신 소속팀은 자동 수집하지 않습니다.</p>
        <div class="field"><label>지금 등록된 명단</label><div class="weekline" id="ro-st">${info.players ? `${info.teams}개 팀, ${info.players}명 · 포지션 지정 ${info.positioned}명` : '없음 (가상 이름 사용 중)'}</div></div>
        <div class="field"><label for="ro-file">명단 TXT 파일 선택</label><input type="file" id="ro-file" accept=".txt,text/plain"></div><div class="field"><label>명단 붙여넣기</label><textarea id="ro-tx" class="ro-tx" spellcheck="false" placeholder="[LG 트윈스]&#10;SP: 임찬규(1992), 손주영(1998)&#10;RF: 홍창기(1993)&#10;3B: 문보경(2000)">${esc(Game.rosterText())}</textarea></div>
        <p class="hint">팀은 [ ] 안에, 선수는 SP/RP/CL/C/1B/2B/3B/SS/LF/CF/RF/DH 뒤에 쉼표로 입력하세요. 기존 투수:/타자:도 인식하지만 세부 포지션은 지정되지 않습니다. 출생연도는 선택 사항이며 새 로스터 초기화 시 나이에 반영됩니다. 선수 능력치·기록은 가상입니다. KBO 구단당 32명(야수 18·투수 14), MLB 13명(야수 8·투수 5) 한도입니다.</p>`,
      buttons: [{ label: '비우기', cls: 'sub', onClick: () => { const r=Game.setRoster('');if(!r.ok)return toast(r.error);setNameMode('players','fiction');if(G())Game.save();render();toast('등록 명단을 비웠어요. 기존 커리어의 선수 이력은 유지됩니다.'); } }, { label: '저장', onClick: (b) => { const r = Game.setRoster(txt); if(!r.ok)return toast(r.error); if(r.players){setNameMode('players','real');if(G())Game.save();} render(); if(!r.saved)return toast('명단은 등록됐지만 커리어 저장에 실패했습니다.');toast(r.players ? `${r.teams}개 팀, ${r.players}명 저장${r.bad.length ? ` (모르는 팀: ${r.bad.join(', ')})` : ''}` : '인식된 선수가 없어요'); } }],
      onRender: (b) => { const area=$('#ro-tx',b), file=$('#ro-file',b);area.oninput=e=>{txt=e.target.value;};file.onchange=async()=>{const f=file.files?.[0];if(!f)return;try{if(f.size>800000)throw Error('명단 파일은 800KB 이하여야 합니다.');const t=(await f.text()).replace(/^\uFEFF/,'');if(t.length>200000)throw Error('명단 길이는 20만 자 이하여야 합니다.');txt=t;area.value=t;toast('명단을 불러왔습니다. 저장을 눌러 적용하세요.');}catch(e){toast(e.message||'명단 파일 읽기 실패');}finally{file.value='';}}; },
    });
  }

  const FPOS_TIP = {
    C: '수비 부담이 가장 크지만 가치도 가장 높아요. 체력 소모가 커요.',
    SS: '내야의 핵심. 수비와 주력이 중요하고 가치가 높아요.',
    '2B': '수비와 발이 고루 필요한 내야수예요.',
    CF: '넓은 외야를 책임져요. 주력과 수비가 중요해요.',
    '3B': '강한 어깨가 필요한 핫코너예요.',
    RF: '강한 어깨가 필요한 외야수예요.',
    LF: '타격에 집중하기 좋은 외야수예요.',
    '1B': '수비 부담이 적어 타격이 특히 중요해요.',
    DH: '수비 없이 타격만. 대신 방망이로 증명해야 해요.',
  };
  function fposSheet() {
    const S = G();
    const cur = S.fpos;
    sheet({
      title: '포지션 변경', dismiss: true,
      body: `<div class="list">${Object.entries(Game.FPOS).map(([k, v]) => { S.fpos = k; const o = Game.batOVR(); S.fpos = cur; return `<button class="li" data-f="${k}" ${k === cur ? 'disabled' : ''}><div class="tx"><b>${v.name}${k === cur ? ' (지금)' : ''}</b><small>${FPOS_TIP[k]}</small></div><span class="val">타격 종합 ${o}</span></button>`; }).join('')}</div>`,
      buttons: [{ label: '취소', cls: 'sub' }],
      onRender: (b, close) => { b.onclick = (e) => { const x = e.target.closest('[data-f]'); if (!x || x.disabled) return; close(); Game.setFpos(x.dataset.f); toast(`${Game.FPOS[x.dataset.f].name}로 바꿨어요`); render(); }; },
    });
  }

  // ---------- FA 시장 / 포스팅 / 협상 ----------
  function offerTerms(of) {
    const t = Game.teamInfo(of.team);
    const money = of.lg === 'KBO'
      ? `${of.years}년 최대 ${Game.won(of.total + (of.optAmt || 0) * of.years)} · 보장 ${Game.won(of.total)}`
      : `${of.years}년 ${Game.usd((of.aav + (of.optAmt || 0)) * of.years)} · 연 ${Game.usd(of.aav)}${of.optAmt ? ` + 옵션 ${Game.usd(of.optAmt)}` : ''}`;
    return { name: of.lg === 'MLB' ? `${t.name}` : t.name, money, clause: Game.clauseText(of) };
  }
  function faTermsDetail(of){if(of.lg!=='KBO')return '';const c=of.context;return `<div class="kv"><span>계약금</span><b>${Game.won(of.bonus)}</b></div><div class="kv"><span>연봉</span><b>연 ${Game.won((of.total-of.bonus)/of.years)}</b></div><div class="kv"><span>옵션</span><b>${of.optAmt?`연 ${Game.won(of.optAmt)} · WAR 2.5 이상`:'없음'}</b></div>${c?`<div class="kv"><span>포지션 수요 (가상)</span><b>${c.need}/100 · 경쟁 ${c.depth} OVR</b></div><div class="kv"><span>경쟁균형세 여유 (가상)</span><b>${Game.won(c.room)}</b></div><div class="small muted">${c.ret?'원소속팀 잔류 · 보상 없음':c.comp.players?`보상 ${Game.won(c.comp.cash)} + 보호 ${c.comp.protect}인 외 NPC 1명 또는 ${Game.won(c.comp.cashOnly)}`:c.comp.cash?`금전 보상 ${Game.won(c.comp.cash)} · 선수 보상 없음`:'보상 없음'}</div>`:''}`;}
  function chanceWord(p) { return p >= 0.7 ? ['높음', 'good'] : p >= 0.4 ? ['보통', 'warn'] : ['낮음', 'bad']; }
  function offerComparison(offers){return `<details class="card offer-compare"><summary>구단별 계약 비교 (${offers.length}개)</summary><p class="hint">통화별 금액 · 옵션은 달성 시 지급</p><div class="tbl-wrap"><table><tr><th>구단</th><th>기간</th><th>보장</th><th>최대</th><th>연 옵션</th><th>특약</th></tr>${offers.map(o=>{const fmt=o.lg==='KBO'?Game.won:Game.usd,base=o.lg==='KBO'?o.total:o.aav*o.years;return `<tr><td>${esc(offerTerms(o).name)}</td><td>${o.years}년</td><td>${fmt(base)}</td><td>${fmt(base+(o.optAmt||0)*o.years)}</td><td>${fmt(o.optAmt||0)}</td><td>${esc(Game.clauseText(o)||'없음')}</td></tr>`;}).join('')}</table></div></details>`;}
  function market(ev, finish) {
    const S = G();
    const d = ev.data;
    const posting = ev.type === 'posting';
    const modern=!!d.marketV2;
    const intro = modern ? `${d.free?'자유계약선수 시장':'FA 시장'} · ${d.profile.grade}등급 · 경과 ${S.stats.weeks-d.started}주` : posting ? '포스팅에 응찰한 메이저리그 구단들이에요. 조건을 직접 협상할 수 있어요.'
      : S.phase === 'KBO' && S.contract && S.contract.kind === 'annual' ? 'FA 권리 행사를 신청했어요. 조건을 직접 협상해 보세요.' : '계약이 끝나 FA 시장에 나왔어요. 조건을 직접 협상해 보세요.';
    const body = `<p>${esc(intro)}</p>${modern&&d.notice?`<div class="hint">${esc(d.notice)}</div>`:''}<p class="hint" style="margin-top:-4px">${modern?'역제안 후 1주가 지나야 회신을 받을 수 있습니다. 제안에는 유효기간이 있으며, 보류하면 일부 구단이 철회할 수 있습니다.':'구단마다 협상은 3번까지예요. 무리하게 요구하면 관심도가 떨어지고, 협상 테이블을 떠날 수도 있어요.'}</p>${!d.offers.length?'<p>현재 유효한 제안이 없습니다. 개인 훈련을 하며 시장을 확인하세요.</p>':''}
      ${d.offers.length>1?offerComparison(d.offers):''}<div class="offers">${d.offers.map((of, i) => {
        const t = offerTerms(of);
        return `<div class="offer ${of.agreed ? 'ok' : ''}">
          <div class="of-h"><b>${esc(t.name)}</b>${of.lg === 'MLB' ? '<span class="tag">MLB</span>' : of.context?.ret?'<span class="tag">원소속팀</span>':''}${of.agreed ? '<span class="tag good">합의</span>' : ''}</div>
          <div class="of-m">${t.money}</div>${faTermsDetail(of)}${modern?`<div class="small muted">유효기간: ${Math.max(0,of.expires-S.stats.weeks)}주 남음</div>`:''}${t.clause ? `<div class="of-c">${esc(t.clause)}</div>` : ''}
          <div class="gauge">관심${bar(of.interest, 100, of.interest >= 65 ? 'good' : of.interest >= 40 ? 'warn' : 'bad')}<em>${of.interest}</em></div>
          <div class="of-b"><button class="btn sub" data-ng="${i}" ${of.agreed || (of.rounds || 0) >= 3 ? 'disabled' : ''}>${of.agreed ? '합의 완료' : (of.rounds || 0) >= 3 ? '협상 종료' : `협상하기 (${of.rounds || 0}/3)`}</button><button class="btn" data-sg="${i}">계약</button></div>
        </div>`;
      }).join('')}</div>`;
    sheet({
      title: posting ? '포스팅 결과' : 'FA 시장', body,
      buttons: [{ label: posting ? '모두 거절하고 잔류' : '이번 제안은 보류 · 미계약 유지', cls: 'sub', onClick: () => finish('stay') }],
      onRender: (b, close) => {
        b.onclick = (e) => {
          const n = e.target.closest('[data-ng]'); const g = e.target.closest('[data-sg]');
          if (n && !n.disabled) { close(); negoSheet(ev, +n.dataset.ng, finish); }
          if (g) {
            const of = d.offers[+g.dataset.sg]; const t = offerTerms(of);
            close();
            sheet({ title: `${t.name}와 계약할까요?`, body: `<p>${t.money}</p>${faTermsDetail(of)}${t.clause ? `<p class="small muted">${esc(t.clause)}</p>` : ''}`, row: true, buttons: [{ label: '다시 보기', cls: 'sub', onClick: () => market(ev, finish) }, { label: '계약', onClick: () => finish(+g.dataset.sg) }] });
          }
        };
      },
    });
  }
  function negoSheet(ev, i, finish) {
    const off = ev.data.offers[i];
    const kbo = off.lg === 'KBO';
    const dm = { money: 0, years: 0, opt: false, bonus: false, post: false, ntc: false, optout: false };
    const seg = (key, opts) => `<div class="seg ng" data-k="${key}">${opts.map(([v, n]) => `<button data-v="${v}" class="${String(dm[key]) === String(v) ? 'on' : ''}">${n}</button>`).join('')}</div>`;
    const chip = (key, n, tip) => `<button class="chip ng-c" data-c="${key}"><b>${n}</b><small>${tip}</small></button>`;
    const body = `<div class="kv"><span>${esc(offerTerms(off).name)} 관심도</span><b>${off.interest}</b></div>
      <div class="field"><label>금액</label>${seg('money', [[0, '그대로'], [10, '+10%'], [20, '+20%']])}</div>
      <div class="field"><label>계약 기간</label>${seg('years', [[-1, '1년 줄이기'], [0, '그대로'], [1, '1년 늘리기']])}</div>
      <div class="field"><label>계약 구조</label>${seg('opt', [[false, '전액 보장'], [true, '옵션 포함']])}<p class="hint" style="margin:4px 0 0">옵션 포함: 총액이 15% 늘지만 30%는 WAR ${kbo ? '2.5' : '2.0'} 이상일 때만 받아요. 구단이 좋아해요.</p></div>
      ${kbo ? `<div class="field"><label>계약금 비중</label>${seg('bonus', [[false, '기본 35%'], [true, '높게 50%']])}</div>` : ''}
      <div class="field"><label>특약</label><div class="chips ng-chips">${kbo ? chip('post', '메이저리그 진출 허용', '포스팅 자격 충족 시 승인')+chip('optout','옵트아웃','5년 이상 계약, FA 재취득 4시즌 충족 시') : chip('optout', '옵트아웃', '3년 이상 계약, 2년 뒤 FA 선택')}${chip('ntc', '트레이드 거부권', '원치 않는 트레이드 거절')}</div></div>
      <div class="ng-prev" id="ng-prev"></div>`;
    const upd = (b) => {
      const p = Game.negoChance(off, dm);
      const pv = Game.previewDemand(off, dm);
      const t = offerTerms(pv); const [w, cls] = chanceWord(p);
      $('#ng-prev', b).innerHTML = `<div class="small muted">요구 조건</div><div class="ng-terms">${t.money}</div>${faTermsDetail(pv)}${t.clause ? `<div class="of-c">${esc(t.clause)}</div>` : ''}<div class="kv" style="margin-top:6px"><span>받아들일 가능성</span><b class="c-${cls}">${w} (${Math.round(p * 100)}%)</b></div>`;
    };
    sheet({
      title: `협상 ${(off.rounds || 0) + 1}/3`, body, row: true,
      buttons: [{ label: '뒤로', cls: 'sub', onClick: () => market(ev, finish) }, { label: ev.data.marketV2?'역제안 전달 · 다음 주 회신':'제안하기', onClick: () => propose() }],
      onRender: (b) => {
        upd(b);
        b.onclick = (e) => {
          const sb = e.target.closest('.seg.ng button');
          if (sb) { const k = sb.parentNode.dataset.k; const v = sb.dataset.v; dm[k] = v === 'true' ? true : v === 'false' ? false : +v; $$('button', sb.parentNode).forEach((x) => x.classList.toggle('on', x === sb)); upd(b); return; }
          const c = e.target.closest('.ng-c');
          if (c) { const k = c.dataset.c; dm[k] = !dm[k]; c.classList.toggle('on', dm[k]); upd(b); }
        };
      },
    });
    function propose() {
      if(ev.data.marketV2){finish({kind:'counter',team:off.team,dm});return;}
      const r = Game.negotiate(off, dm);
      if (r.res==='walk') Game.actualNews(`${G().name}, 한 구단과 계약 협의 종료`, '해당 구단의 제안이 철회됐다. 다른 제안의 협의 가능성은 남아 있다.', 'contract');
      const S = G();
      const name = offerTerms(off).name;
      Game.save();
      if (r.res === 'accept') {
        ev.data.offers[i] = r.offer; Game.save();
        const t = offerTerms(r.offer);
        sheet({ title: '합의!', body: `<p>"좋습니다. 그 조건으로 하죠." ${esc(name)} 단장이 손을 내밀었다.</p><div class="kv"><span>계약 조건</span><b>${t.money}</b></div>${t.clause ? `<p class="small muted">${esc(t.clause)}</p>` : ''}`, row: true, buttons: [{ label: '다른 팀 보기', cls: 'sub', onClick: () => market(ev, finish) }, { label: '바로 계약', onClick: () => finish(i) }] });
      } else if (r.res === 'counter') {
        const t = offerTerms(r.offer);
        sheet({ title: '역제안', body: `<p>"${esc(r.why)}." ${esc(name)} 쪽에서 수정안을 내밀었다.</p><div class="kv"><span>수정안</span><b>${t.money}</b></div>${t.clause ? `<p class="small muted">${esc(t.clause)}</p>` : ''}`, row: true, buttons: [{ label: '거절', cls: 'sub', onClick: () => market(ev, finish) }, { label: '수정안 수락', onClick: () => { ev.data.offers[i] = r.offer; Game.save(); market(ev, finish); } }] });
      } else if (r.res === 'walk') {
        ev.data.offers.splice(i, 1);
        // 제안이 모두 철회되면 미계약 또는 포스팅 철회를 선택한다.
        Game.save();
        sheet({ title: '협상 결렬', body: `<p>${esc(name)}이(가) 협상 테이블을 떠났다. "다른 선수를 알아보겠습니다."</p>`, buttons: [{ label: '돌아가기', onClick: () => market(ev, finish) }] });
      } else {
        sheet({ title: '거절', body: `<p>"그 조건은 어렵습니다." 관심도가 ${off.interest}(으)로 떨어졌어요.</p>`, buttons: [{ label: '돌아가기', onClick: () => market(ev, finish) }] });
      }
      void S;
    }
  }
  function requestSheet(kind) {
    const S = G();
    if (kind === 'trade') {
      sheet({ title: '트레이드 요청', body: `<p>구단에 공식적으로 트레이드를 요청할까요?</p><p class="hint">요청만으로 감독 신뢰가 18 떨어져요. 1~2주 뒤 구단이 후보 팀을 가져오면 직접 고를 수 있고, 성사되지 않으면 신뢰가 더 떨어져요. 벤치 멤버이거나 신뢰가 낮을수록 잘 받아들여져요.</p>`, row: true, buttons: [{ label: '취소', cls: 'sub' }, { label: '요청하기', cls: 'danger', onClick: () => { const t = Game.requestTrade(); sheet({ title: '요청 완료', body: `<p class="pre">${esc(t)}</p>`, buttons: [{ label: '확인', onClick: render }] }); } }] });
    } else {
      const clause = S.contract && S.contract.post;
      sheet({ title: '포스팅 요청', body: `<p>메이저리그 진출을 위해 구단에 포스팅을 요청할까요?</p><p class="hint">${clause ? '계약서에 메이저리그 진출 허용 조항이 있어서 바로 승인돼요.' : '감독 신뢰와 인기가 높을수록 허락받기 쉬워요. 거절당하면 신뢰 -12, 멘탈 -6이고 내년에 다시 할 수 있어요.'} 승인되면 시즌이 끝난 뒤 응찰한 구단과 직접 협상해요.</p>`, row: true, buttons: [{ label: '취소', cls: 'sub' }, { label: '요청하기', onClick: () => { const r = Game.requestPosting(); sheet({ title: r.ok ? '포스팅 승인!' : '포스팅 거절', body: `<p class="pre">${esc(r.text)}</p>`, buttons: [{ label: '확인', onClick: render }] }); } }] });
    }
  }

  // ---------- 시작 / 생성 ----------
  function intro() {
    const s = $('#screen');
    s.className = ''; s.onclick = null;
    window.scrollTo(0,0);
    const has = Game.hasSave();
    s.innerHTML = `<main class="intro" aria-label="커리어 하이 시작 화면">
      <div class="intro-brand"><img class="career-high-logo" src="icon-512.png?v=2.9.1" alt="" width="64" height="64"><div><b>CAREER HIGH</b><small>BASEBALL CAREER SIMULATION</small></div></div>
      <div class="intro-hero"><div class="intro-eyebrow"><span></span> THE PLAYER'S JOURNEY</div>
        <h1>CAREER<br>HIGH<span>.</span></h1><div class="intro-korean">커리어 하이</div>
        <p>고교 야구의 첫 경기부터<br>프로 무대의 마지막 시즌까지.</p>
        <svg class="intro-field" viewBox="0 0 200 200" fill="none" aria-hidden="true"><path d="M100 14 186 100 100 186 14 100Z M100 44 156 100 100 156 44 100Z M100 186 100 100 M14 100 100 100 186 100" stroke="currentColor" stroke-width="1"/><circle cx="100" cy="100" r="15" stroke="currentColor"/><path d="M100 8 106 14 100 20 94 14Z M180 100 186 94 192 100 186 106Z M100 180 106 186 100 192 94 186Z M8 100 14 94 20 100 14 106Z" fill="currentColor"/></svg>
      </div>
      <div class="menu">${has ? '<button class="btn full" id="go-cont"><span>이어하기</span><span aria-hidden="true">→</span></button>' : ''}<button class="btn full ${has ? 'sub' : ''}" id="go-new"><span>새로 시작하기</span><span aria-hidden="true">→</span></button><div class="intro-tools"><button class="btn full sub" id="go-restore">저장 데이터 불러오기</button><button class="btn full sub" id="go-roster">실제 선수 명단 등록</button></div></div>
      <footer class="intro-footer"><span>BASEBALL / CAREER MODE</span><span>V4.0.3</span></footer></main>`;
    $('#go-roster').onclick=rosterSheet;
    $('#go-restore').onclick=restoreSheet;
    if(has)$('#go-cont').onclick=slotsSheet;
    $('#go-new').onclick=()=>{const free=Game.slotList().find(v=>!v.occupied);if(free)enterSlot(free.i);else slotsSheet();};

  }
  function create() {
    const st = { difficulty:'normal', pos: 'B', hand: 'RR', fpos: 'SS', school: 0, talent: Game.rollTalent() };
    const s = $('#screen');
    s.className = 'screen bare'; s.onclick = null;
    window.scrollTo(0,0);
    s.innerHTML = `<div class="hdr"><div><h1>선수 만들기</h1><small>구단 및 선수 명칭 선택 · 가상 시뮬레이션</small><div class="date">2027년 3월, 고등학교 1학년</div></div></div>
      <div class="card" style="display:flex;flex-direction:column;gap:14px">
        <div class="field"><label>커리어 난이도</label><div class="difficulty-grid" id="cr-difficulty">${Object.entries(Game.DIFFICULTIES).map(([k,v])=>`<button type="button" class="difficulty-option ${k==='normal'?'on':''}" data-v="${k}" aria-pressed="${k==='normal'}"><b>${v.name}</b><small>${{story:'성장과 이야기 중심',normal:'기존 균형 유지',realism:'치열한 주전 경쟁',hardcore:'프로 생존에 도전'}[k]}</small></button>`).join('')}</div><p class="hint" id="cr-difficulty-info"></p><small class="muted">커리어 시작 후 변경할 수 없습니다.</small></div><div class="field"><label for="cr-name">이름</label><div class="row"><input id="cr-name" maxlength="8" placeholder="선수 이름"><input id="cr-num" type="number" min="0" max="99" value="17" style="width:84px;text-align:center" aria-label="등번호"></div></div>
        <div class="field"><label>포지션</label><div class="seg" id="cr-pos"><button data-v="B" class="on">타자</button><button data-v="P">투수</button><button data-v="TW">이도류</button></div></div>
        <div class="field" id="cr-fpos-wrap"><label>수비 포지션</label><div class="chips" id="cr-fpos">${Object.entries(Game.FPOS).map(([k, v]) => `<button class="chip ${k === 'SS' ? 'on' : ''}" data-v="${k}">${v.name}</button>`).join('')}</div><small class="muted" id="cr-fpos-tip"></small></div>
        <div class="field"><label>투타</label><div class="seg" id="cr-hand"><button data-v="RR" class="on">우투우타</button><button data-v="RL">우투좌타</button><button data-v="LL">좌투좌타</button><button data-v="RS">우투양타</button></div></div>
        ${nameSettingsHTML()}<div class="field"><label for="cr-school">고등학교</label><select id="cr-school">${SCHOOLS.map((sc, i) => `<option value="${i}">${sc.name} (${sc.region}) 전력 ${'★'.repeat(Math.max(1, Math.round((sc.str - 58) / 4)))}</option>`).join('')}</select></div>
      </div>
      <div class="card"><div class="card-t"><h3>타고난 재능</h3><button class="mini sub" id="cr-roll">다시 뽑기 (5)</button></div><div id="cr-talent"></div></div>
      <button class="btn full" id="cr-go">야구부 입부하기</button>
      <button class="btn full sub" id="cr-back">뒤로</button>`;
    bindNameSettings(s,()=>{const el=$('#cr-school',s);el.innerHTML=SCHOOLS.map((sc,i)=>`<option value="${i}">${esc(sc.name)} (${esc(sc.region)}) 전력 ${'★'.repeat(Math.max(1,Math.round((sc.str-58)/4)))}</option>`).join('');el.value=st.school;});
    const draw = () => {
      const d=Game.DIFFICULTIES[st.difficulty];
      $$('#cr-difficulty button',s).forEach(b=>{b.classList.toggle('on',b.dataset.v===st.difficulty);b.setAttribute('aria-pressed',String(b.dataset.v===st.difficulty));});
      $('#cr-difficulty-info',s).textContent=`성장 ${Math.round(d.growth*100)}% · 경쟁 기준 ${d.competition>0?'+':''}${d.competition}점 · 훈련 과부하 부상 확률 ${Math.round(d.injury*100)}% · 경기력 ${+(d.performance*100).toFixed(1)}% · FA 제안 기준 ${Math.round(d.market*100)}%`;
      const pitcherOnly = st.pos === 'P';
      $('#cr-fpos-wrap', s).hidden = false;
      $$('#cr-fpos button', s).forEach((b) => {
        b.disabled = pitcherOnly;
        b.classList.toggle('on', !pitcherOnly && b.dataset.v === st.fpos);
        b.style.opacity = pitcherOnly ? '0.45' : '';
        b.setAttribute('aria-pressed', String(!pitcherOnly && b.dataset.v === st.fpos));
      });
      $('#cr-fpos-tip', s).textContent = pitcherOnly ? '투수는 수비 포지션을 선택하지 않습니다.' : FPOS_TIP[st.fpos];
      $$('#cr-pos button,#cr-hand button', s).forEach(b => b.setAttribute('aria-pressed', String(b.classList.contains('on'))));
      const t = st.talent, b = t.bat, p = t.pit;
      const pot = Math.max(1, Math.min(5, Math.round((t.pot - 50) / 9)));
      const cells = [];
      if (st.pos !== 'P') cells.push(['컨택', b.con], ['파워', b.pow], ['선구안', b.eye], ['주력', b.spd], ['수비', b.def], ['송구', b.arm]);
      if (st.pos !== 'B') cells.push(['구속', Math.round(p.vel) + 'km'], ['제구', p.ctl], ['구위', p.stf]);
      $('#cr-talent', s).innerHTML = `<div class="kv"><span>잠재력</span><b class="stars">${starStr(pot)}</b></div><div class="talent">${cells.map(([k, v]) => `<div>${k}<b>${typeof v === 'number' ? Math.round(v) : v}</b></div>`).join('')}</div><p class="hint">잠재력이 높을수록 더 높이 성장해요.</p>`;
    };
    const seg = (id, key) => { $(id, s).onclick = (e) => { const b = e.target.closest('button'); if (!b) return; $$(id + ' button', s).forEach((x) => x.classList.toggle('on', x === b)); st[key] = b.dataset.v; draw(); }; };
    seg('#cr-difficulty','difficulty'); seg('#cr-pos', 'pos'); seg('#cr-hand', 'hand');
    $('#cr-fpos', s).onclick = (e) => { const b = e.target.closest('button'); if (!b || b.disabled || st.pos === 'P') return; $$('#cr-fpos button', s).forEach((x) => x.classList.toggle('on', x === b)); st.fpos = b.dataset.v; draw(); };
    $('#cr-school', s).onchange = (e) => (st.school = +e.target.value);
    let rolls = 5;
    $('#cr-roll', s).onclick = (e) => { if (rolls <= 0) return; rolls--; st.talent = Game.rollTalent(); draw(); e.currentTarget.textContent = rolls ? `다시 뽑기 (${rolls})` : '기회 소진'; e.currentTarget.disabled = !rolls; };
    $('#cr-back', s).onclick = intro;
    $('#cr-go', s).onclick = () => {
      const name = $('#cr-name', s).value.trim();
      if (!name) { toast('이름을 입력해 주세요'); $('#cr-name', s).focus(); return; }
      Game.newGame({ difficulty:st.difficulty, name, num: Math.max(0, Math.min(99, +$('#cr-num', s).value || 17)), pos: st.pos, fpos: st.pos === 'P' ? 'RF' : st.fpos, throws: st.hand[0], bats: st.hand[1], look: { skin: '#f0c8a8', hair: '#1e1612' }, school: st.school, talent: st.talent });
      view.tab = 'home'; render(); window.scrollTo(0,0); processPending();
    };
    draw();
  }

  // ---------- 엔딩 ----------
  function endingRecap(e){const m=e.metrics, moments=Game.careerLife().album.slice().reverse(), kinds=['school','draft','debut','national','trophy','comeback','contract','family','retire'];const highlights=kinds.map(k=>moments.find(x=>x.kind===k)).filter(Boolean).sort((a,b)=>moments.indexOf(a)-moments.indexOf(b));return `<section class="card ending-hero"><div class="ending-cover">${momentImage(e.image)}<div class="ending-label">CAREER COMPLETE · ${esc(Game.DIFFICULTIES[m.difficulty].name)}</div></div><div class="ending-copy"><small>대표 엔딩 · ${e.age}세 / ${e.year}년</small><h2>${esc(e.title)}</h2><p>${esc(e.description)}</p></div><div class="ending-kpis"><div><small>통산 WAR</small><b>${m.war.toFixed(1)}</b></div><div><small>최상위 리그</small><b>${m.seasons}시즌</b></div><div><small>프로 우승</small><b>${m.titles}회</b></div></div></section><section class="card ending-achievements"><div class="card-t"><h3>나의 커리어 업적</h3><small>${e.badges.length}개</small></div><div class="ending-badges">${e.badges.map(b=>`<span>${esc(b)}</span>`).join('')||'<p class="hint">아직 달성한 특별 업적이 없습니다.</p>'}</div><p class="hint">대표 엔딩은 하나지만 충족한 업적은 모두 표시됩니다.</p></section><section class="card"><div class="card-t"><h3>그라운드 밖의 나</h3><small>은퇴 시점</small></div><div class="kv"><span>슈퍼스타그램 팔로워</span><b>${m.posts?snsNumber(m.followers):'미활동'}</b></div><div class="kv"><span>팬 호감도</span><b>${m.posts?m.approval+'/100':'미활동'}</b></div><div class="kv"><span>게시물</span><b>${m.posts}개</b></div><div class="kv"><span>완결된 인연</span><b>${m.completed}종</b></div><div class="kv"><span>가장 오래 뛴 구단</span><b>${m.clubYears}시즌</b></div></section><section class="card"><div class="card-t"><h3>시간을 되돌아보며</h3><small>보존된 주요 순간</small></div><div class="ending-timeline">${highlights.map(x=>`<article>${momentImage(x.kind)}<div><small>${esc(x.date)} · ${x.age}세</small><b>${esc(x.text)}</b></div></article>`).join('')||'<p class="hint">보존된 순간이 없습니다.</p>'}</div></section>`;}
  function afterDashboard(){
    const a=Game.afterInfo(), e=Game.endingInfo(), s=$('#screen'); if(!a)return ending();clearSheets();applyTeam();s.className='screen bare';s.onclick=null;
    const names=Game.AFTER_JOBS,acts=Game.AFTER_ACTIONS, money=Game.won, last=a.history.at(-1), club=k=>['coach','manager','ambassador'].includes(k), teamName=k=>k?Game.teamInfo(k).name:'—';
    s.innerHTML=`<div class="hdr"><div><h1>두 번째 커리어</h1><div class="date">${a.year}년 · ${a.season}분기 · ${a.age}세</div></div><button class="btn sub" id="after-return">선수 기록</button></div><section class="card after-hero"><small>AFTER THE GAME · ${esc(Game.DIFFICULTIES[e.metrics.difficulty].name)}</small><h2>${esc(names[a.job][0])}</h2><p>${esc(e.title)}${a.team?' · '+esc(teamName(a.team)):''}</p><div class="after-money"><small>현재 현금 자산</small><b>${money(a.cash)}</b></div>${a.cash<0?'<p class="hint">현금 부족 · 부채 상태입니다. 소득을 확보하세요.</p>':''}</section><section class="card"><div class="card-t"><h3>나의 현재 상태</h3><small>은퇴 후 ${a.quarter}분기</small></div><div class="after-meters">${[['평판',a.reputation],['인맥',a.network],['전문 역량',a.skill],['체력',a.energy],['생활 만족',a.family]].map(([k,v])=>`<div><span>${k}</span><meter min="0" max="100" value="${v}"></meter><b>${Math.round(v)}</b></div>`).join('')}</div><div class="kv"><span>슈퍼스타그램 팔로워 (은퇴 이후)</span><b>${snsNumber(a.followers)}</b></div></section>${last?`<section class="card"><div class="card-t"><h3>지난 분기 결과</h3></div><p>${esc(last.note)}</p><div class="kv"><span>수입</span><b>${money(last.income)}</b></div><div class="kv"><span>지출</span><b>${money(last.expense)}</b></div><div class="kv"><span>순현금 변화</span><b>${money(last.income-last.expense)}</b></div></section>`:''}${a.finished?'<section class="card"><h3>두 번째 커리어 완료</h3><p>은퇴 후의 시간까지 모두 기록했습니다.</p></section>':`<section class="card"><div class="card-t"><h3>다음 분기 계획</h3><small>3개월 진행</small></div><div class="after-jobs">${a.offers.map(o=>`<label class="after-job ${o.reason?'locked':''}"><input type="radio" name="after-job" value="${o.key}" ${o.reason?'disabled':''} ${o.key===a.job&&!o.reason?'checked':''}><span><b>${esc(o.name)}</b><small>${o.reason?esc(o.reason):`${o.key==='business'||o.key==='academy'?'운영 수익 변동':'예상 분기 보수 '+money(o.salary)}${o.cost?' · 초기 비용 '+money(o.cost):''}`}</small></span></label>`).join('')}</div><div class="field" id="after-team-field" hidden><label for="after-team">소속 구단 (가상 제안)</label><select id="after-team">${KBO_TEAMS.map(t=>`<option value="${esc(t.id)}" ${(a.team||G().team)===t.id?'selected':''}>${esc(t.name)}</option>`).join('')}</select></div><div class="field"><label for="after-act">이번 분기 활동</label><select id="after-act">${Object.entries(acts).map(([k,v])=>`<option value="${k}">${esc(v)}</option>`).join('')}</select></div><p class="hint">직업 변경은 분기 단위입니다. 생활비와 창업 비용은 현금에서 차감되며 수익은 확정되지 않습니다.</p><button class="btn full" id="after-next">다음 분기 진행</button></section>`}<section class="card"><div class="card-t"><h3>두 번째 커리어 기록</h3><small>${a.history.length}분기</small></div>${a.history.slice().reverse().map(h=>`<details><summary>${e.year+Math.floor((h.q-1)/4)}년 ${(h.q-1)%4+1}분기 · ${esc(names[h.job][0])}</summary><p>${esc(acts[h.action])} · ${esc(h.note)}</p><div class="kv"><span>순현금 변화</span><b>${money(h.income-h.expense)}</b></div><div class="kv"><span>잔액</span><b>${money(h.cash)}</b></div></details>`).join('')||'<p class="hint">첫 분기를 선택하면 기록이 시작됩니다.</p>'}</section><button class="btn sub full" id="after-backup">커리어 백업</button><button class="btn full" id="after-slots">커리어 관리</button>`;
    $('#after-return').onclick=ending;$('#after-backup').onclick=()=>downloadJson(Game.slotBackup(Game.slotList().find(v=>v.active)?.i??0),'career-high-after.json');$('#after-slots').onclick=()=>{if(Game.save())slotsSheet();else toast('저장 실패');};
    if(!a.finished){const selected=()=>s.querySelector('input[name="after-job"]:checked')?.value;const refresh=()=>{const k=selected();$('#after-team-field').hidden=!club(k);$('#after-team').disabled=k===a.job&&!!a.team;if(k===a.job&&a.team)$('#after-team').value=a.team;};s.querySelectorAll('input[name="after-job"]').forEach(x=>x.onchange=refresh);if(!selected()){const first=s.querySelector('input[name="after-job"]:not(:disabled)');if(first)first.checked=true;}refresh();$('#after-next').onclick=()=>{const k=selected(),r=Game.afterAdvance(k,$('#after-act').value,club(k)?$('#after-team').value:null);if(!r.ok)return toast(r.error);afterDashboard();window.scrollTo(0,0);};}window.scrollTo(0,0);
  }

  function ending() {
    const S = G();
    clearSheets();
    applyTeam();
    const t = Game.careerTotals(), e=Game.endingInfo();
    const h = S.spouse ? HEROINES.find((x) => x.id === S.spouse) : null;
    const s = $('#screen');
    s.className = 'screen bare'; s.onclick = null;
    s.innerHTML = `<div class="hdr"><div><div class="avatar">${photo('player')}</div><h1>${esc(S.name)}의 야구 인생</h1><div class="date">${S.age}세 은퇴 · ${Game.dateStr()}</div></div></div>
      <section class="card after-entry"><small>AFTER THE GAME</small><h3>야구가 끝나도 삶은 계속됩니다.</h3><p>지도자, 해설위원, 사업가 또는 가족과 함께하는 새로운 삶.</p><button class="btn full" id="end-after">${G().afterV1?'은퇴 이후 이어하기':'두 번째 커리어 시작'}</button></section>${endingRecap(e)}
      <div class="card"><div class="card-t"><h3>프로 통산</h3><small>${t.seasons}시즌</small></div><p class="muted small">신규 기록은 1군·MLB 기준 · 이전 기록은 그대로 유지</p><p class="pre" style="margin:0">${Game.seasonSummary(t)}</p><div class="kv" style="margin-top:6px"><span>통산 WAR</span><b>${t.war}</b></div></div>
      <div class="card"><div class="card-t"><h3>영광의 순간</h3></div>${S.trophies.length || S.awards.length ? `<div class="list">${[...S.trophies, ...S.awards].map((x) => `<div class="li"><div class="tx"><b style="font-weight:500">${esc(x)}</b></div></div>`).join('')}</div>` : '<p class="muted">기록보다 기억에 남는 선수였어요.</p>'}</div>
      <div class="card"><div class="card-t"><h3>인생</h3></div>
        <div class="kv"><span>모은 돈</span><b>${Game.won(S.money)}</b></div><div class="kv"><span>집</span><b>${HOUSES.find((x) => x.id === S.house).name}</b></div>
        <div class="kv"><span>차</span><b>${S.car ? CARS.find((x) => x.id === S.car).name : '-'}</b></div><div class="kv"><span>배우자</span><b>${h ? h.name : '-'}</b></div></div>
      ${careerGraph()}${storyCard()}${albumCard()}<div class="card"><div class="card-t"><h3>슈퍼스타그램 · 팬들과의 추억</h3><small>${Game.snsInfo().nextId-1}개 게시물</small></div><button class="btn sub" id="end-sns">SNS 기록 돌아보기</button></div><button class="btn sub full" id="end-backup">이 커리어 백업</button><button class="btn full" id="end-new">커리어 관리 / 새 선수</button>`;
    $('#end-after').onclick=afterDashboard;
    $('#end-sns').onclick=()=>sheet({title:'슈퍼스타그램 · 커리어 회고',body:`<p class="hint">팔로워 ${snsNumber(Game.snsInfo().followers)} · 팬 호감도 ${Game.snsInfo().approval}</p>${Game.snsInfo().posts.map(p=>snsPostCard(p,true)).join('')||'<p class="hint">남긴 게시물이 없습니다.</p>'}`,buttons:[{label:'확인'}]});
    $('#end-backup').onclick=()=>downloadJson(Game.slotBackup(Game.slotList().find(v=>v.active)?.i??0),'career-high-retired.json');
    $('#end-new').onclick = () => { if(Game.save())slotsSheet();else toast('저장 실패 · 백업을 권장합니다.'); };
    window.scrollTo(0,0);
  }

  return { render, processPending, sheet, toast, view };
})();

window.addEventListener('load', () => UI.render());
