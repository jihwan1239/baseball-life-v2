// ===== 커리어 시뮬레이션 엔진 =====

const Game = (() => {
  const SAVE_KEY = 'baseballLife.save.v1';
  const SLOT_KEY='careerHigh.slots.v1', SLOT_COUNT=5;
  let activeSlot=0;
  let S = null;

  // Career-scoped difficulty; legacy numeric diff remains untouched for direct play.
  const DIFFICULTIES=Object.freeze({
    story:Object.freeze({name:'스토리',growth:1.25,competition:-4,draft:4,injury:.70,market:1.15,performance:1.025}),
    normal:Object.freeze({name:'노멀',growth:1,competition:0,draft:0,injury:1,market:1,performance:1}),
    realism:Object.freeze({name:'리얼리즘',growth:.85,competition:3,draft:-3,injury:1.15,market:.90,performance:.955}),
    hardcore:Object.freeze({name:'하드코어',growth:.70,competition:6,draft:-6,injury:1.30,market:.80,performance:.91})
  });
  const difficulty=()=>DIFFICULTIES[S?.settings?.careerDifficulty]||DIFFICULTIES.normal;
  // ---------- 유틸 ----------
  const rnd = (a, b) => a + Math.random() * (b - a);
  const ri = (a, b) => Math.floor(rnd(a, b + 1));
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const chance = (p) => Math.random() < p;
  function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  function won(n) {
    const neg = n < 0; n = Math.abs(Math.round(n));
    const eok = Math.floor(n / 1e8), man = Math.floor((n % 1e8) / 1e4);
    let s = '';
    if (eok) s += eok.toLocaleString() + '억';
    if (man) s += (s ? ' ' : '') + man.toLocaleString() + '만';
    if (!s) s = n.toLocaleString();
    return (neg ? '-' : '') + s + '원';
  }
  function usd(n) {
    if (n >= 1e6) return '$' + (n / 1e6).toFixed(n >= 1e7 ? 0 : 1) + 'M';
    if (n >= 1e3) return '$' + Math.round(n / 1e3) + 'K';
    return '$' + Math.round(n);
  }
  function grade(v) {
    if (v >= 90) return 'S'; if (v >= 80) return 'A'; if (v >= 70) return 'B'; if (v >= 60) return 'C';
    if (v >= 50) return 'D'; if (v >= 40) return 'E'; if (v >= 30) return 'F'; return 'G';
  }
  const LEVEL_LABEL = { HS: '고교', UNI: '대학', INDY: '독립리그', KBO1: '1군', KBO2: '퓨처스(2군)', RK: '루키리그', A: '싱글A', 'A+': '하이싱글A', AA: '더블A', AAA: '트리플A', MLB: '메이저리그' };
  const MILB_LADDER = ['RK', 'A', 'A+', 'AA', 'AAA', 'MLB'];
  const MILB_UP = { RK: 47, A: 51, 'A+': 55, AA: 59, AAA: 64 };
  const LEVEL_L = { INDY: 45, KBO1: 60, KBO2: 48, RK: 41, A: 46, 'A+': 50, AA: 55, AAA: 60, MLB: 67 };
  const POS_LABEL = { B: '타자', P: '투수', TW: '이도류' };

  const SEASON = {
    KBO: { reg: [11, 34], camp: [4, 7], post: [35, 37], end: 38, awards: 39, fa: 41, retire: 42, nego: 1, keys: [11, 15, 19, 23, 27, 31, 34], allstar: 27 },
    INDY: { reg: [14, 35], camp: [8, 10], post: [99, 99], end: 37, awards: -1, fa: -1, retire: 39, nego: -1, keys: [], allstar: -1 },
    MLB: { reg: [12, 38], camp: [6, 10], post: [39, 42], end: 43, awards: 44, fa: 45, retire: 46, nego: 2, keys: [12, 16, 20, 24, 29, 33, 38], allstar: 28 },
  };
  const HS_CAL = {
    9: { t: 'league' }, 10: { t: 'league' }, 12: { t: 'league' }, 13: { t: 'league' }, 14: { t: 'league' },
    16: { t: 'tourn', name: '황금사자기', start: true }, 17: { t: 'tourn' }, 18: { t: 'tourn' },
    21: { t: 'league' }, 22: { t: 'league' },
    25: { t: 'tourn', name: '청룡기', start: true }, 26: { t: 'tourn' }, 27: { t: 'tourn' },
    29: { t: 'tourn', name: '봉황대기', start: true }, 30: { t: 'tourn' }, 31: { t: 'tourn' },
    37: { t: 'tourn', name: '전국체전', start: true, short: true },
  };
  const UNI_CAL = {
    9: { t: 'league', nm: 'U-리그' }, 10: { t: 'league', nm: 'U-리그' }, 12: { t: 'league', nm: 'U-리그' }, 13: { t: 'league', nm: 'U-리그' }, 14: { t: 'league', nm: 'U-리그' },
    16: { t: 'tourn', name: '전국대학야구선수권', start: true }, 17: { t: 'tourn' }, 18: { t: 'tourn' },
    21: { t: 'league', nm: 'U-리그' }, 22: { t: 'league', nm: 'U-리그' },
    25: { t: 'tourn', name: 'U-리그 왕중왕전', start: true }, 26: { t: 'tourn' }, 27: { t: 'tourn' },
    29: { t: 'tourn', name: '대통령기 대학야구', start: true }, 30: { t: 'tourn' }, 31: { t: 'tourn' },
    37: { t: 'tourn', name: '전국체전 대학부', start: true, short: true },
  };
  const amateur = () => S.phase === 'HS' || S.phase === 'UNI';
  const amSchool = () => (S.phase === 'UNI' ? UNIVS[S.uni] : SCHOOLS[S.school]);
  const amPool = () => (S.phase === 'UNI' ? UNIVS.filter((u, j) => j !== S.uni) : SCHOOLS.filter((x, j) => j !== S.school));
  const amCal = () => (S.phase === 'UNI' ? UNI_CAL : HS_CAL);
  const draftYear = () => (S.phase === 'HS' && S.grade === 3) || (S.phase === 'UNI' && (S.grade === 2 || S.grade === 4));
  const isRookie = () => S.flags && S.year === S.flags.proYear;
  const ROUNDS = ['1회전', '2회전', '16강', '8강', '4강', '결승'];

  // ---------- 날짜 ----------
  function dateStr(y = S.year, w = S.week) { return `${y}년 ${Math.floor(w / 4) + 1}월 ${(w % 4) + 1}주`; }
  function monthOf(w) { return Math.floor(w / 4) + 1; }

  // ---------- 능력치 ----------
  function velScore(v) { return clamp((v - 118) / 42 * 100, 0, 100); }
  function repScore(p) {
    const lv = Object.entries(p).filter(([k]) => k !== 'FF').map(([, v]) => v).sort((a, b) => b - a);
    const s = (lv[0] || 0) + (lv[1] || 0) * 0.8 + (lv[2] || 0) * 0.5 + (p.FF || 0) * 0.4;
    return clamp(s / 16.5 * 100, 0, 100);
  }
  // 수비 포지션: 수비/송구 비중과 WAR 포지션 보정(600타석 기준)
  const FPOS = {
    C: { name: '포수', def: 0.16, arm: 0.08, spd: 0.04, adj: 1.2 },
    SS: { name: '유격수', def: 0.16, arm: 0.08, spd: 0.12, adj: 0.75 },
    '2B': { name: '2루수', def: 0.13, arm: 0.04, spd: 0.12, adj: 0.3 },
    CF: { name: '중견수', def: 0.13, arm: 0.05, spd: 0.14, adj: 0.25 },
    '3B': { name: '3루수', def: 0.13, arm: 0.08, spd: 0.08, adj: 0.2 },
    RF: { name: '우익수', def: 0.09, arm: 0.07, spd: 0.1, adj: -0.7 },
    LF: { name: '좌익수', def: 0.09, arm: 0.04, spd: 0.1, adj: -0.7 },
    '1B': { name: '1루수', def: 0.06, arm: 0.02, spd: 0.06, adj: -1.0 },
    DH: { name: '지명타자', def: 0, arm: 0, spd: 0.06, adj: -1.5 },
  };
  function fpos() { return FPOS[(S && S.fpos) || 'RF']; }
  function batOVR(b = S.bat, position = S.fpos) {
    const f = FPOS[position] || FPOS.RF;
    const rest = 1 - f.def - f.arm - f.spd;
    return Math.round(b.con * rest * 0.42 + b.pow * rest * 0.37 + b.eye * rest * 0.21 + b.spd * f.spd + b.def * f.def + b.arm * f.arm);
  }
  function pitOVR(p = S.pit) { return Math.round(velScore(p.vel) * 0.3 + p.ctl * 0.27 + p.stf * 0.25 + repScore(p.pitches) * 0.12 + p.sta * 0.06); }
  function ovr() {
    if (S.pos === 'B') return batOVR();
    if (S.pos === 'P') return pitOVR();
    return Math.max(batOVR(), pitOVR());
  }
  function perfMult() {
    let m = 1 - Math.max(0, S.fat - 55) / 220;
    m *= 0.96 + S.mental / 1250;
    const q=strategyState();
    return m * difficulty().performance * clamp(1+(q.prep-6)*.004+q.form*.004-Math.max(0,q.strain-25)*.0016,.86,1.065);
  }
  function effBat() {
    const m = perfMult(), b = S.bat;
    return { con: b.con * m, pow: b.pow * m, eye: b.eye * m, spd: b.spd * m };
  }
  function effPit() {
    const m = perfMult(), p = S.pit;
    return { vel: p.vel - (1 - m) * 12, ctl: p.ctl * m, stf: p.stf * m, sta: p.sta, pitches: p.pitches };
  }
  const isBatter = () => S.pos !== 'P';
  const isPitcher = () => S.pos !== 'B';

  // ---------- 타석 모델 ----------
  function resolvePA(pBB, pK, pHR, pHit, pow, spd) {
    const r = Math.random();
    if (r < pBB) return 'BB';
    if (r < pBB + pK) return 'K';
    if (r < pBB + pK + pHR) return 'HR';
    if (Math.random() < pHit) {
      const t = Math.random();
      const p3 = clamp(0.02 + (spd - 50) * 0.0008, 0.005, 0.06);
      const p2 = clamp(0.2 + (pow - 50) * 0.002, 0.1, 0.32);
      if (t < p3) return '3B';
      if (t < p3 + p2) return '2B';
      return '1B';
    }
    return 'OUT';
  }
  function batPA(b, L) {
    const pBB = clamp(0.085 + (b.eye - L) * 0.0012, 0.025, 0.2);
    const pK = clamp(0.2 - (b.con - L) * 0.0025, 0.05, 0.42);
    const pHR = clamp(0.027 + (b.pow - L) * 0.0011, 0.002, 0.095);
    const pHit = clamp(0.3 + (b.con - L) * 0.0018 + (b.spd - 50) * 0.0006, 0.19, 0.43);
    return resolvePA(pBB, pK, pHR, pHit, b.pow, b.spd);
  }
  function pitPA(p, L) {
    const vs = velScore(p.vel), rep = repScore(p.pitches);
    const qK = vs * 0.45 + p.stf * 0.3 + rep * 0.25;
    const qHR = p.stf * 0.55 + p.ctl * 0.25 + vs * 0.2;
    const qH = p.stf * 0.4 + p.ctl * 0.3 + vs * 0.3;
    const pBB = clamp(0.085 + (L - p.ctl) * 0.0012, 0.025, 0.2);
    const pK = clamp(0.2 + (qK - L) * 0.0028, 0.05, 0.42);
    const pHR = clamp(0.027 + (L - qHR) * 0.00085, 0.005, 0.08);
    const pHit = clamp(0.3 + (L - qH) * 0.0012, 0.19, 0.42);
    return resolvePA(pBB, pK, pHR, pHit, L, 50);
  }
  const genericBat = (L) => ({ con: L, pow: L, eye: L, spd: 50 });

  // 주자 진루
  function advance(b, res, outs) {
    let r = 0, o = 0; const n = [0, 0, 0];
    if (res === 'BB') {
      if (b[0] && b[1] && b[2]) r++;
      n[0] = 1; n[1] = b[0] ? 1 : b[1]; n[2] = (b[0] && b[1]) ? 1 : b[2];
    } else if (res === '1B') {
      if (b[2]) r++;
      if (b[1]) { if (chance(0.6)) r++; else n[2] = 1; }
      if (b[0]) { if (!n[2] && chance(0.3)) n[2] = 1; else n[1] = 1; }
      n[0] = 1;
    } else if (res === '2B') {
      r += b[2] + b[1];
      if (b[0]) { if (chance(0.45)) r++; else n[2] = 1; }
      n[1] = 1;
    } else if (res === '3B') { r += b[0] + b[1] + b[2]; n[2] = 1; }
    else if (res === 'HR') { r += b[0] + b[1] + b[2] + 1; }
    else if (res === 'K') { o = 1; n[0] = b[0]; n[1] = b[1]; n[2] = b[2]; }
    else {
      o = 1;
      n[0] = b[0]; n[1] = b[1]; n[2] = b[2];
      if (outs < 2) {
        if (b[0] && chance(0.28)) { o = 2; n[0] = 0; }
        if (outs + o < 3) {
          if (b[2] && chance(0.38)) { r++; n[2] = 0; }
          if (b[1] && !n[2] && chance(0.4)) { n[2] = 1; n[1] = 0; }
        }
      }
    }
    return { b: n, r, o };
  }
  function simHalf(off, pit) {
    let o = 0, r = 0, b = [0, 0, 0], guard = 0;
    while (o < 3 && guard++ < 30) {
      const res = batPA(genericBat(off), pit);
      const a = advance(b, res, o); b = a.b; r += a.r; o += a.o;
    }
    return r;
  }
  // ---------- 시즌 차트 기록 ----------
  const PKEYS = Object.keys(PITCHES);
  function newChart() {
    if (S.chart && (S.chart.spray.length || S.chart.pitches.length)) S.chartPrev = Object.assign({}, S.chart);
    S.chart = { year: S.year, lv: [], spray: [], pitches: [] };
  }
  function recOK() {
    if (!S || !S.chart || (S.wk && (S.wk.postMode || S.wk.exh))) return false;
    const k = amateur() ? S.phase : S.level;
    S.chart.lv = S.chart.lv || [];
    if (k && !S.chart.lv.includes(k)) S.chart.lv.push(k);
    return true;
  }
  function chartLabel(ch) {
    if (!ch) return '';
    if (ch.lv) return `${ch.year} ${ch.lv.map((k) => LEVEL_LABEL[k] || k).join(' · ')}`;
    return ch.label || '';
  }
  function gaussC() { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
  function fenceDist(a) { return 99 + 23 * Math.cos(Math.abs(a) * Math.PI / 90); }
  // 타구: [각도(-45 좌측 ~ 45 우측), 거리(m), 결과(0아웃 1단타 2 2루타 3 3루타 4홈런), 타구질(0땅볼 1라이너 2뜬공 3팝업)]
  function recSpray(o) {
    if (!recOK() || !['1B', '2B', '3B', 'HR', 'OUT'].includes(o)) return;
    const side = S.bats === 'S' ? (chance(0.7) ? 'L' : 'R') : S.bats;
    const pull = side === 'R' ? -1 : 1;
    const bias = pull * (6 + (S.bat.pow - 45) * 0.25);
    const cl = (a) => clamp(a, -44, 44);
    let a, d, r, q;
    if (o === 'HR') { a = cl(bias * 1.4 + gaussC() * 15); d = fenceDist(a) + rnd(2, 24); r = 4; q = 2; }
    else if (o === '3B') { a = (chance(0.5) ? 1 : -1) * rnd(26, 44); d = rnd(95, 112); r = 3; q = 1; }
    else if (o === '2B') { a = (chance(0.6) ? Math.sign(pull) : -Math.sign(pull)) * rnd(12, 43); d = rnd(72, Math.min(102, fenceDist(a) - 4)); r = 2; q = chance(0.6) ? 1 : 2; }
    else if (o === '1B') {
      r = 1;
      if (chance(0.48)) { q = 0; a = cl(bias + gaussC() * 22); d = rnd(36, 52); }
      else { q = 1; a = cl(bias * 0.7 + gaussC() * 24); d = rnd(48, 74); }
    } else {
      r = 0; const t = Math.random();
      if (t < 0.44) { q = 0; a = cl(bias + gaussC() * 20); d = rnd(20, 37); }
      else if (t < 0.8) { q = 2; a = cl(bias * 0.6 + gaussC() * 24); d = rnd(62, Math.min(108, fenceDist(a) - 3)); }
      else if (t < 0.92) { q = 1; a = cl(bias + gaussC() * 22); d = rnd(28, 62); }
      else { q = 3; a = cl(gaussC() * 22); d = rnd(12, 34); }
    }
    S.chart.spray.push([Math.round(a), Math.round(d), r, q]);
    if (S.wk && S.wk.anim) S.wk.anim.spray.push([Math.round(a), Math.round(d), r, q, S.wk.gi || 0]);
    if (S.chart.spray.length > 900) S.chart.spray.shift();
  }
  // 투구: [u*100 (포수 시점 좌우), v*100 (위- 아래+), 구종번호, 결과(0볼 1스트라이크 2인플레이 3삼진 4볼넷)]
  function recPitches(p, res) {
    if (!recOK()) return;
    const n = Math.max(1, Math.round(PITCH_CNT[res] + rnd(-0.9, 0.9)));
    const types = Object.keys(p.pitches);
    const w = types.map((k) => (k === 'FF' ? 3.5 : 0.8 + p.pitches[k] * 0.55));
    const tot = w.reduce((x, y) => x + y, 0);
    const pickType = () => { let r = Math.random() * tot; for (let i = 0; i < types.length; i++) { r -= w[i]; if (r <= 0) return types[i]; } return types[0]; };
    const ctl = p.ctl;
    const pz = clamp(0.33 + ctl * 0.0018, 0.33, 0.52);
    const sig = 0.3 * (1.3 - ctl / 100);
    const hand = S.throws === 'L' ? -1 : 1;
    for (let i = 0; i < n; i++) {
      const last = i === n - 1;
      let t = pickType();
      if (last && res === 'K' && types.length > 1 && chance(0.5)) t = types.filter((k) => k !== 'FF').sort((a, b) => p.pitches[b] - p.pitches[a])[0];
      const brk = !PITCHES[t].fast;
      let code, inZone;
      if (last) {
        if (res === 'BB') { inZone = false; code = 4; }
        else if (res === 'K') { inZone = chance(brk ? 0.45 : 0.7); code = 3; }
        else if (res === 'OUT' || res === '1B' || res === '2B' || res === '3B' || res === 'HR') { inZone = chance(res === 'HR' ? 0.9 : 0.8); code = 2; }
        else { inZone = chance(pz); code = inZone ? 1 : 0; }
      } else { inZone = chance(pz); code = inZone ? 1 : (chance(0.28) ? 1 : 0); }
      let u, v;
      if (inZone) {
        u = (chance(0.5) ? 1 : -1) * Math.pow(Math.random(), 0.65) * 0.95;
        v = (chance(0.5) ? 1 : -1) * Math.pow(Math.random(), 0.65) * 0.95;
      } else {
        const side = Math.floor(Math.random() * 4);
        u = side < 2 ? (side ? 1 : -1) * rnd(1.06, 1.65) : rnd(-1.1, 1.1);
        v = side >= 2 ? (side === 2 ? 1 : -1) * rnd(1.06, 1.6) : rnd(-1.1, 1.1);
      }
      if (brk) v += 0.35 + (t === 'CU' || t === 'FS' ? 0.2 : 0);
      if (t === 'SL' || t === 'SW') u += 0.25 * hand;
      if (t === 'SI' || t === 'CH') u -= 0.2 * hand;
      if (t === 'FF') v -= 0.15;
      u += gaussC() * sig; v += gaussC() * sig;
      if (inZone && code >= 1) { u = clamp(u, -1, 1); v = clamp(v, -1, 1); }
      if (code === 4 || (code === 0)) { if (Math.abs(u) <= 1 && Math.abs(v) <= 1) { if (Math.abs(u) > Math.abs(v)) u = Math.sign(u || 1) * rnd(1.05, 1.4); else v = Math.sign(v || 1) * rnd(1.05, 1.4); } }
      const pt = [Math.round(clamp(u, -1.9, 1.9) * 100), Math.round(clamp(v, -1.9, 1.9) * 100), PKEYS.indexOf(t), code];
      S.chart.pitches.push(pt);
      if (S.wk && S.wk.anim) S.wk.anim.pitches.push(pt.concat(S.wk.gi || 0));
    }
    if (S.chart.pitches.length > 4500) S.chart.pitches.splice(0, S.chart.pitches.length - 4500);
  }
  function simDerby() {
    const p = S.bat.pow;
    let hr = 0, outs = 0;
    while (outs < 10) { if (chance(clamp(0.18 + (p - 50) * 0.012, 0.08, 0.7))) hr++; else outs++; }
    return hr;
  }

  const PITCH_CNT = { K: 4.8, BB: 5.7, HR: 3.1, '1B': 3.4, '2B': 3.4, '3B': 3.4, OUT: 3.3 };
  function simOuting(p, L, limit, fromInning = 1, pitches = 0) {
    const t = { outs: 0, ER: 0, H: 0, BB: 0, SO: 0, HR: 0, pitches };
    let inning = fromInning;
    while (inning <= 9) {
      let o = 0, b = [0, 0, 0], r = 0, guard = 0;
      while (o < 3 && guard++ < 30) {
        const res = pitPA(p, L);
        recPitches(p, res);
        t.pitches += PITCH_CNT[res] + rnd(-0.8, 0.8);
        if (res === 'K') t.SO++; else if (res === 'BB') t.BB++; else if (res !== 'OUT') { t.H++; if (res === 'HR') t.HR++; }
        const a = advance(b, res, o); b = a.b; r += a.r; o += a.o;
        if (t.pitches > limit + 18) break;
      }
      t.outs += Math.min(o, 3); t.ER += r;
      if (o < 3) { t.ER += Math.round((b[0] + b[1] + b[2]) * 0.4); break; }
      inning++;
      if (t.pitches >= limit || (r >= 4 && t.ER >= 5)) break;
    }
    t.lastInning = inning - 1;
    return t;
  }

  // ---------- 상태 ----------
  function blankStats() {
    return { G: 0, PA: 0, AB: 0, H: 0, D: 0, T: 0, HR: 0, RBI: 0, R: 0, BB: 0, SO: 0, SB: 0, PG: 0, GS: 0, OUTS: 0, PH: 0, ER: 0, PBB: 0, PSO: 0, PHR: 0, W: 0, L: 0, SV: 0, HLD: 0 };
  }
  function rollTalent(pos) {
    const pot = Math.round(clamp(62 + gaussR() * 11, 52, 97));
    const base = () => Math.round(rnd(18, 30) + (pot - 60) * 0.15);
    const caps = {};
    ['con', 'pow', 'eye', 'spd', 'def', 'arm', 'ctl', 'stf', 'sta'].forEach((k) => (caps[k] = Math.round(clamp(pot + rnd(-7, 6), 45, 99))));
    caps.vel = Math.round(clamp(138 + (pot - 55) * 0.5 + rnd(-3, 4), 138, 163));
    const breaking = pick(['SL', 'CU', 'CH']);
    return {
      pot, caps,
      bat: { con: base(), pow: base(), eye: base(), spd: Math.round(rnd(30, 55)), def: base(), arm: base() },
      pit: { vel: Math.round(rnd(124, 133) + (pot - 60) * 0.12), ctl: base(), stf: base(), sta: Math.round(rnd(30, 42)), pitches: { FF: 2, [breaking]: 1 } },
    };
  }
  function gaussR() { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
  function hashSeed(str) { let h = 1779033703 ^ str.length; for (let i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19; } h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return Math.abs((h ^ h >>> 16) || 1); }


  // v2.8.0. Game calendar = 48 weeks/year; 18 months = 72 ticks.
  // Fictional military eligibility/selection, not an assertion about real players.
  const MIL_DURATION=72, SPORT_DURATION=136;
  function milClock(year=S.year,week=S.week){return (year-2027)*48+week;}
  function milBlank(legacy=false){return {status:legacy?'done':'unserved',kind:legacy?'legacy':null,start:null,end:null,deferUntil:0,attempts:0,hours:0,medal:null};}
  function militaryState(){return S.militaryV1||(S.militaryV1=milBlank(S.age>=30));}
  function militaryActive(){return militaryState().status==='serving';}
  function militaryLabel(m){return m.status==='serving'?(m.kind==='sangmu'?'상무 복무 중':'육군 현역 복무 중'):m.status==='sports'?'체육요원 복무 중':m.status==='applying'?'상무 선발 심사 중':m.status==='done'?(m.kind==='legacy'?'병역 이력 미상 · 기존 저장 보호':'병역 이행 완료'):'미필';}
  function militaryInfo(){const m=militaryState();return {...m,label:militaryLabel(m),remaining:m.end==null?0:Math.max(0,m.end-milClock()),pressure:m.status==='unserved'?Math.max(0,S.age-23):0,canApply:S.age>=19&&S.age<=27,odds:Math.round(sangmuChance()*100),active:militaryActive()};}
  function sangmuChance(){return clamp(.18+(ovr()-45)*.016+Math.max(0,S.lastWar||0)*.035+(S.level==='KBO1'||S.level==='MLB' ? .12 : 0)-(S.injury ? .18 : 0),.08,.88);}
  function militaryNotice(title,text){S.pending.push({type:'msg',data:{title,icon:'flag',text}});addLog(title+' · '+text);actualNews(`${S.name}, ${title}`,text,'game');}
  function dutyOverlap(m,year){if(!m||!['army','sangmu'].includes(m.kind)||m.start==null||m.end==null)return 0;return Math.max(0,Math.min(m.end,milClock(year+1,0))-Math.max(m.start,milClock(year,0)));}
  function militaryStart(kind){const m=militaryState();if(!['unserved','applying'].includes(m.status))return;Object.assign(m,{status:'serving',kind,start:milClock(),end:milClock()+MIL_DURATION});S.camp=null;S.post=null;S.recent=[];delete S.flags.tradeWait;delete S.flags.postYear;strategyState().form=0;strategyState().prep=0;militaryNotice(kind==='sangmu'?'상무 입대':'현역 입대',`원소속 ${teamInfo(S.team)?.name||'구단'}의 보류 상태로 18개월 복무한다. 공식 1군·MLB 기록과 등록 연차, 구단 급여는 복무 중 발생하지 않는다.`);}
  function militaryOffer(){const m=militaryState();if(!['KBO','MLB','INDY'].includes(S.phase)||S.age<19||m.status!=='unserved'||S.flags.faUnsigned||S.pending.some(e=>['militaryChoice','fa','faDeclare','posting','trade','traded','optout','nego','extensionOffer','sponsorOffer'].includes(e.type)))return;const at=S.phase==='MLB'?47:S.phase==='KBO'?44:41;if(S.age>=28||(S.week===at&&milClock()>=m.deferUntil)){S.pending.push({type:'militaryChoice',data:{forced:S.age>=28,canApply:S.age<=27,odds:Math.round(sangmuChance()*100)}});}}
  function militaryResolve(d,choice){const m=militaryState();if(m.status!=='unserved')return null;if(choice==='apply'&&d.canApply&&S.age<=27){m.status='applying';m.attempts++;m.deferUntil=milClock()+2;return {title:'상무 지원서 제출',text:'2주 후 선발 결과가 발표된다. 경기 실적과 기량, 부상 상태가 심사에 반영된다.'};}if(choice==='defer'&&!d.forced&&S.age<28){m.deferUntil=milClock()+40;S.mental=clamp(S.mental-(S.age>=25?7:2),0,100);return {title:'입대 연기',text:'다음 시즌 병역 계획을 다시 검토한다. 게임에서는 28세부터 연기를 제한한다.'};}militaryStart('army');return null;}
  function militaryTransition(){const m=militaryState(),now=milClock();if(m.status==='applying'&&now>=m.deferUntil){if(chance(sangmuChance()))militaryStart('sangmu');else{m.status='unserved';m.deferUntil=now;militaryNotice('상무 선발 탈락','이번 모집에서 선발되지 못했다. 현역 입대 또는 다음 기회를 선택한다.');S.pending.push({type:'militaryChoice',data:{forced:S.age>=28,canApply:S.age<=27,odds:Math.round(sangmuChance()*100)}});}}
    if(m.status==='serving'&&now>=m.end){m.status='done';S.camp=null;S.recent=[];S.lvlSince=S.stats.weeks;S.trust=clamp(S.trust-(m.kind==='army'?12:4),0,100);if(S.phase==='KBO')S.level='KBO2';if(S.phase==='MLB')S.level='AAA';const q=strategyState();q.form=m.kind==='army'?-7:-2;q.prep=2;q.strain=0;militaryNotice('전역 및 구단 복귀',`${m.kind==='sangmu'?'상무':'현역'} 복무를 마쳤다. 원소속 구단에서 실전 감각과 주전 자리를 다시 확보해야 한다.`);memoryMoment('comeback','군 복무를 마치고 원소속 구단 복귀');}
    if(m.status==='sports'){m.hours=Math.min(544,Math.max(0,now-m.start)*4);if(now>=m.end){m.status='done';militaryNotice('체육요원 복무 완료','34개월 및 게임 내 공익복무 544시간을 마쳤다.');}}
  }
  function militaryWeeklyChecks(){const c=seasonCfg(),w=S.week;
    if(w===c.reg[0]){S.st=blankStats();S.warTrack={year:S.year,lg:league(),st:blankStats(),field:0,approx:false};S.topWeeks=0;S.levelWeeks=0;S.recent=[];S.teamRec={w:0,l:0};S.post=null;newChart();if(S.phase==='KBO'){ensureTeams();for(const t of KBO_TEAMS){const x=S.teams[t.id];x.w=0;x.l=0;x.d=0;}}}
    if(w===c.end&&!S.flags['end'+S.year]){S.flags['end'+S.year]=true;endSeason();}
  }
  function finishMilitaryWeek(W){const m=militaryState();const rep={title:dateStr(),period:period(),anim:W.anim,lines:[],gains:[],games:[],events:[]};
    const elapsed=milClock()-m.start;if(m.kind==='sangmu'&&elapsed>=4){const list=trainingList().filter(t=>t.attr!=='pitch');const t=pick(list);const g=growAttr(t.attr,.40*ageMult());if(g)rep.gains.push(`${ATTR_NAME[t.attr]} +${g}`);if(S.week>=11&&S.week<=34&&elapsed%2===0){const q=strategyState();q.form=clamp(q.form+.4,-10,10);rep.lines.push('상무 퓨처스 실전 훈련 · 공식 개인 1군 기록과 별도');}}
    else if(m.kind==='army'&&elapsed%8===7){const k=isBatter()?pick(['con','eye','pow']):pick(['ctl','stf']);const ob=['ctl','stf'].includes(k)?S.pit:S.bat;ob[k]=Math.max(15,+(ob[k]-.2).toFixed(1));}
    S.fat=clamp(S.fat-5,0,100);if(S.injury)S.injury--;if(S.week%4===3){const h=HOUSES.find(x=>x.id===S.house);const cost=1500000+[0,300000,800000,2000000,5000000,8000000][h.tier]+S.cars.reduce((a,id)=>a+CARS.find(x=>x.id===id).price*.003,0)+staffFee()/12;S.money-=cost;rep.lines.push(`구단 급여 없음 · 생활비 -${won(cost)}`);}
    if(S.phase==='KBO'&&inRegular()){ensureTeams();for(const half of [0,1])for(const [a,b] of roundPairs(kboRound(S.week,half))){const p=1/(1+Math.exp(-(npcPower(a)-npcPower(b)+1.5)/8));for(let i=0;i<3;i++)if(chance(p)){S.teams[a].w++;S.teams[b].l++;}else{S.teams[b].w++;S.teams[a].l++;}}}
    npcTick(W);S.stats.weeks++;advanceWeek(rep);rep.lines.push(`${militaryLabel(m)} · ${Math.max(0,m.end-milClock())}주 남음`);S.wk=null;rep.notices=collectNotices();return rep;
  }
  // NPCs retain their canonical identity and club while serving; no duplicate roster entries.
  function npcDuty(n,lg){if(lg!=='KBO'&&n.nationality!=='KR')return null;if(n.foreign||n.nationality&&n.nationality!=='KR')return null;if(!n.duty){const prior=n.age>=28||n.age>=22&&npcRandom(n.id+'|prior-duty',1,100)<=Math.min(95,(n.age-21)*15);n.duty=milBlank(prior);}return n.duty;}
  function npcMilitaryProgress(L,lg,year=S.year,week=S.week,allowStart=true){const now=milClock(year,week);let changed=false;for(const n of L.players){const m=npcDuty(n,lg);if(!m)continue;
    if(m.status==='serving'&&now>=m.end){m.status='done';n.military=false;n.skill=clamp(n.skill+(m.kind==='sangmu'?2:-2),35,92);npcMoveLog(L,year,'mil-return',n,n.team,n.team,{reason:militaryLabel(m)});changed=true;}
    if(m.status==='sports'){m.hours=Math.min(544,Math.max(0,now-m.start)*4);if(now>=m.end){m.status='done';npcMoveLog(L,year,'mil-sports-done',n,n.team,n.team);}}
    if(allowStart&&m.status==='unserved'&&n.age>=19&&(week===0||week===44)&&now>=m.deferUntil&&(n.age>=28||(n.age>=22&&npcRandom(n.id+'|mil|'+year,1,100)<=Math.min(80,(n.age-21)*12)))){const sangmu=n.age<=27&&npcRandom(n.id+'|sangmu|'+year,1,100)<=clamp(15+(n.skill-45)*2,10,80);Object.assign(m,{status:'serving',kind:sangmu?'sangmu':'army',start:now,end:now+MIL_DURATION,attempts:m.attempts+(sangmu?1:0)});n.military=true;npcMoveLog(L,year,'mil-enter',n,n.team,n.team,{reason:sangmu?'상무 · 18개월':'육군 현역 · 18개월'});changed=true;}
    }if(changed)npcCache=null;}
  function nationalResult(year){const tournament=year%4===0?'올림픽':year%4===2?'아시안게임':null;if(!tournament)return null;const r=npcRandom(S.look.profileSeed+'|national|'+year,1,100);const rank=tournament==='올림픽'?(r<=17?1:r<=34?2:r<=54?3:4):(r<=52?1:r<=72?2:r<=85?3:4);return {tournament,rank,result:['','금메달','은메달','동메달','메달 획득 실패'][rank],benefit:tournament==='올림픽'?rank<=3:rank===1};}
  function sportsStart(m,r){Object.assign(m,{status:'sports',kind:'sports',start:milClock(),end:milClock()+SPORT_DURATION,hours:0,medal:{year:S.year,tournament:r.tournament,rank:r.rank}});}
  function nationalMilitaryTick(){if(S.week!==43)return;const r=nationalResult(S.year);if(!r)return;const L=careerLife(),m=militaryState();const top=S.level==='KBO1'||S.level==='MLB';
    if(top&&!militaryActive()&&!S.flags.faUnsigned&&!S.injury&&(S.lastWar||0)>=3&&S.age<=38&&!L.national.some(n=>n.year===S.year)){L.national.push({year:S.year,wins:r.rank===1?5:r.rank===2?4:r.rank===3?3:2,result:r.result,tournament:r.tournament,rank:r.rank});S.fame=clamp(S.fame+3,0,100);S.fat=clamp(S.fat+8,0,100);memoryMoment('national',`가상 ${r.tournament} 대표팀 · ${r.result}`,'national:'+S.year);if(r.benefit&&['unserved','applying'].includes(m.status)){sportsStart(m,r);militaryNotice('체육요원 편입',`가상 ${r.tournament} ${r.result}. 34개월 및 공익복무 544시간 의무를 이행하며 야구 활동을 계속한다.`);}else actualNews(`${S.name}, 가상 ${r.tournament} 대표팀 참가`,`${r.result} · 가상 대회 결과`,'national');}
    const pool=[];for(const lg of ['KBO','MLB']){const K=L.leagues?.[lg];if(!K||K.year!==S.year||K.nationalYear===S.year)continue;K.nationalYear=S.year;for(const n of K.players)if(npcDuty(n,lg)&&!n.military&&(n.st.PA>=200||n.st.OUTS>=120))pool.push({K,n});}
    const score=({n})=>n.skill+(n.role==='B'?n.st.HR*.12+n.st.H/Math.max(1,n.st.AB)*20:(n.st.W||0)*.35-(n.st.ER*27/Math.max(1,n.st.OUTS))*.7);
    const selected=pool.filter(({n})=>n.role==='B').sort((a,b)=>score(b)-score(a)).slice(0,13).concat(pool.filter(({n})=>n.role!=='B').sort((a,b)=>score(b)-score(a)).slice(0,10));if(r.benefit)for(const {K,n} of selected){const d=n.duty;if(d.status==='unserved'){sportsStart(d,r);npcMoveLog(K,S.year,'mil-sports',n,n.team,n.team,{reason:`가상 ${r.tournament} ${r.result}`});}}
  }

  function newGame(o) {
    const t = o.talent;
    S = {
      v: 1, name: o.name, num: o.num || ri(1, 99), pos: o.pos, throws: o.throws, bats: o.bats, fpos: o.fpos || 'RF',
      look: Object.assign({}, o.look || {}, { profileSeed: (o.look && o.look.profileSeed) || ri(1, 2147483646) }), school: o.school,
      year: 2027, week: 8, age: 16, phase: 'HS', grade: 1,
      team: null, level: null,
      pot: t.pot, caps: t.caps, bat: t.bat, pit: t.pit,
      fat: 10, mental: 60, fame: 0, money: 0, trust: 50,
      house: 'home', houses: ['home'], cars: [], car: null,
      contract: null, service: 0, mlbService: 0, levelWeeks: 0, topWeeks: 0,
      st: blankStats(), career: [], awards: [], trophies: [],
      rel: {}, partner: null, spouse: null, engaged: false, ring: false, weddingWeek: null,
      log: [], pending: [], flags: {}, injury: 0, injCount: 0,
      hs: { tourn: null, scoutK: 5, scoutM: 0, draftDone: false, path: null },
      teams: {}, teamRec: { w: 0, l: 0 }, rot: 0, recent: [],
      post: null, contactWeek: {}, lastDate: {}, hof: false, secret: {}, sus: 0,
      settings: { diff: 1, careerDifficulty:Object.hasOwn(DIFFICULTIES,o.difficulty)?o.difficulty:"normal", sound: true, askKey: true },
      stats: { weeks: 0 },
    };
    S.hs.tourn = null;
    S.militaryV1=milBlank();
    brandState();
    strategyState();
    newChart();
    careerLife(); memoryMoment('school','야구부에 입부했다','school');
    addLog(`${SCHOOLS[S.school].name} 야구부에 입부했다! 꿈을 향한 첫걸음.`);
    S.pending.push({ type: 'msg', data: { title: '야구부 입부', icon: 'ball', text: `${S.name}, ${SCHOOLS[S.school].name} 1학년.\n\n매주 훈련과 휴식을 고르면서 실력을 키우세요. 대회 8강부터는 직접 타석과 마운드에 설 수 있습니다.\n\n3학년 가을, KBO 신인 드래프트에 나가거나 메이저리그 구단과 바로 계약할 수 있어요.` } });
    save();
    return S;
  }
  function saveNotice(ok) { if(typeof window!=='undefined' && typeof CustomEvent==='function') window.dispatchEvent(new CustomEvent('baseball-save-status',{detail:{ok}})); }
  // Legacy single-save remains intact until a successful write to the new atomic store.
  function readSlots(){const raw=localStorage.getItem(SLOT_KEY);if(raw!==null){const x=JSON.parse(raw);if(x.format!=='career-high-slots-v1'||!Array.isArray(x.slots)||x.slots.length!==SLOT_COUNT||!Number.isInteger(x.active)||x.active<0||x.active>=SLOT_COUNT||x.slots.some(v=>v!==null&&(typeof v!=='object'||v.v!==1)))throw Error('저장 슬롯 형식 오류');return x;}const old=localStorage.getItem(SAVE_KEY);return {format:'career-high-slots-v1',active:0,slots:[old?JSON.parse(old):null,null,null,null,null]};}
  function writeSlots(x){try{localStorage.setItem(SLOT_KEY,JSON.stringify(x));saveNotice(true);return true;}catch(e){saveNotice(false);return false;}}
  function captureNameModes(){if(S)S.settings.nameModes={teams:nameMode('teams'),players:nameMode('players')};}
  function applySlotNames(){if(S?.settings?.nameModes){for(const k of ['teams','players'])setNameMode(k,S.settings.nameModes[k]);}}
  function save(){if(!S)return false;try{captureNameModes();const x=readSlots();x.slots[activeSlot]=S;x.active=activeSlot;return writeSlots(x);}catch(e){saveNotice(false);return false;}}
  function slotList(){try{const x=readSlots();return x.slots.map((v,i)=>({i,active:i===(S?activeSlot:x.active),name:v?.name,age:v?.age,year:v?.year,phase:v?.phase,difficulty:v?.settings?.careerDifficulty||"normal",occupied:!!v}));}catch(e){saveNotice(false);return [];}}
  function selectSlot(i){if(!Number.isInteger(i)||i<0||i>=SLOT_COUNT)return false;if(S&&!save())return false;try{const x=readSlots(),old=S,oldIndex=activeSlot;let candidate=x.slots[i];if(candidate){const check=inspectBackup(JSON.stringify(candidate));if(!check.ok)return false;try{S=candidate;migrateSave();candidate=S;}catch(e){return false;}finally{S=old;}}x.slots[i]=candidate;x.active=i;if(!writeSlots(x))return false;activeSlot=i;S=candidate;applySlotNames();npcCache=null;return true;}catch(e){saveNotice(false);return false;}}
  function slotBackup(i){if(S&&i===activeSlot){captureNameModes();return JSON.stringify(S);}try{const v=readSlots().slots[i];return v?JSON.stringify(v):null;}catch(e){return null;}}
  function allBackup(){try{const x=readSlots();if(S){captureNameModes();x.slots[activeSlot]=S;x.active=activeSlot;}return JSON.stringify(x);}catch(e){return null;}}
  function inspectAll(raw){try{if(typeof raw!=='string'||raw.length>40*1024*1024)throw Error('전체 백업은 40MB 이하만 지원합니다.');const x=JSON.parse(raw.replace(/^\uFEFF/,''));if(x.format!=='career-high-slots-v1'||!Array.isArray(x.slots)||x.slots.length!==SLOT_COUNT||!Number.isInteger(x.active)||x.active<0||x.active>=SLOT_COUNT)throw Error('전체 슬롯 백업 형식 오류');for(const v of x.slots)if(v!==null){const r=inspectBackup(JSON.stringify(v));if(!r.ok)throw Error(r.error);}return {ok:true,data:x,count:x.slots.filter(Boolean).length};}catch(e){return {ok:false,error:e.message};}}
  function restoreAll(raw){const r=inspectAll(raw);if(!r.ok)return r;const old=S;try{for(let i=0;i<SLOT_COUNT;i++)if(r.data.slots[i]){S=r.data.slots[i];migrateSave();r.data.slots[i]=S;}}catch(e){return {ok:false,error:'호환 처리 실패'};}finally{S=old;}if(!writeSlots(r.data))return {ok:false,error:'저장 공간 부족 또는 권한 오류'};activeSlot=r.data.active;S=r.data.slots[activeSlot];applySlotNames();npcCache=null;return {ok:true};}
  function deleteSlot(i){if(!Number.isInteger(i)||i<0||i>=SLOT_COUNT)return false;try{const x=readSlots();if(S&&i!==activeSlot)x.slots[activeSlot]=S;x.slots[i]=null;if(!writeSlots(x))return false;if(i===activeSlot)S=null;return true;}catch(e){saveNotice(false);return false;}}
  function inspectBackup(raw) {
    try {
      const need=(ok,msg)=>{if(!ok)throw Error(msg);};
      need(typeof raw==='string'&&raw.length<=8*1024*1024,'8MB 이하 JSON 파일만 지원합니다.');
      let x;try{x=JSON.parse(raw.replace(/^\uFEFF/,''));}catch(e){throw Error('올바른 JSON 파일이 아닙니다.');}
      const obj=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
      const num=v=>typeof v==='number'&&Number.isFinite(v);
      const int=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b;
      const fields=(v,keys)=>obj(v)&&keys.every(k=>num(v[k]));
      const stats=v=>fields(v,Object.keys(blankStats()))&&Object.keys(blankStats()).every(k=>v[k]>=0);
      const strs=v=>Array.isArray(v)&&v.every(y=>typeof y==='string');
      need(obj(x)&&x.v===1,'지원하지 않는 저장 형식 또는 버전입니다.');
      const stack=[[x,0]];let n=0;
      while(stack.length){const [v,d]=stack.pop();need(d<=50&&++n<=1200000,'데이터 구조가 너무 복잡합니다.');if(typeof v==='string')need(!/[<>]/.test(v),'안전하지 않은 문자열이 포함되었습니다.');else if(typeof v==='number')need(num(v),'유효하지 않은 숫자입니다.');else if(v&&typeof v==='object')for(const k of Object.keys(v)){need(!['__proto__','constructor','prototype'].includes(k)&&!/[<>]/.test(k),'안전하지 않은 데이터 키입니다.');stack.push([v[k],d+1]);}}
      need(typeof x.name==='string'&&x.name.trim()&&x.name.length<=80&&int(x.num,0,99)&&['B','P','TW'].includes(x.pos)&&['R','L'].includes(x.throws)&&['R','L','S'].includes(x.bats)&&(!x.fpos||Object.hasOwn(FPOS,x.fpos)),'선수 기본 정보가 잘못되었습니다.');
      need(int(x.year,2027,2200)&&int(x.week,0,53)&&int(x.age,16,90)&&['HS','UNI','KBO','MLB','INDY','RETIRED'].includes(x.phase)&&int(x.school,0,SCHOOLS.length-1)&&int(x.grade,1,4)&&(x.phase!=='UNI'||int(x.uni,0,UNIVS.length-1)),'진행 시점 또는 학교 정보가 잘못되었습니다.');
      const leagues={KBO:[KBO_TEAMS,['KBO1','KBO2']],MLB:[MLB_TEAMS,['RK','A','A+','AA','AAA','MLB']],INDY:[INDY_TEAMS,['INDY']]};
      need(x.team==null||teamInfo(x.team),'알 수 없는 구단입니다.');if(leagues[x.phase])need(leagues[x.phase][0].some(t=>t.id===x.team)&&leagues[x.phase][1].includes(x.level),'소속 리그 정보가 잘못되었습니다.');
      need(fields(x,['pot','fat','mental','fame','money','service','mlbService','levelWeeks','topWeeks','injury','injCount','rot'])&&fields(x.bat,['con','pow','eye','spd','def','arm'])&&fields(x.pit,['vel','ctl','stf','sta'])&&fields(x.caps,['con','pow','eye','spd','def','arm','vel','ctl','stf','sta'])&&obj(x.pit.pitches)&&Object.entries(x.pit.pitches).every(([k,v])=>(k==='FF'||PITCH_ORDER.includes(k))&&num(v)&&v>=1&&v<=7)&&x.pit.pitches.FF,'선수 능력치 또는 구종 데이터가 잘못되었습니다.');
      need(stats(x.st)&&Array.isArray(x.career)&&x.career.every(c=>obj(c)&&int(c.year,2027,2200)&&stats(c.st)&&(!('war'in c)||num(c.war)))&&strs(x.awards)&&strs(x.trophies)&&Array.isArray(x.log)&&x.log.every(l=>obj(l)&&typeof l.d==='string'&&typeof l.t==='string'),'경기 기록이 잘못되었습니다.');
      need(['rel','flags','hs','teams','teamRec','contactWeek','lastDate','settings','stats'].every(k=>obj(x[k]))&&int(x.stats.weeks,0,20000)&&Array.isArray(x.recent),'게임 상태 정보가 누락되었습니다.');
      need(talkValidate(x),'대화 이력이 잘못되었습니다.');
      need(phoneValidate(x),'스마트폰 저장 데이터가 잘못되었습니다.');
      if(Object.hasOwn(x,'snsV1')){const a=x.snsV1;const txt=(v,n)=>typeof v==='string'&&v.length>0&&v.length<=n;const eventKey=v=>typeof v==='string'&&/^e[0-9]{1,10}$/.test(v);need(obj(a)&&a.version===1&&typeof a.active==='boolean'&&int(a.followers,0,5000000)&&int(a.approval,0,100)&&int(a.lastPost,-1,x.stats.weeks)&&int(a.lastReply,-1,x.stats.weeks)&&int(a.lastTick,-1,x.stats.weeks)&&int(a.nextId,1,20002)&&Array.isArray(a.used)&&a.used.length<=20001&&a.used.every(eventKey)&&new Set(a.used).size===a.used.length&&Array.isArray(a.posts)&&a.posts.length<=100,'SNS 저장 형식 오류');need(a.posts.every((p,i)=>obj(p)&&int(p.id,1,a.nextId-1)&&(!i||p.id<a.posts[i-1].id&&p.week<a.posts[i-1].week)&&int(p.week,0,x.stats.weeks)&&txt(p.date,60)&&Object.hasOwn(SNS_KINDS,p.kind)&&(p.source===null||eventKey(p.source)&&a.used.includes(p.source))&&txt(p.text,280)&&(p.image===null||SNS_IMAGES.includes(p.image))&&int(p.likes,0,5000000)&&int(p.count,0,5000000)&&int(p.critic,0,p.count)&&Array.isArray(p.comments)&&p.comments.length<=6&&p.comments.length<=p.count&&p.comments.every(c=>obj(c)&&txt(c.user,50)&&txt(c.text,280)&&typeof c.negative==='boolean'&&int(c.likes,0,5000000))&&(p.response===null||Object.hasOwn(SNS_REPLIES,p.response))),'SNS 게시물 데이터 오류');need(a.active?(a.posts.length>0&&a.lastPost===a.posts[0].week&&a.nextId===a.posts[0].id+1):(!a.posts.length&&!a.used.length&&a.lastPost===-1&&a.nextId===1),'SNS 기록 불일치');}
      if(Object.hasOwn(x.settings,'careerDifficulty'))need(typeof x.settings.careerDifficulty==='string'&&Object.hasOwn(DIFFICULTIES,x.settings.careerDifficulty),'난이도 설정 오류');
      if(x.settings.nameModes!=null)need(obj(x.settings.nameModes)&&['teams','players'].every(k=>['real','fiction'].includes(x.settings.nameModes[k])),'명칭 설정 오류');
      if(x.settings.autoPlay!=null){const a=x.settings.autoPlay;need(obj(a)&&['4','12','season','event'].includes(a.period)&&['balanced','weakness','manager','condition','competition'].includes(a.strategy)&&Array.isArray(a.stops)&&a.stops.length<=5&&new Set(a.stops).size===a.stops.length&&a.stops.every(k=>['injury','demotion','slump','key','recovery'].includes(k)),'자동 진행 설정이 잘못되었습니다.');}
      if(x.weekReportsV1!=null){
        const txt=v=>typeof v==='string'&&v.length<=16000, strs2=v=>Array.isArray(v)&&v.length<=100&&v.every(txt);
        const game=g=>obj(g)&&txt(g.label)&&int(g.ours,0,999)&&int(g.theirs,0,999)&&(g.me==null||txt(g.me))&&(g.sp==null||txt(g.sp))&&(g.ser==null||obj(g.ser)&&int(g.ser.i,0,20)&&txt(g.ser.opp)&&txt(g.ser.when)&&typeof g.ser.home==='boolean');
        const article=n=>obj(n)&&txt(n.h)&&(n.b==null||txt(n.b))&&txt(n.m)&&txt(n.d);
        const notice=n=>obj(n)&&txt(n.title)&&txt(n.text)&&txt(n.date)&&int(n.week,0,x.stats.weeks);
        const period=p=>obj(p)&&txt(p.name)&&['team','#868e96','#12b886','#7048e8','#e5484d','#f08c00','#339af0'].includes(p.color);
        need(Array.isArray(x.weekReportsV1)&&x.weekReportsV1.length<=4&&x.weekReportsV1.every((e,i)=>obj(e)&&int(e.seq,1,x.stats.weeks)&&(!i||e.seq<x.weekReportsV1[i-1].seq)&&obj(e.report)&&txt(e.report.title)&&stats(e.report.week)&&period(e.report.period)&&Array.isArray(e.report.games)&&e.report.games.length<=30&&e.report.games.every(game)&&Array.isArray(e.report.series)&&e.report.series.length<=20&&e.report.series.every(v=>obj(v)&&txt(v.opp)&&txt(v.when)&&txt(v.tag)&&typeof v.home==='boolean'&&int(v.w,0,30)&&int(v.l,0,30))&&['gains','lines','events'].every(k=>strs2(e.report[k]))&&Array.isArray(e.report.reportNews)&&e.report.reportNews.length<=100&&e.report.reportNews.every(article)&&Array.isArray(e.report.reportNotices)&&e.report.reportNotices.length<=100&&e.report.reportNotices.every(notice)&&e.report.anim==null&&e.report.tally==null&&e.report.dateLine==null),'최근 주간 결과 데이터가 잘못되었습니다.');
      }
      need(Array.isArray(x.pending)&&x.pending.every(e=>obj(e)&&['allstar','breakup','campPlan','choice','story','positionOffer','draft','draftWait','draftReveal','fa','faDeclare','forcedRetire','herCall','militaryChoice','sponsorOffer','extensionOffer','indyAsk','indyEnd','invest','love','meet','msg','nego','obsCrisis','obsStart','obsess','optout','parents','path','posting','retireAsk','trade','traded','tryout','undrafted','unidraft','wedding'].includes(e.type)&&obj(e.data)),'대기 이벤트가 잘못되었습니다.');
      need(positionValidate(x),'포지션 전향 기록이 잘못되었습니다.');
      need(storyValidate(x),'연속 스토리 데이터가 잘못되었습니다.');
      need(endingValidate(x),'커리어 엔딩 데이터가 잘못되었습니다.');
      need(afterValidate(x),'은퇴 이후 커리어 데이터가 잘못되었습니다.');
      // Draft-day progress is persisted in the pending event; older saves need no migration.
      if(x.hs.draftWatch!=null){const w=x.hs.draftWatch;need(obj(w)&&int(w.year,2027,x.year)&&typeof w.outlook==='string'&&['상위 라운드 거론','중·하위 라운드 경쟁','지명 경계선','평가 엇갈림'].includes(w.outlook),'드래프트 대기 정보가 잘못되었습니다.');}
      const dr=x.pending.filter(e=>e.type==='draftReveal'),dw=x.pending.filter(e=>e.type==='draftWait');
      need(dr.length<=1&&dw.length<=1&&dr.every(e=>{const d=e.data,r=d.result;return ['HS','UNI'].includes(x.phase)&&x.hs.path==='KBO'&&!x.hs.draftDone&&int(d.cursor,0,110)&&obj(r)&&KBO_TEAMS.some(t=>t.id===r.team)&&(r.undrafted===true||int(r.pick,1,110)&&r.pick>d.cursor&&r.round===Math.ceil(r.pick/10)&&r.inRound===(r.pick-1)%10+1&&int(r.bonus,0,500000000));})&&dw.every(e=>['HS','UNI'].includes(x.phase)&&x.hs.path==='KBO'&&x.hs.draftWatch&&e.data.year===x.year),'드래프트 진행 정보가 잘못되었습니다.');
      need(strs(x.houses)&&strs(x.cars)&&HOUSES.some(h=>h.id===x.house)&&x.houses.every(id=>HOUSES.some(h=>h.id===id))&&x.cars.every(id=>CARS.some(c=>c.id===id))&&(x.car==null||x.cars.includes(x.car)),'자산 정보가 잘못되었습니다.');
      need(x.contract==null||obj(x.contract)&&typeof x.contract.kind==='string'&&num(x.contract.salary)&&(x.contract.preFA==null||typeof x.contract.preFA==='boolean'),'계약 정보가 잘못되었습니다.');
      if(x.faV2!=null){const f=x.faV2, money=v=>num(v)&&v>=0&&v<=1e14, team=id=>KBO_TEAMS.some(t=>t.id===id), anyTeam=id=>team(id)||MLB_TEAMS.some(t=>t.id===id), grade=g=>['A','B','C'].includes(g), comp=c=>obj(c)&&money(c.cash)&&money(c.cashOnly)&&[0,20,25].includes(c.protect)&&[0,1].includes(c.players), ctx=c=>obj(c)&&int(c.need,0,100)&&num(c.room)&&money(c.cap)&&money(c.cost)&&money(c.tax)&&typeof c.ret==='boolean'&&num(c.depth)&&comp(c.comp), offer=o=>obj(o)&&((o.lg==='KBO'&&team(o.team)&&money(o.total)&&money(o.bonus)&&o.total-o.bonus>=o.years*33000000&&ctx(o.context))||(o.lg==='MLB'&&MLB_TEAMS.some(t=>t.id===o.team)&&money(o.aav)&&o.aav>=100000))&&int(o.years,1,8)&&money(o.optAmt)&&int(o.interest,0,100)&&int(o.rounds,0,3)&&int(o.expires,0,20020)&&typeof o.agreed==='boolean'&&['post','ntc','optout'].every(k=>o[k]==null||typeof o[k]==='boolean'), profile=p=>obj(p)&&grade(p.grade)&&money(p.salary)&&money(p.avg)&&int(p.clubRank,1,33)&&int(p.leagueRank,1,321)&&int(p.count,1,100)&&typeof p.approx==='boolean';
        need(obj(f)&&int(f.count,0,100)&&int(f.baseService,0,100)&&f.baseService<=x.service&&(f.firstGrade==null||grade(f.firstGrade))&&typeof f.legacy==='boolean'&&Array.isArray(f.pay)&&f.pay.length<=3&&f.pay.every(p=>obj(p)&&int(p.year,2027,2200)&&money(p.salary)&&money(p.option))&&Array.isArray(f.history)&&f.history.length<=30&&f.history.every(h=>obj(h)&&int(h.year,2027,2200)&&anyTeam(h.team)&&team(h.origin)&&grade(h.grade)&&int(h.years,1,8)&&money(h.total)&&money(h.bonus)&&money(h.option)&&money(h.cash)&&typeof h.player==='boolean'&&int(h.weeks,0,20000)&&typeof h.free==='boolean'),'FA 이력 정보가 잘못되었습니다.');
        if(f.market!=null){const m=f.market;need(obj(m)&&x.phase==='KBO'&&x.flags.faUnsigned===true&&x.contract==null&&team(m.origin)&&int(m.year,2027,2200)&&int(m.started,0,x.stats.weeks)&&int(m.next,m.started,20020)&&int(m.waits,0,20000)&&profile(m.profile)&&typeof m.notice==='string'&&typeof m.free==='boolean'&&Array.isArray(m.offers)&&m.offers.length<=7&&m.offers.every(offer)&&obj(m.blocked)&&Object.entries(m.blocked).every(([id,w])=>anyTeam(id)&&int(w,0,20020))&&new Set(m.offers.map(o=>o.team)).size===m.offers.length&&(m.request==null||obj(m.request)&&m.offers.some(o=>o.team===m.request.team)&&faDemandValid(m.request.dm)),'FA 협상 정보가 잘못되었습니다.');}
        const faPending=x.pending.filter(e=>e.type==='fa'&&e.data.marketV2);need(faPending.length<=1&&faPending.every(e=>f.market&&Array.isArray(e.data.offers)&&e.data.offers.every(offer)&&JSON.stringify(e.data.offers)===JSON.stringify(f.market.offers)&&profile(e.data.profile)&&JSON.stringify(e.data.profile)===JSON.stringify(f.market.profile)&&e.data.origin===f.market.origin&&e.data.started===f.market.started&&e.data.free===f.market.free&&typeof e.data.notice==='string'&&f.market.request==null),'FA 대기 제안이 잘못되었습니다.');
      }else need(!x.pending.some(e=>e.type==='fa'&&e.data.marketV2),'FA 시장 상태가 누락되었습니다.');
      if(x.brandV1!=null){const b=x.brandV1,amount=v=>num(v)&&v>=0&&v<=1e12,club=id=>KBO_TEAMS.some(t=>t.id===id),anyClub=id=>club(id)||MLB_TEAMS.some(t=>t.id===id),sponsor=o=>obj(o)&&['지역','전국','글로벌'].includes(o.tier)&&typeof o.name==='string'&&o.name.length<=80&&amount(o.amount)&&o.amount>0&&int(o.start,2027,x.year)&&int(o.end,o.start,o.start+1)&&anyClub(o.team)&&(o.tier!=='지역'||club(o.team)),extension=o=>obj(o)&&club(o.team)&&int(o.year,2027,x.year)&&int(o.years,3,6)&&amount(o.total)&&amount(o.bonus)&&o.total-o.bonus>=o.years*33000000&&amount(o.optAmt)&&num(o.optWar)&&o.optWar>=0&&o.optWar<=10&&int(o.round,0,1)&&int(o.next,0,20100);
        need(obj(b)&&amount(b.adEarned)&&int(b.adOfferYear,0,x.year)&&int(b.extensionYear,0,x.year)&&Array.isArray(b.honors)&&b.honors.every(h=>typeof h==='string'&&h.length<=80)&&new Set(b.honors).size===b.honors.length&&(b.sponsor==null||sponsor(b.sponsor))&&(b.extension==null||extension(b.extension)&&x.phase==='KBO'&&x.team===b.extension.team&&x.contract?.kind==='annual')&&Array.isArray(b.extensions)&&b.extensions.length<=30&&b.extensions.every(extension),'선수 브랜드 또는 비FA 계약 정보가 잘못되었습니다.');
        const sp=x.pending.filter(e=>e.type==='sponsorOffer'),ex=x.pending.filter(e=>e.type==='extensionOffer');need(sp.length<=1&&sp.every(e=>sponsor(e.data)&&e.data.start===x.year&&e.data.team===x.team)&&ex.length<=1&&ex.every(e=>b.extension&&JSON.stringify(e.data)===JSON.stringify(b.extension)),'브랜드 제안 정보가 잘못되었습니다.');
      }else need(!x.pending.some(e=>['sponsorOffer','extensionOffer'].includes(e.type)),'브랜드 상태가 누락되었습니다.');
      if(x.flags.faTradeLock!=null)need(int(x.flags.faTradeLock,0,20048),'FA 이적 제한 정보가 잘못되었습니다.');
      if(x.warTrack!=null)need(obj(x.warTrack)&&int(x.warTrack.year,2027,2200)&&['KBO','MLB','INDY'].includes(x.warTrack.lg)&&stats(x.warTrack.st)&&num(x.warTrack.field)&&typeof x.warTrack.approx==='boolean','WAR 집계 정보가 잘못되었습니다.');
      need(x.career.every(c=>c.majorSt==null||stats(c.majorSt)),'1군 경기 기록이 잘못되었습니다.');
      if(x.strategyV1!=null){const q=x.strategyV1;need(obj(q)&&fields(q,['strain','form','prep','fit','streak','slumps','slumpWeeks'])&&q.strain>=0&&q.strain<=100&&Math.abs(q.form)<=10&&q.prep>=0&&q.prep<=14&&Math.abs(q.fit)<=10&&int(q.streak,0,20000)&&int(q.slumps,0,20000)&&int(q.slumpWeeks,0,20000)&&typeof q.context==='string'&&(q.last==null||typeof q.last==='string'),'훈련 전략 정보가 잘못되었습니다.');}
      if(x.noticeInbox!=null)need(Array.isArray(x.noticeInbox)&&x.noticeInbox.length<=1000&&x.noticeInbox.every(n=>obj(n)&&typeof n.title==='string'&&typeof n.text==='string'&&typeof n.date==='string'&&int(n.week,0,20000)),'뉴스함 정보가 잘못되었습니다.');
      if(x.chart!=null)need(obj(x.chart)&&['lv','spray','pitches'].every(k=>Array.isArray(x.chart[k])),'차트 정보가 잘못되었습니다.');
      if(x.lifeV2!=null)need(obj(x.lifeV2)&&Array.isArray(x.lifeV2.album)&&obj(x.lifeV2.keys)&&obj(x.lifeV2.rival)&&Array.isArray(x.lifeV2.rival.seasons)&&Array.isArray(x.lifeV2.national)&&Array.isArray(x.lifeV2.traits),'커리어 앨범 정보가 잘못되었습니다.');
      const r=x.lifeV2?.leagues?.KBO;
      const club=id=>KBO_TEAMS.some(t=>t.id===id),pid=id=>typeof id==='string'&&/^[A-Za-z0-9-]{1,40}$/.test(id),pos=p=>Object.hasOwn(FPOS,p)||['SP','RP','CL'].includes(p),textName=v=>typeof v==='string'&&v.length>0&&v.length<=80;
      if(r!=null){
        need(obj(r)&&int(r.year,2027,x.year)&&Array.isArray(r.players)&&r.players.length<=400&&(r.through==null||int(r.through,0,53)),'KBO 로스터 정보가 잘못되었습니다.');
        const basePlayer=n=>obj(n)&&pid(n.id)&&club(n.team)&&textName(n.name)&&['B','SP','RP','CL'].includes(n.role)&&int(n.age,16,50)&&num(n.skill)&&n.skill>=35&&n.skill<=99&&stats(n.st)&&Array.isArray(n.career)&&n.career.length<=20&&n.career.every(c=>obj(c)&&int(c.year,2027,x.year)&&club(c.team)&&stats(c.st));
        need(r.players.every(basePlayer)&&new Set(r.players.map(n=>n.id)).size===r.players.length,'NPC 선수 정보 또는 중복 ID가 잘못되었습니다.');
        if(r.rosterV1!=null){
          const tr=t=>obj(t)&&int(t.year,2027,x.year)&&int(t.faClass,2027,x.year+1)&&int(t.week,0,x.stats.weeks)&&club(t.from)&&club(t.to)&&t.from!==t.to&&stats(t.statsAtMove)&&(t.kind==null||['comp','npc-comp','fa','trade'].includes(t.kind));
          const full=n=>basePlayer(n)&&club(n.originTeam)&&(n.originSlot==null||int(n.originSlot,0,31))&&pos(n.position)&&(Object.hasOwn(FPOS,n.position)?n.role==='B':n.role===n.position)&&int(n.joinYear,2026,x.year)&& (n.realName==null||textName(n.realName))&&(n.realBirth==null||int(n.realBirth,1900,2200))&&Array.isArray(n.transfers)&&n.transfers.every(tr)&&new Set(n.transfers.filter(t=>!t.kind||t.kind==='comp').map(t=>t.faClass)).size===n.transfers.filter(t=>!t.kind||t.kind==='comp').length&&n.transfers.every((t,i)=>t.from===(i?n.transfers[i-1].to:n.originTeam)&&(!i||t.week>=n.transfers[i-1].week))&&n.team===(n.transfers.at(-1)?.to||n.originTeam);
          need(r.rosterV1===1&&int(r.seed,1,2147483648)&&int(r.nextId,0,100000)&&r.players.length===320&&obj(r.baseline)&&Object.keys(r.baseline).length===10&&KBO_TEAMS.every(t=>num(r.baseline[t.id]))&&Array.isArray(r.retired)&&r.retired.length<=320&&r.players.every(full)&&r.retired.every(n=>full(n)&&int(n.retiredYear,2027,x.year)&&n.transfers.some(t=>!t.kind||t.kind==='comp')),'NPC 로스터 상태가 잘못되었습니다.');
          const all=r.players.concat(r.retired);need(new Set(all.map(n=>n.id)).size===all.length&&all.every(n=>n.originSlot==null?n.id.startsWith('KBO-n')&&int(Number(n.id.slice(5)),1,r.nextId):n.id===n.originTeam+'-'+n.originSlot),'중복 또는 잘못된 NPC 식별번호입니다.');
          const snapshot=n=>obj(n)&&pid(n.id)&&textName(n.name)&&pos(n.position)&&int(n.age,16,50)&&num(n.skill)&&n.skill>=35&&n.skill<=99&&(n.realName==null||textName(n.realName))&&(n.realBirth==null||int(n.realBirth,1900,2200));
          for(const h of x.faV2?.history||[]){if(h.compensation==null)continue;const c=h.compensation;
            need(obj(c)&&['player','cash','none'].includes(c.method)&&[0,20,25].includes(c.protectCount)&&int(c.faClass,2027,x.year+1)&&int(c.week,0,x.stats.weeks)&&num(c.salary)&&c.salary>=33000000&&num(c.cash)&&c.cash===h.cash&&c.cash===(c.method==='player'?faComp(h.grade,c.salary,h.team!==h.origin&&club(h.team)&&!h.free).cash:faComp(h.grade,c.salary,h.team!==h.origin&&club(h.team)&&!h.free).cashOnly)&&h.player===(c.method==='player')&&['protected','available','excluded'].every(k=>Array.isArray(c[k])&&c[k].length<=320&&c[k].every(snapshot)),'FA 보상 기록이 잘못되었습니다.');
            const ids=[...c.protected,...c.available,...c.excluded].map(n=>n.id);need(new Set(ids).size===ids.length&&c.protected.length<=c.protectCount&&c.protectCount===(h.team!==h.origin&&club(h.team)&&!h.free?(h.grade==='A'?20:h.grade==='B'?25:0):0),'FA 보호명단 정보가 잘못되었습니다.');
            if(c.method==='player'){need(c.protected.length===c.protectCount&&snapshot(c.selected)&&c.available.some(n=>n.id===c.selected.id)&&!c.protected.some(n=>n.id===c.selected.id)&&all.some(n=>n.id===c.selected.id&&n.transfers.some(t=>(!t.kind||t.kind==='comp')&&t.from===h.team&&t.to===h.origin&&t.faClass===c.faClass&&t.week===c.week)),'보상선수 이동 정보가 잘못되었습니다.');}else need(c.selected==null,'금전 보상에 선수 이동 기록이 있습니다.');
          }
        }else need(r.players.length<=130&&r.players.every(n=>{const slot=Number(n.id.split('-').pop());return n.id===n.team+'-'+slot&&int(slot,0,12)&&n.role===(slot<8?'B':slot<12?'SP':'CL');}),'이전 NPC 로스터 데이터가 잘못되었습니다.');
      }else need(!(x.faV2?.history||[]).some(h=>h.compensation?.protectCount),'FA 보상 로스터가 누락되었습니다.');
      for(const lg of ['KBO','MLB']){const z=x.lifeV2?.leagues?.[lg];if(!z||z.ecoV==null)continue;
        const clubs=lg==='KBO'?KBO_TEAMS:MLB_TEAMS, validClub=id=>clubs.some(t=>t.id===id), count=lg==='KBO'?320:390;
        const packed=a=>Array.isArray(a)&&a.length===Object.keys(blankStats()).length+2&&int(a[0],2027,x.year)&&validClub(a[1])&&a.slice(2).every(v=>num(v)&&v>=0);
        const deal=d=>obj(d)&&num(d.salary)&&d.salary>=0&&d.salary<=1e12&&int(d.until,2027,2205)&&int(d.service,0,200)&&int(d.faCount,0,200)&&int(d.lastFA,0,d.service)&&(d.firstGrade==null||['A','B','C'].includes(d.firstGrade));
        need(z.ecoV===1&&int(z.year,2027,x.year)&&int(z.nextId,0,100000)&&Array.isArray(z.players)&&z.players.length===count&&Array.isArray(z.retired)&&Array.isArray(z.archive)&&z.archive.length<=20000&&Array.isArray(z.moves)&&z.moves.length<=300,'NPC 커리어 정보가 잘못되었습니다.');
        const idOk=n=>pid(n.id)&&validClub(n.team)&&textName(n.name)&&pos(n.position)&&int(n.age,16,50)&&num(n.skill)&&n.skill>=35&&n.skill<=99;
        const transfer=t=>obj(t)&&int(t.year,2027,x.year)&&validClub(t.from)&&validClub(t.to)&&t.from!==t.to&&['fa','trade','comp','npc-comp'].includes(t.kind||'comp');
        need(z.players.every(n=>idOk(n)&&validClub(n.originTeam)&&deal(n.deal)&&Array.isArray(n.older)&&n.older.every(packed)&&stats(n.st)&&Array.isArray(n.career)&&n.career.every(c=>int(c.year,2027,x.year)&&validClub(c.team)&&stats(c.st))&&Array.isArray(n.transfers)&&n.transfers.every(transfer)&&n.transfers.every((t,i)=>t.from===(i?n.transfers[i-1].to:n.originTeam))&&n.team===(n.transfers.at(-1)?.to||n.originTeam)),'NPC 계약 또는 이적 정보가 잘못되었습니다.');
        need(z.archive.every(n=>idOk(n)&&int(n.retiredYear,2027,x.year)&&typeof n.reason==='string'&&Array.isArray(n.seasons)&&n.seasons.every(packed)&&Array.isArray(n.transfers)&&n.transfers.every(transfer)),'NPC 은퇴 기록이 잘못되었습니다.');
        const ids=z.players.concat(z.retired,z.archive).map(n=>n.id);need(ids.every(pid)&&new Set(ids).size===ids.length&&ids.every(id=>!id.startsWith(lg+'-n')||int(Number(id.slice(5)),1,z.nextId)),'NPC 중복 식별번호입니다.');
        need(z.moves.every(m=>obj(m)&&int(m.year,2027,x.year)&&pid(m.id)&&textName(m.name)&&(m.realName==null||textName(m.realName))&&['retire','draft','fa','renew','extend','trade','comp','npc-comp','fa-compensation','mil-enter','mil-return','mil-sports','mil-sports-done'].includes(m.kind)&&(m.from==null||validClub(m.from))&&(m.to==null||validClub(m.to))&&(m.protectedIds==null||Array.isArray(m.protectedIds)&&m.protectedIds.every(pid)&&new Set(m.protectedIds).size===m.protectedIds.length&&(!m.selectedId||!m.protectedIds.includes(m.selectedId)))),'NPC 거래 이력이 잘못되었습니다.');
      }
      if(x.lifeV2?.national)need(x.lifeV2.national.every(n=>n&&typeof n==='object'&&(n.tournament==null||(['올림픽','아시안게임'].includes(n.tournament)&&int(n.rank,1,4)&&int(n.year,2027,x.year)))), '국제대회 결과 정보가 잘못되었습니다.');
      const clock=milClock(x.year,x.week),validDuty=m=>{if(!obj(m)||!['unserved','applying','serving','sports','done'].includes(m.status)||!int(m.deferUntil,0,20000)||!int(m.attempts,0,100)||!int(m.hours,0,544))return false;
        if(['unserved','applying'].includes(m.status))return m.kind==null&&m.start==null&&m.end==null&&m.medal==null&&m.hours===0&&(m.status!=='applying'||m.deferUntil>clock);
        if(m.kind==='legacy')return m.status==='done'&&m.start==null&&m.end==null&&m.hours===0&&m.medal==null;
        if(!['army','sangmu','sports'].includes(m.kind)||!int(m.start,0,clock)||m.end!==m.start+(m.kind==='sports'?SPORT_DURATION:MIL_DURATION))return false;
        if(m.kind==='sports'){if(!['sports','done'].includes(m.status)||!obj(m.medal)||!int(m.medal.year,2027,x.year)||m.medal.year!==2027+Math.floor(m.start/48)||!['올림픽','아시안게임'].includes(m.medal.tournament)||!int(m.medal.rank,1,m.medal.tournament==='올림픽'?3:1)||m.hours!==Math.min(544,(clock-m.start)*4))return false;}
        else if(!['serving','done'].includes(m.status)||m.medal!=null||m.hours!==0)return false;
        return m.status==='done'?m.end<=clock:m.end>clock;
      };
      if(x.militaryV1!=null)need(validDuty(x.militaryV1)&&(!['serving','applying'].includes(x.militaryV1.status)||['KBO','MLB','INDY'].includes(x.phase)&&!x.flags.faUnsigned),'플레이어 병역 정보가 잘못되었습니다.');
      const mp=x.pending.filter(e=>e.type==='militaryChoice');need(mp.length<=1&&mp.every(e=>x.militaryV1?.status==='unserved'&&x.age>=19&&typeof e.data.forced==='boolean'&&e.data.forced===(x.age>=28)&&typeof e.data.canApply==='boolean'&&e.data.canApply===(x.age<=27)&&int(e.data.odds,0,100)),'입대 선택 정보가 잘못되었습니다.');
      for(const lg of ['KBO','MLB']){const z=x.lifeV2?.leagues?.[lg];if(!z)continue;need((z.nationalYear==null||int(z.nationalYear,2027,x.year))&&(z.milV==null||z.milV===1),'NPC 대표팀 정보가 잘못되었습니다.');for(const n of [...z.players,...(z.retired||[]),...(z.archive||[])]){const live=z.players.includes(n);if(n.duty!=null)need(validDuty(n.duty)&&(!live||!!n.military===(n.duty.status==='serving')),'NPC 병역 정보가 잘못되었습니다.');else if(live&&(z.milV===1&&lg==='KBO'&&!n.foreign&&(!n.nationality||n.nationality==='KR')||n.nationality==='KR'))need(false,'NPC 병역 상태가 누락되었습니다.');}}
      need(x.career.every(c=>c.ovr==null||num(c.ovr)&&c.ovr>=0&&c.ovr<=100),'시즌 능력치 오류');
      return {ok:true,name:x.name,age:x.age,year:x.year,week:x.week,phase:x.phase};
    }catch(e){return {ok:false,error:e.message};}
  }
  function restoreBackup(raw) {
    const info=inspectBackup(raw);if(!info.ok)return info;
    const previous=S;let candidate;
    try {candidate=JSON.parse(raw.replace(/^\uFEFF/,''));S=candidate;migrateSave();candidate=S;}catch(e){S=previous;return {ok:false,error:'저장 데이터 호환 처리에 실패했습니다.'};}finally{S=previous;}
    try{const slots=readSlots(); if(!S)activeSlot=slots.active; slots.slots[activeSlot]=candidate;slots.active=activeSlot;if(!writeSlots(slots))throw Error("write");}catch(e){saveNotice(false);return {ok:false,error:'저장 공간 또는 권한 문제로 복원하지 못했습니다. 기존 저장은 변경하지 않았습니다.'};}
    S=candidate;applySlotNames();saveNotice(true);return {ok:true};
  }
  function restoreToSlot(raw,i){if(!Number.isInteger(i)||i<0||i>=SLOT_COUNT)return {ok:false,error:'슬롯 오류'};const r=inspectBackup(raw);if(!r.ok)return r;const old=S;let candidate;try{S=JSON.parse(raw.replace(/^\uFEFF/,''));migrateSave();candidate=S;}catch(e){return {ok:false,error:'저장 호환 처리 실패'};}finally{S=old;}try{const x=readSlots();if(S&&activeSlot!==i){captureNameModes();x.slots[activeSlot]=S;}x.slots[i]=candidate;x.active=i;if(!writeSlots(x))return {ok:false,error:'저장 공간 또는 권한 오류'};S=candidate;activeSlot=i;applySlotNames();npcCache=null;return {ok:true};}catch(e){return {ok:false,error:'저장 실패'};}}
  function migrateSave(){ if(!Object.hasOwn(S.settings,"careerDifficulty"))S.settings.careerDifficulty="normal"; militaryState(); brandState(); if (!S.chart) newChart(); if (!S.fpos) S.fpos = 'RF'; if (S.trust == null) S.trust = 50; if (!S.secret) S.secret = {}; if (S.sus == null) S.sus = 0; if (!S.obsess) S.obsess = {}; if (!S.look) S.look = {}; if (!S.look.profileSeed) S.look.profileSeed = hashSeed([S.name, S.num, S.age, S.school, S.year].join('|')); if (!S.lifeV2) { careerLife(); S.news=(S.news||[]).map(n=>({...n,m:'이전 버전 · 가상 뉴스'})); } if(!S.look.skin)S.look.skin="#f0c8a8"; if(!S.look.hair)S.look.hair="#1e1612"; if(S.settings.askKey==null)S.settings.askKey=true; strategyState(); if(S.phase==='KBO'||S.faV2)faState(); if(S.phase==='KBO'||S.lifeV2?.leagues?.KBO)npcKbo(); if(S.phase==='MLB'||S.lifeV2?.leagues?.MLB)npcMlb(); if(S.lifeV2?.leagues?.KBO)npcBindLabels(S.lifeV2.leagues.KBO);if(S.lifeV2?.leagues?.MLB)npcBindMlbLabels(S.lifeV2.leagues.MLB); if(S.faV2?.market){for(const e of S.pending)if(e.type==='fa'&&e.data.marketV2)e.data.offers=S.faV2.market.offers;} if(S.phase==='RETIRED'&&!S.endingV1)S.endingV1=captureEnding(); }
  function load(){try{const x=readSlots();return selectSlot(x.active)?S:null;}catch(e){saveNotice(false);return null;}}
  function hasSave(){return slotList().some(v=>v.occupied);}
  function wipe(){return deleteSlot(activeSlot);}
  // v2.5.0: informational notifications never resolve a decision or consume RNG.
  const QUIET_TITLES = new Set(['코치의 조언','슬럼프 기미','팬레터','동기와 특훈','인터뷰 요청','스카우트 방문',
    '스프링캠프','시범경기','마무리 훈련','스토브리그','동계훈련','주말리그 시즌','U-리그 시즌',
    '스프링캠프 결산','마무리 훈련 결산']);
  function quietNotice(ev) { return ev?.type === 'msg' && typeof ev.data?.title === 'string' && (QUIET_TITLES.has(ev.data.title) || /^\d{4} 시즌 결산$/.test(ev.data.title)); }
  function noticeInbox() { if (!Array.isArray(S.noticeInbox)) S.noticeInbox=[]; return S.noticeInbox; }
  function collectNotices() {
    const quiet=[], keep=[];
    for (const ev of S.pending) (quietNotice(ev) ? quiet : keep).push(ev);
    if (!quiet.length) return 0;
    const inbox=noticeInbox();
    for (const ev of quiet) inbox.unshift({title:ev.data.title,text:String(ev.data.text||''),date:dateStr(),week:S.stats.weeks});
    // A bounded, career-long inbox; newest messages first.
    if(inbox.length>1000) inbox.length=1000;
    S.pending=keep;
    return quiet.length;
  }
  function seasonEndWeek() { return amateur() ? 40 : seasonCfg().end; }
  function autoSeasonTarget() { const end=seasonEndWeek(); return S.phase==='RETIRED'||S.week>=end ? null : {year:S.year,phase:S.phase,week:end}; }
  function autoTargetReached(target) { return !!target && (S.year!==target.year || S.phase!==target.phase || S.week>=target.week); }
  function addLog(t) { S.log.unshift({ d: dateStr(), t }); if (S.log.length > 60) S.log.length = 60; }

  // ---------- 팀/구장 정보 ----------
  function teamInfo(id) { return KBO_TEAMS.find((t) => t.id === id) || MLB_TEAMS.find((t) => t.id === id) || INDY_TEAMS.find((t) => t.id === id); }
  function myColors() {
    if (amateur()) { const s = amSchool(); return { c1: s.c1, c2: s.c2, name: s.name, short: s.name, park: s.name + ' 운동장' }; }
    const t = teamInfo(S.team);
    return { c1: t.c1, c2: t.c2, name: t.name, short: t.short || t.id, park: t.park };
  }
  function affiliation() {
    if (amateur()) return `${amSchool().name} ${S.grade}학년`;
    if (S.phase === 'RETIRED') return '은퇴';
    if(militaryActive())return `${teamInfo(S.team).name} · ${militaryLabel(militaryState())}`;
    if(S.flags.faUnsigned)return 'FA 미계약 · 개인 훈련';
    return `${teamInfo(S.team).name} · ${LEVEL_LABEL[S.level]}`;
  }
  function league() { return S.phase === 'MLB' ? 'MLB' : S.phase === 'INDY' ? 'INDY' : 'KBO'; }
  function seasonCfg() { return SEASON[league()]; }
  function inRegular() {
    if (amateur() || S.phase === 'RETIRED') return false;
    const c = seasonCfg();
    return S.week >= c.reg[0] && S.week <= c.reg[1];
  }
  function isOffseason() {
    if (amateur()) return S.week >= 40 || S.week < 8;
    const c = seasonCfg();
    return S.week > c.post[1] || S.week < c.reg[0] - 1;
  }

  // v2.6: bounded, persistent form and preparation; no additional random draws.
  const MANAGERS = [
    {name:'기본기 중시', bat:['def','eye'], pit:['ctl','pitch'], desc:'수비·선구안·제구를 중시한다.'},
    {name:'공격 야구', bat:['con','pow'], pit:['vel','stf'], desc:'타격 생산성과 구위를 중시한다.'},
    {name:'데이터 중심', bat:['eye','con'], pit:['ctl','stf'], desc:'영상 분석과 최근 경기력을 중시한다.'},
    {name:'체력 관리형', bat:['spd','def'], pit:['sta','ctl'], desc:'회복과 안정적인 경기 준비를 중시한다.'}
  ];
  function strategyState() {
    if (!S.strategyV1) S.strategyV1={strain:0,form:0,prep:0,fit:0,last:null,streak:0,context:'',slumps:0,slumpWeeks:0};
    return S.strategyV1;
  }
  function strategyContext() {
    const q=strategyState();
    const key=[S.phase,S.team??S.school,S.level??'',Math.floor((S.year-2027)/3)].join('|');
    const h=hashSeed(key);
    if(q.context!==key){q.context=key;q.fit=0;}
    const manager=MANAGERS[h%MANAGERS.length];
    return {q,manager,h};
  }
  function strategyInfo() {
    const {q,manager,h}=strategyContext();
    const pro=!amateur()&&S.phase!=='INDY'&&S.phase!=='RETIRED';
    const major=['KBO1','MLB'].includes(S.level);
    const batBase=S.level==='KBO1'?(isRookie()?62:57):S.level==='MLB'?63:0;
    const pitBase=S.level==='KBO1'?(isRookie()?62:58):S.level==='MLB'?63:0;
    const opponent=(base,k)=>base+(major?((hashSeed(`${S.team}|${Math.floor((S.year-2027)/3)}|${k}`)%9)-4):0);
    const kb=major&&S.phase==='KBO';const batDepth=kb?npcDepth(S.team,S.fpos):null,pitDepth=kb?npcDepth(S.team,'rotation'):null;
    const targetBat=kb?Math.round(batBase+clamp((batDepth.depth-62)*.55,-8,9)):opponent(batBase,S.fpos),targetPit=kb?Math.round(pitBase+clamp((pitDepth.depth-62)*.55,-8,9)):opponent(pitBase,'rotation');
    const bonus=q.fit*.22+(q.prep-6)*.20+q.form*.25-(q.strain>=60?3:0);
    const batScore=batOVR()+trustAdj()+bonus,pitScore=pitOVR()+trustAdj()+bonus;
    const fav=trainingList().filter(t=>(t.for==='B'?manager.bat:manager.pit).includes(t.id)).map(t=>t.id);
    const recovery=q.strain>=35||S.fat>=52||S.injury>0;
    const recommended=recovery?'rest':!S.flags.faUnsigned&&(q.form< -2||q.strain>=24)?'video':'train';
    const perf=clamp(1+(q.prep-6)*.004+q.form*.004-Math.max(0,q.strain-25)*.0016,.86,1.065);
    return {manager:manager.name,desc:manager.desc,fav,recommended,pro,major,targetBat:targetBat+(major?difficulty().competition:0),targetPit:targetPit+(major?difficulty().competition:0),batScore,pitScore,batRival:batDepth?.player?{id:batDepth.player.id,name:npcDisplayName(batDepth.player),skill:batDepth.player.skill,count:batDepth.count}:null,pitRival:pitDepth?.player?{id:pitDepth.player.id,name:npcDisplayName(pitDepth.player),skill:pitDepth.player.skill,count:pitDepth.count}:null,bonus,perf,strain:q.strain,form:q.form,prep:q.prep,fit:q.fit,last:q.last,slump:q.strain>=45};
  }
  function isPreferredTraining(id,manager=strategyContext().manager){ const t=TRAININGS.find(x=>x.id===id);return !!t&&(t.for==='B'?manager.bat:manager.pit).includes(id); }
  function strategyAction(act,sub,W){
    const {q,manager}=strategyContext();const was=q.strain>=45;
    const id=act==='camp'?S.camp?.focus:sub?.id;
    const practice=['train','lesson','camp'].includes(act)&&!!id&&!W.injury0;
    const fav=practice&&isPreferredTraining(id,manager);
    const recover=act==='rest'||act==='campLight';
    q.prep*=.70;q.fit*=.91;q.form*=.80;
    if(recover){q.strain-=22;q.form+=1.2;q.prep+=1.4;if(manager===MANAGERS[3])q.fit+=1.5;}
    else if(act==='video'){q.strain-=12;q.form+=2.5;q.prep+=2.8;q.fit+=manager===MANAGERS[2]?3:1;}
    else if(practice){
      q.streak=q.last===id?q.streak+1:1;
      q.strain+=Math.max(0,W.fat0-38)*.25+(q.streak>=3&&act!=='camp'?8:2)-(fav?2:0);
      q.prep+=(q.streak>=3&&act!=='camp'?.6:2.4)+(fav?2.1:0);
      q.fit+=fav?2.2:-.6;
      q.form+=fav?.8:.1;
    }else{q.strain-=4;}
    if(!practice)q.streak=0;
    q.last=practice?id:act;
    q.strain=clamp(q.strain,0,100);q.form=clamp(q.form,-10,10);q.prep=clamp(q.prep,0,14);q.fit=clamp(q.fit,-10,10);
    if(!was&&q.strain>=45){q.slumps++;W.gains.push('슬럼프 진입: 회복과 영상 분석이 필요하다.');}
    else if(was&&q.strain<45)W.gains.push('슬럼프에서 벗어나기 시작했다.');
    if(fav)W.gains.push('감독 선호 훈련 · 기용 평가 상승');
    if(q.strain>=45)W.gains.push('슬럼프: 경기력 저하');
  }
  function strategyResult(t,W){
    const q=strategyState();if(!W.games.length||W.exh||(!t.PA&&!t.OUTS))return;
    const was=q.strain>=45;
    // Compare rate performance, not weekly counting stats or bench playing time.
    let sum=0,n=0;
    if(t.PA>=8){const slg=(t.H+t.D+2*t.T+3*t.HR)/Math.max(1,t.AB);sum+=clamp(((t.H+t.BB)/t.PA+slg-.73)*9,-3,3);n++;}
    if(t.OUTS>=9){sum+=clamp((4.5-t.ER*27/t.OUTS)*.65,-3,3);n++;}
    if(n){const score=sum/n;q.form=clamp(q.form+score*.65,-10,10);q.strain=clamp(q.strain+(score< -1.3?3:score>1.3?-3:0),0,100);}
    if(!was&&q.strain>=45)q.slumps++;
    if(q.strain>=45)q.slumpWeeks++;
  }

  // ---------- 역할 ----------
  function batRole() {
    if (!isBatter()) return null;
    if (amateur() || S.phase === 'INDY') return 'starter';
    const thr = S.level === 'KBO1' ? (isRookie() ? 62 : 57) : S.level === 'MLB' ? 63 : 0;
    const st=strategyInfo();
    return st.batScore >= (st.major?st.targetBat:thr) ? 'starter' : 'bench';
  }
  function pitRole() {
    if (!isPitcher()) return null;
    if (amateur()) return 'SP';
    const thr = S.level === 'KBO1' ? (isRookie() ? 62 : 58) : S.level === 'MLB' ? 63 : 0;
    const st=strategyInfo();
    const o = st.pitScore - (st.major?st.targetPit-thr:0);
    if (S.pit.sta >= (S.pos === 'TW' ? 45 : 50) && o >= thr) return 'SP';
    if (o >= thr + 8 && S.pit.stf >= 60) return 'CL';
    return 'RP';
  }
  function trustAdj() { return ((S.trust == null ? 50 : S.trust) - 50) / 10; }
  function roleLabel() {
    if(militaryActive())return militaryLabel(militaryState());
    const r = [];
    const br = batRole(), pr = pitRole();
    if (br) r.push((br === 'starter' ? '주전 ' : '백업 ') + fpos().name);
    if (pr) r.push({ SP: '선발 투수', RP: '불펜 투수', CL: '마무리 투수' }[pr]);
    return r.join(' / ');
  }

  // ---------- 행동 ----------
  const TRAININGS = [
    { id: 'con', name: '타격 훈련', attr: 'con', for: 'B', desc: '컨택 ↑' },
    { id: 'pow', name: '웨이트 트레이닝', attr: 'pow', for: 'B', desc: '파워 ↑', extra: 'sta' },
    { id: 'eye', name: '선구안 훈련', attr: 'eye', for: 'B', desc: '선구안 ↑' },
    { id: 'spd', name: '주루 훈련', attr: 'spd', for: 'B', desc: '주력 ↑' },
    { id: 'def', name: '수비 훈련', attr: 'def', for: 'B', desc: '수비 ↑, 송구 ↑', extra: 'arm' },
    { id: 'vel', name: '구속 훈련', attr: 'vel', for: 'P', desc: '구속 ↑' },
    { id: 'ctl', name: '제구 훈련', attr: 'ctl', for: 'P', desc: '제구 ↑' },
    { id: 'stf', name: '구위 훈련', attr: 'stf', for: 'P', desc: '구위 ↑' },
    { id: 'sta', name: '체력 훈련', attr: 'sta', for: 'P', desc: '스태미나 ↑' },
    { id: 'pitch', name: '변화구 연마', attr: 'pitch', for: 'P', desc: '구종 레벨 ↑ / 신구종' },
  ];
  function trainingList() {
    return TRAININGS.filter((t) => (t.for === 'B' ? isBatter() : isPitcher()));
  }
  function ageMult() {
    const a = S.age;
    if (a <= 20) return 1.15; if (a <= 24) return 0.85; if (a <= 28) return 0.52; if (a <= 31) return 0.30; if (a <= 34) return 0.14; return 0.07;
  }
  function growAttr(k, mult) {
    if (k === 'vel') {
      const cap = S.caps.vel, cur = S.pit.vel;
      const f = clamp((cap - cur) / 12, 0.05, 1.2);
      const g = rnd(0.35, 0.95) * f * mult;
      // Never reduce a legacy attribute already above its potential.
      if (cur >= cap) return 0;
      S.pit.vel = Math.min(cap, +(cur + g).toFixed(1));
      return +(S.pit.vel - cur).toFixed(1);
    }
    const obj = ['ctl', 'stf', 'sta'].includes(k) ? S.pit : S.bat;
    const cap = S.caps[k], cur = obj[k];
    const f = clamp((cap - cur) / 28, 0.06, 1.2);
    const g = rnd(1.1, 2.5) * f * mult;
    if (cur >= cap) return 0;
    obj[k] = Math.min(cap, +(cur + g).toFixed(1));
    return +(obj[k] - cur).toFixed(1);
  }
  // ---------- 기간 (비시즌/캠프/시범경기/정규시즌/포스트시즌/마무리훈련) ----------
  const PERIOD_INFO = {
    off: { name: '스토브리그', desc: '경기 없음 · 휴식 효과 ↑ · 광고 촬영 페널티 없음', train: 1, color: '#868e96' },
    camp: { name: '스프링캠프', desc: '경기 없음 · 훈련 효과 1.3배', train: 1.3, color: '#12b886' },
    pre: { name: '시범경기', desc: '주 2경기 · 기록에 남지 않음', train: 1.1, color: '#7048e8' },
    reg: { name: '정규시즌', desc: '주 6경기(3연전 2번) · 광고 촬영 시 인기·신뢰 하락', train: 1, color: 'team' },
    post: { name: '포스트시즌', desc: '가을야구', train: 1, color: '#e5484d' },
    out: { name: '시즌 종료', desc: '팀 일정 끝 · 쉬면서 재정비', train: 1, color: '#868e96' },
    finish: { name: '마무리 훈련', desc: '경기 없음 · 훈련 효과 1.1배', train: 1.1, color: '#f08c00' },
    winter: { name: '동계훈련', desc: '대회 없음 · 훈련 효과 1.15배', train: 1.15, color: '#339af0' },
    season: { name: '시즌 중', desc: '주말마다 경기', train: 1, color: 'team' },
    tourn: { name: '대회 기간', desc: '토너먼트 진행', train: 1, color: '#e5484d' },
    ret: { name: '은퇴', desc: '', train: 1, color: '#868e96' },
  };
  function periodKey(w = S.week) {
    if (S.phase === 'RETIRED') return 'ret';
    if (amateur()) {
      if (w >= 44 || w < 8) return 'winter';
      const cal = amCal()[w];
      if (cal && cal.t === 'tourn') return 'tourn';
      return 'season';
    }
    const c = seasonCfg();
    if (w >= c.camp[0] && w <= c.camp[1]) return 'camp';
    if (w > c.camp[1] && w < c.reg[0]) return 'pre';
    if (w >= c.reg[0] && w <= c.reg[1]) return 'reg';
    const postEnd = c.post[0] < 90 ? c.post[1] : c.reg[1];
    if (c.post[0] < 90 && w >= c.post[0] && w <= c.post[1]) return S.post && S.post.alive ? 'post' : 'out';
    if (w > postEnd && w <= postEnd + 4) return 'finish';
    return 'off';
  }
  function period(w = S.week) {
    const k = periodKey(w);
    const P = Object.assign({ k }, PERIOD_INFO[k]);
    if (k === 'reg' && !amateur()) { const c = seasonCfg(); P.desc = `${w - c.reg[0] + 1} / ${c.reg[1] - c.reg[0] + 1}주차 · ` + P.desc; }
    if (k === 'tourn' && S.hs.tourn) P.name = S.hs.tourn.alive ? S.hs.tourn.name : `${S.hs.tourn.name} (탈락)`;
    if (k === 'season') P.name = S.phase === 'UNI' ? 'U-리그 시즌' : '주말리그 시즌';
    return P;
  }
  // 1년 48주를 기간별로 나눈 타임라인
  function timeline() {
    const out = [];
    for (let w = 0; w < 48; w++) {
      const k = periodKey(w) === 'out' ? 'post' : periodKey(w);
      if (out.length && out[out.length - 1].k === k) out[out.length - 1].n++;
      else out.push({ k, n: 1, name: PERIOD_INFO[k].name, color: PERIOD_INFO[k].color, from: w });
    }
    return out;
  }
  const hasStaff = (k) => !!(S.staff && S.staff[k]);
  const hasFac = (k) => !!(S.facil && S.facil.includes(k));
  function trainMult() {
    let m = ageMult();
    m *= (hasStaff('analyst') ? 1.1 : 1) * (hasFac('gym') ? 1.06 : 1) * (hasFac('lab') ? 1.08 : 1);
    if (S.fat > 70) m *= 0.55; else if (S.fat > 50) m *= 0.82;
    m *= 0.9 + S.mental / 500;
    m *= PERIOD_INFO[periodKey()].train * difficulty().growth;
    return m;
  }
  // v2.6.1: preferred practice includes a supervised core-skills circuit.
  function preferredSupport(id,m,add){
    if(!isPreferredTraining(id))return;
    const t=TRAININGS.find(x=>x.id===id), keys=t.for==='B'?['con','pow','eye']:['ctl','stf','sta','vel'];
    const value=k=>k==='vel'?(S.pit.vel-118)*2.5: ['ctl','stf','sta'].includes(k)?S.pit[k]:S.bat[k];
    const cap=k=>k==='vel'?(S.caps.vel-118)*2.5:S.caps[k];
    const candidates=keys.filter(k=>k!==t.attr&&cap(k)-value(k)>.15).sort((a,b)=>(cap(b)-value(b))-(cap(a)-value(a)));
    if(!candidates.length)return;
    const exhausted=t.attr!=='pitch'&&cap(t.attr)-value(t.attr)<.2;
    add(candidates[0],growAttr(candidates[0],m*(exhausted?1.15:.65)));
  }
  const PITCH_ORDER = ['SL', 'CU', 'CH', 'FS', 'FC', 'SI', 'SW'];
  function doTraining(id, sub, lesson, mOverride) {
    const out = [];
    const m = mOverride || trainMult() * (lesson ? 1.8 : 1);
    if (id === 'pitch') {
      let k = sub;
      if (!k || !S.pit.pitches[k]) {
        if (k && !S.pit.pitches[k]) {
          const cnt = Object.keys(S.pit.pitches).length;
          const p = clamp(0.55 - cnt * 0.07 + (S.pot - 60) * 0.006, 0.12, 0.8) * (lesson ? 1.4 : 1);
          if (chance(p)) { S.pit.pitches[k] = 1; out.push(`새 구종 ${PITCHES[k].name} 습득!`); }
          else out.push(`${PITCHES[k].name} 연습... 아직 감이 오지 않는다.`);
        }
      } else {
        const lv = S.pit.pitches[k];
        const p = clamp((7 - lv) / 7 * 0.75 * m, 0.08, 0.95);
        if (lv < 7 && chance(p)) { S.pit.pitches[k] = lv + 1; out.push(`${PITCHES[k].name} 레벨 ${lv + 1}!`); }
        else out.push(`${PITCHES[k].name} 다듬는 중...`);
      }
      const g = growAttr('stf', m * 0.35);
      if (g > 0) out.push(`구위 +${g}`);
    } else {
      const t = TRAININGS.find((x) => x.id === id);
      const g = growAttr(t.attr, m);
      out.push(`${ATTR_NAME[t.attr]} +${g}${t.attr === 'vel' ? 'km/h' : ''}`);
      if (t.extra) { const g2 = growAttr(t.extra, m * 0.5); out.push(`${ATTR_NAME[t.extra]} +${g2}`); }
    }
    preferredSupport(id,m,(k,g)=>{if(g>0)out.push(`연계 기본기: ${ATTR_NAME[k]} +${g}${k==='vel'?'km/h':''}`);});
    S.fat = clamp(S.fat + (lesson ? 18 : 13) + rnd(-2, 2), 0, 100);
    if (S.fat > 78 && chance(0.09 * difficulty().injury * (hasStaff('nutri') ? 0.5 : 1))) out.push(injure(ri(1, 3)));
    return out;
  }
  const ATTR_NAME = { con: '컨택', pow: '파워', eye: '선구안', spd: '주력', def: '수비', arm: '송구', vel: '구속', ctl: '제구', stf: '구위', sta: '스태미나' };

  function injure(weeks) {
    S.injury = Math.max(S.injury, weeks);
    S.injCount++;
    S.mental = clamp(S.mental - 6, 0, 100);
    if (S.phase !== 'HS' && !S.rel.seoyun) S.flags.meetSeoyun = true;
    addLog(`부상! ${weeks}주 동안 경기와 훈련이 어렵다.`);
    return `부상 발생! (${weeks}주 결장)`;
  }

  function actions() {
    if(militaryActive())return [{id:'military',name:'복무 1주 진행',icon:'cal',sub:'복무 중 공식 경기·구단 급여 없음'}];
    const pro = S.phase === 'KBO' || S.phase === 'MLB';
    if(S.flags.faUnsigned) return [{id:'train',name:'개인 훈련',icon:'train',sub:'미계약 상태'},{id:'rest',name:'휴식',icon:'rest',sub:'다음 제안 기다리기'}];
    if (pro && campKey()) {
      if (!campActive()) return [{ id: 'campPlan', name: '캠프 계획', icon: 'cal', sub: '집중 훈련과 프로그램 고르기' }];
      const nm = PERIOD_INFO[periodKey()].name;
      return [
        { id: 'camp', name: `${nm} 1주`, icon: 'train', sub: `${S.camp.name} 집중 · ${S.camp.packName}` },
        { id: 'campLight', name: '컨디션 조절', icon: 'rest', sub: '훈련 절반 · 피로 크게 회복' },
        { id: 'campAll', name: '끝까지 진행', icon: 'chart', sub: `남은 ${campWeeksLeft()}주 자동 · 피로 높으면 조절` },
      ];
    }
    const list = [
      { id: 'train', name: '훈련', icon: 'train', sub: '능력치를 키운다', disabled: S.injury > 0 ? '부상 중' : null },
      { id: 'rest', name: '휴식', icon: 'rest', sub: '피로 회복, 멘탈 회복' },
    ];
    if (pro) {
      list.push({ id: 'video', name: '영상 분석', icon: 'chart', sub: '경기 감각 회복 · 피로 적음' });
      list.push({ id: 'lesson', name: '개인 레슨', icon: 'star', sub: `효과 1.8배 · ${won(lessonCost())}`, disabled: S.injury > 0 ? '부상 중' : (S.money < lessonCost() ? '돈 부족' : null) });
      const adDone = S.flags.adYear === S.year;
      list.push({id:'ad',name:'광고 촬영',icon:'coin',sub:adDone?'올해 촬영 완료':canAdvertise()?`수입 ${won(adIncome())} · ${inRegular()?'시즌 중 신뢰 하락':'연 1회'}`:'인지도 또는 지역·프랜차이즈 스타 필요',disabled:adDone?'광고는 1년에 한 번만 찍을 수 있어요':!canAdvertise()?'광고 제안을 받을 인지도 필요':null});
      list.push({ id: 'fan', name: '팬 서비스', icon: 'heart', sub: '인기 ↑ 멘탈 ↑' });
    } else {
      list.push({ id: 'video', name: '영상 분석', icon: 'chart', sub: '선구안/제구 소폭 ↑, 피로 적음' });
      if (S.phase === 'HS') list.push({ id: 'study', name: '공부', icon: 'cal', sub: '멘탈 ↑ (부모님이 좋아한다)' });
      else list.push({ id: 'job', name: '아르바이트', icon: 'coin', sub: '돈 80만원 · 피로 ↑' });
    }
    return list;
  }
  const lessonCost = () => (S.phase === 'MLB' ? 15000000 : 5000000);
  const adIncome = () => brandInfo().sponsor?.amount || adBase();

  // ---------- 주간 진행 ----------
  // planWeek: 행동 적용 + 경기 일정 생성, 중요 경기가 있으면 key 반환
  // ---------- 스프링캠프 / 마무리 훈련: 집중 훈련 ----------
  const CAMP_PACKS = [
    { id: 'team', name: '구단 기본 프로그램', cost: 0, mult: 1.0, fat: 7, desc: '팀 훈련 일정 그대로. 추가 비용 없음' },
    { id: 'trainer', name: '개인 트레이너 동행', cost: 30000000, mult: 1.2, fat: 5, mental: 1, desc: '전담 트레이너가 컨디션까지 관리' },
    { id: 'academy', name: '미국 트레이닝 아카데미', cost: 100000000, mult: 1.4, fat: 5, sub: true, desc: '데이터 분석 장비로 약점까지 함께 보완' },
    { id: 'legend', name: '레전드 1:1 특별 과외', cost: 300000000, mult: 1.7, fat: 6, sub: true, burst: true, desc: '은퇴한 레전드가 직접 지도. 가끔 눈에 띄게 성장' },
  ];
  const campCost = (p) => Math.round(p.cost * (S.phase === 'MLB' ? 2 : 1));
  function campKey() { const k = periodKey(); return (k === 'camp' || k === 'finish') && (S.phase === 'KBO' || S.phase === 'MLB') ? `${S.year}-${k}` : null; }
  function campActive() { if(militaryActive()||S.flags.faUnsigned) return false; const k = campKey(); return !!k && S.camp && S.camp.key === k; }
  function campNeedsPlan() { if(militaryActive()||S.flags.faUnsigned) return false; const k = campKey(); return !!k && !(S.camp && S.camp.key === k); }
  function campInfo() {
    const k = campKey();
    return { packs: CAMP_PACKS.map((p) => Object.assign({}, p, { cost: campCost(p) })), focus: trainingList(), name: k ? PERIOD_INFO[periodKey()].name : '', camp: campActive() ? S.camp : null, weeks: k ? campWeeksLeft() : 0 };
  }
  function campWeeksLeft() {
    let n = 0; const k = periodKey();
    for (let w = S.week; w < 48 && periodKey(w) === k; w++) n++;
    return n;
  }
  function setCamp(focus, pitch, packId) {
    if(militaryActive())return {ok:false,msg:"복무 중에는 캠프에 참가할 수 없어요."};
    const p = CAMP_PACKS.find((x) => x.id === packId) || CAMP_PACKS[0];
    const cost = campCost(p);
    if (S.money < cost) return { ok: false, msg: '돈이 부족해요.' };
    S.money -= cost;
    const t = TRAININGS.find((x) => x.id === focus);
    S.camp = { key: campKey(), focus, pitch: pitch || null, pack: p.id, name: t ? t.name : focus, packName: p.name, gain: {}, weeks: 0 };
    addLog(`${PERIOD_INFO[periodKey()].name}: ${t ? t.name : focus} 집중 (${p.name}${cost ? `, ${won(cost)}` : ''})`);
    save();
    return { ok: true };
  }
  function campWeek(W, light) {
    const c = S.camp, p = CAMP_PACKS.find((x) => x.id === c.pack);
    const out = [];
    const add = (k, g) => { if (g > 0) { c.gain[k] = +((c.gain[k] || 0) + g).toFixed(1); out.push(`${ATTR_NAME[k]} +${g}${k === 'vel' ? 'km/h' : ''}`); } };
    c.weeks++;
    if (S.injury > 0) {
      S.injury = Math.max(0, S.injury - 1); S.fat = clamp(S.fat - 15, 0, 100);
      W.gains = ['재활 훈련', '피로 회복']; W.lines.push(`${PERIOD_INFO[periodKey()].name} 재활 (${c.weeks}주차)`); return;
    }
    const m = trainMult() * p.mult * (light ? 0.5 : 1.1);
    if (c.focus === 'pitch') {
      out.push(...doTraining('pitch', c.pitch, false, m));
      if (p.sub) add('ctl', growAttr('ctl', m * 0.3));
    } else {
      const t = TRAININGS.find((x) => x.id === c.focus);
      add(t.attr, growAttr(t.attr, m));
      if (t.extra) add(t.extra, growAttr(t.extra, m * 0.45));
      preferredSupport(c.focus,m,add);
      if (p.sub) {
        // 아카데미 이상: 가장 약한 보조 능력치도 함께
        const keys = isBatter() ? ['con', 'pow', 'eye', 'spd', 'def'] : ['ctl', 'stf', 'sta'];
        const obj = (k) => (['ctl', 'stf', 'sta'].includes(k) ? S.pit : S.bat)[k];
        const weak = keys.filter((k) => k !== t.attr).sort((a, b) => obj(a) - obj(b))[0];
        add(weak, growAttr(weak, m * 0.35));
      }
      if (p.burst && !light && chance(0.15)) { const g = growAttr(t.attr, m * 1.2); add(t.attr, g); out.push('레전드의 한마디에 감을 잡았다!'); }
    }
    if (light) { S.fat = clamp(S.fat - 18, 0, 100); S.mental = clamp(S.mental + 3, 0, 100); out.push('컨디션 조절 (피로 회복)'); }
    else { S.fat = clamp(S.fat + p.fat, 0, 100); if (p.mental) S.mental = clamp(S.mental + p.mental, 0, 100); }
    W.gains = out;
    W.lines.push(`${PERIOD_INFO[periodKey()].name} ${c.weeks}주차: ${c.name} 집중${light ? ' (가볍게)' : ''}`);
  }
  function campSummary(prevKey) {
    const c = S.camp;
    if (!c || !c.key.endsWith(prevKey)) return;
    const g = Object.entries(c.gain).map(([k, v]) => `${ATTR_NAME[k]} +${v}`).join(', ');
    S.pending.push({ type: 'msg', data: { title: `${PERIOD_INFO[prevKey].name} 결산`, icon: 'chart', text: `${c.packName}에서 ${c.weeks}주 동안 ${c.name}에 집중했다.\n\n${g || '눈에 띄는 변화는 없었다.'}` } });
    S.camp = null;
  }

  function planWeek(act, sub) {
    const W = { act, fat0:S.fat, injury0:S.injury, lines: [], gains: [], games: [], key: null, money0: S.money, fame0: S.fame, anim: { spray: [], pitches: [] } };
    S.wk = W;
    if(militaryActive()){W.military=true;return null;}
    applyAction(act, sub, W);
    strategyAction(act, sub, W);
    buildWeekGames(W);
    return W.key;
  }
  function applyAction(act, sub, W) {
    if (act === 'camp' || act === 'campLight') { if (campActive()) campWeek(W, act === 'campLight'); }
    else if (act === 'train') { W.gains = doTraining(sub.id, sub.pitch, false); W.lines.push(`${sub.name}`); }
    else if (act === 'lesson') {
      S.money -= lessonCost(); W.gains = doTraining(sub.id, sub.pitch, true); W.lines.push(`개인 레슨: ${sub.name}`);
    } else if (act === 'rest') {
      const h = HOUSES.find((x) => x.id === S.house);
      const offRest = ['off', 'out', 'winter'].includes(periodKey());
      S.fat = clamp(S.fat - 34 - h.cond - (offRest ? 12 : 0) - (hasFac('recovery') ? 10 : 0), 0, 100); S.mental = clamp(S.mental + (offRest ? 9 : 6), 0, 100);
      W.gains = offRest ? ['비시즌 휴식: 피로 완전 회복', '멘탈 +9'] : ['피로 크게 회복', '멘탈 +6'];
      if (S.injury > 0) { W.gains.push('재활 진행'); }
      W.lines.push('휴식');
    } else if (act === 'video') {
      if (isBatter()) W.gains.push(`선구안 +${growAttr('eye', trainMult() * 0.55)}`);
      if (isPitcher()) W.gains.push(`제구 +${growAttr('ctl', trainMult() * 0.55)}`);
      S.fat = clamp(S.fat + 3, 0, 100); W.lines.push('영상 분석');
    } else if (act === 'study') {
      S.mental = clamp(S.mental + 10, 0, 100); S.fat = clamp(S.fat - 12, 0, 100);
      W.gains = ['멘탈 +10', '피로 소폭 회복']; W.lines.push('공부');
    } else if (act === 'job') {
      S.money += 800000; S.fat = clamp(S.fat + 9, 0, 100); S.mental = clamp(S.mental - 1, 0, 100);
      W.gains = ['아르바이트 +80만원', '피로 +9']; W.lines.push('아르바이트');
    } else if (act === 'ad') {
      if(!canAdvertise()||S.flags.adYear===S.year){W.lines.push('광고 촬영 조건 미충족');return;}
      const inc = adIncome(); S.money += inc;brandState().adEarned+=inc; S.fat = clamp(S.fat + 5, 0, 100);
      S.flags.adYear = S.year;
      if (inRegular()) {
        S.fame = clamp(S.fame - 8, 0, 100); S.trust = clamp(S.trust - 15, 0, 100);
        W.gains = [`광고 수입 +${won(inc)}`, '인기 -8', '감독 신뢰 -15'];
        W.lines.push('시즌 중 광고 촬영. "야구에 집중 안 하냐"는 기사가 났고 감독님 표정이 굳었다.');
      } else { S.fame = clamp(S.fame + 1, 0, 100); W.gains = [`광고 수입 +${won(inc)}`, '인기 +1']; W.lines.push('광고 촬영'); }
    } else if (act === 'fan') {
      S.fame = clamp(S.fame + 3, 0, 100); S.mental = clamp(S.mental + 5, 0, 100); S.fat = clamp(S.fat + 2, 0, 100);
      W.gains = ['인기 +3', '멘탈 +5']; W.lines.push('팬 사인회');
    } else if (act === 'date') {
      const r = doDate(sub.hid, sub.place, sub.bonus || 0);
      W.gains = r.gains; W.lines.push(`데이트: ${r.place}`); W.dateLine = r.line; W.dateHid = sub.hid; W.dateNarr = !!r.narr; W.dateNight = !!r.night;
    }
  }

  // 주간 경기 생성
  function buildWeekGames(W) {
    W.ctx = null;
    if (amateur()) return buildHSWeek(W);
    if (S.phase === 'RETIRED' || S.flags.faUnsigned) return;
    const c = seasonCfg();
    if (periodKey() === 'pre' && S.phase !== 'INDY') return buildPreWeek(W);
    if (S.week >= c.reg[0] && S.week <= c.reg[1]) return buildRegWeek(W, c);
    if (S.week >= c.post[0] && S.week <= c.post[1]) return buildPostWeek(W, c);
  }

  function hsTeamLevels(oppStr) {
    const sc = amSchool();
    const base = S.phase === 'UNI' ? 41 : 36;
    const myImpact = (ovr() - 45) * 0.25;
    const our = base + (sc.str - 60) * 0.35 + myImpact * 0.2;
    const their = base + (oppStr - 60) * 0.35;
    return { teamOff: our, teamPit: our, oppOff: their, oppPit: their };
  }
  function buildHSWeek(W) {
    const cal = amCal()[S.week];
    if (!cal) return;
    if (S.hs.path === 'MLB' && S.week >= 32) return;
    const uL = S.phase === 'UNI' ? 5 : 0;
    const games = [];
    if (cal.t === 'league') {
      for (let i = 0; i < 2; i++) {
        const oppSc = pick(amPool());
        games.push({ kind: 'hs', label: `${cal.nm || '주말리그'} vs ${oppSc.name}`, opp: { name: oppSc.name, c1: oppSc.c1, c2: oppSc.c2 }, L: 40 + uL + rnd(-2, 3), lv: hsTeamLevels(oppSc.str + rnd(-5, 5)) });
      }
    } else {
      if (cal.start) S.hs.tourn = { name: cal.name, round: cal.short ? 3 : 0, alive: true };
      const T = S.hs.tourn;
      if (!T || !T.alive) return;
      const n = cal.short ? 3 : 2;
      for (let i = 0; i < n && T.round + i < ROUNDS.length; i++) {
        const rd = T.round + i;
        const oppSc = pick(amPool());
        const oppStr = 62 + rd * 2.8 + rnd(-5, 5);
        games.push({ kind: 'tourn', round: rd, label: `${T.name} ${ROUNDS[rd]} vs ${oppSc.name}`, opp: { name: oppSc.name, c1: oppSc.c1, c2: oppSc.c2 }, L: 41 + uL + rd * 1.6, lv: hsTeamLevels(oppStr), key: rd >= 3 });
      }
    }
    W.games = games;
    const ki = games.findIndex((g) => g.key);
    if (ki >= 0 && S.injury === 0) {
      // 중요 경기 전에 열리는 경기는 미리 결과를 낸다 (지면 중요 경기 없음)
      let alive = true;
      for (let i = 0; i < ki; i++) { games[i].pre = simGame(games[i]); if (cal.t === 'tourn' && !games[i].pre.win) alive = false; }
      if (alive) W.key = keyInfo(games[ki], ki); else games[ki].key = false;
    } else games.forEach((g) => (g.key = false));
  }

  function ensureTeams() {
    if (S.phase === 'KBO' && (!S.teams || !S.teams.LG)) {
      S.teams = {};
      KBO_TEAMS.forEach((t) => (S.teams[t.id] = { str: rnd(54, 66), w: 0, l: 0, d: 0 }));
    }
  }
  function myTeamLevels(oppStr) {
    if (S.phase === 'KBO') {
      const my = S.level === 'KBO1' ? npcPower(S.team) : 48;
      const op = S.level === 'KBO1' ? oppStr : 48 + rnd(-3, 3);
      return { teamOff: my, teamPit: my, oppOff: op, oppPit: op };
    }
    const L = LEVEL_L[S.level];
    const my = S.level === 'MLB' ? S.teamStr : L;
    const op = S.level === 'MLB' ? oppStr : L + rnd(-3, 3);
    return { teamOff: my, teamPit: my, oppOff: op, oppPit: op };
  }
  function buildPreWeek(W) {
    const pool = S.phase === 'KBO' ? KBO_TEAMS.filter((t) => t.id !== S.team) : MLB_TEAMS.filter((t) => t.id !== S.team);
    W.exh = true;
    W.games = [0, 1].map((i) => {
      const ot = pick(pool);
      const L = S.phase === 'KBO' ? 56 : 62;
      return { kind: 'exh', label: `시범경기 vs ${ot.name}`, opp: { id: ot.id, name: ot.name, c1: ot.c1, c2: ot.c2 }, L, lv: { teamOff: L, teamPit: L, oppOff: L, oppPit: L } };
    });
  }
  // KBO 3연전 일정: 10개 팀 라운드로빈(원형 방식), 한 주 = 화~목, 금~일 두 시리즈
  function roundPairs(r) {
    const ids = KBO_TEAMS.map((t) => t.id);
    const others = ids.slice(1);
    const rot = ((r % 9) + 9) % 9;
    const list = [ids[0], ...others.slice(rot), ...others.slice(0, rot)];
    const pairs = [];
    for (let i = 0; i < 5; i++) {
      const a = list[i], b = list[9 - i];
      const flip = (Math.floor(r / 9) + r + i) % 2 === 0;
      pairs.push(flip ? [a, b] : [b, a]);
    }
    return pairs;
  }
  function kboRound(week, half) { return (week - SEASON.KBO.reg[0]) * 2 + half + (S.year % 9) * 3; }
  function weekSeries(week = S.week) {
    if (S.phase === 'KBO') {
      const c = SEASON.KBO;
      if (week < c.reg[0] || week > c.reg[1]) return [];
      return [0, 1].map((h) => { const pr = roundPairs(kboRound(week, h)).find((p) => p.includes(S.team)); const home = pr[0] === S.team; return { opp: home ? pr[1] : pr[0], home }; });
    }
    if (S.phase === 'INDY') {
      const c = SEASON.INDY;
      if (week < c.reg[0] || week > c.reg[1]) return [];
      if (!S.mlbSeries || S.mlbSeries.w !== S.year * 100 + week) {
        const o = shuffle(INDY_TEAMS.filter((t) => t.id !== S.team)).slice(0, 2);
        S.mlbSeries = { w: S.year * 100 + week, list: o.map((t, i) => ({ opp: t.id, home: (week + i) % 2 === 0 })) };
      }
      return S.mlbSeries.list;
    }
    if (S.phase === 'MLB') {
      if (!S.mlbSeries || S.mlbSeries.w !== S.year * 100 + week) {
        const o = shuffle(MLB_TEAMS.filter((t) => t.id !== S.team)).slice(0, 2);
        S.mlbSeries = { w: S.year * 100 + week, list: o.map((t, i) => ({ opp: t.id, home: (week + i) % 2 === 0 })) };
      }
      return S.mlbSeries.list;
    }
    return [];
  }
  function buildRegWeek(W, c) {
    ensureTeams();
    const games = [];
    const top = S.level === 'KBO1' || S.level === 'MLB';
    const SER = ['화~목', '금~일'];
    if (S.phase === 'KBO') W.leaguePairs = [0, 1].map((h) => roundPairs(kboRound(S.week, h)));
    const series = weekSeries();
    series.forEach((sr, h) => {
      let opp, oppStr;
      if (S.phase === 'KBO') {
        if (S.level === 'KBO1') {
          const ot = teamInfo(sr.opp);
          opp = { id: ot.id, name: ot.name, c1: ot.c1, c2: ot.c2, park: ot.park };
          oppStr = npcPower(ot.id);
        } else {
          const ot = pick(KBO_TEAMS.filter((t) => t.id !== S.team));
          opp = { name: `${ot.short} 퓨처스`, c1: ot.c1, c2: ot.c2 };
          oppStr = 48;
        }
      } else if (S.phase === 'INDY') {
        const ot = teamInfo(sr.opp);
        opp = { id: ot.id, name: ot.name, c1: ot.c1, c2: ot.c2 };
        oppStr = LEVEL_L.INDY + rnd(-3, 3);
      } else {
        const ot = teamInfo(sr.opp);
        opp = S.level === 'MLB' ? { id: ot.id, name: ot.name, c1: ot.c1, c2: ot.c2, park: ot.park } : { name: ot.name.split(' ').pop() + ' 산하 ' + LEVEL_LABEL[S.level], c1: ot.c1, c2: ot.c2 };
        oppStr = S.level === 'MLB' ? rnd(62, 72) : LEVEL_L[S.level];
      }
      const home = S.level === 'KBO2' ? h === 0 : sr.home;
      for (let i = 0; i < 3; i++) {
        const L = S.level === 'KBO1' || S.phase === 'INDY' ? oppStr : S.level === 'MLB' ? 67 + (oppStr - 67) * 0.5 : LEVEL_L[S.level] + rnd(-2, 2);
        const lv = myTeamLevels(oppStr);
        if (home) lv.teamOff += 0.8; else lv.oppOff += 0.8;
        games.push({ kind: 'reg', label: `${i + 1}차전`, opp, L, lv, ser: { i: h, when: SER[h], opp: opp.name, home } });
      }
    });
    W.games = games;
    if (top && S.injury === 0 && c.keys.includes(S.week)) {
      const isOpen = S.week === c.reg[0];
      const g = games[0];
      g.key = true;
      g.title = isOpen ? '개막전' : (S.week === c.reg[1] ? '정규시즌 최종전' : pick(['라이벌전', '주말 빅매치', '순위 싸움 맞대결', '매진된 홈경기']));
      W.key = keyInfo(g, 0);
    }
    if (S.level === 'MLB' && !S.flags.mlbDebut && S.injury === 0) {
      S.flags.mlbDebut = true;
      games[0].key = true; games[0].title = '메이저리그 데뷔전';
      W.key = keyInfo(games[0], 0);
    }
  }

  // ---------- 포스트시즌 ----------
  function buildPostWeek(W, c) {
    const P = S.post;
    if (!P || !P.alive) return;
    const idx = S.week - c.post[0];
    const rounds = P.rounds.filter((r) => r.week === idx);
    if (!rounds.length) return;
    W.post = [];
    const games = [];
    rounds.forEach((r) => {
      const opp = teamInfo(r.opp) || { name: r.oppName, c1: '#444', c2: '#999' };
      for (let i = 0; i < r.maxGames; i++) {
        const oppStr = S.phase === 'KBO' ? npcPower(r.opp) : rnd(66, 72);
        games.push({ kind: 'post', round: r, label: `${r.name} vs ${opp.name}`, opp: { id: r.opp, name: opp.name, c1: opp.c1, c2: opp.c2, park: opp.park }, L: S.phase === 'KBO' ? oppStr : 69, lv: myTeamLevels(oppStr), title: r.name });
      }
    });
    W.games = games;
    W.postMode = true;
    // 결승 시리즈: 한 팀이 우승까지 1승 남았을 때 다음 경기를 직접 플레이
    const finalR = rounds.find((r) => r.final);
    if (finalR && S.injury === 0) {
      W.preSim = true;
      preSimFinal();
    }
  }

  function keyInfo(g, idx) {
    const pr = pitRole(), br = batRole();
    let mode;
    const pitchDay = pr === 'SP' ? true : pr ? chance(0.7) : false;
    if (br === 'starter' && pitchDay && S.pos === 'TW') mode = 'both';
    else if (pr && (pitchDay || !br)) mode = 'pitch';
    else mode = 'bat';
    if (mode === 'bat' && br === 'bench') mode = 'bat';
    return { idx, mode, title: g.title || g.label, label: g.label, opp: g.opp, g };
  }

  // 일반 경기 시뮬
  function simGame(g, forcePitch) {
    const strategy = g.strategy;
    if (S.wk && S.wk.games) S.wk.gi = S.wk.games.indexOf(g);
    const lv = g.lv;
    const res = { bat: blankStats(), pit: null, ours: 0, theirs: 0 };
    let ours = 0;
    const br = batRole(), pr = pitRole();
    // 이도류: 6경기마다 선발, 등판 다음날은 타석 휴식
    let start = false, relief = false;
    if (pr) {
      S.rot = (S.rot || 0) + 1;
      if (pr === 'SP') start = forcePitch || S.rot % (amateur() ? 2 : S.pos === 'TW' ? 6 : 5) === 0;
      else relief = forcePitch || chance(pr === 'CL' ? 0.42 : 0.45);
    }
    let bats = br && !(S.pos === 'TW' && !amateur() && S.rot % 6 === 1);
    if (br === 'bench') bats = chance(0.45);
    // 주전도 체력 관리로 가끔 쉰다 (피로, 포수, 나이에 따라)
    let rested = false;
    if (bats && br === 'starter' && !amateur() && g.kind !== 'post' && !forcePitch) {
      const p = clamp(0.007 + Math.max(0, S.fat - 35) * 0.0032 + (S.fpos === 'C' ? 0.07 : 0) + (S.age >= 33 ? 0.025 : 0) + (S.age >= 36 ? 0.03 : 0), 0, 0.3);
      if (chance(p)) { rested = true; bats = chance(0.25); S.fat = clamp(S.fat - 2, 0, 100); if (S.wk) S.wk.rests = (S.wk.rests || 0) + 1; }
    }
    res.rest = rested && !bats; res.pinch = rested && bats;
    // Nine-player batting order; player and team runs come from the same base state.
    const t=res.bat, b=effBat();
    if (strategy==='contact') {b.con+=8;b.pow-=6;} else if(strategy==='power'){b.pow+=10;b.con-=6;} else if(strategy==='patient'){b.eye+=12;b.pow-=3;}
    if (strategy && careerLife().traits.includes('승부사')) b.con+=2;
    const slot=3; let order=0, pinchUsed=false;
    for(let inn=0;inn<9;inn++) {
      let outs=0, bases=[null,null,null], guard=0;
      while(outs<3 && guard++<45) {
        const mine=!!bats && (br==='starter'&&!rested ? order%9===slot : inn>=6&&!pinchUsed&&order%9===slot);
        if(mine){pinchUsed=true;t.G=1;}
        const outcome=batPA(mine?b:genericBat(lv.teamOff),mine?g.L:lv.oppPit);
        if(mine){tallyBat(t,outcome);recSpray(outcome);}
        const runner=mine?'me':'other'; let runs=0, dp=false;
        const score=(x)=>{if(x){runs++;if(x==='me')t.R++;}};
        if(outcome==='HR'){bases.forEach(score);score(runner);bases=[null,null,null];}
        else if(outcome==='BB'){if(bases[0]&&bases[1]&&bases[2])score(bases[2]);if(bases[0]&&bases[1])bases[2]=bases[1];if(bases[0])bases[1]=bases[0];bases[0]=runner;}
        else if(outcome==='1B'){score(bases[2]);const second=bases[1],first=bases[0];bases=[runner,null,null];if(second){if(chance(.6))score(second);else bases[2]=second;}if(first){if(!bases[2]&&chance(.3))bases[2]=first;else bases[1]=first;}}
        else if(outcome==='2B'){score(bases[2]);score(bases[1]);const first=bases[0];bases=[null,runner,null];if(first){if(chance(.45))score(first);else bases[2]=first;}}
        else if(outcome==='3B'){bases.forEach(score);bases=[null,null,runner];}
        else {outs++;if(outcome==='OUT'&&outs<3&&bases[0]&&chance(.28)){outs++;bases[0]=null;dp=true;}if(outcome==='OUT'&&outs<3&&!dp){if(bases[2]&&chance(.38)){score(bases[2]);bases[2]=null;}if(bases[1]&&!bases[2]&&chance(.4)){bases[2]=bases[1];bases[1]=null;}}}
        if(mine&&!dp)t.RBI+=runs;ours+=runs;
        if(bases[0]==='me'&&!bases[1]&&outs<3&&b.spd>55&&chance((b.spd-50)*.002)){bases[1]=bases[0];bases[0]=null;t.SB++;}
        order++;
      }
    }
    let theirs = 0;
    if (start) {
      const limit = amateur() ? 100 : 72 + S.pit.sta * 0.45;
      const p=effPit(); if(strategy==='control'){p.ctl+=9;p.vel-=2;}else if(strategy==='attack'){p.stf+=7;p.ctl-=5;}
      const ot = simOuting(p, g.L, limit);
      res.pit = Object.assign(blankStats(), { PG: 1, GS: 1, OUTS: ot.outs, PH: ot.H, ER: ot.ER, PBB: ot.BB, PSO: ot.SO, PHR: ot.HR });
      theirs = ot.ER;
      const rem = 9 - Math.ceil(ot.outs / 3);
      for (let i = 0; i < rem; i++) theirs += simHalf(lv.oppOff, lv.teamPit);
      if (ours === theirs) ours += chance(0.5) ? 1 : 0, theirs += ours === theirs ? 1 : 0;
      if (ours > theirs && ot.outs >= 15 && ot.ER < ours) res.pit.W = 1;
      else if (ours < theirs && ot.ER > ours - 0) res.pit.L = 1;
      res.pit.pitches = ot.pitches;
    } else {
      for (let i = 0; i < (relief ? 8 : 9); i++) theirs += simHalf(lv.oppOff, lv.teamPit);
      if (relief) {
        const lead = ours - theirs;
        const p=effPit(); if(strategy==='control'){p.ctl+=9;p.vel-=2;}else if(strategy==='attack'){p.stf+=7;p.ctl-=5;}
        const ot = simOuting(p, g.L, 25, 9);
        const outs = Math.min(3, ot.outs);
        res.pit = Object.assign(blankStats(), { PG: 1, OUTS: outs, PH: ot.H, ER: ot.ER, PBB: ot.BB, PSO: ot.SO, PHR: ot.HR });
        theirs += ot.ER;
        if (pr === 'CL' && lead >= 1 && lead <= 3 && outs === 3) {
          if (ot.ER < lead) res.pit.SV = 1; else if (ot.ER > lead) res.pit.L = 1;
        } else if (pr === 'RP' && lead >= 1 && lead <= 3 && ot.ER < lead && chance(0.5)) res.pit.HLD = 1;
      }
    }
    if (ours === theirs) { if (chance(0.5)) ours++; else theirs++; }
    res.ours = ours; res.theirs = theirs; res.win = ours > theirs;
    if(strategy && strategy!=="auto" && (res.bat.PA || res.pit)) {const L=careerLife();L.clutch++;if(res.win)L.clutchWins++;}
    return res;
  }
  function simTeamOnly(g) {
    let ours = 0, theirs = 0;
    for (let i = 0; i < 9; i++) { ours += simHalf(g.lv.teamOff, g.lv.oppPit); theirs += simHalf(g.lv.oppOff, g.lv.teamPit); }
    if (ours === theirs) { if (chance(0.5)) ours++; else theirs++; }
    return { bat: null, pit: null, ours, theirs, win: ours > theirs };
  }
  function tallyBat(t, o) {
    t.PA++;
    if (o === 'BB') { t.BB++; return; }
    t.AB++;
    if (o === 'K') t.SO++;
    else if (o !== 'OUT') { t.H++; if (o === '2B') t.D++; if (o === '3B') t.T++; if (o === 'HR') { t.HR++; } }
  }
  function addStats(dst, src) { if (!src) return; Object.keys(src).forEach((k) => { if (typeof src[k] === 'number' && k in dst) dst[k] += src[k]; }); }

  // ---------- 실제 선수 명단 (브라우저에만 저장) ----------
  const ROSTER_KEY = 'baseballLife.roster';
  // Small historical, illustrative name sample; not a current or complete roster.
  const SAMPLE_ROSTER = `[LG]
SP: 임찬규(1992)
3B: 문보경(2000)
[OB]
SP: 최승용(2001)
C: 양의지(1987)
[SSG]
SP: 김광현(1988)
SS: 박성한(1998)
[KW]
CF: 이주형(2001)
[KT]
SP: 소형준(2001)
C: 장성우(1990)
[SS]
SP: 원태인(2000)
LF: 구자욱(1993)
[HH]
3B: 노시환(2000)
[LT]
SP: 박세웅(1995)
RF: 윤동희(2003)
[HT]
3B: 김도영(2003)
[NC]
SS: 김주원(2002)
[NYY]
RF: Aaron Judge(1992)
[LAD]
SP: Yoshinobu Yamamoto(1998)
DH: Shohei Ohtani(1994)
[PIT]
SP: Paul Skenes(2002)
[DET]
SP: Tarik Skubal(1996)
[SEA]
C: Cal Raleigh(1996)`;

  let RO = null;
  function teamIdOf(label) {
    const l = label.replace(/\s+/g, '').toLowerCase();
    if(l==='기아'||l==='kia')return 'HT';if(l==='sk')return 'SSG';if(l==='넥센'||l==='넥센히어로즈')return 'KW';
    const all = KBO_TEAMS.concat(MLB_TEAMS, REAL_KBO_TEAMS, REAL_MLB_TEAMS, NAME_GROUPS[0].fiction, NAME_GROUPS[1].fiction);
    const hit = all.find((t) => t.id.toLowerCase() === l || t.name.replace(/\s+/g, '').toLowerCase() === l || (t.short && t.short.toLowerCase() === l));
    if (hit) return hit.id;
    const part = all.find((t) => t.name.replace(/\s+/g, '').toLowerCase().includes(l) || l.includes(t.name.replace(/\s+/g, '').toLowerCase()));
    return part ? part.id : null;
  }
  // Explicit primary positions. Legacy P/B lines remain valid.
  const ROSTER_POS=Object.freeze({P:'P',투수:'P',B:'B',타자:'B',야수:'B',SP:'SP',선발:'SP',선발투수:'SP',RP:'RP',중계:'RP',중계투수:'RP',구원:'RP',구원투수:'RP',불펜:'RP',CL:'CL',CP:'CL',마무리:'CL',마무리투수:'CL',C:'C',포수:'C','1B':'1B','1루수':'1B','2B':'2B','2루수':'2B','3B':'3B','3루수':'3B',SS:'SS',유격수:'SS',LF:'LF',좌익수:'LF',CF:'CF',중견수:'CF',RF:'RF',우익수:'RF',DH:'DH',지명타자:'DH'});
  function parseRoster(txt) {
    const map = {}, bad = [], seen=new Map();
    let cur = null;
    String(txt || '').split(/\r?\n/).forEach((line) => {
      const l = line.trim();
      if (!l || l.startsWith('//')) return;
      let m = l.match(/^\[(.+)\]$/) || l.match(/^#+\s*(.+)$/);
      if (m) { cur = teamIdOf(m[1]); if (!cur || !KBO_TEAMS.concat(MLB_TEAMS).some(t=>t.id===cur)) {bad.push(m[1].trim());cur=null;} else map[cur] = map[cur] || { P: [], B: [] }; return; }
      m = l.match(/^([^:：]+)\s*[:：]\s*(.+)$/);
      const pos=m&&ROSTER_POS[m[1].trim().toUpperCase()];
      if (!m || !cur || !pos || !Object.hasOwn(ROSTER_POS,m[1].trim().toUpperCase())) {bad.push(l.slice(0,80));return;}
      const type = ['P','SP','RP','CL'].includes(pos) ? 'P' : 'B';
      m[2].split(/[,，、]/).forEach((x) => {
        const v = x.trim();
        if (!v) return;
        const mm = v.match(/^(.+?)\s*\((\d{4})\)$/);
        const entry=mm?{n:mm[1].trim(),by:+mm[2]}:{n:v};if(pos!=='P'&&pos!=='B')entry.pos=pos;const key=entry.n.toLowerCase().replace(/\s+/g,'');if(!key||entry.n.length>80||/[<>]/.test(entry.n)||(entry.by!=null&&(entry.by<1900||entry.by>2027))){bad.push(v.slice(0,80));return;}const births=seen.get(key)||[];if(births.some(b=>b==null||entry.by==null||b===entry.by))return;births.push(entry.by);seen.set(key,births);map[cur][type].push(entry);
      });
    });
    return { map, bad };
  }
  function rosterText() { try { return localStorage.getItem(ROSTER_KEY) ?? SAMPLE_ROSTER; } catch (e) { return SAMPLE_ROSTER; } }
  function loadRoster() { RO = parseRoster(rosterText()).map; return RO; }
  function rosterStats(map) {
    const teams = Object.keys(map).length;
    let players = 0, positioned=0;
    Object.values(map).forEach((t) => {const a=t.P.concat(t.B);players+=a.length;positioned+=a.filter(p=>p.pos).length;});
    return { teams, players, positioned };
  }
  function setRoster(txt) {
    const r = parseRoster(txt);
    if(String(txt).length>200000||r.bad.length||(!rosterStats(r.map).players&&String(txt).trim()))return {...rosterStats(r.map),bad:r.bad,ok:false,error:'명단 형식 또는 팀 이름을 확인하세요.'};
    try { localStorage.setItem(ROSTER_KEY, String(txt)); } catch (e) { return {ok:false,error:'명단 저장 실패',bad:[]}; }
    RO = r.map;
    if(S?.lifeV2?.leagues?.KBO?.rosterV1===1)npcBindLabels(S.lifeV2.leagues.KBO);if(S?.lifeV2?.leagues?.MLB?.rosterV1===1)npcBindMlbLabels(S.lifeV2.leagues.MLB);const saved=!S||save();
    return Object.assign(rosterInfo(), { bad:r.bad,ok:true,saved });
  }
  function rosterInfo(){const stats=rosterStats(RO||loadRoster());return {...stats,realMode:nameMode('players')==='real',boundKBO:S?.lifeV2?.leagues?.KBO?.players?.filter(n=>n.realName).length??null,boundMLB:S?.lifeV2?.leagues?.MLB?.players?.filter(n=>n.realName).length??null};}
  // 은퇴 처리: 출생연도가 있으면 만 40세(최소 2027년)까지만 등장
  function rosterPool(id, type) {
    if (nameMode('players') !== 'real') return [];
    const t = (RO || loadRoster())[id];
    if (!t) return [];
    const y = S ? S.year : 2026;
    return t[type].filter((p) => !p.by || y <= Math.max(p.by + 40, 2027));
  }
  function rosterName(id,type,k){
    if(S&&['KBO','MLB'].includes(S.phase)){
      const mlb=MLB_TEAMS.some(t=>t.id===id), kbo=KBO_TEAMS.some(t=>t.id===id);
      if(mlb||kbo){const L=mlb?npcMlb():npcKbo();const a=L.players.filter(n=>n.team===id&&!n.military&&(type==='B'?n.role==='B':n.role==='SP')).sort((a,b)=>b.skill-a.skill||a.id.localeCompare(b.id));const pool=type==='P'?a.slice(0,5):a;if(pool.length)return npcDisplayName(pool[((k%pool.length)+pool.length)%pool.length]);return null;}
    }
    const pool=rosterPool(id,type);if(!pool.length)return null;return pool[((k%pool.length)+pool.length)%pool.length].n;
  }
  function oppStarter(g, i) {
    if (!g.opp || !g.opp.id) return null;
    if (!(S.level === 'KBO1' || S.level === 'MLB' || g.kind === 'post' || g.kind === 'exh')) return null;
    return rosterName(g.opp.id, 'P', S.year * 7 + S.week * 2 + i);
  }
  function rosterStar(lg, type) {
    if(['KBO','MLB'].includes(lg)&&S?.phase===lg){const ids=(lg==='KBO'?KBO_TEAMS:MLB_TEAMS).filter(t=>t.id!==S.team);const t=pick(ids),name=rosterName(t.id,type,ri(0,3));return name?`${name}(${t.short||t.name})`:null;}
    const ids = (lg === 'KBO' ? KBO_TEAMS : MLB_TEAMS).map((t) => t.id).filter((id) => id !== S.team && rosterPool(id, type).length);
    if (!ids.length) return null;
    const id = pick(ids);
    const pool = rosterPool(id, type).slice(0, 4);
    return `${pick(pool).n}(${teamInfo(id).short || teamInfo(id).name})`;
  }

  // ---------- 직접 플레이 설정 ----------
  function makeOppPitcher(L, name) {
    const ph = shuffle(PITCH_ORDER.slice(0, 6)).slice(0, ri(2, 4));
    const pitches = { FF: 4 };
    ph.forEach((k) => (pitches[k] = ri(2, 6)));
    const baseVel = S.phase === 'HS' ? 128 + (L - 38) * 0.9 : 138 + (L - 55) * 0.8;
    return { name: name || (S.phase === 'MLB' ? enName() : krName()), throws: chance(0.72) ? 'R' : 'L', vel: Math.round(clamp(baseVel + rnd(-3, 6), 120, 163)), ctl: L + rnd(-6, 6), stf: L + rnd(-6, 6), pitches };
  }
  function makeOppBatter(L, name) {
    return { name: name || (S.phase === 'MLB' ? enName() : krName()), bats: chance(0.65) ? 'R' : 'L', con: L + rnd(-8, 8), pow: L + rnd(-10, 10), eye: L + rnd(-8, 8) };
  }
  function keyScript(K) {
    const g = K.g, lv = g.lv;
    const home = g.kind === 'post' ? chance(0.5) : chance(0.55);
    const ours = [], theirs = [];
    for (let i = 0; i < 9; i++) { ours.push(simHalf(lv.teamOff, lv.oppPit)); theirs.push(simHalf(lv.oppOff, lv.teamPit)); }
    const segs = [];
    const pr = pitRole();
    const pitchInn = K.mode === 'bat' ? [] : (pr === 'SP' ? [1, 2] : pr === 'CL' ? [9] : [ri(6, 8)]);
    const batInn = K.mode === 'pitch' ? [] : [1, 3, 6, 8];
    pitchInn.forEach((inn) => (theirs[inn - 1] = 0));
    const clutch = K.mode !== 'pitch' && home && chance(0.4);
    const freeInn = [3, 4, 5, 6, 7].filter((i) => !pitchInn.includes(i + 1));
    if (clutch) {
      batInn[3] = 9;
      const before = (arr, n) => arr.slice(0, n).reduce((a, b) => a + b, 0);
      const t9 = before(theirs, 9), o8 = before(ours, 8);
      const diff = t9 - o8;
      if (diff !== 1) {
        // 9회말 1점 차로 뒤진 상황을 만든다
        const need = o8 + 1 - t9;
        if (need > 0) theirs[pick(freeInn)] += need; else ours[ri(1, 7)] += (-need);
      }
      ours[8] = 0;
    }
    pitchInn.forEach((inn) => {
      segs.push({ type: 'pitch', inning: inn, top: home, outs: 0, bases: [0, 0, 0], batters: Array.from({ length: 6 }, (_,i) => makeOppBatter(g.L, g.opp?.id ? rosterName(g.opp.id,'B',i) : null)) });
      theirs[inn - 1] = 0;
    });
    batInn.forEach((inn, i) => {
      const lastClutch = clutch && i === 3;
      const outs = lastClutch ? 2 : ri(0, 2);
      const bases = lastClutch ? [1, 1, 0] : [chance(0.35) ? 1 : 0, chance(0.22) ? 1 : 0, chance(0.12) ? 1 : 0];
      segs.push({ type: 'bat', inning: inn, top: !home, outs, bases, pitcher: makeOppPitcher(g.L, g.opp?.id ? rosterName(g.opp.id,'P',S.year*7+S.week*2+(K.idx||0)) : null), clutch: lastClutch });
    });
    // 시간 순서 정렬 + 진행 중 점수 계산 (플레이어 결과는 Play에서 반영)
    segs.sort((a, b) => a.inning - b.inning || ((a.top ? 0 : 1) - (b.top ? 0 : 1)));
    segs.forEach((s) => {
      // 이 하프이닝 시작 전까지의 점수
      let o = 0, t = 0;
      for (let i = 0; i < s.inning - 1; i++) { o += ours[i]; t += theirs[i]; }
      if (s.top !== home) {
        // 우리 공격: 상대가 먼저 공격한 경우(우리가 홈) 이번 이닝 상대 점수 포함
        if (home) t += theirs[s.inning - 1];
      } else if (!home) o += ours[s.inning - 1];
      s.ours = o; s.theirs = t;
    });
    return { home, ours, theirs, segs, pitchInn };
  }
  function keyPlayOptions(K) {
    const sc = keyScript(K);
    K.script = sc;
    const me = myColors();
    const opp = K.opp;
    const night = S.phase !== 'HS';
    return {
      mode: K.mode, title: K.title, segs: sc.segs, home: sc.home,
      my: { name: me.short || me.name, c1: me.c1, c2: me.c2 },
      opp: { name: opp.name, c1: opp.c1, c2: opp.c2 },
      park: S.phase === 'HS' ? '목동야구장' : (sc.home ? me.park : opp.park || me.park),
      kind: S.phase === 'MLB' ? 'mlb' : 'pro',
      night,
      player: playerForPlay(),
      diff: S.settings.diff,
    };
  }
  function playerForPlay() {
    return {
      name: S.name, num: S.num, bats: S.bats, throws: S.throws, skin: S.look.skin,
      bat: effBat(), pit: Object.assign(effPit(), { pitches: S.pit.pitches }), fat: S.fat,
    };
  }
  // 직접 플레이 결과 반영 → 경기 결과 반환
  function applyKeyResult(K, R) {
    const sc = K.script;
    const res = { bat: blankStats(), pit: null };
    let ourAdd = 0;
    let pitLine = null;
    R.segs.forEach((s) => {
      if (s.type === 'bat') {
        s.pas.forEach((pa) => { tallyBat(res.bat, pa.outcome); res.bat.RBI += pa.rbi || 0; if (pa.outcome === 'HR') res.bat.R++; });
        ourAdd += s.runs;
      } else {
        pitLine = pitLine || Object.assign(blankStats(), { PG: 1 });
        pitLine.OUTS += s.outs; pitLine.PH += s.H; pitLine.ER += s.R; pitLine.PBB += s.BB; pitLine.PSO += s.K; pitLine.PHR += s.HR;
        sc.theirs[s.inning - 1] = s.R;
        pitLine.pitches = (pitLine.pitches || 0) + s.pitches;
      }
    });
    if (res.bat.PA) res.bat.G = 1;
    const pr = pitRole();
    if (pitLine && pr === 'SP') {
      pitLine.GS = 1;
      const limit = (S.phase === 'HS' ? 100 : 72 + S.pit.sta * 0.45);
      const rest = simOuting(effPit(), K.g.L, limit, 3, pitLine.pitches || 30);
      pitLine.OUTS += rest.outs; pitLine.PH += rest.H; pitLine.ER += rest.ER; pitLine.PBB += rest.BB; pitLine.PSO += rest.SO; pitLine.PHR += rest.HR;
      const innDone = Math.ceil(rest.outs / 3);
      for (let i = 0; i < innDone; i++) sc.theirs[2 + i] = 0;
      sc.theirs[2] += rest.ER;
    }
    let ours = sc.ours.reduce((a, b) => a + b, 0) + ourAdd;
    let theirs = sc.theirs.reduce((a, b) => a + b, 0);
    let extra = false;
    if (R.walkoff) { /* 끝내기: Play에서 이미 처리 */ }
    if (ours === theirs) { extra = true; if (chance(0.5 + (R.clutchBonus || 0))) ours++; else theirs++; }
    if (pitLine) {
      if (pr === 'SP') { if (ours > theirs && pitLine.OUTS >= 15 && pitLine.ER < ours) pitLine.W = 1; else if (ours < theirs && pitLine.ER > 0) pitLine.L = 1; }
      else if (pr === 'CL' && ours > theirs) pitLine.SV = 1;
      res.pit = pitLine;
    }
    res.ours = ours; res.theirs = theirs; res.win = ours > theirs; res.extra = extra; res.key = true;
    res.direct = R;
    S.wk.keyRes = res;
    return res;
  }

  // ---------- 주간 마무리 ----------
  // Keep a small, career-specific archive without changing any simulation draws.
  function finishWeek() {
    const before = new Set(S.news || []);
    const rep = finishWeekCore();
    storyTick();
    rep.reportNews = Array.from(new Set([...(S.news || []).filter(n => !before.has(n)), ...(rep.news || [])]));
    rep.reportNotices = noticeInbox().slice(0, rep.notices || 0);
    const savedReport = JSON.parse(JSON.stringify({
      title:rep.title, week:rep.week || blankStats(), period:rep.period,
      games:rep.games || [], series:rep.series || [], gains:rep.gains || [], lines:rep.lines || [], events:rep.events || [],
      reportNews:rep.reportNews, reportNotices:rep.reportNotices
    }));
    // Historical summaries omit animation and private date scenes; live results are unchanged.
    S.weekReportsV1 = [{seq:S.stats.weeks, report:savedReport}, ...(S.weekReportsV1 || []).filter(x=>x.seq!==S.stats.weeks)].slice(0,4);
    snsTick();
    phoneTick();
    rep.saved = save();
    return rep;
  }
  function finishWeekCore() {
    const W = S.wk;
    if(W.military)return finishMilitaryWeek(W);
    const rep = { title: dateStr(), period: period(), anim: W.anim, dateNarr: W.dateNarr, dateNight: W.dateNight, lines: [], gains: W.gains || [], games: [], dateLine: W.dateLine, dateHid: W.dateHid, events: [] };
    const weekStats = blankStats();
    // 경기 처리
    if (W.games && W.games.length) {
      if (W.postMode) processPost(W, rep, weekStats);
      else {
        W.games.forEach((g, i) => {
          if (amateur() && g.kind === 'tourn' && !S.hs.tourn.alive) return;
          let r;
          if (g.key && W.keyRes) r = W.keyRes;
          else if (g.pre) r = g.pre;
          else if (S.injury > 0) r = simTeamOnly(g);
          else r = simGame(g);
          addStats(weekStats, r.bat); addStats(weekStats, r.pit);
          g.res = r;
          rep.games.push({ label: g.ser ? `${g.label}` : g.label, sp: oppStarter(g, i), win: r.win, ours: r.ours, theirs: r.theirs, key: !!g.key, title: g.key ? g.title : null, ser: g.ser || null, gi: i, me: gameLine(r), pinch: !!r.pinch });
          if (amateur()) afterHSGame(g, r, rep);
          else {
            if (W.exh) return;
            if (r.win) S.teamRec.w++; else S.teamRec.l++;
            if (S.phase === 'KBO') { const tr = S.teams[S.team]; if (S.level === 'KBO1') { const ot = g.opp && S.teams[g.opp.id]; if (r.win) { tr.w++; if (ot) ot.l++; } else { tr.l++; if (ot) ot.w++; } } }
          }
        });
        if (S.phase === 'KBO') simLeagueWeek(W);
        rep.series = seriesSummary(rep.games);
        rep.series.forEach((x) => { if (x.tag === '스윕') { S.mental = clamp(S.mental + 3, 0, 100); } else if (x.tag === '스윕패') S.mental = clamp(S.mental - 3, 0, 100); });
      }
      if (!W.postMode && !W.exh) {
        if (!amateur() && (S.phase === 'KBO' || S.phase === 'MLB')) trackMajorWeek(weekStats);
        addStats(S.st, weekStats);
      }
      const pg = weekStats.G || weekStats.PG;
      if (!amateur() && !W.exh && !W.postMode) { S.levelWeeks++; if (S.level === 'KBO1' || S.level === 'MLB') S.topWeeks++; }
      // 피로 & 인기
      const games = W.games.length - (W.rests || 0);
      if (W.rests) rep.lines.push(`체력 관리로 ${W.rests}경기 선발 제외${W.rests >= 2 ? '. 피로가 많이 쌓였어요' : ''}`);
      S.fat = clamp(S.fat + (isBatter() ? games * (S.fpos === 'C' ? 1.5 : 1.1) : 0) + (weekStats.GS ? 6 : 0) + weekStats.PG * 1.5, 0, 100);
      const top = S.level === 'KBO1' ? 0.25 : S.level === 'MLB' ? 0.45 : amateur() ? 0.1 : 0.05;
      S.fame = clamp(S.fame + top + weekStats.HR * 0.25 + weekStats.W * 0.4 + weekStats.SV * 0.15, 0, 100);
      rep.week = weekStats; rep.played = pg;
      strategyResult(weekStats,W);
      S.recent.push(perfScore(weekStats)); if (S.recent.length > 6) S.recent.shift();
      if (!amateur() && pg && !W.exh) S.trust = clamp(S.trust + clamp(perfScore(weekStats) * 0.8, -2, 3), 0, 100);
      // 경기 중 성장 (실전 경험)
      if (pg) {
        if (isBatter() && weekStats.PA) { growAttr(pick(['con', 'eye', 'pow']), 0.12 * ageMult()); }
        if (isPitcher() && weekStats.PG) { growAttr(pick(['ctl', 'stf']), 0.12 * ageMult()); }
      }
      if (S.fat > 82 && chance(0.06 * difficulty().injury * (hasStaff('nutri') ? 0.5 : 1))) rep.events.push(injure(ri(1, 4)));
    }
    // 자연 회복
    S.trust = clamp(S.trust + (50 - S.trust) * 0.02, 0, 100);
    const h = HOUSES.find((x) => x.id === S.house);
    S.fat = clamp(S.fat - 7 - h.cond * 0.5 - (hasStaff('trainer') ? 4 : 0) - (hasFac('recovery') ? 2 : 0), 0, 100);
    if (hasStaff('mental')) S.mental = clamp(S.mental + 1.5, 0, 100);
    if (hasStaff('pr')) S.fame = clamp(S.fame + 0.3, 0, 100);
    S.mental = clamp(S.mental + (S.spouse ? 1 : 0) + h.mental * 0.2 + (S.mental < 50 ? 0.6 : -0.3), 0, 100);
    if (S.car) { const c = CARS.find((x) => x.id === S.car); S.fame = clamp(S.fame + c.fame * 0.01, 0, 100); }
    // 급여, 생활비
    payroll(rep);
    // 다음 주로: 1주에 한 번만 재활 기간 감소
    if(W.injury0>0 && S.injury>0) S.injury=Math.max(0,S.injury-1);
    W.done = true;
    S.stats.weeks++;
    npcTick(W);
    const pend0 = S.pending.length;
    advanceWeek(rep);
    try { rep.news = makeNews(rep, S.pending.slice(pend0)); } catch (e) { rep.news = []; }
    if (!militaryActive()&&chance(0.2)) { if(!S.flags.faUnsigned)randomEvent(); }
    else if(!militaryActive())maybeChoice({ perf: rep.week ? perfScore(rep.week) : 0, played: !!(rep.week && (rep.week.PA || rep.week.OUTS || rep.week.PG)), batted: !!rep.week?.PA, pitched: !!rep.week?.PG, tourn: !!(W.games && W.games.some(g=>g.kind==='tourn')), off: ['off','out','finish','winter'].includes(periodKey()) });
    careerTick(rep);
    S.wk = null;
    rep.notices = collectNotices();
    return rep;
  }

  function gameLine(r) {
    const p = [];
    const b = r.bat, q = r.pit;
    if (b && b.PA) p.push(`${b.AB}타수 ${b.H}안타${b.HR ? ` ${b.HR}홈런` : ''}${b.RBI ? ` ${b.RBI}타점` : ''}`);
    if (q && q.PG) p.push(`${fmtIp(q.OUTS)}이닝 ${q.ER}실점 ${q.PSO}K${q.W ? ' 승' : q.L ? ' 패' : q.SV ? ' 세이브' : ''}`);
    return p.join(' · ') || (r.rest ? '휴식 (체력 관리)' : r.bat || r.pit ? '결장' : '');
  }
  function seriesSummary(games) {
    const out = [];
    games.forEach((g) => {
      if (!g.ser) return;
      let s2 = out[g.ser.i];
      if (!s2) s2 = out[g.ser.i] = { when: g.ser.when, opp: g.ser.opp, home: g.ser.home, w: 0, l: 0 };
      if (g.win) s2.w++; else s2.l++;
    });
    return out.filter(Boolean).map((x) => Object.assign(x, { tag: x.w === 3 ? '스윕' : x.l === 3 ? '스윕패' : x.w === 2 ? '위닝시리즈' : '루징시리즈' }));
  }
  function perfScore(t) {
    let s = 0;
    if (t.PA) s += ((t.H + t.BB) / t.PA - 0.33) * 6 + (t.HR * 1.2) + ((t.H + t.D + t.T * 2 + t.HR * 3) / Math.max(1, t.AB) - 0.4) * 3;
    if (t.OUTS) s += (4.5 - t.ER * 27 / t.OUTS) * 0.5 + t.W;
    return s;
  }

  function afterHSGame(g, r, rep) {
    const st = r.bat || {};
    const comb = blankStats(); addStats(comb, r.bat); addStats(comb, r.pit);
    S.hs.scoutK = clamp(S.hs.scoutK + perfScore(comb) * 0.6 + (g.kind === 'tourn' ? g.round * 0.4 : 0), 0, 100);
    if (S.pit.vel >= 145 || ovr() >= 58) S.hs.scoutM = clamp(S.hs.scoutM + 0.6 + (g.kind === 'tourn' ? 0.6 : 0), 0, 100);
    if (g.kind === 'tourn') {
      const T = S.hs.tourn;
      if (r.win) {
        T.round = g.round + 1;
        if (g.round === ROUNDS.length - 1) {
          T.alive = false;
          const t = `${S.year} ${T.name} 우승`;
          S.trophies.push(t);
          S.fame = clamp(S.fame + 6, 0, 100); S.hs.scoutK += 8; S.hs.scoutM += 5;
          addLog(`${T.name} 우승!!`);
          S.pending.push({ type: 'msg', data: { title: `${T.name} 우승!`, icon: 'trophy', text: `${amSchool().name}이(가) ${T.name} 정상에 올랐다!\n전국의 스카우트들이 ${S.name}의 이름을 수첩에 적었다.` } });
        }
      } else {
        T.alive = false;
        addLog(`${T.name} ${ROUNDS[g.round]} 탈락`);
      }
    }
  }

  // KBO 리그 순위 (다른 팀 경기는 확률로)
  function simLeagueWeek(W) {
    if (!W || !W.leaguePairs) return;
    const mine = S.level === 'KBO1';
    W.leaguePairs.forEach((pairs) => pairs.forEach(([h, a]) => {
      if (mine && (h === S.team || a === S.team)) return;
      const A = S.teams[h], B = S.teams[a];
      const p = 1 / (1 + Math.exp(-(npcPower(h) - npcPower(a) + 1.5) / 8));
      for (let g = 0; g < 3; g++) {
        if (chance(p)) { A.w++; B.l++; } else { A.l++; B.w++; }
      }
    }));
  }
  // ---------- 주간 뉴스 ----------
  const MEDIA = ['다이아몬드 라이프 · 가상 뉴스'];
  const MEDIA_US = MEDIA;
  function leagueStar(type) {
    // 실제 선수 명단이 있으면 그 이름을, 없으면 가상 이름을 쓴다
    const kbo = S.phase !== 'MLB';
    const ids = (kbo ? KBO_TEAMS : MLB_TEAMS).map((t) => t.id).filter((id) => id !== S.team);
    const id = pick(ids);
    const nm = rosterName(id, type, ri(0, 3)) || (kbo ? krName() : enName());
    return { nm, team: teamInfo(id).short || teamInfo(id).name };
  }
  function makeNews(rep, pend) {
    if (S.phase === 'RETIRED') return [];
    const out = [];
    const add = (pri, h, b) => out.push({ pri, h, b });
    const nm = S.name;
    const top = S.level === 'KBO1' || S.level === 'MLB';
    const w = rep.week;
    const t = S.st;
    const am = amateur();
    const where = am ? (S.phase === 'UNI' ? UNIVS[S.uni].name : amSchool().name) : teamInfo(S.team) ? (teamInfo(S.team).short || teamInfo(S.team).name) : '';
    // 이번 주 내 활약
    if (w && (w.PA || w.PG) && !S.wk?.exh && !S.wk?.postMode) {
      const prevHR = t.HR - (w.HR || 0);
      let mile = false;
      [10, 20, 30, 40, 50].forEach((m) => { if (prevHR < m && t.HR >= m && !am) { mile = true; add(9, `${nm}, 시즌 ${m}호 홈런 고지`, `이번 주에만 ${w.HR}홈런, ${w.RBI || 0}타점. ${m >= 30 ? '홈런왕 레이스에 불을 붙였다.' : '꾸준한 장타력이 빛났다.'}`); } });
      if (w.HR >= 2 && !mile) add(8, `[${top || am ? '홈런포' : '퓨처스'}] ${where} ${nm}, 이번 주 ${w.HR}홈런 폭발`, `시즌 ${t.HR}호까지 늘렸다. ${w.RBI || 0}타점을 쓸어 담으며 팀 타선을 이끌었다.`);
      if (w.AB >= 12 && w.H / w.AB >= 0.45) add(7, `'불방망이' ${nm}, 주간 타율 ${fmtAvg(w.H, w.AB)}`, `${w.AB}타수 ${w.H}안타. 상대 투수들이 고개를 저었다.`);
      if (w.AB >= 14 && w.H <= 2) add(6, `${nm}, 길어지는 침묵… 주간 ${w.AB}타수 ${w.H}안타`, `이번 주 타격 기록 기준으로, 다음 경기에서 반등이 필요하다.`);
      if (w.GS && w.OUTS >= 21 && w.ER === 0) add(8, `${nm}, 주간 ${fmtIp(w.OUTS)}이닝 무실점`, `${w.PSO}개의 삼진을 곁들였다. ${where} 마운드의 기둥으로 자리 잡았다.`);
      if (w.PSO >= 10 && w.GS) add(7, `${nm}, 주간 탈삼진 기록`, `이번 주 ${w.PSO}탈삼진. 직구와 변화구 조합에 타자들이 속수무책이었다.`);
      if (w.ER >= 6 && w.OUTS < 15) add(5, `${nm} 난조… ${Math.floor(w.OUTS / 3)}이닝 ${w.ER}실점`, `제구가 흔들렸다. 다음 등판에서 반등할 수 있을까.`);
      if (w.SV >= 2) add(6, `뒷문 단속 완벽, ${nm} 이번 주 ${w.SV}세이브`, `시즌 ${t.SV}세이브째. 9회가 편안해졌다.`);
    }
    // 순위
    if (top && w && w.PA) {
      const R = estRanks() || {};
      if (R.avg === 1 && R.games >= 30 && careerLife().leagues?.[league()]) add(6, `${nm}, 가상 리그 타율 선두 (${fmtAvg(t.H, t.AB)})`, '타격왕 경쟁에서 한발 앞서 나갔다.');
      if (R.hr === 1 && R.games >= 30 && t.HR >= 10 && careerLife().leagues?.[league()]) add(6, `가상 리그 홈런 1위 ${nm}, 시즌 ${t.HR}홈런`, '가상 리그 선수 표본 기준.');
    }
    // 팀
    (rep.series || []).forEach((x) => {
      if (x.tag === '스윕') add(5, `${where}, ${x.opp}에 3연전 싹쓸이`, '해당 시리즈에서 3승을 거뒀다.');
      if (x.tag === '스윕패') add(4, `${where}, ${x.opp}에 3연패 수모`, '연패 탈출이 시급하다.');
    });
    // 이번 주에 생긴 일 (승격, 강등, 트레이드, 부상 등)
    pend.forEach((p) => {
      const d = p.data || {};
      if (p.type === 'msg' && /콜업|승격/.test(d.title || '')) add(9, `${nm}, 상위 리그 승격 통보`, d.text ? d.text.split('\n').pop() : '');
      if (p.type === 'msg' && d.title === '강등 통보') add(8, `${where} ${nm}, 엔트리 말소`, '구단의 엔트리 조정에 따라 하위 리그로 이동한다.');
      if (p.type === 'trade') add(9, `[단독] ${nm} 트레이드 협상 급물살`, '이적 제안을 검토 중이며 아직 확정되지 않았다.');
      if (p.type === 'traded' && !d.ntc) add(10, d.big ? `[속보] 블록버스터 트레이드! ${nm}, ${teamInfo(d.team).short || teamInfo(d.team).name}행 합의` : `[속보] ${nm}, ${teamInfo(d.team).short || teamInfo(d.team).name}행 트레이드 합의`, { rebuild: '리빌딩에 들어간 구단이 미래 자원을 받는 조건으로 트레이드를 결정했다.', contend: '우승을 노리는 상대 구단이 적극적으로 영입에 나섰다.', salary: '연봉 부담을 줄이려는 구단의 판단이라는 분석이다.', trust: '구단이 선수단 운영상의 이유로 이적에 합의했다.' }[d.reason] || '구단 간 합의가 끝났다.');
      if (p.type === 'allstar') add(8, `${nm}, 올스타 선정`, '팬과 감독의 선택을 동시에 받았다.');
      if (p.type === 'fa') add(10, `${nm}, FA 시장에서 제안 검토`, `${(d.offers || []).length?`현재 유효한 제안 ${(d.offers || []).length}건을 검토 중이다.`:'현재 유효한 계약 제안은 없다.'} 계약은 미확정 상태다.`);
      if (p.type === 'posting') add(10, `${nm} 해외 진출 제안 검토`, '제안 검토 단계이며 최종 계약은 아직 체결되지 않았다.');
    });
    if (rep.events && rep.events.some((e) => /부상/.test(e))) add(9, `${where}, ${nm} 부상 소식`, `${rep.events.find((e) => /부상/.test(e))}. 팬들의 걱정이 크다.`);
    // 연애 공개
    if (S.partner && S.fame >= 50 && S.flags['pub_' + S.partner] && !S.flags.newsLove) { S.flags.newsLove = true; add(7, `${nm}, ${HEROINES.find((x) => x.id === S.partner).job}와 열애 인정`, '두 사람은 조용히 만남을 이어 왔다고.'); }
    // 실제 시뮬레이션 결과만 기사화한다. 빈 주에는 기사가 없어도 정상.
    if (top && S.phase === 'KBO' && w && (w.PA || w.PG)) {
      const sd = standings();
      if (sd.length && sd[0].w + sd[0].l >= 20 && S.week % 4 === 0)
        add(2, `${sd[0].name}, ${sd[0].w}승 ${sd[0].l}패로 선두`, '게임 내 정규시즌 순위 기준.');
    }
    if (pend.some(p => p.type === 'nego')) add(3, `${nm}, 차기 시즌 연봉 협의 예정`, '구단의 제시액을 검토하는 단계다. 아직 계약 여부는 확정되지 않았다.');
    out.sort((a, b) => b.pri - a.pri);
    const media = S.phase === 'MLB' ? MEDIA_US : MEDIA;
    const news = out.slice(0, 3).map((n) => ({ h: n.h, b: n.b, m: pick(media), d: rep.title || dateStr() }));
    S.news = news.concat(S.news || []).slice(0, 40);
    return news;
  }

  function standings() {
    ensureTeams();
    if (!S.teams || !S.teams.LG) { S.teams = {}; KBO_TEAMS.forEach((t) => (S.teams[t.id] = { str: rnd(54, 66), w: 0, l: 0, d: 0 })); }
    return KBO_TEAMS.map((t) => ({ id: t.id, name: t.name, short: t.short, c1: t.c1, ...S.teams[t.id], str:S.phase==='KBO'?npcPower(t.id):S.teams[t.id].str }))
      .sort((a, b) => (b.w / Math.max(1, b.w + b.l)) - (a.w / Math.max(1, a.w + a.l)));
  }

  function payroll(rep) {
    if (amateur() || S.phase === 'RETIRED' || S.phase === 'INDY') return;
    let pay = 0;
    const c = S.contract;
    if (c) {
      if (c.kind === 'milb' && !c.arb) pay = (S.level === 'MLB' ? 780000 : (S.level === 'AAA' ? 45000 : 35000)) * USD / 48;
      else pay = c.salary / 48;
    }
    if (S.flags.agent) pay *= 0.97;
    S.money += pay;
    if (S.week % 4 === 3) {
      const h = HOUSES.find((x) => x.id === S.house);
      const upkeep = 1500000 + [0, 300000, 800000, 2000000, 5000000, 8000000][h.tier] + S.cars.reduce((a, id) => a + CARS.find((x) => x.id === id).price * 0.003, 0);
      S.money -= upkeep;
      const fee = staffFee() / 12;
      if (fee) S.money -= fee;
      rep.lines.push(`월급 및 생활비 정산 (생활비 -${won(upkeep)}${fee ? `, 전담 스태프 -${won(fee)}` : ''})`);
    }
  }

  // ---------- 포스트시즌 처리 ----------
  function setupPost() {
    if (S.phase === 'KBO') {
      if (S.level !== 'KBO1' && S.topWeeks < 6) return;
      const st = standings();
      const rank = st.findIndex((t) => t.id === S.team) + 1;
      if (rank > 5) { addLog(`정규시즌 ${rank}위. 가을야구 진출 실패.`); return; }
      const rounds = [];
      const opp = (r) => st[r - 1].id;
      if (rank >= 4) rounds.push({ name: '와일드카드 결정전', week: 0, need: rank === 4 ? 1 : 2, maxGames: 2, opp: opp(rank === 4 ? 5 : 4), oppRank: rank === 4 ? 5 : 4 });
      if (rank >= 3) rounds.push({ name: '준플레이오프', week: 0, need: 3, maxGames: 5, opp: opp(rank === 3 ? 4 : 3) });
      if (rank >= 2) rounds.push({ name: '플레이오프', week: 1, need: 3, maxGames: 5, opp: opp(rank === 2 ? 3 : 2) });
      rounds.push({ name: '한국시리즈', week: 2, need: 4, maxGames: 7, opp: opp(rank === 1 ? 2 : 1), final: true });
      S.post = { alive: true, rounds, rank };
      S.pending.push({ type: 'msg', data: { title: '가을야구 진출!', icon: 'trophy', text: `${teamInfo(S.team).name} 정규시즌 ${rank}위로 포스트시즌 진출!\n${rounds[0].name}부터 시작합니다.` } });
    } else {
      if (S.level !== 'MLB') return;
      const pct = S.teamRec.w / Math.max(1, S.teamRec.w + S.teamRec.l);
      if (pct < 0.535) { addLog('팀이 포스트시즌 진출에 실패했다.'); return; }
      const opps = shuffle(MLB_TEAMS.filter((t) => t.id !== S.team && t.lg === teamInfo(S.team).lg));
      const ws = pick(MLB_TEAMS.filter((t) => t.lg !== teamInfo(S.team).lg));
      const rounds = [];
      if (pct < 0.6) rounds.push({ name: '와일드카드 시리즈', week: 0, need: 2, maxGames: 3, opp: opps[0].id });
      rounds.push({ name: '디비전 시리즈', week: 1, need: 3, maxGames: 5, opp: opps[1].id });
      rounds.push({ name: '챔피언십 시리즈', week: 2, need: 4, maxGames: 7, opp: opps[2].id });
      rounds.push({ name: '월드시리즈', week: 3, need: 4, maxGames: 7, opp: ws.id, final: true });
      S.post = { alive: true, rounds };
      S.pending.push({ type: 'msg', data: { title: '포스트시즌 진출!', icon: 'trophy', text: `${teamInfo(S.team).name} ${S.teamRec.w}승 ${S.teamRec.l}패로 포스트시즌 진출!` } });
    }
  }
  function processPost(W, rep, weekStats) {
    const P = S.post;
    const c = seasonCfg();
    const idx = S.week - c.post[0];
    const rounds = P.rounds.filter((r) => r.week === idx);
    let gi = 0;
    for (const r of rounds) {
      if (!P.alive) break;
      let w = 0, l = 0;
      const myGames = W.games.filter((g) => g.round === r);
      for (const g of myGames) {
        if (w >= r.need || l >= r.need) break;
        let res;
        if (g.key && W.keyRes) res = W.keyRes; else if (g.pre) res = g.pre; else if (S.injury > 0) res = simTeamOnly(g); else res = simGame(g);
        addStats(weekStats, res.bat); addStats(weekStats, res.pit);
        if (res.win) w++; else l++;
        rep.games.push({ label: `${r.name} ${w + l}차전`, win: res.win, ours: res.ours, theirs: res.theirs, key: !!g.key, title: g.key ? g.title : null });
        gi++;
      }
      if (w >= r.need) {
        addLog(`${r.name} 승리! (${w}승 ${l}패)`);
        rep.lines.push(`${r.name} 통과 (${w}승 ${l}패)`);
        if (r.final) {
          P.alive = false;
          const nm = S.phase === 'KBO' ? '한국시리즈 우승' : '월드시리즈 우승';
          S.trophies.push(`${S.year} ${nm}`);
          S.fame = clamp(S.fame + 12, 0, 100); S.mental = clamp(S.mental + 20, 0, 100);
          const mvp = perfScore(weekStats) > 2.5;
          if (mvp) S.awards.push(`${S.year} ${S.phase === 'KBO' ? '한국시리즈' : '월드시리즈'} MVP`);
          S.pending.push({ type: 'msg', data: { title: nm + '!!', icon: 'trophy', text: `${teamInfo(S.team).name}이(가) 정상에 올랐다!\n샴페인 세례 속에서 ${S.name}은(는) 우승 반지를 손에 넣었다.${mvp ? '\n\n시리즈 MVP까지 수상!' : ''}` } });
        }
      } else {
        P.alive = false;
        addLog(`${r.name} 탈락 (${w}승 ${l}패)`);
        rep.lines.push(`${r.name} 탈락 (${w}승 ${l}패)`);
      }
    }
  }
  // 결승 시리즈 직접 플레이: 미리 시뮬해서 매치포인트 경기를 키게임으로
  function preSimFinal() {
    const W = S.wk;
    if (!W || !W.preSim) return null;
    const P = S.post;
    const c = seasonCfg();
    const idx = S.week - c.post[0];
    const r = P.rounds.find((x) => x.week === idx && x.final);
    if (!r) return null;
    const games = W.games.filter((g) => g.round === r);
    let w = 0, l = 0;
    for (let i = 0; i < games.length; i++) {
      if (w === r.need - 1 || l === r.need - 1) {
        const g = games[i];
        g.key = true;
        g.title = `${r.name} ${i + 1}차전 (${w}승 ${l}패)`;
        // 이전 경기들은 미리 결과 확정
        for (let j = 0; j < i; j++) games[j].pre = games[j].pre || simGame(games[j]);
        W.key = keyInfo(g, W.games.indexOf(g));
        W.key.title = `${r.name} ${i + 1}차전 · ${w === r.need - 1 ? '우승까지 1승!' : '벼랑 끝 승부'}`;
        return W.key;
      }
      const res = simGame(games[i]);
      games[i].pre = res;
      if (res.win) w++; else l++;
    }
    return null;
  }

  // ---------- 날짜 진행 ----------
  function advanceWeek(rep) {
    S.week++;
    if (S.week >= 48) { S.week = 0; newYear(); }
    const wasServing=militaryActive();
    if(wasServing)militaryWeeklyChecks();
    militaryTransition();
    if(!wasServing&&!militaryActive())weeklyChecks(rep);
    for(const lg of ["KBO","MLB"]){const L=S.lifeV2?.leagues?.[lg];if(L)npcMilitaryProgress(L,lg);}
    nationalMilitaryTick();
    brandTick();
    militaryOffer();
    if(!wasServing)positionOfferTick();
  }
  function newYear() {
    S.year++; S.age++;
    if(S.lifeV2?.leagues?.KBO)npcKbo(); if(S.lifeV2?.leagues?.MLB)npcMlb();
    if (amateur()) amateurNewYear();
    // 노화
    if (S.age >= 31) {
      const d = (S.age - 30) * 0.58 * (hasStaff('nutri') ? 0.8 : 1);
      ['con', 'pow', 'eye', 'spd', 'def', 'arm'].forEach((k) => (S.bat[k] = Math.max(15, +(S.bat[k] - rnd(0, 1.6) * d - (k === 'spd' ? d : 0)).toFixed(1))));
      ['ctl', 'stf', 'sta'].forEach((k) => (S.pit[k] = Math.max(15, +(S.pit[k] - rnd(0, 1.4) * d).toFixed(1))));
      S.pit.vel = +(S.pit.vel - rnd(0, 0.9) * d).toFixed(1);
    }
    S.contactWeek = {};
  }
  function amateurNewYear() {
    const h = S.hs;
    if (h.path === 'MLB') return graduate();
    if (h.drafted) return graduate();
    if (S.phase === 'HS') {
      if (S.grade < 3) { S.grade++; addLog(`${S.grade}학년 진급!`); return; }
      if (h.path === 'UNI') return startUni(h.uniPick);
      if (h.path === 'SHINGO') return signShingo(h.shingoTeam, true);
      return startIndy(h.indyPick);
    }
    if (S.grade < 4) {
      S.grade++; h.path = null; h.draftDone = false; h.tourn = null; delete h.draftWatch;
      addLog(`대학 ${S.grade}학년 진급!`);
      return;
    }
    if (h.path === 'SHINGO') return signShingo(h.shingoTeam, true);
    return startIndy(h.indyPick);
  }
  function freshAmateur(keep) {
    const h = S.hs || {};
    S.hs = { tourn: null, scoutK: (h.scoutK || 5) * keep, scoutM: (h.scoutM || 0) * keep, draftDone: false, path: null, drafted: false };
  }
  function startUni(idx) {
    newChart();
    S.phase = 'UNI'; S.uni = idx == null ? ri(4, UNIVS.length - 1) : idx; S.grade = 1;
    freshAmateur(0.6);
    S.team = null; S.contract = null; S.level = null;
    S.st = blankStats(); newChart();
    addLog(`${UNIVS[S.uni].name} 야구부 입학!`);
    S.pending.push({ type: 'msg', data: { title: '대학 입학', icon: 'star', text: `${UNIVS[S.uni].name} 야구부에 입학했다.\n2학년(얼리 드래프트)과 4학년 때 KBO 신인 드래프트에 다시 도전할 수 있다.` } });
  }
  function startIndy(id) {
    newChart();
    S.phase = 'INDY'; S.team = id || pick(INDY_TEAMS).id; S.level = 'INDY'; S.contract = null;
    freshAmateur(0);
    S.st = blankStats(); newChart(); S.teamRec = { w: 0, l: 0 }; S.recent = [];
    S.flags.indyYear = S.year;
    addLog(`${teamInfo(S.team).name} 입단 (독립리그)`);
    S.pending.push({ type: 'msg', data: { title: '독립리그 입단', icon: 'star', text: `${teamInfo(S.team).name}에서 다시 시작한다.\n연봉은 없지만, 성적을 내면 KBO 구단이 신고선수(육성선수)로 데려갈 수 있다.` } });
  }
  function signShingo(teamId, fromSchool) {
    if (S.phase === 'INDY' && (S.st.G || S.st.PG)) S.career.push({ year: S.year, team: teamInfo(S.team).name, level: '독립리그', st: Object.assign({}, S.st) });
    newChart();
    S.phase = 'KBO'; S.team = teamId; S.level = 'KBO2'; S.trust = 45;
    S.contract = { kind: 'annual', lg: 'KBO', salary: 33000000 };
    S.teams = {}; ensureTeams();
    S.st = blankStats(); newChart(); S.teamRec = { w: 0, l: 0 }; S.recent = [];
    S.flags.proYear = S.week >= 36 ? S.year + 1 : S.year; S.flags.shingo = true; S.lvlSince = S.stats.weeks;
    S.fame = clamp(S.fame + 4, 0, 100); S.mental = clamp(S.mental + 15, 0, 100);
    addLog(`${teamInfo(teamId).name} 신고선수로 입단!`);
    memoryMoment('contract',S.log[0].t);
    if (fromSchool) S.pending.push({ type: 'msg', data: { title: '육성선수 입단', icon: 'star', text: `${teamInfo(teamId).name} 육성선수 ${S.name}.\n연봉 3,300만원, 퓨처스(2군)에서 시작한다. 잘하면 1군에도 오를 수 있다.\n\n이제 성인이 되어 연애와 자산 메뉴가 열렸습니다.` } });
  }
  function graduate() {
    newChart();
    if (S.hs.path === 'MLB') {
      S.phase = 'MLB'; S.level = 'RK'; S.teamStr = rnd(62, 70);
      addLog(`${teamInfo(S.team).name} 마이너리그 생활 시작!`);
      S.pending.push({ type: 'msg', data: { title: '미국 진출', icon: 'star', text: `졸업과 함께 미국으로 떠난다.\n${teamInfo(S.team).name} 산하 루키리그부터 차근차근 올라가 메이저리그를 노리자!` } });
    } else {
      S.phase = 'KBO'; S.level = 'KBO2';
      S.teams = {}; ensureTeams();
      addLog(`${teamInfo(S.team).name} 입단!`);
      S.pending.push({ type: 'msg', data: { title: '프로 입단', icon: 'star', text: `${teamInfo(S.team).name}의 신인 ${S.name}.\n2월 스프링캠프에서 실력을 보여주면 개막 엔트리에 들 수 있다!\n\n이제 성인이 되어 연애와 자산 메뉴가 열렸습니다.` } });
    }
    S.st = blankStats(); newChart(); S.teamRec = { w: 0, l: 0 };
    S.flags.proYear = S.year; S.lvlSince = S.stats.weeks;
  }

  const PERIOD_MSG = {
    camp: '스프링캠프가 시작됐어요. 경기 없이 훈련에 집중하는 기간이라 훈련 효과가 1.3배예요.',
    pre: '시범경기가 시작됐어요. 주 2경기를 치르지만 기록에는 남지 않아요. 개막 엔트리 경쟁이 한창이에요.',
    finish: '시즌이 끝나고 마무리 훈련에 들어갔어요. 경기는 없고 훈련 효과가 1.1배예요.',
    off: '스토브리그가 시작됐어요. 경기가 없어 푹 쉬기 좋고, 광고 촬영도 부담 없이 할 수 있어요. 연봉 협상과 FA도 이 기간에 열려요.',
    winter: '동계훈련 기간이에요. 대회가 없고 훈련 효과가 1.15배예요.',
    season: '새 시즌이 시작됐어요. 주말마다 경기가 열리고 대회가 이어져요.',
  };
  function periodChange() {
    const k = periodKey();
    if (S.lastPeriod && S.lastPeriod !== k && (S.lastPeriod === 'camp' || S.lastPeriod === 'finish')) campSummary(S.lastPeriod);
    if ((k === 'camp' || k === 'finish') && campNeedsPlan() && !S.pending.some((p) => p.type === 'campPlan')) S.pending.push({ type: 'campPlan', data: {} });
    if (S.lastPeriod && S.lastPeriod !== k && PERIOD_MSG[k]) {
      const P = period();
      S.pending.push({ type: 'msg', data: { title: P.name, icon: 'cal', text: PERIOD_MSG[k] } });
    }
    S.lastPeriod = k;
  }
  function weeklyChecks(rep) {
    const w = S.week;
    periodChange();
    if (amateur()) return hsChecks(w);
    if (S.phase === 'RETIRED') return;
    if(S.flags.faUnsigned&&S.phase!=='KBO'){ if(S.stats.weeks>=S.flags.faNext){S.flags.faNext=S.stats.weeks+2;const offers=faOffers().slice(0,Math.max(1,ri(1,3)));S.pending.push({type:'fa',data:{offers}});} return; }
    if (S.phase === 'INDY') indyChecks(w);
    const c = seasonCfg();
    // 시즌 시작
    if (w === c.reg[0]) { if(S.flags.faUnsigned){ S.warTrack={year:S.year,lg:league(),st:blankStats(),field:0,approx:false}; S.st=blankStats();newChart();S.topWeeks=0;S.levelWeeks=0;S.recent=[];S.post=null;S.teamRec={w:0,l:0}; } else startSeason(); }
    if(S.phase==='KBO'&&S.flags.faUnsigned){ faTick(); if(w===c.retire&&S.age>=35&&!S.pending.some(e=>e.type==='retireAsk'))S.pending.push({type:'retireAsk',data:{}}); if(w===c.retire&&S.age>=42)S.pending.push({type:'forcedRetire',data:{}}); if(S.weddingWeek!==null&&S.stats.weeks>=S.weddingWeek){S.pending.push({type:'wedding',data:{}});S.weddingWeek=null;} heroineChecks();loveChecks();return; }
    // 승격/강등
    if (w > c.reg[0] && w <= c.reg[1] && w % 2 === 0) levelMoves();
    if (S.phase === 'MLB' && w === c.reg[1] - 4 && S.level === 'AAA' && ovr() >= 60 + difficulty().competition) promote('MLB', '9월 확장 로스터 콜업!');
    // 올스타
    if (w === c.allstar && (S.level === 'KBO1' || S.level === 'MLB') && allstarPick()) {
      S.pending.push({ type: 'allstar', data: {} });
    }
    if (w === c.post[0] && !S.flags['post' + S.year]) { S.flags['post' + S.year] = true; setupPost(); }
    if (w === c.end && !S.flags['end' + S.year]) { S.flags['end' + S.year] = true; endSeason(); }
    if (w === c.awards && !S.flags['aw' + S.year]) { S.flags['aw' + S.year] = true; awards(); }
    if (w === c.fa && !S.flags['fa' + S.year]) { S.flags['fa' + S.year] = true; contractCheck(); }
    if (w === c.nego && S.contract && S.contract.kind === 'annual' && !S.flags['nego' + S.year] && S.year !== S.flags.proYear) negotiation();
    if (w === c.nego && S.contract && S.contract.kind === 'milb' && S.mlbService >= 1 && !S.flags['nego' + S.year]) mlbSalary();
    if (S.phase === 'KBO' || S.phase === 'MLB') moveChecks(w, c);
    if (w === c.retire && S.age >= 35) S.pending.push({ type: 'retireAsk', data: {} });
    // 계약 만료 후 강제 은퇴 조건
    if (w === c.retire && (S.age >= 42 || (S.age >= 34 && ovr() < 44))) S.pending.push({ type: 'forcedRetire', data: {} });
    heroineChecks();
    if (S.weddingWeek !== null && S.stats.weeks >= S.weddingWeek) { S.pending.push({ type: 'wedding', data: {} }); S.weddingWeek = null; }
    // 호감도 감소
    if (w % 4 === 0) Object.entries(S.rel).forEach(([id, r]) => { if (S.stats.weeks - (S.lastDate[id] || 0) > 8 && r.aff > 5) r.aff = Math.max(0, r.aff - 2); });
    if (S.partner && S.rel[S.partner].aff < 35 && !S.spouse) {
      S.pending.push({ type: 'breakup', data: { hid: S.partner } });
    } else loveChecks();
  }
  function indyChecks(w) {
    const c = SEASON.INDY;
    const o = ovr() - Math.max(0,difficulty().competition), p = perfAvg();
    const inSeason = w > c.reg[0] && w <= c.reg[1];
    const recentTry = S.stats.weeks - (S.flags.tryWk || -99) < 8;
    // 육성선수는 프로의 가장 아래 단계라, 독립리그에서 꾸준히 잘하면 기회가 온다
    const midSeason = inSeason && w % 2 === 0 && S.recent.length >= 3 && ((o >= 46 && p > 1.0) || o >= 50) && chance(0.4);
    const openTry = w === 40 && o >= 44 && chance(clamp((o - 43) / 8 + p * 0.05, 0.1, 0.9));
    if (!recentTry && (midSeason || openTry)) {
      S.flags.tryWk = S.stats.weeks;
      S.pending.push({ type: 'tryout', data: { team: pick(KBO_TEAMS).id } });
    }
    if (w === c.retire) {
      if (S.age >= 31) S.pending.push({ type: 'indyEnd', data: {} });
      else if (S.age >= 27) S.pending.push({ type: 'indyAsk', data: {} });
    }
  }
  function perfAvg() { return S.recent.length ? S.recent.reduce((a, b) => a + b, 0) / S.recent.length : 0; }

  function hsChecks(w) {
    if (w === 8 && (S.grade > 1 || S.phase === 'UNI')) { S.st = blankStats(); newChart(); }
    if (S.phase === 'UNI' && S.grade === 2 && w === 32 && !S.hs.path) { S.pending.push({ type: 'unidraft', data: {} }); return heroineChecks(); }
    if (draftYear() && w === 32 && !S.hs.path) {
      // 진로 결정
      const offers = amateurMlbOffers();
      S.pending.push({ type: 'path', data: { offers, uni: S.phase === 'HS' ? uniOffer() : null } });
    }
    if (draftYear() && S.hs.path === 'KBO' && !S.hs.draftDone) {
      if(w===33){const q=draftOutlook();S.hs.draftWatch={year:S.year,outlook:q};S.pending.push({type:'draftWait',data:{year:S.year}});}
      if(w===34&&!S.pending.some(e=>['draft','draftReveal'].includes(e.type))) S.pending.push({type:'draftReveal',data:{cursor:0,result:draftPick()}});
    }
    if (w === 44 && S.phase === 'HS') hsAwards();
    if (w === 40) {
      S.career.push({ year: S.year, team: amSchool().name, level: `${S.phase === 'UNI' ? '대학' : '고교'} ${S.grade}학년`, st: Object.assign({}, S.st) });
    }
    heroineChecks();
  }

  function hsAwards() {
    const t = S.st; const got = [];
    const avg = t.AB ? t.H / t.AB : 0;
    if (t.PA >= 50 && avg >= 0.42) got.push('이영민 타격상');
    const ip = t.OUTS / 3; const era = ip ? t.ER * 9 / ip : 99;
    if (ip >= 35 && era <= 1.6) got.push('고교 최동원상');
    if (got.length) {
      got.forEach((a) => S.awards.push(`${S.year} ${a}`));
      S.fame = clamp(S.fame + 4 * got.length, 0, 100); S.hs.scoutK += 6;
      S.pending.push({ type: 'msg', data: { title: '고교 야구 시상식', icon: 'trophy', text: `${got.join(', ')} 수상!` } });
    }
  }

  function uniOffer() {
    const order = UNIVS.map((u, i) => i).sort((a, b) => UNIVS[b].str - UNIVS[a].str);
    const k = clamp(Math.round((60 - ovr()) / 2.2) + ri(0, 2), 0, order.length - 1);
    return order[k];
  }
  // International amateur signings are minor-league deals, not MLB free-agent contracts.
  // Game-calibrated values in USD; the $1.5m ceiling is a design limit, not an MLB rule.
  function amateurMlbOffers() {
    const o=ovr(), m=clamp(S.hs.scoutM||0,0,100), pot=S.pot;
    if(o<54||m<18||pot<65)return [];
    const quality=o+0.075*m+0.045*(pot-70)+difficulty().draft;
    const probability=clamp((quality-54)*0.035,0.08,0.90);
    if(!chance(probability))return [];
    const elite=o>=72&&m>=65&&pot>=82;
    const cap=elite?1500000:o>=65&&m>=45?850000:o>=60?450000:200000;
    const base=45000+Math.pow(Math.max(0,quality-53),2)*1250;
    const n=elite?3:quality>=66?2:1;
    return shuffle(MLB_TEAMS).slice(0,n).map(t=>({team:t.id,bonus:Math.round(clamp(base*difficulty().market*rnd(.75,1.2),40000,cap)/5000)*5000}));
  }
  function draftOutlook(){const q=ovr()+difficulty().draft+clamp(S.hs.scoutK||0,0,100)*.05-(S.phase==='UNI'?1.5:0);return q>=70?'상위 라운드 거론':q>=60?'중·하위 라운드 경쟁':q>=54?'지명 경계선':'평가 엇갈림';}
  function beginDraftWatch(){S.hs.draftWatch={year:S.year,outlook:draftOutlook()};}
  function draftPick() {
    const score = ovr() + difficulty().draft + S.hs.scoutK * 0.05 + (S.phase === 'UNI' ? -1.5 : 0) + rnd(-2.5, 2.5);
    let better = 0;
    for (let i = 0; i < 110; i++) { const s = 74 - i * 0.17 + rnd(-2, 2); if (s > score) better++; }
    const pick_ = better + 1;
    let order = KBO_TEAMS.map((t) => t.id);
    order = shuffle(order);
    if (pick_ > 110) return { undrafted: true, team: pick(order) };
    const round = Math.ceil(pick_ / 10);
    const team = order[(pick_ - 1) % 10];
    const bonusTable = [0, 0, 150000000, 100000000, 80000000, 70000000, 60000000, 50000000, 40000000, 35000000, 30000000, 30000000];
    const bonus = round === 1 ? 500000000 - (pick_ - 1) * 25000000 : bonusTable[round];
    return { pick: pick_, round, team, bonus, inRound: ((pick_ - 1) % 10) + 1 };
  }

  function startSeason() {
    S.warTrack = {year:S.year,lg:league(),st:blankStats(),field:0,approx:false};
    S.st = blankStats(); newChart(); S.teamRec = { w: 0, l: 0 }; S.levelWeeks = 0; S.topWeeks = 0; S.post = null; S.rot = 0; S.recent = [];
    if (S.phase === 'INDY') {
      S.pending.push({ type: 'msg', data: { title: `${S.year} 독립리그 개막`, icon: 'ball', text: `${teamInfo(S.team).name}에서 새 시즌을 시작한다.\n좋은 성적을 내면 KBO 구단 스카우트가 찾아온다.` } });
      return;
    }
    if (S.phase === 'KBO') {
      ensureTeams();
      KBO_TEAMS.forEach((t) => { const x = S.teams[t.id]; x.w = 0; x.l = 0; x.str = clamp(x.str + rnd(-4, 4), 50, 70); });
      const o = ovr();
      const was = S.level;
      S.level = o >= (isRookie() ? 61 : 55)+difficulty().competition ? 'KBO1' : 'KBO2';
      const msg = S.level === 'KBO1' ? `개막 엔트리 합류! ${roleLabel()}로 시즌을 시작한다.` : '퓨처스리그(2군)에서 시즌을 시작한다. 실력을 키워 1군에 올라가자!';
      addLog(msg);
      if (was !== S.level || S.year === S.flags.proYear) S.pending.push({ type: 'msg', data: { title: `${S.year} 시즌 개막`, icon: 'ball', text: msg } });
    } else {
      const o = ovr();
      let lv = S.level === 'MLB' ? 'MLB' : 'RK';
      for (const k of ['RK', 'A', 'A+', 'AA', 'AAA']) if (o >= MILB_UP[k] + 2 + difficulty().competition) lv = MILB_LADDER[MILB_LADDER.indexOf(k) + 1];
      if (S.contract && S.contract.kind === 'mlb') lv = 'MLB';
      if (S.level === 'MLB' && o >= 61) lv = 'MLB';
      const prev = MILB_LADDER.indexOf(S.level);
      if (MILB_LADDER.indexOf(lv) < prev && !(S.level === 'MLB' && o < 58)) lv = S.level;
      if (lv !== S.level && !(S.contract && S.contract.kind === 'mlb')) lv = MILB_LADDER[Math.min(MILB_LADDER.indexOf(lv), prev + 2)];
      if (lv !== S.level) S.lvlSince = S.stats.weeks;
      S.level = lv;
      S.teamStr = clamp((S.teamStr || 66) + rnd(-4, 4), 60, 73);
      const msg = `${LEVEL_LABEL[S.level]}에서 시즌을 시작한다. (${roleLabel()})`;
      addLog(msg);
      S.pending.push({ type: 'msg', data: { title: `${S.year} 시즌 개막`, icon: 'ball', text: msg } });
    }
  }

  function promote(lv, why) {
    const from = S.level;
    S.lvlSince = S.stats.weeks;
    S.level = lv;
    addLog(`${LEVEL_LABEL[lv]} 승격! ${why || ''}`);
    S.pending.push({ type: 'msg', data: { title: `${LEVEL_LABEL[lv]} 승격!`, icon: 'star', text: `${LEVEL_LABEL[from]} → ${LEVEL_LABEL[lv]}\n${why || '좋은 활약을 인정받았다!'}` } });
    S.mental = clamp(S.mental + 8, 0, 100);
    S.recent = [];
  }
  function demote(lv, why) {
    const from = S.level;
    S.lvlSince = S.stats.weeks;
    S.level = lv;
    addLog(`${LEVEL_LABEL[lv]} 강등...`);
    S.pending.push({ type: 'msg', data: { title: '강등 통보', icon: 'rest', text: `${LEVEL_LABEL[from]} → ${LEVEL_LABEL[lv]}\n${why || '컨디션을 끌어올려 다시 올라가자.'}` } });
    S.mental = clamp(S.mental - 8, 0, 100);
    S.recent = [];
  }
  // 올스타: 전반기 순위가 리그 최상위권이거나, 팬 투표로 뽑힐 만큼 인기가 아주 높을 때
  function allstarPick() {
    const R = estRanks() || {};
    const kbo = S.phase === 'KBO';
    const top = (r, n) => r && r <= n;
    const bat = isBatter() && (top(R.avg, kbo ? 8 : 10) || top(R.hr, kbo ? 5 : 8));
    const pit = isPitcher() && (top(R.era, kbo ? 4 : 6) || top(R.w, kbo ? 3 : 5) || top(R.sv, kbo ? 3 : 5) || top(R.so, kbo ? 3 : 5));
    const fans = S.fame >= 85 && perfAvg() > 0.5;
    return bat || pit || fans;
  }
  function levelMoves() {
    if (S.phase === 'INDY') return;
    const o = ovr() + trustAdj() * 0.8 - difficulty().competition, p = perfAvg();
    if (S.injury > 0) return;
    if (S.phase === 'KBO') {
      const rk = isRookie();
      if (S.level === 'KBO2' && !(rk && S.stats.weeks - (S.lvlSince || 0) < 8) && (o >= (rk ? 60 : 57) || (o >= (rk ? 56 : 52) && p > (rk ? 1.5 : 1.2) && S.recent.length >= 3))) promote('KBO1', '퓨처스에서의 활약으로 1군 콜업!');
      else if (S.level === 'KBO1' && S.recent.length >= 4) {
        // 부진하면 주전도 2군에 다녀온다 (컨디션 조정 차 말소)
        const r4 = S.recent.slice(-4), p4 = r4.reduce((x, y) => x + y, 0) / r4.length;
        if (p < -1 && o < 58) demote('KBO2', '부진으로 1군 엔트리에서 말소됐다.');
        else if ((p4 < -1.2 && S.trust < 45 && chance(0.5)) || (p4 < -1.6 && chance(0.35))) demote('KBO2', '긴 부진에 컨디션 조정 차 1군 엔트리에서 말소됐다. 2군에서 감을 찾으면 열흘 뒤 다시 올라올 수 있다.');
      }
    } else {
      const i = MILB_LADDER.indexOf(S.level);
      if (S.level !== 'MLB') {
        if (S.stats.weeks - (S.lvlSince || 0) < 8) return;
        const thr = MILB_UP[S.level];
        if ((o >= thr && p > -0.5) || (o >= thr - 3 && p > 1.5 && S.recent.length >= 3)) promote(MILB_LADDER[i + 1], S.level === 'AAA' ? '메이저리그 콜업! 꿈의 무대로!' : '');
      } else if (S.recent.length >= 4 && !(S.contract && S.contract.kind === 'mlb') && ((o < 63 && p < -1) || (p < -1.6 && chance(0.4)))) demote('AAA', '부진으로 트리플A로 옵션 이동됐다.');
    }
  }

  // Version 2.3: approximate run-value WAR (not an official KBO/MLB statistic).
  function fieldWAR(t) {
    const f = fpos() || FPOS.RF;
    // Fielding is an ability proxy because actual defensive runs are not tracked.
    const defense = f.def ? clamp((S.bat.def - 55) * 0.018, -0.8, 0.8) : 0;
    return (defense + f.adj * 0.65) * ((t.PA || 0) / 600);
  }
  function majorTracker() {
    const lg=league();
    if (S.warTrack && S.warTrack.year===S.year && S.warTrack.lg===lg) return S.warTrack;
    // Existing mixed-level season saves do not store separate per-level stats.
    // Estimate the pre-update portion using the registration-week fraction only.
    const fraction = S.levelWeeks > 0 ? clamp(S.topWeeks / S.levelWeeks, 0, 1) : 0;
    const st = blankStats();
    for (const k of Object.keys(st)) st[k] = Math.round((S.st[k] || 0) * fraction);
    // Preserve count invariants after rounding the pre-update estimate.
    st.AB=Math.min(st.AB,st.PA); st.BB=Math.min(st.BB,st.PA-st.AB); st.H=Math.min(st.H,st.AB);
    st.HR=Math.min(st.HR,st.H); st.T=Math.min(st.T,st.H-st.HR); st.D=Math.min(st.D,st.H-st.HR-st.T);
    S.warTrack = {year:S.year,lg,st,field:fieldWAR(st),approx:fraction>0&&fraction<1};
    return S.warTrack;
  }
  function trackMajorWeek(t) {
    const tr = majorTracker();
    if (S.level !== 'KBO1' && S.level !== 'MLB') return;
    addStats(tr.st,t); tr.field += fieldWAR(t);
  }
  function war(t, lg, fieldCredit) {
    let w = 0;
    const kbo = lg !== 'MLB';
    const runsPerWin = kbo ? 11 : 10.5;
    if (t.PA > 0) {
      const single = Math.max(0, t.H - t.D - t.T - t.HR);
      const woba = (0.69*t.BB + 0.88*single + 1.25*t.D + 1.58*t.T + 2.01*t.HR) / t.PA;
      const battingRuns = (woba - (kbo ? 0.335 : 0.320)) / 1.20 * t.PA;
      const replacementRuns = 18 * t.PA / 600;
      // Conservative net baserunning credit: caught-stealing data are unavailable.
      const runningRuns = t.SB * 0.12;
      w += (battingRuns + replacementRuns + runningRuns) / runsPerWin + (fieldCredit ?? fieldWAR(t));
    }
    if (t.OUTS > 0) {
      const ip = t.OUTS / 3;
      const avgERA = kbo ? 4.45 : 4.15;
      const replacementERA = avgERA + 0.75;
      // Saved runs against a replacement pitcher; saves do not double-count value.
      w += (replacementERA * ip / 9 - t.ER) / runsPerWin;
    }
    return +w.toFixed(1);
  }

  function endSeason() {
    const lg = league();
    const t = S.st;
    const tr = (lg === 'KBO' || lg === 'MLB') ? majorTracker() : null;
    const w = tr ? war(tr.st, lg, tr.field) : 0;
    if(!militaryActive()||S.levelWeeks>0||t.PA||t.PG)S.career.push({ year: S.year, team: teamInfo(S.team).name, teamId:S.team, ovr:ovr(), level: LEVEL_LABEL[S.level], st: Object.assign({}, t), war: w, lg, ...(tr ? {majorSt: Object.assign({},tr.st), warVersion:2, warApprox:tr.approx} : {}) });
    S.lastWar = w;
    if (S.phase === 'KBO' && S.contract && !militaryActive()) { const f=faState(); f.pay.push({year:S.year,salary:S.contract.salary,option:(S.contract.optAmt&&w>=S.contract.optWar&&(S.level==='KBO1'))?S.contract.optAmt:0}); f.pay=f.pay.slice(-3); }
    if (S.phase === 'KBO' && S.topWeeks >= 21) { S.service++; addLog(`KBO 1군 등록 ${S.service}시즌 채움`); }
    if (S.phase === 'MLB' && S.topWeeks >= 25) { S.mlbService++; addLog(`메이저리그 서비스 타임 ${S.mlbService}년`); }
    if (!militaryActive() && S.contract && S.contract.optAmt && (S.level === 'KBO1' || S.level === 'MLB')) {
      if (w >= S.contract.optWar) { S.money += S.contract.optAmt; S.pending.push({ type: 'msg', data: { title: '옵션 달성!', icon: 'coin', text: `WAR ${w}로 계약 옵션(WAR ${S.contract.optWar} 이상)을 채웠다.\n보너스 ${won(S.contract.optAmt)} 지급!` } }); }
      else S.pending.push({ type: 'msg', data: { title: '옵션 미달', icon: 'chart', text: `WAR ${w}. 옵션 기준(WAR ${S.contract.optWar})에 못 미쳐 보너스 ${won(S.contract.optAmt)}을 놓쳤다.` } });
    }
    if (S.contract && S.contract.years && dutyOverlap(militaryState(),S.year)<24) S.contract.years--;
    if (S.phase === 'INDY' && S.career.at(-1)?.year===S.year) S.career[S.career.length - 1].lg = null;
  }

  function charityAward() {
    const d = S.flags['don' + S.year] || 0;
    if (d < 500000000) return;
    const nm = S.phase === 'MLB' ? '로베르토 클레멘테상' : '사랑의 골든글러브';
    S.awards.push(`${S.year} ${S.phase === 'MLB' ? 'MLB' : 'KBO'} ${nm}`);
    S.fame = clamp(S.fame + 4, 0, 100);
    S.pending.push({ type: 'msg', data: { title: nm, icon: 'trophy', text: `올해 ${won(d)}을 기부한 공로로 ${nm}을 받았다.\n그라운드 밖에서도 박수를 받는 선수가 됐다.` } });
  }
  function awards() {
    charityAward();
    const lg = league(), t = S.career.slice().reverse().find(c=>c.year===S.year&&c.lg===lg)?.majorSt || S.st;
    const got = [];
    const w = S.lastWar || 0;
    const ip = t.OUTS / 3, era = ip ? t.ER * 9 / ip : 99, avg = t.AB ? t.H / t.AB : 0;
    const top = S.topWeeks >= 14;
    if (!top) { S.pending.push({ type: 'msg', data: { title: `${S.year} 시즌 결산`, icon: 'chart', text: `${LEVEL_LABEL[S.level]}에서 시즌을 마쳤다.\n` + seasonSummary(t) } }); return; }
    const p = (x) => chance(clamp(x, 0, 0.97));
    const rookie = S.career.filter((c) => c.lg === lg && c.st && (c.level === '1군' || c.level === '메이저리그')).length <= 1 && !S.flags['roy' + lg];
    if (lg === 'KBO') {
      // 개인 타이틀은 홈 화면의 추정 순위와 같은 기준으로 (1위일 때만)
      const R = estRanks() || {};
      if (R.avg === 1) got.push('타격왕');
      if (R.hr === 1) got.push('홈런왕');
      if (R.w === 1) got.push('다승왕');
      if (R.era === 1) got.push('평균자책점왕');
      if (R.so === 1) got.push('탈삼진왕');
      if (R.sv === 1) got.push('세이브왕');
      if (rookie && p((w - 1.5) / 2)) { got.push('신인왕'); S.flags.royKBO = true; }
      if (p((w - 3.5) / 2)) got.push(t.PA >= 300 ? `골든글러브(${fpos().name})` : '골든글러브(투수)');
      if (p((w - 6.5) / 2)) got.push('정규시즌 MVP');
    } else {
      if (rookie && p((w - 2) / 2.5)) { got.push('올해의 신인'); S.flags.royMLB = true; }
      if (t.PA >= 400 && p((w - 3.5) / 2)) got.push(`실버슬러거(${fpos().name})`);
      if (S.bat.def >= 80 && t.PA >= 400 && S.fpos !== 'DH' && chance(0.5)) got.push(`골드글러브(${fpos().name})`);
      if (ip >= 150 && p((w - 5.5) / 2)) got.push('사이영상');
      if (t.PA >= 450 && p((w - 7.5) / 2)) got.push('MVP');
      if (S.pos === 'TW' && t.PA >= 300 && ip >= 80 && p((w - 6) / 3) && !got.includes('MVP')) got.push('MVP');
    }
    if (got.length) {
      got.forEach((a) => S.awards.push(`${S.year} ${lg === 'KBO' ? 'KBO' : 'MLB'} ${a}`));
      S.fame = clamp(S.fame + got.length * 5, 0, 100);
      S.mental = clamp(S.mental + 10, 0, 100);
      S.pending.push({ type: 'msg', data: { title: `${S.year} 시상식`, icon: 'trophy', text: `수상: ${got.join(', ')}!\n\n시즌 WAR ${w}${otherMvp()}` } });
      addLog(`시상식: ${got.join(', ')}`);
    } else {
      S.pending.push({ type: 'msg', data: { title: `${S.year} 시즌 결산`, icon: 'chart', text: seasonSummary(t) + `\nWAR ${w}` + otherMvp() } });
    }
    function otherMvp() {
      if (got.some((a) => /MVP/.test(a))) return '';
      const candidates=careerLife().leagues?.[lg]?.players||[]; const best=candidates.filter(n=>n.role==='B'&&n.st.PA>=100).slice().sort((a,b)=>(b.st.HR*2+b.st.H+b.st.BB*.5)-(a.st.HR*2+a.st.H+a.st.BB*.5))[0]; const who=best?`${best.name}(${teamInfo(best.team).short||teamInfo(best.team).name})`:null;
      return who ? `\n\n올해 ${lg === 'KBO' ? '정규시즌 ' : ''}MVP는 ${who}에게 돌아갔다.` : '';
    }
  }
  function seasonSummary(t) {
    const parts = [];
    if (t.PA) parts.push(`타율 ${fmtAvg(t.H, t.AB)} ${t.HR}홈런 ${t.RBI}타점 OPS ${fmtOps(t)}`);
    if (t.OUTS) parts.push(`${t.PG}경기 ${t.W}승 ${t.L}패${t.SV ? ' ' + t.SV + '세이브' : ''} 평균자책점 ${fmtEra(t)} ${t.PSO}탈삼진`);
    return parts.join('\n') || '경기 기록 없음';
  }
  function fmtAvg(h, ab) { if (!ab) return '.000'; const v = h / ab; return v >= 1 ? '1.000' : '.' + String(Math.round(v * 1000)).padStart(3, '0'); }
  function fmtOps(t) { if (!t.PA) return '.000'; const obp = (t.H + t.BB) / t.PA, slg = (t.H + t.D + t.T * 2 + t.HR * 3) / Math.max(1, t.AB); const v = obp + slg; return v >= 1 ? v.toFixed(3) : '.' + String(Math.round(v * 1000)).padStart(3, '0'); }
  function fmtEra(t) { if (!t.OUTS) return t.ER ? '∞' : '0.00'; return (t.ER * 27 / t.OUTS).toFixed(2); }
  function fmtIp(outs) { return Math.floor(outs / 3) + (outs % 3 ? '.' + (outs % 3) : ''); }

  // ---------- 계약 ----------
  function faYears(){return S.flags.collegeGraduate?7:8;}
  // v2.7.0: fictional market data; eligibility and compensation follow KBO rules.
  function faState(){
    if(!S.faV2){const c=S.contract||{}, prior=c.kind==='multi'&&c.lg==='KBO'&&!c.preFA;const elapsed=prior?Math.max(0,(c.yearsTotal||0)-(c.years||0)):0;
      S.faV2={count:prior?1:0,baseService:prior?Math.max(0,S.service-Math.min(4,elapsed)):0,firstGrade:null,pay:[],market:null,history:[],legacy:!!prior};}
    return S.faV2;
  }
  function faEligibility(){const f=faState(),required=f.count?4:faYears(),earned=f.count?Math.max(0,S.service-f.baseService):S.service;return {required,earned,eligible:earned>=required,count:f.count,legacy:f.legacy};}
  function faCap(year){return year<=2027?15117090000:Math.round(15872940000*Math.pow(1.025,Math.max(0,year-2028))/10000)*10000;}
  function faUnit(key){return (hashSeed(String(key))%10000)/10000;}
  function faRanks(salary){const year=S.year,scale=faCap(year)/15117090000;let own=1,all=1;for(const t of KBO_TEAMS){for(let i=0;i<32;i++){const pay=(33000000+Math.pow(1-i/32,4)*1100000000)*scale*(.72+faUnit(`${year}|${t.id}|salary|${i}`)*.56);if(pay>salary){all++;if(t.id===S.team)own++;}}}return {clubRank:own,leagueRank:all};}
  function faGradeFor(count,first,age,clubRank,leagueRank){if(count>=2||(!count&&age>=35)||first==='C')return 'C';if(count===1)return 'B';const a=clubRank<=3?0:clubRank<=10?1:2,b=leagueRank<=30?0:leagueRank<=60?1:2;return ['A','B','C'][Math.min(2,Math.min(a,b)+(a!==b?1:0))];}
  function faProfile(){const f=faState(),salary=Math.max(33000000,S.contract?.salary||f.pay.at(-1)?.salary||33000000),avg=f.pay.length?f.pay.reduce((v,p)=>v+p.salary+p.option,0)/f.pay.length:salary;const ranks=faRanks(avg);return {grade:faGradeFor(f.count,f.firstGrade,S.age,ranks.clubRank,ranks.leagueRank),salary,avg,...ranks,count:f.count+1,approx:true};}
  function faComp(grade,salary,external){if(!external)return {cash:0,cashOnly:0,protect:0,players:0};if(grade==='A')return {cash:salary*2,cashOnly:salary*3,protect:20,players:1};if(grade==='B')return {cash:salary,cashOnly:salary*2,protect:25,players:1};if(grade==='C')return {cash:Math.round(salary*1.5),cashOnly:Math.round(salary*1.5),protect:0,players:0};return {cash:0,cashOnly:0,protect:0,players:0};}
  function faTeamContext(t,m){
    const seed=`${m.year}|${t.id}`,ret=t.id===m.origin,cap=faCap(m.year+1);
    const depth=npcDepth(t.id,S.pos==='P'?'rotation':S.fpos).depth;
    const need=clamp(Math.round(58+(ovr()-depth)*2.2+(faUnit(seed+'|need')-.5)*32),5,95);
    const base=Math.round(cap*(.57+faUnit(seed+'|budget')*.42));
    const room=cap-base+(ret?m.profile.salary:0);const comp=faComp(m.profile.grade,m.profile.salary,!ret&&!m.free);
    const plan=npcProtection(t.id,m,comp);const compCost=comp.players?Math.min(comp.cashOnly,comp.cash+plan.value):comp.cash;
    const tax=room<0?Math.abs(room)*.3:0;
    return {need,room:Math.round(room),cap,comp,cost:Math.round(compCost),tax:Math.round(tax),ret,depth:Math.round(depth)};
  }
  function faOffer(t,m){const c=faTeamContext(t,m),ageF=S.age>=35?.48:S.age>=32?.72:1;
    const years=S.age>=36?1:S.age>=33?2:S.age>=30?3:4;
    const desired=kboFaValue(ovr())*difficulty().market*ageF*({1:.35,2:.55,3:.8,4:1}[years])*(.77+c.need/200)*(S.flags.agent?1.06:1);
    const budget=Math.max(33000000,c.room+1.5e9-c.cost*.35),maxTotal=Math.max(years*33000000,budget*years);
    const total=Math.max(years*33000000,Math.round(Math.min(desired,maxTotal)/1e7)*1e7);
    const bonus=Math.max(0,Math.min(total-years*33000000,Math.round(total*.32/1e7)*1e7));
    const interest=Math.round(clamp(35+c.need*.48+(c.ret?13+(brandInfo().franchise?7:0):0)+(c.room-total/years)/2e8-c.cost/2e8+(ovr()-60)*.55-(S.age>=35?8:0)-Math.min(20,m.waits*2),5,95));
    return {lg:'KBO',team:t.id,years,total,bonus,interest,rounds:0,optAmt:0,context:c,expires:S.stats.weeks+3,agreed:false};
  }
  function faMarketOffers(m){const offers=KBO_TEAMS.filter(t=>(m.blocked[t.id]||0)<=S.stats.weeks).map(t=>faOffer(t,m)).filter(o=>o.interest>=(o.context.ret?18:44));const out=offers.sort((a,b)=>Number(b.context.ret)-Number(a.context.ret)||b.interest-a.interest).slice(0,4);
    if(ovr()>=66&&!m.free){const n=ovr()>=82?3:ovr()>=74?2:1,ageF=S.age>=34?.55:S.age>=31?.8:1;const teams=MLB_TEAMS.filter(t=>(m.blocked[t.id]||0)<=S.stats.weeks).slice().sort((a,b)=>faUnit(`${m.year}|${b.id}|overseas`)-faUnit(`${m.year}|${a.id}|overseas`));for(const t of teams.slice(0,n)){const interest=Math.round(clamp(42+(ovr()-66)*1.7-(S.age>=33?12:0)-m.waits*2,5,90));if(interest<35)continue;const years=S.age>=33?1:ovr()>=85?5:ovr()>=78?3:2;out.push({lg:'MLB',team:t.id,years,aav:Math.max(100000,Math.round(Math.max(1.5,(ovr()-64)*2.3)*1e6*ageF*(.9+faUnit(t.id+'|'+m.year)*.2)/1e5)*1e5),interest,rounds:0,optAmt:0,expires:S.stats.weeks+3,agreed:false});}}
    return out;}

  function faEnqueue(m){if(!S.pending.some(e=>e.type==='fa'))S.pending.push({type:'fa',data:{marketV2:true,offers:m.offers,profile:m.profile,origin:m.origin,started:m.started,notice:m.notice||'',free:m.free}});}
  function faBegin(){const f=faState();if(f.market)return;const profile=faProfile();const m={year:S.year,origin:S.team,profile,started:S.stats.weeks,next:S.stats.weeks,waits:0,offers:[],request:null,notice:'',free:false,blocked:{}};f.market=m;S.flags.faUnsigned=true;S.flags.faNext=m.next;S.contract=null;m.offers=faMarketOffers(m);faEnqueue(m);actualNews(`${S.name}, FA 권리 행사`, 'FA 시장에서 원소속팀 및 다른 구단의 계약 제안을 검토한다.', 'contract');}
  function faTick(){const f=faState(),m=f.market;if(!m){ // legacy unsigned: original salary unknown, use most recent available pay
      if(S.stats.weeks>=(S.flags.faNext||0))faBegin();return;}
    if(S.stats.weeks<m.next||S.pending.some(e=>e.type==='fa'))return;
    if(S.stats.weeks-m.started>=144&&!m.free){m.free=true;m.notice='3년 미계약 경과: 자유계약선수 전환(보상 없음).';m.offers=faMarketOffers(m);}
    const req=m.request;m.request=null;
    for(const o of m.offers)if(o.expires<S.stats.weeks&&req?.team!==o.team)m.blocked[o.team]=Math.max(m.blocked[o.team]||0,S.stats.weeks+6);
    m.offers=m.offers.filter(o=>o.expires>=S.stats.weeks||req?.team===o.team);
    if(req){const i=m.offers.findIndex(o=>o.team===req.team);if(i>=0){const off=m.offers[i],r=negotiate(off,req.dm);if(r.res==='accept'||r.res==='counter'){
        const n=r.offer;delete n.base;delete n.dm;if(off.context)n.context=off.context;n.expires=S.stats.weeks+3;n.optout=!!n.optout&&n.years>=(n.lg==='KBO'?5:3);n.agreed=r.res==='accept';
        if(n.lg==='KBO'){const floor=n.years*33000000;n.total=Math.max(floor,n.total);n.bonus=clamp(n.bonus,0,n.total-floor);}
        const annual=n.lg==='KBO'?(n.total+n.optAmt*n.years)/n.years:0;if(n.lg==='KBO'&&annual>Math.max(33000000,n.context.room+1.5e9-n.context.cost*.35)){m.blocked[off.team]=S.stats.weeks+12;m.offers.splice(i,1);m.notice=`${teamInfo(off.team).name}: 예산 한도를 넘겨 제안을 철회했다.`;}
        else {m.offers[i]=n;m.notice=r.res==='accept'?`${teamInfo(off.team).name}: 요청 조건에 합의했다. 서명 전까지는 미계약이다.`:`${teamInfo(off.team).name}: ${r.why}. 수정안을 제시했다.`;}
      }else if(r.res==='walk'||off.rounds>=3||off.interest<25){m.blocked[off.team]=S.stats.weeks+12;m.offers.splice(i,1);m.notice=`${teamInfo(off.team).name}: 협상이 종료되어 제안을 철회했다.`;actualNews(`${S.name}, ${teamInfo(off.team).name}와 협의 종료`, '해당 구단의 제안이 철회됐다. 계약은 아직 체결되지 않았다.', 'contract');}else{off.expires=S.stats.weeks+2;m.notice=`${teamInfo(off.team).name}: 요구 조건을 거절했다. 기존 제안은 잠시 유효하다.`;}}}
    else {m.waits++;m.notice=m.notice||'협상 기간이 지났다. 일부 구단은 다른 선수를 검토한다.';}
    // New market cycle only on an explicit wait after offers expire; persistent pressure.
    if(!m.offers.length&&!req)m.offers=faMarketOffers(m).filter(o=>o.interest>=Math.min(80,25+m.waits*3));
    m.next=S.stats.weeks;S.flags.faNext=m.next;faEnqueue(m);
  }
  function faDemandValid(dm){return dm&&typeof dm==='object'&&[0,10,20].includes(dm.money)&&[-1,0,1].includes(dm.years)&&['opt','bonus','post','ntc','optout'].every(k=>typeof dm[k]==='boolean');}
  function faResolve(d,choice){const f=faState(),m=f.market;if(!m)return null;
    if(choice&&typeof choice==='object'&&choice.kind==='counter'){
      const off=m.offers.find(o=>o.team===choice.team);if(!off||off.agreed||off.rounds>=3||!faDemandValid(choice.dm)){faEnqueue(m);return null;}
      m.request={team:off.team,dm:{...choice.dm}};m.next=S.stats.weeks+1;S.flags.faNext=m.next;m.notice='요청 조건을 전달했다. 다음 주 구단의 회신을 기다린다.';
      return {title:'역제안 전달',text:'다음 주까지 개인 훈련 또는 휴식을 선택하세요. 구단의 회신이 오면 자동 진행도 중단됩니다.'};}
    if(choice==='stay'||choice==null){m.waits++;m.next=S.stats.weeks+2;S.flags.faNext=m.next;m.notice='계약하지 않고 시장 상황을 지켜보기로 했다.';return {title:'FA 미계약 유지',text:'2주 후 남은 제안과 신규 관심 구단을 확인한다. 계약 전에는 구단 급여와 공식 경기 출전이 없다.'};}
    const off=Number.isInteger(choice)?m.offers[choice]:null;if(!off||off.expires<S.stats.weeks){faEnqueue(m);return null;}
    const external=off.team!==m.origin,foreign=off.lg==='MLB',comp=faComp(m.profile.grade,m.profile.salary,external&&!foreign&&!m.free);
    const compensation=npcCompensate(off,m,comp);
    const player=compensation.method==='player',paid=compensation.cash;
    f.count++;f.baseService=S.service;if(f.count===1)f.firstGrade=m.profile.grade;f.legacy=false;
    f.history.push({year:S.year,team:off.team,origin:m.origin,grade:m.profile.grade,years:off.years,total:foreign?off.aav*off.years*USD:off.total,bonus:foreign?0:off.bonus,option:(off.optAmt||0)*(foreign?USD:1),cash:paid,player:!!player,weeks:S.stats.weeks-m.started,free:m.free,compensation});f.history=f.history.slice(-30);
    f.market=null;S.flags.faUnsigned=false;delete S.flags.faNext;S.flags.postYear=null;
    signFA(off);storyStart('contract',external?'move':'stay');if(external){if(!foreign)S.flags.faTradeLock=S.stats.weeks+48;tradeApart();}
    const text=S.log[0].t+(external&&!foreign&&!m.free?`\n원소속팀 보상: ${won(paid)}${player?` 및 보상선수 ${npcSnapshotName(compensation.selected)} (${compensation.selected.position}, OVR ${compensation.selected.skill})\n${teamInfo(off.team).name} → ${teamInfo(m.origin).name} · 보호 ${comp.protect}인 외 지명`:' · 선수 보상 없음'}`:'\n원소속팀 보상 없음');
    actualNews(`${S.name}, ${foreign?'FA 해외 진출':external?'FA 이적':'FA 잔류'} 계약 체결`,text,'contract');memoryMoment('contract',text);return {title:'FA 계약 체결!',text};
  }
  function contractCheck() {
    const c = S.contract;
    if (!c) return;
    if (S.phase === 'KBO') {
      const eligible=faEligibility().eligible;
      if(eligible&&c.kind==='multi'&&c.years>0&&c.optout&&!c.optUsed&&(c.yearsTotal-c.years)>=c.optout){S.pending.push({type:'optout',data:{left:c.years}});return;}
      if(eligible&&(c.kind==='annual'||(c.kind==='multi'&&c.years<=0)))S.pending.push({type:'faDeclare',data:{mandatory:c.kind==='multi'}});
      else if(c.kind==='multi'&&c.years<=0){c.kind='annual';c.optAmt=0;c.optout=0;}
      else if(S.flags.postYear===S.year)postingStart();
    } else {
      if ((c.kind === 'milb' && S.mlbService >= 6) || (c.kind === 'mlb' && c.years <= 0)) S.pending.push({ type: 'fa', data: { offers: faOffers() } });
      else if (c.kind === 'mlb' && c.optout && !c.optUsed && c.years > 0 && (c.yearsTotal - c.years) >= c.optout) S.pending.push({ type: 'optout', data: { left: c.years } });
    }
  }
  // KBO FA 시장 가치: 능력치보다 최근 성적(WAR)과 수상이 크게 좌우한다
  function kboFaValue(o) {
    const recent = S.career.filter((c) => c.lg === 'KBO' && c.level === '1군').slice(-2).map((c) => c.war || 0);
    const w = recent.length ? Math.max(recent[recent.length - 1], recent.reduce((a, b) => a + b, 0) / recent.length) : (S.lastWar || 0);
    let eok = 4 + clamp(w, 0, 14) * 11 + Math.max(0, o - 65) * 0.45;
    const recentMvp = (S.awards || []).some((a) => /KBO 정규시즌 MVP/.test(a) && +a.slice(0, 4) >= S.year - 1);
    if (recentMvp) eok += 15;
    return clamp(eok, 5, 260) * 1e8;
  }
  function faOffers() {
    const o = ovr(), out = [];
    const ageF = S.age >= 34 ? 0.55 : S.age >= 31 ? 0.8 : 1;
    const kboTeams = shuffle(KBO_TEAMS);
    if (S.phase === 'KBO') kboTeams.sort((a, b) => (a.id === S.team ? -1 : b.id === S.team ? 1 : 0));
    kboTeams.slice(0, 3).forEach((t, i) => {
      const years = S.age >= 33 ? 2 : S.age >= 30 ? 3 : 4;
      const total = kboFaValue(o) * ageF * ({ 2: 0.6, 3: 0.8, 4: 1 }[years]) * rnd(0.92, 1.12) * (i === 0 && S.phase === 'KBO' ? 0.95 : 1);
      out.push({ lg: 'KBO', team: t.id, years, total: Math.round(total / 1e7) * 1e7, bonus: Math.round(total * 0.35 / 1e7) * 1e7, interest: offerInterest(t.id) });
    });
    if (o >= 66) {
      const n = o >= 82 ? 3 : o >= 74 ? 2 : 1;
      shuffle(MLB_TEAMS).slice(0, n).forEach((t) => {
        const aav = Math.max(1.5, (o - 64) * 2.3) * 1e6 * ageF * rnd(0.85, 1.2);
        const years = S.age >= 33 ? 1 : o >= 85 ? ri(5, 8) : o >= 78 ? ri(3, 5) : ri(1, 2);
        out.push({ lg: 'MLB', team: t.id, years, aav: Math.round(aav / 1e5) * 1e5, interest: offerInterest(t.id) });
      });
    }
    if (S.flags.agent) out.forEach((x) => { if (x.total) { x.total = Math.round(x.total * 1.08 / 1e7) * 1e7; x.bonus = Math.round(x.bonus * 1.08 / 1e7) * 1e7; } if (x.aav) x.aav = Math.round(x.aav * 1.08 / 1e5) * 1e5; });
    return out;
  }
  function signFA(off) {
    S.trust = 50;
    if (off.lg === 'KBO') {
      const salary = (off.total - off.bonus) / off.years;
      S.money += off.bonus;
      if (S.phase !== 'KBO') { if(S.faV2?.count)S.faV2.baseService=S.service; S.phase = 'KBO'; S.teams = {}; ensureTeams(); }
      S.team = off.team; S.level = 'KBO1';
      S.contract = { kind: 'multi', lg: 'KBO', salary, years: off.years, yearsTotal: off.years, total: off.total, optAmt: off.optAmt || 0, optWar: off.optAmt ? 2.5 : 0, post: !!off.post, ntc: !!off.ntc, optout: off.optout&&off.years>=5?4:0, bonus:off.bonus };
      addLog(`${teamInfo(off.team).name}와 ${off.years}년 총액 ${won(off.total + (off.optAmt || 0) * off.years)} FA 계약!${clauseText(off) ? ` (${clauseText(off)})` : ''}`);
    } else {
      const firstMLB = S.phase !== 'MLB';
      S.phase = 'MLB'; S.team = off.team; S.level = 'MLB'; S.teamStr = rnd(63, 71);
      S.contract = { kind: 'mlb', lg: 'MLB', salary: off.aav * USD, years: off.years, yearsTotal: off.years, total: off.aav * off.years, optAmt: (off.optAmt || 0) * USD, optWar: off.optAmt ? 2 : 0, ntc: !!off.ntc, optout: off.optout ? 2 : 0 };
      addLog(`${teamInfo(off.team).name}와 ${off.years}년 ${usd((off.aav + (off.optAmt || 0)) * off.years)} 계약!${clauseText(off) ? ` (${clauseText(off)})` : ''}`);
      if (firstMLB) S.flags.mlbDebut = false;
    }
    S.fame = clamp(S.fame + 6, 0, 100);
  }
  function negotiation() {
    S.flags['nego' + S.year] = true;
    const w = S.lastWar || 0;
    const prev = S.contract.salary;
    const target = 33000000 + Math.max(0, w) * 40000000 * (1 + S.service * 0.4);
    let offer = Math.max(prev * 0.75, prev + (target - prev) * 0.7, 33000000);
    offer = Math.round(offer / 1e6) * 1e6;
    if (S.flags.agent) offer = Math.round(offer * 1.06 / 1e6) * 1e6;
    S.pending.push({ type: 'nego', data: { prev, offer, war: w, agent: !!S.flags.agent } });
  }
  function mlbSalary() {
    S.flags['nego' + S.year] = true;
    const w = S.lastWar || 0;
    if (S.mlbService >= 3) {
      const prevUsd = Math.max(780000, (S.flags.arbSal || 780000));
      const sal = Math.round((prevUsd * 1.25 + Math.max(0, w) * 1300000) / 1e4) * 1e4;
      S.flags.arbSal = sal;
      S.contract = { kind: 'milb', lg: 'MLB', salary: sal * USD, arb: sal };
      S.pending.push({ type: 'msg', data: { title: '연봉 조정', icon: 'coin', text: `연봉 조정 결과 ${usd(sal)} (약 ${won(sal * USD)})에 합의!` } });
    }
  }

  // ---------- 개인 순위 추정 ----------
  function phi(z) {
    const t = 1 / (1 + 0.2316419 * Math.abs(z));
    const d = 0.3989423 * Math.exp(-z * z / 2);
    const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
    return z > 0 ? 1 - p : p;
  }
  // 리그 성적 분포(정규분포 근사)와 비교해 순위를 추정한다
  function estRanks() {
    if (!(S.level === 'KBO1' || S.level === 'MLB') || !S.st) return null;
    const kbo = S.phase === 'KBO';
    const c = seasonCfg();
    const regW = c.reg[1] - c.reg[0] + 1;
    const full = kbo ? 144 : 162;
    const wk = S.week > c.reg[1] ? regW : clamp(S.week - c.reg[0], 0, regW);
    const tg = Math.round(full * wk / regW);
    if (tg < 6) return null;
    const actual=actualRanks(tg); if(actual)return actual;
    const f = tg / full;
    const t = S.st;
    const rk = (z, n) => clamp(1 + Math.round(n * (1 - phi(z))), 1, n);
    const out = { games: tg };
    // 시즌마다 리그 수준이 조금씩 다르다 (타고투저/투고타저)
    S.lgVar = S.lgVar || {};
    const vk = S.year + S.phase;
    if (!S.lgVar[vk]) S.lgVar = { [vk]: { avg: rnd(-0.008, 0.008), hr: rnd(-0.15, 0.15), era: rnd(-0.3, 0.3), w: rnd(-0.12, 0.12), sv: rnd(-0.15, 0.15), so: rnd(-0.12, 0.12) } };
    const V = S.lgVar[vk];
    const nb = kbo ? 60 : 135, np = kbo ? 25 : 58;
    if (t.AB) {
      const avg = t.H / t.AB;
      const m = (kbo ? 0.272 : 0.248) + V.avg;
      const sd = Math.sqrt(0.026 * 0.026 + 0.2 / Math.max(60, tg * 4.2));
      out.avgQ = t.PA >= tg * 3.1;
      out.avg = out.avgQ ? rk((avg - m) / sd, nb) : null;
      const hm = (kbo ? 12 : 17) * f * (1 + V.hr), hs = (kbo ? 8.5 : 10) * f * (1 + V.hr) + 1.2;
      out.hr = t.HR > 0 ? rk((t.HR - hm) / hs, nb) : null;
    }
    if (t.OUTS) {
      const ip = t.OUTS / 3, era = t.ER * 27 / t.OUTS;
      const m = (kbo ? 4.1 : 3.95) + V.era;
      const sd = 0.8 + 2.5 / Math.sqrt(Math.max(10, ip));
      out.eraQ = ip >= tg;
      out.era = out.eraQ ? rk((m - era) / sd, np) : null;
      out.w = t.W > 0 ? rk((t.W - 10 * f * (1 + V.w)) / (3.8 * f + 0.8), kbo ? 45 : 100) : null;
      out.sv = t.SV > 0 ? rk((t.SV - 6 * f * (1 + V.sv)) / (9 * f + 0.8), kbo ? 30 : 60) : null;
      out.so = t.PSO > 0 ? rk((t.PSO - (kbo ? 115 : 135) * f * (1 + V.so)) / ((kbo ? 45 : 55) * f + 3), kbo ? 45 : 100) : null;
    }
    return out;
  }
  // 수상 배지: 같은 상은 묶어서 횟수로
  function awardBadges() {
    const map = {};
    const add = (key, label, kind) => { if (!map[key]) map[key] = { label, kind, n: 0 }; map[key].n++; };
    (S.awards || []).forEach((a) => {
      const body = a.replace(/^\d{4}\s+/, '');
      const lg = /^MLB/.test(body) ? 'MLB ' : '';
      const name = body.replace(/^(KBO|MLB)\s+/, '').replace(/\(.*\)/, '');
      if (/올스타/.test(name)) return add('as' + lg, lg + '올스타', 'star');
      if (/시리즈 MVP/.test(name)) return add(name, name, 'gold');
      if (/MVP/.test(name)) return add('mvp' + lg, lg + 'MVP', 'gold');
      if (/사이영/.test(name)) return add('cy', '사이영상', 'gold');
      if (/골든글러브|골드글러브|실버슬러거/.test(name)) return add(name, name, 'glove');
      if (/신인/.test(name)) return add(name, name, 'green');
      if (/더비/.test(name)) return add(name, name, 'star');
      return add(name, name, /고교|이영민|최동원|대회/.test(name) ? 'school' : 'title');
    });
    (S.trophies || []).forEach((a) => { const name = a.replace(/^\d{4}\s+/, ''); if (/시리즈 우승/.test(name)) add(name, name, 'ring'); });
    const order = { gold: 0, ring: 1, glove: 2, title: 3, green: 4, star: 5, school: 6 };
    return Object.values(map).sort((a, b) => order[a.kind] - order[b.kind] || b.n - a.n);
  }

  // ---------- 트레이드 / 포스팅 / FA 협상 ----------
  const TRADE_DL = { KBO: 26, MLB: 30 };
  function clauseText(o) {
    const t = [];
    if (o.optAmt) t.push(`옵션 연 ${o.lg === 'MLB' ? usd(o.optAmt) : won(o.optAmt)}`);
    if (o.post) t.push('해외 진출 허용');
    if (o.ntc) t.push('트레이드 거부권');
    if (o.optout) t.push(o.lg==='KBO'?'4시즌 충족 후 옵트아웃':'2년 후 옵트아웃');
    return t.join(', ');
  }
  function offerInterest(team) {
    const o = ovr();
    return Math.round(clamp(48 + (o - 62) * 1.6 + rnd(-10, 10) + (team === S.team ? 8 : 0) - (S.age >= 33 ? 10 : 0) + (S.flags.agent ? 6 : 0), 20, 95));
  }
  function requestState() {
    const st = { trade: null, post: null, postShow: S.phase === 'KBO' };
    if(militaryActive()){st.trade='복무 중에는 요청할 수 없어요';st.post=st.trade;return st;}
    if(S.flags.faUnsigned){st.trade='미계약 상태에서는 요청할 수 없어요';st.post=st.trade;return st;}
    if (S.phase !== 'KBO' && S.phase !== 'MLB') { st.trade = '프로 구단 소속일 때만 할 수 있어요'; st.post = st.trade; return st; }
    const c = seasonCfg(), w = S.week, dl = TRADE_DL[S.phase];
    if(S.phase==='KBO'&&S.flags.faTradeLock>S.stats.weeks)st.trade='FA 이적 후 1년간 트레이드 제한';
    else if (S.flags['treq' + S.year]) st.trade = '올해는 이미 요청했어요';
    else if (S.flags.tradeWait) st.trade = '구단이 트레이드 상대를 찾는 중이에요';
    else if (w < c.reg[0] || w > dl) st.trade = `정규시즌 개막부터 트레이드 마감(${monthOf(dl)}월 ${(dl % 4) + 1}주)까지만 가능해요`;
    if (S.phase === 'KBO') {
      if (S.flags['preq' + S.year]) st.post = S.flags.postYear === S.year ? '승인됐어요. 시즌이 끝나면 포스팅이 시작돼요' : '올해는 이미 거절당했어요';
      else if (S.service < 7) st.post = `1군 7시즌을 채워야 해요 (지금 ${S.service}시즌)`;
      else if (S.contract && S.contract.kind === 'annual' && faEligibility().eligible) st.post = 'FA 자격이 있어서 FA로 바로 나갈 수 있어요';
      else if (w >= c.fa) st.post = '올해 신청 기간이 지났어요';
    }
    return st;
  }
  function requestTrade() {
    if(militaryActive())return "복무 중에는 요청할 수 없어요.";
    S.flags['treq' + S.year] = true;
    S.trust = clamp(S.trust - 18, 0, 100); S.mental = clamp(S.mental - 3, 0, 100);
    S.flags.tradeWait = S.stats.weeks + ri(1, 2);
    addLog('구단에 트레이드를 요청했다.');
    save();
    return '구단에 정식으로 트레이드를 요청했다. 감독님 표정이 굳었다.\n1~2주 안에 답이 올 거예요. (감독 신뢰 -18)';
  }
  function requestPosting() {
    if(militaryActive())return {ok:false,text:"복무 중에는 요청할 수 없어요."};
    S.flags['preq' + S.year] = true;
    const clause = S.contract && S.contract.post;
    const p = clause ? 1 : clamp(0.22 + (S.trust - 50) / 120 + (S.service >= 6 ? 0.15 : 0) + S.fame / 300 + (ovr() >= 72 ? 0.1 : 0), 0.08, 0.88);
    if (chance(p)) {
      S.flags.postYear = S.year; S.trust = clamp(S.trust - 5, 0, 100);
      addLog('구단이 포스팅을 허락했다.');
      save();
      return { ok: true, text: clause ? '계약서의 해외 진출 허용 조항대로 구단이 바로 포스팅을 승인했다.\n시즌이 끝나면 메이저리그 구단들의 응찰이 시작돼요.' : '단장실에 다녀왔다. "네 꿈이라면 막지 않겠다."\n시즌이 끝나면 포스팅이 시작돼요. (감독 신뢰 -5)' };
    }
    S.trust = clamp(S.trust - 12, 0, 100); S.mental = clamp(S.mental - 6, 0, 100);
    save();
    return { ok: false, text: '"아직은 우리 팀에 네가 필요하다." 구단이 포스팅을 거절했다.\n내년에 다시 요청할 수 있어요. (감독 신뢰 -12, 멘탈 -6)' };
  }
  function tradeTargets(n) {
    const pool = (S.phase === 'MLB' ? MLB_TEAMS : KBO_TEAMS).filter((t) => t.id !== S.team);
    return shuffle(pool).slice(0, n).map((t) => t.id);
  }
  function doTrade(id) {
    const from = teamInfo(S.team).name;
    S.team = id; S.trust = 55; S.lvlSince = S.stats.weeks; S.fame = clamp(S.fame + 2, 0, 100); S.mental = clamp(S.mental + 4, 0, 100);
    if (S.phase === 'KBO' && S.level === 'KBO2' && ovr() >= 57) S.level = 'KBO1';
    S.mlbSeries = null;
    S.flags.tradedYear = S.year;
    addLog(`${from}에서 ${teamInfo(id).name}(으)로 트레이드됐다.`);
    memoryMoment('contract',S.log[0].t);
  }
  const TRADE_NOTES = ['주전 기회 보장', '우승 도전 팀', '리빌딩의 중심', '감독이 직접 원함', '홈구장이 타자 친화적', '투수 코치진이 좋음'];
  function moveChecks(w, c) {
    if(S.phase==='KBO'&&S.flags.faTradeLock>S.stats.weeks)return;
    if (S.flags.tradeWait && S.stats.weeks >= S.flags.tradeWait) {
      S.flags.tradeWait = null;
      const bench = /벤치|백업|대타|롱릴리프|추격조|2군/.test(roleLabel());
      const p = clamp(0.32 + (60 - S.trust) / 120 + (bench ? 0.2 : 0) + (ovr() - 60) * 0.01, 0.15, 0.85);
      if (chance(p)) {
        const ids = tradeTargets(ri(2, 3));
        const notes = shuffle(TRADE_NOTES);
        S.pending.push({ type: 'trade', data: { offers: ids.map((id, i) => ({ team: id, note: notes[i] })) } });
      } else {
        S.trust = clamp(S.trust - 8, 0, 100); S.mental = clamp(S.mental - 6, 0, 100);
        S.pending.push({ type: 'msg', data: { title: '트레이드 불발', icon: 'chart', text: '구단이 몇 팀과 이야기를 나눴지만 조건이 맞지 않았다.\n어색한 분위기 속에서 시즌을 이어가야 한다. (감독 신뢰 -8, 멘탈 -6)' } });
      }
      return;
    }
    // 구단이 먼저 트레이드를 통보하는 경우
    const dl = TRADE_DL[S.phase];
    if (w > c.reg[0] + 2 && w <= dl && S.flags.tradedYear !== S.year && !S.flags['treq' + S.year]) {
      const ntc = !!(S.contract && S.contract.ntc);
      const team = tradeTargets(1)[0];
      if (S.trust < 28 && chance(0.07)) {
        S.flags.tradedYear = S.year;
        S.pending.push({ type: 'traded', data: { team, ntc, reason: 'trust' } });
      } else {
        // 신뢰와 상관없이, 팀 사정으로 아주 드물게 (대략 10시즌에 한 번)
        const c0 = S.contract || {};
        const star = (S.phase === 'KBO' ? c0.salary >= 1000000000 : c0.salary >= 15000000 * USD) || S.fame >= 75 || (S.phase === 'KBO' && c0.kind === 'annual' && S.service === 6) || (c0.years === 1);
        if (chance(star ? 0.015 : 0.008)) {
          S.flags.tradedYear = S.year;
          S.pending.push({ type: 'traded', data: { team, ntc, reason: pick(['rebuild', 'contend', 'salary']), big: star } });
        }
      }
    }
  }
  function postingStart() {
    const o = ovr();
    const out = [];
    if (o >= 61) {
      const n = o >= 80 ? 4 : o >= 72 ? 3 : o >= 66 ? 2 : 1;
      shuffle(MLB_TEAMS).slice(0, n).forEach((t) => {
        const aav = Math.max(0.8, (o - 60) * 1.15) * 1e6 * rnd(0.85, 1.2) * (S.age <= 26 ? 1.15 : 1);
        const years = o >= 80 ? ri(4, 6) : o >= 72 ? ri(2, 4) : ri(1, 2);
        out.push({ lg: 'MLB', team: t.id, years, aav: Math.round(aav / 1e5) * 1e5, interest: offerInterest(t.id) });
      });
      if (S.flags.agent) out.forEach((x) => (x.aav = Math.round(x.aav * 1.08 / 1e5) * 1e5));
    }
    if (!out.length) { S.mental = clamp(S.mental - 10, 0, 100); S.flags.postYear = null; S.pending.push({ type: 'msg', data: { title: '포스팅 무응찰', icon: 'chart', text: '30일의 협상 기간이 끝났다. 응찰한 구단은 없었다.\n내년에 더 성장해서 다시 도전하자. (멘탈 -10)' } }); return; }
    S.pending.push({ type: 'posting', data: { offers: out } });
  }
  // 협상 요구: { money: 0|10|20, years: -1|0|1, opt, bonus, post, ntc, optout }
  function demandCost(off, dm) {
    let c = dm.money * 1.2;
    if (dm.years > 0) c += S.age >= 31 ? 16 : 5;
    if (dm.years < 0) c += S.age >= 31 ? -4 : 6;
    if (dm.bonus) c += 6;
    if (dm.post) c += ovr() >= 72 ? 12 : 20;
    if (dm.ntc) c += 8;
    if (dm.optout) c += 12;
    if (dm.opt) c -= 8;
    return c;
  }
  function negoChance(off, dm) {
    const slack = (off.interest - 50) * 0.55;
    return clamp(0.92 - (demandCost(off, dm) - slack) / 38, 0.04, 0.95);
  }
  function applyDemand(off, dm) {
    const base = off.base || off;
    const n = Object.assign({}, base);
    const k = 1 + dm.money / 100;
    n.years = clamp(base.years + dm.years, 1, 8);
    const yk = n.years / base.years;
    if (base.lg === 'KBO') {
      let total = base.total * k * (dm.years ? (1 + (yk - 1) * 0.8) : 1);
      if (dm.opt) { total *= 1.15; n.optAmt = Math.round(total * 0.3 / n.years / 1e7) * 1e7; total *= 0.7; } else n.optAmt = 0;
      n.total = Math.round(total / 1e7) * 1e7;
      n.bonus = Math.round(n.total * (dm.bonus ? 0.5 : 0.35) / 1e7) * 1e7;
      if(base.context){const floor=n.years*33000000;n.total=Math.max(floor,n.total);n.bonus=clamp(n.bonus,0,n.total-floor);}
      n.post = !!dm.post; n.ntc = !!dm.ntc; n.optout=!!dm.optout&&n.years>=5;
    } else {
      let aav = base.aav * k * (dm.years > 0 ? 0.97 : dm.years < 0 ? 1.04 : 1);
      if (dm.opt) { aav *= 1.15; n.optAmt = Math.round(aav * 0.3 / 1e5) * 1e5; aav *= 0.7; } else n.optAmt = 0;
      n.aav = Math.round(aav / 1e5) * 1e5;
      n.ntc = !!dm.ntc; n.optout = !!dm.optout && n.years >= 3;
    }
    n.base = base; n.dm = Object.assign({}, dm);
    return n;
  }
  function fallbackOffer() {
    const o = ovr();
    if (S.phase === 'MLB') return { lg: 'MLB', team: pick(MLB_TEAMS).id, years: 1, aav: Math.round(Math.max(0.8, (o - 62) * 1.2) * 1e6 / 1e5) * 1e5, interest: 50, rounds: 3 };
    const total = Math.round(Math.max(3, 5 + (o - 55) * 2.5) * 1e8 / 1e7) * 1e7;
    return { lg: 'KBO', team: S.phase === 'KBO' ? S.team : pick(KBO_TEAMS).id, years: 1, total, bonus: Math.round(total * 0.3 / 1e7) * 1e7, interest: 50, rounds: 3 };
  }
  function negotiate(off, dm) {
    off.rounds = (off.rounds || 0) + 1;
    const p = negoChance(off, dm);
    const keep = { interest: off.interest, rounds: off.rounds };
    if (off.rounds >= 3) off.rounds = 3;
    if (chance(p)) return { res: 'accept', offer: Object.assign(applyDemand(off, dm), keep, { agreed: true }) };
    off.interest = Math.max(10, off.interest - 7);
    keep.interest = off.interest;
    if (off.rounds < 3 && chance(0.65)) {
      const c = Object.assign({}, dm);
      let why;
      if (c.post) { c.post = false; why = '해외 진출 조항은 넣기 어렵다'; }
      else if (c.optout) { c.optout = false; why = '옵트아웃은 곤란하다'; }
      else if (c.money >= 10) { c.money -= 10; why = '금액을 조금만 낮추자'; }
      else if (c.years > 0) { c.years = 0; why = '기간은 처음 제안대로 하자'; }
      else if (c.ntc) { c.ntc = false; why = '거부권은 줄 수 없다'; }
      else if (c.bonus) { c.bonus = false; why = '계약금 비중은 원래대로 하자'; }
      else if (!c.opt) { c.opt = true; why = '옵션을 섞으면 받아들이겠다'; }
      else { c.years = 0; c.money = 0; why = '처음 조건에 옵션을 붙이는 선에서 하자'; }
      return { res: 'counter', offer: Object.assign(applyDemand(off, c), keep, { agreed: true }), why };
    }
    if (off.rounds >= 2 && chance(0.5)) return { res: 'walk' };
    return { res: 'reject' };
  }

  // ---------- 연애 ----------
  function heroineChecks() {
    if (S.phase === 'HS' || S.phase === 'RETIRED') return;
    const meet = (id) => { if (!S.rel[id]) { S.rel[id] = { aff: 8, met: S.year }; const h = HEROINES.find((x) => x.id === id); S.pending.push({ type: 'meet', data: { hid: id } }); addLog(`${h.name}(${h.job})와 처음 만났다.`); } };
    if (S.week <= 3 || S.phase === 'KBO') meet('minji');
    if (S.phase === 'KBO' && inRegular()) meet('chaerin');
    if (S.fame >= 18 && inRegular() && chance(0.25)) meet('jisu');
    if (S.flags.meetSeoyun) { meet('seoyun'); S.flags.meetSeoyun = false; }
    if (S.phase === 'MLB' && (S.level === 'MLB' || S.level === 'AAA')) meet('ella');
  }
  function relStage(aff, id) {
    if (S.spouse === id) return 6;
    if (S.secret && S.secret[id]) return 7;
    if (S.partner === id) return S.engaged ? 5 : 4;
    if (aff >= 50) return 3; if (aff >= 20) return 2; return 1;
  }
  const STAGE_NAME = ['', '아는 사이', '친구', '썸', '연인', '약혼', '부부', '비밀 연인'];
  function mainLove() { return S.spouse || S.partner || null; }
  function cheating(id) { const m = mainLove(); return !!m && m !== id; }
  function heroLine(h) {
    const st = relStage(S.rel[h.id].aff, h.id);
    const tier = st >= 4 ? 3 : st >= 3 ? 2 : st >= 2 ? 1 : 0;
    return pick(h.talk[tier]);
  }
  function talkTier(id) { const st = relStage(S.rel[id].aff, id); return st >= 4 ? 4 : st >= 3 ? 3 : 1; }
  function talkCond() {
    if (isOffseason()) return 'off';
    if (S.recent && S.recent.length >= 3) { const p = perfAvg(); if (p < -0.3) return 'slump'; if (p > 1.3) return 'win'; }
    return null;
  }
  // v4.0.2: each entry has authored formal/intimate lines, four response styles,
  // and a stable key. Context conditions are evaluated against the player's actual career.
  const TALK_SCENES=[
    ['routine','daily',1,7,null,null,'오늘 하루 중 가장 좋았던 순간이 뭐였어요?|오늘 하루 중 가장 좋았던 순간이 뭐였어?',[
      ['연락할 시간이 생긴 지금이요|너랑 연락하는 지금','그 말을 들으니 제 하루도 좋아지네요.|나도 방금 하루가 좋아졌어.',3],['훈련에서 막히던 걸 해결했어요|훈련에서 막히던 걸 해결했어','작은 성취도 축하해야죠.|오늘 잘 버텼네.',2],['별일 없었어요. 그쪽은요?|별일 없었어. 넌?','저는 조금 여유가 생겨서 산책했어요.|나는 잠깐 걸었어. 좋더라.',2],['아직 잘 모르겠어요. 조금 쉬고 싶어요|아직 모르겠어. 조금 쉬고 싶어','그럴 때도 있죠. 편히 쉬어요.|그래, 푹 쉬어.',1]]],
    ['music','daily',1,7,null,null,'요즘 즐겨 듣는 노래가 있어요?|요즘 즐겨 듣는 노래 있어?',[
      ['서로 한 곡씩 추천해요|서로 한 곡씩 추천하자','좋아요. 출근길에 들을게요.|우리 플레이리스트 만들자.',3],['잔잔한 음악을 찾아 듣죠|잔잔한 음악을 찾아 들어','그럼 밤에 듣기 좋은 곡을 보내볼게요.|이따 한 곡 보내줄게.',2],['경기장 응원가만 떠올라요|경기장 응원가밖에 안 떠올라','직업병이네요. 같이 다른 음악도 찾아봐요.|직업병이다. 내가 새 곡 추천할게.',1],['요즘은 조용한 게 좋아요|요즘은 조용한 게 좋아','그것도 충분히 좋아요.|조용한 시간도 필요하지.',1]]],
    ['weekend','daily',1,7,null,null,'쉬는 날 하루가 생긴다면 어디 가고 싶어요?|쉬는 날 하루 생기면 어디 가고 싶어?',[
      ['사람 적은 곳을 걷고 싶어요|사람 적은 곳 걷고 싶어','천천히 걸으며 얘기하면 좋겠어요.|좋아, 느리게 걸어보자.',3],['새로운 맛집을 찾아봐요|새로운 맛집 찾아보자','제가 후보를 몇 군데 찾아볼게요.|내가 후보 찾아볼게.',2],['야구 말고 새로운 취미를 해 보고 싶어요|야구 말고 새 취미 해보고 싶어','같이 배우면 더 재밌겠네요.|뭐든 같이 배우자.',3],['집에서 완전히 쉬고 싶어요|집에서 완전히 쉬고 싶어','쉬는 날은 그렇게 써도 되죠.|푹 쉬는 것도 계획이지.',1]]],
    ['childhood','daily',1,7,null,null,'어릴 때 야구 말고 좋아했던 게 있었어요?|어릴 때 야구 말고 좋아했던 게 있었어?',[
      ['친구들과 놀이터에서 놀았어요|친구들이랑 놀이터에서 놀았어','그때 이야기 더 듣고 싶네요.|어린 시절 사진 궁금하다.',3],['그림이나 음악을 좋아했어요|그림이나 음악 좋아했어','의외네요. 지금도 해 봐요.|몰랐던 모습이네.',2],['거의 야구뿐이었어요|거의 야구뿐이었어','오래 좋아한 일이 있다는 게 멋져요.|그 꿈을 오래 지켰네.',2],['그 얘기는 나중에 해도 될까요?|그 얘기는 나중에 해도 돼?','물론이죠. 편할 때 말해요.|응, 괜찮아.',0]]],
    ['privacy','relationship',2,7,null,'fame','온라인에 개인 일상을 올리는 건 어떻게 생각해요?|온라인에 우리 일상 올리는 것 어떻게 생각해?',[
      ['서로 동의한 것만 공개해요|서로 동의한 것만 공개하자','좋아요. 사생활은 우리가 정해요.|마음 놓인다. 같이 결정하자.',3],['야구 소식만 올리고 싶어요|야구 소식만 올리고 싶어','그게 더 편하다면 존중해요.|응, 우리 시간은 우리끼리.',2],['팬들과 소통할 때 가끔 얘기할래요|팬들과 소통할 때 가끔 얘기하고 싶어','그 전에 한 번만 물어봐 주세요.|그 전에 나한테 물어봐 줘.',1],['그냥 상황에 따라 정하고 싶어요|그때그때 정하고 싶어','기준을 미리 정하면 좋겠어요.|조금 불안하네. 기준을 정하자.',0]]],
    ['slump','career',1,7,null,'slump','요즘 경기가 마음처럼 안 풀리는 것 같아요. 어떤 게 가장 힘들어요?|요즘 경기 마음처럼 안 풀리지. 뭐가 가장 힘들어?',[
      ['결과보다 과정에 집중해 보려고요|결과보다 과정에 집중할래','잘한 점도 함께 기억해요.|좋아, 나도 그 과정 응원할게.',3,{mental:2}],['조금 들어줬으면 해요|조금 들어줬으면 해','괜찮아요. 판단하지 않고 들을게요.|얼마든지 들어줄게.',3,{mental:2}],['혼자 정리할 시간이 필요해요|혼자 정리할 시간이 필요해','알겠어요. 준비되면 연락해요.|응, 기다릴게.',1],['당분간 경기 얘기는 피하고 싶어요|당분간 경기 얘기는 피하고 싶어','그럼 다른 얘기 해요.|그래, 다른 얘기 하자.',2]]],
    ['injury','career',1,7,null,'injury','몸 상태는 좀 어때요? 마음도 걱정되네요.|몸은 좀 어때? 마음도 걱정돼.',[
      ['회복 일정대로 천천히 가려고요|회복 일정대로 천천히 갈래','성급해하지 않는 게 좋겠어요.|그래, 서두르지 말자.',3,{mental:2}],['기분이 가라앉을 때 연락해도 돼요?|힘들 때 연락해도 돼?','부담 갖지 말고 연락해요.|언제든 연락해.',3],['일단 쉬면서 생각해 볼게요|일단 쉬면서 생각할게','편히 쉬어요. 기다릴게요.|응, 편히 쉬어.',2],['지금은 다른 얘기가 듣고 싶어요|지금은 다른 얘기 듣고 싶어','좋아요. 가벼운 얘기부터 해요.|좋아, 기분 전환하자.',1]]],
    ['win','career',1,7,null,'win','최근 경기에서 좋은 순간이 있었죠. 가장 기억에 남는 장면은요?|최근 경기 좋았잖아. 가장 기억에 남는 장면은?',[
      ['동료들이 함께 기뻐해 준 순간이요|동료들이 같이 기뻐해 준 순간','그런 팀이 있다는 게 든든하겠어요.|좋은 동료들이네.',3],['연습한 게 결과로 나온 순간이요|연습한 게 결과로 나온 순간','그동안의 노력이 빛났네요.|그동안 고생 많았어.',3],['팬들이 응원해 준 순간이요|팬들이 응원해 준 순간','그 마음도 오래 기억하겠네요.|팬들도 오래 기억할 거야.',2],['아직 다음 경기가 더 중요해요|아직 다음 경기가 더 중요해','그래도 오늘은 조금 기뻐해요.|오늘만큼은 기뻐해도 돼.',1]]],
    ['off','career',1,7,null,'off','시즌 외 기간에는 어떤 목표를 이루고 싶어요?|비시즌에는 어떤 목표 이루고 싶어?',[
      ['몸과 마음을 재정비하고 싶어요|몸과 마음 재정비할래','쉬는 것도 중요한 준비죠.|잘 쉬고 건강하게 돌아가자.',3],['새로운 기술을 익혀 보고 싶어요|새 기술 익혀보고 싶어','어떤 기술인지 나중에 알려줘요.|나중에 나한테도 보여줘.',2],['가족과 시간을 보내고 싶어요|가족과 시간 보내고 싶어','오래 못 만났다면 좋은 기회네요.|좋은 계획이다.',3],['일단 계획을 비워두려고요|일단 계획 비워두려고','여유도 필요하니까요.|좋아, 숨 돌리자.',1]]],
    ['move','career',2,7,null,'transfer','다른 구단이나 해외에서 제안이 오면 어떤 기준으로 결정할 거예요?|다른 구단이나 해외에서 제안이 오면 어떤 기준으로 정할 거야?',[
      ['경력과 생활을 함께 생각할 거예요|경력과 생활 함께 생각할 거야','현실적으로 좋은 기준 같아요.|같이 현실적으로 생각하자.',3],['성장할 기회를 가장 중요하게 봐요|성장할 기회를 가장 중요하게 봐','꿈도 중요하죠. 충분히 고민해요.|네 꿈도 중요해.',2],['가까운 사람과 상의할 거예요|가까운 사람과 상의할 거야','혼자 결정할 필요 없어요.|네 편이 되어 줄게.',3],['제 결정이니 혼자 생각할래요|내 결정이니 혼자 생각할래','결정은 존중해요. 필요하면 이야기해요.|존중할게. 필요하면 얘기해.',1]]],
    ['boundaries','relationship',3,7,null,null,'서로 바쁜 날엔 연락을 어떤 식으로 하면 좋을까요?|서로 바쁜 날엔 연락을 어떻게 하면 좋을까?',[
      ['짧게라도 미리 상황을 알려요|짧게라도 미리 상황 알려주자','그러면 기다리는 동안 덜 걱정되겠어요.|그럼 나도 덜 걱정할 것 같아.',3],['시간을 정해서 연락해요|시간 정해서 연락하자','서로 부담 없는 시간으로 정해요.|서로 편한 시간 정하자.',3],['바쁘면 다음 날 연락해도 괜찮아요|바쁘면 다음 날 연락해도 괜찮아','서로 믿는 게 먼저겠네요.|우리 믿고 여유 갖자.',2],['정해 두는 건 조금 부담스러워요|정해 두는 건 조금 부담스러워','그럼 서로 편한 방법을 찾아봐요.|그럼 강요하지 말고 찾아보자.',1]]],
    ['misunderstand','relationship',4,7,null,null,'어제 답장이 늦어서 조금 서운했어. 무슨 일 있었어?|어제 답장이 늦어서 조금 서운했어. 무슨 일 있었어?',[
      ['미안해, 앞으로 늦으면 미리 말할게|미안해, 앞으로 늦으면 미리 말할게','그 말 들으니 마음이 풀려.|그 말 들으니 마음이 풀려.',3],['네 마음 이해해. 서로 일정 공유하자|네 마음 이해해. 서로 일정 공유하자','좋아, 부담 없이 알려주자.|좋아, 부담 없이 알려주자.',3],['훈련 때문에 정신이 없었어|훈련 때문에 정신이 없었어','그랬구나. 다음엔 한마디만 해줘.|그랬구나. 다음엔 한마디만 해줘.',1],['그 정도는 이해해 줘야지|그 정도는 이해해 줘야지','이해는 하지만 내 감정도 들어줬으면 해.|이해는 하지만 내 감정도 들어줬으면 해.',-1]]],
    ['future','relationship',4,7,null,null,'몇 년 뒤 우리의 일상은 어떤 모습이면 좋을까?|몇 년 뒤 우리 일상은 어떤 모습이면 좋을까?',[
      ['각자 일도 하고 주말엔 같이 쉬는 삶|각자 일도 하고 주말엔 같이 쉬는 삶','작지만 안정적인 일상이 좋다.|작지만 안정적인 일상이 좋다.',3],['새로운 도시에서 함께 살아보는 것도 좋지|새로운 도시에서 함께 살아보는 것도 좋지','꿈을 꿔 보는 건 즐겁네.|꿈을 꿔 보는 건 즐겁네.',2],['서로의 꿈을 응원하는 관계로 남자|서로의 꿈을 응원하는 관계로 남자','그게 제일 중요해.|그게 제일 중요해.',3],['아직은 지금을 즐기고 싶어|아직은 지금을 즐기고 싶어','그래, 급할 건 없지.|그래, 급할 건 없지.',1]]],
    ['engaged','family',5,6,null,null,'결혼 준비에서 가장 중요하게 생각하는 건 뭐야?|결혼 준비에서 가장 중요하게 생각하는 건 뭐야?',[
      ['둘 다 부담 없는 규모로 함께 정하자|둘 다 부담 없는 규모로 함께 정하자','우리 속도대로 준비하자.|우리 속도대로 준비하자.',3],['양가 가족과 먼저 상의하자|양가 가족과 먼저 상의하자','좋아, 서로 의견을 들어보자.|좋아, 서로 의견을 들어보자.',2],['일정과 예산부터 맞춰보자|일정과 예산부터 맞춰보자','현실적인 계획이 있으면 마음이 편할 것 같아.|현실적인 계획이 있으면 마음이 편할 것 같아.',3],['지금 시즌을 마친 뒤 얘기하자|지금 시즌을 마친 뒤 얘기하자','좋아. 그때 구체적으로 정하자.|좋아. 그때 구체적으로 정하자.',1]]],
    ['home','family',6,6,null,null,'우리 집에서 각자 맡을 일을 조금 나눠보면 어때?|우리 집에서 각자 맡을 일을 조금 나눠보면 어때?',[
      ['내가 쉬는 날 밀린 집안일을 맡을게|내가 쉬는 날 밀린 집안일을 맡을게','그럼 나도 일정 공유할게.|그럼 나도 일정 공유할게.',3],['서로 편한 일을 기준으로 나누자|서로 편한 일을 기준으로 나누자','부담이 한쪽에 쏠리지 않으면 좋겠다.|부담이 한쪽에 쏠리지 않으면 좋겠다.',3],['바쁠 땐 외부 도움도 알아보자|바쁠 땐 외부 도움도 알아보자','필요하면 예산 안에서 찾아보자.|필요하면 예산 안에서 찾아보자.',2],['나중에 여유 있을 때 얘기하자|나중에 여유 있을 때 얘기하자','좋아, 다만 잊지는 말아 줘.|좋아, 다만 잊지는 말아 줘.',1]]],
    ['minji-menu','personal',1,7,'minji',null,'새 디저트 메뉴를 고민 중인데, 어떤 손님을 떠올리면 좋을까요?|새 디저트 메뉴 고민 중인데 어떤 손님 떠올리면 좋을까?',[
      ['운동 끝나고 들르는 사람들요|운동 끝나고 들르는 사람들','든든한 메뉴를 생각해 봐야겠어요.|든든한 메뉴 생각해 볼게.',3],['단골들이 좋아하는 맛이요|단골이 좋아하는 맛','역시 손님 마음부터 봐야겠죠.|역시 단골 마음부터 봐야지.',3],['계절 한정으로 만들어봐요|계절 한정으로 만들어봐','재밌겠네요. 시식 부탁해요.|재밌겠다. 시식해 줘.',2],['저는 메뉴보다 분위기가 좋아요|난 메뉴보다 분위기가 좋아','그 말도 참고할게요.|그 말도 참고할게.',1]]],
    ['chaerin-stage','personal',1,7,'chaerin',null,'새 응원 공연을 준비 중인데 조금 긴장돼요.|새 응원 공연 준비 중인데 조금 긴장돼.',[
      ['연습한 만큼 잘 될 거예요|연습한 만큼 잘 될 거야','선수에게 응원받으니 힘이 나네요.|네가 응원하니 힘난다.',3],['어떤 부분이 어려워요?|어떤 부분이 어려워?','동작을 맞추는 게 제일 어려워요.|동작 맞추는 게 제일 어려워.',3],['재밌게 즐기면 좋겠어요|재밌게 즐기면 좋겠어','처음 마음을 기억해야겠네요.|처음 마음 기억해야지.',2],['끝나고 쉬는 계획부터 세워요|끝나고 쉬는 계획부터 세워','그것도 좋은 생각이에요.|그것도 좋은 생각이다.',2]]],
    ['jisu-broadcast','personal',1,7,'jisu',null,'오늘 방송에서 예상 못한 질문이 나와서 당황했어요.|오늘 방송에서 예상 못한 질문이 나와서 당황했어.',[
      ['그 순간 어떻게 대처했어요?|그때 어떻게 대처했어?','일단 침착하게 다음 질문으로 넘겼어요.|침착하게 다음 질문으로 넘겼지.',3],['준비해 온 실력이 있으니 괜찮아요|준비해 온 실력 있으니 괜찮아','그 말 덕분에 자신감이 생겨요.|자신감이 생긴다.',3],['실수도 배움이죠|실수도 배움이지','다음에는 더 자연스럽게 할 수 있겠죠.|다음에는 더 자연스럽게 할게.',2],['이제 방송 말고 쉬는 얘기해요|이제 방송 말고 쉬는 얘기하자','좋아요. 머리를 식히고 싶었어요.|좋아, 머리 좀 식히고 싶었어.',2]]],
    ['seoyun-work','personal',1,7,'seoyun',null,'오늘 재활하던 분이 목표를 이뤄서 기뻤어요.|오늘 재활하던 분이 목표 이뤄서 기뻤어.',[
      ['보람이 크겠어요|보람이 크겠다','이런 날 때문에 이 일을 해요.|이런 날 때문에 이 일을 하지.',3],['그 과정에서 가장 좋았던 건요?|과정에서 가장 좋았던 건?','포기하지 않는 모습을 본 거죠.|포기하지 않는 모습을 본 거지.',3],['오늘은 스스로도 축하해요|오늘은 스스로도 축하해','작은 선물이라도 사야겠네요.|작은 선물이라도 사야겠다.',2],['이제 그쪽도 쉬어요|이제 너도 쉬어','맞아요. 저도 회복이 필요하죠.|맞아, 나도 회복이 필요하지.',2]]],
    ['ella-culture','personal',1,7,'ella',null,'언어가 달라도 통하는 순간이 있더라고요. 그런 경험 있어요?|언어가 달라도 통하는 순간이 있더라. 그런 경험 있어?',[
      ['팀 동료와 경기에서 호흡이 맞을 때요|팀 동료랑 경기에서 호흡 맞을 때','야구라는 공통 언어가 있네요.|야구라는 공통 언어가 있네.',3],['같이 식사할 때 자연스럽게 친해져요|같이 식사할 때 자연스럽게 친해져','음식은 정말 좋은 연결고리죠.|음식은 좋은 연결고리야.',3],['새로운 표현을 배우고 싶어요|새로운 표현을 배우고 싶어','한두 개씩 알려줄게요.|한두 개씩 알려줄게.',2],['아직 좀 어렵지만 적응 중이에요|아직 어렵지만 적응 중이야','천천히 해도 돼요.|천천히 해도 돼.',2]]],
    ['distance','relationship',3,7,null,'away','원정이나 멀리 있는 동안에는 무엇이 제일 그리워요?|멀리 있을 때 뭐가 제일 그리워?',[
      ['편하게 이야기할 사람요|편하게 얘기할 사람','멀리 있어도 대화는 할 수 있잖아요.|멀어도 대화는 할 수 있잖아.',3],['집밥과 익숙한 동네요|집밥과 익숙한 동네','돌아오면 맛있는 걸 먹어요.|돌아오면 맛있는 거 먹자.',2],['평소의 평온한 일상이요|평소의 평온한 일상','그 일상을 다시 만날 수 있을 거예요.|다시 돌아올 일상이니까.',3],['새로운 곳을 알아가는 중이에요|새로운 곳 알아가는 중이야','좋네요. 다음에 들려줘요.|좋다. 다음에 들려줘.',2]]],
    ['retire-think','career',4,7,null,'late','선수 생활 이후에는 어떤 일을 해보고 싶어?|선수 생활 이후에는 어떤 일을 해보고 싶어?',[
      ['후배 선수들을 돕고 싶어|후배 선수들을 돕고 싶어','네 경험을 나누면 많은 도움이 되겠다.|네 경험을 나누면 많은 도움이 되겠다.',3],['야구 밖에서 새 일을 배우고 싶어|야구 밖에서 새 일을 배우고 싶어','어떤 일이든 천천히 준비하자.|어떤 일이든 천천히 준비하자.',3],['당분간 가족과 쉬고 싶어|당분간 가족과 쉬고 싶어','그동안 못 보낸 시간도 있으니까.|그동안 못 보낸 시간도 있으니까.',2],['아직 현역에 집중하고 싶어|아직 현역에 집중하고 싶어','그래, 지금의 꿈도 존중해.|그래, 지금의 꿈도 존중해.',2]]],
  ];
  TALK_SCENES.push(
    ['food','daily',1,7,null,null,'요즘 가장 먹고 싶은 음식은 뭐예요?|요즘 가장 먹고 싶은 음식 뭐야?',[
      ['따뜻한 집밥이요|따뜻한 집밥','편안한 맛이 그리운가 봐요.|편안한 맛이 그립구나.',3],['새로운 메뉴를 먹어보고 싶어요|새로운 메뉴 먹고 싶어','같이 검색해 봐요.|같이 찾아보자.',2],['좋아하는 음식 하나를 추천해 줘요|좋아하는 음식 추천해 줘','제 단골집이 하나 있어요.|내 단골집이 하나 있어.',3],['아직 딱히 정한 건 없어요|아직 정한 건 없어','그럼 다음에 생각해 봐요.|그럼 다음에 생각하자.',1]]],
    ['photo','daily',1,7,null,null,'최근 찍은 사진 중 가장 마음에 드는 사진은요?|최근 찍은 사진 중 제일 마음에 드는 건?',[
      ['여행 중 본 풍경이에요|여행 중 본 풍경','어떤 곳인지 궁금하네요.|어떤 곳인지 궁금해.',3],['동료들과 찍은 사진이요|동료들이랑 찍은 사진','좋은 기억이 담겼겠네요.|좋은 기억 담겼겠다.',2],['아직 사진을 잘 안 찍어요|아직 사진 잘 안 찍어','앞으로 작은 순간부터 남겨요.|앞으로 작은 순간 남겨보자.',2],['당신은 어떤 사진을 좋아해요?|너는 어떤 사진 좋아해?','빛이 좋은 골목 사진을 좋아해요.|빛 좋은 골목 사진 좋아해.',3]]],
    ['hobby','daily',1,7,null,null,'전혀 새로운 취미를 하나 배운다면 뭘 골라요?|새로운 취미 하나 배운다면 뭘 골라?',[
      ['요리를 제대로 배워요|요리를 제대로 배울래','언젠가 맛볼 수 있겠네요.|언젠가 맛볼 수 있겠네.',3],['사진이나 그림이 좋겠어요|사진이나 그림이 좋겠어','멋진 순간을 남길 수 있겠어요.|멋진 순간 남길 수 있겠다.',3],['악기 하나 연주해 보고 싶어요|악기 하나 연주해 보고 싶어','연주회 기대해 볼게요.|연주회 기대할게.',2],['지금은 다른 취미까지 어렵겠어요|지금은 다른 취미까지 어렵겠어','시간이 생기면 생각해 봐요.|시간 나면 생각해 보자.',1]]],
    ['book','daily',1,7,null,null,'최근 재미있게 본 책이나 영상이 있었어요?|최근 재미있게 본 책이나 영상 있었어?',[
      ['서로 추천 목록을 만들어 봐요|서로 추천 목록 만들자','좋아요. 주말에 하나씩 봐요.|좋아. 주말에 하나씩 보자.',3],['여행 영상이 기억나요|여행 영상이 기억나','가고 싶은 곳이 생겼겠네요.|가고 싶은 곳 생겼겠다.',2],['야구 이외의 다큐멘터리를 봤어요|야구 이외의 다큐멘터리 봤어','새로 알게 된 게 궁금해요.|새로 알게 된 거 궁금해.',3],['요즘은 화면을 덜 보고 있어요|요즘은 화면을 덜 보고 있어','눈과 마음을 쉬게 하는 것도 좋죠.|눈과 마음 쉬게 하는 것도 좋지.',1]]],
    ['weather','daily',1,7,null,null,'가장 좋아하는 계절은 언제예요?|가장 좋아하는 계절 언제야?',[
      ['꽃이 피는 봄이 좋아요|꽃 피는 봄이 좋아','산책하기 좋죠.|산책하기 좋지.',3],['여름 저녁 바다가 좋아요|여름 저녁 바다가 좋아','바닷바람이 생각나네요.|바닷바람 생각난다.',3],['가을이나 겨울의 차분함이 좋아요|가을이나 겨울 차분함이 좋아','따뜻한 음료가 생각나네요.|따뜻한 음료 생각난다.',2],['날씨보다 누구와 있느냐가 중요해요|날씨보다 누구랑 있느냐가 중요해','그 말이 마음에 드네요.|그 말 마음에 든다.',3]]],
    ['goal','daily',1,7,null,null,'올해 야구 외에 꼭 해보고 싶은 일이 있어요?|올해 야구 외에 꼭 해보고 싶은 일 있어?',[
      ['가족과 여행을 가고 싶어요|가족과 여행 가고 싶어','오래 기억에 남을 것 같아요.|오래 기억에 남겠다.',3],['새로운 공부를 해보고 싶어요|새로운 공부 해보고 싶어','배우는 즐거움도 있죠.|배우는 즐거움도 있지.',2],['꾸준히 쉴 수 있는 습관을 만들래요|꾸준히 쉴 수 있는 습관 만들래','그것도 중요한 목표예요.|그것도 중요한 목표야.',3],['작은 일부터 생각하고 있어요|작은 일부터 생각하고 있어','그렇게 시작하면 좋죠.|그렇게 시작하면 좋지.',2]]],
    ['friend','daily',1,7,null,null,'친한 친구를 만나면 주로 어떤 이야기를 나눠요?|친한 친구 만나면 주로 어떤 얘기 나눠?',[
      ['서로 살아가는 얘기요|서로 살아가는 얘기','오래된 친구와 그런 이야기가 제일 편하죠.|오래된 친구랑 그런 얘기가 제일 편하지.',3],['옛날 이야기로 한참 웃어요|옛날 얘기로 한참 웃어','시간 가는 줄 모르겠네요.|시간 가는 줄 모르겠다.',2],['야구 얘기로 시작하지만 다른 얘기도 해요|야구 얘기로 시작하지만 다른 얘기도 해','좋은 친구들이네요.|좋은 친구들이네.',2],['말 없이 밥만 먹어도 편해요|말 없이 밥만 먹어도 편해','정말 가까운 사이인가 봐요.|정말 가까운 사이구나.',3]]]
  );
  const DATE_SCENES={
    cafe:['카페에서 각자 좋아하는 메뉴를 골라볼까요?|카페에서 각자 좋아하는 메뉴 골라볼까?','새로운 메뉴 같이 도전해요|새 메뉴 같이 도전하자','같이 고르는 재미가 있겠어요.|같이 고르는 재미가 있겠다.'],
    movie:['영화가 끝나고 어떤 장면이 가장 기억에 남았어요?|영화 끝나고 어떤 장면이 제일 기억에 남았어?','주인공이 마음을 솔직히 말한 장면요|주인공이 마음을 솔직히 말한 장면','저도 그 장면이 좋았어요.|나도 그 장면 좋았어.'],
    river:['오늘 바람이 좋네요. 걷는 속도는 괜찮아요?|오늘 바람 좋다. 걷는 속도 괜찮아?','천천히 걸으면서 얘기해요|천천히 걸으면서 얘기하자','좋아요. 서두를 필요 없으니까요.|좋아. 서두를 필요 없지.'],
    park:['놀이공원에서 기억에 남는 사진을 찍어볼까요?|놀이공원에서 기억에 남는 사진 찍어볼까?','둘이 같이 웃는 사진이 좋아요|둘이 같이 웃는 사진이 좋아','오늘의 추억으로 남겨요.|오늘의 추억으로 남기자.'],
    dining:['요리 중 어떤 맛이 제일 좋았어요?|요리 중 어떤 맛이 제일 좋았어?','처음 맛본 조합이 기억에 남아요|처음 맛본 조합이 기억에 남아','다음에는 다른 음식도 도전해요.|다음에는 다른 음식도 도전하자.'],
    drive:['가는 길에 전망 좋은 곳에서 쉬어 갈까요?|가는 길에 전망 좋은 곳에서 쉬어 갈까?','좋아요. 잠깐 내려서 바다를 봐요|좋아. 잠깐 내려서 바다 보자','여유로운 여행이라 좋네요.|여유로운 여행이라 좋다.'],
    trip:['여행에서 꼭 하나만 기억한다면 뭘 고를래요?|여행에서 꼭 하나만 기억한다면 뭘 고를래?','같이 길을 찾아다닌 시간이요|같이 길 찾아다닌 시간','돌아가서도 오래 기억할 것 같아요.|돌아가서도 오래 기억할 것 같아.'],
    myhome:['오늘은 집에서 편하게 보낼까요?|오늘은 집에서 편하게 보낼까?','같이 간단한 요리를 해요|같이 간단한 요리 하자','좋아요. 설거지는 나눠요.|좋아. 설거지는 나누자.'],
    night:['오늘 하루 중 좋았던 것을 하나씩 말해볼까요?|오늘 하루 중 좋았던 거 하나씩 말해볼까?','함께 편안하게 보낸 시간이요|함께 편안하게 보낸 시간','저도요. 기억해 둘게요.|나도. 기억해 둘게.'],
    hotel:['내일 아침 일정은 느긋하게 정할까요?|내일 아침 일정 느긋하게 정할까?','천천히 아침 먹고 산책해요|천천히 아침 먹고 산책하자','좋아요. 여유롭게 보내요.|좋아. 여유롭게 보내자.']
  };
  const TALK_FOLLOW={
    routine:[
      ['그럼 오늘 기억하고 싶은 말을 하나씩 남겨볼까요?|그럼 오늘 기억하고 싶은 말 하나씩 남기자.',[['고생한 자신에게 잘했다고 말해요|고생한 자신에게 잘했다고 말하자','오늘은 그걸로 충분해요.|오늘은 그걸로 충분해.',3],['내일도 서로 응원해요|내일도 서로 응원하자','약속해요.|약속.',3],['그냥 오늘 대화만 기억할게요|그냥 오늘 대화만 기억할게','그것도 좋은 기억이죠.|그것도 좋은 기억이지.',2]]],
      ['그 기술을 연습할 때 가장 힘든 점은요?|그 기술 연습할 때 가장 힘든 건 뭐였어?',[['포기하지 않는 거였어요|포기하지 않는 거였어','계속 노력한 게 대단해요.|계속 노력한 게 대단해.',3],['집중력을 유지하는 거요|집중력 유지하는 거','쉬는 시간도 중요하겠네요.|쉬는 시간도 중요하겠네.',2],['아직 과정에 있어요|아직 과정에 있어','천천히 이야기 들려줘요.|천천히 이야기 들려줘.',2]]],
      ['그럼 다음에 산책할 때 같이 걸을래요?|다음에 산책할 때 같이 걸을래?',[['좋아요. 시간 맞춰 봐요|좋아. 시간 맞춰 보자','기대할게요.|기대할게.',3],['일정 보고 알려드릴게요|일정 보고 알려줄게','편할 때 알려줘요.|편할 때 알려줘.',2],['당분간 훈련이 바빠요|당분간 훈련이 바빠','그럼 다음 기회에요.|그럼 다음 기회에.',1]]],
      ['그럼 오늘은 가볍게 마무리할까요?|그럼 오늘은 가볍게 마무리할까?',[['고마워요. 내일 또 얘기해요|고마워. 내일 또 얘기하자','편히 쉬어요.|편히 쉬어.',3],['짧게 응원 한마디만 해줘요|짧게 응원 한마디만 해줘','오늘도 충분히 애썼어요.|오늘도 충분히 애썼어.',2],['네, 잠깐 혼자 쉬고 싶어요|응, 잠깐 혼자 쉬고 싶어','알겠어요. 기다릴게요.|알겠어. 기다릴게.',2]]]
    ],
    boundaries:[
      ['어떤 식으로 알려주면 부담이 없을까요?|어떤 식으로 알려주면 부담 없을까?',[['늦을 때 짧은 메시지요|늦을 때 짧은 메시지','그 정도면 충분해요.|그 정도면 충분해.',3],['가능한 시간만 알려줘요|가능한 시간만 알려줘','좋아요. 구체적이네요.|좋아. 구체적이네.',3],['서로 바쁜 날을 기억해요|서로 바쁜 날 기억하자','기억해 볼게요.|기억해 볼게.',2]]],
      ['원정 중에도 같은 시간으로 맞출 수 있을까요?|원정 중에도 같은 시간으로 맞출 수 있을까?',[['유동적으로 정해요|유동적으로 정하자','그럼 부담이 덜하겠네요.|그럼 부담이 덜하겠다.',3],['가능한 날만 정해요|가능한 날만 정하자','좋아요. 각자 일정을 존중해요.|좋아. 각자 일정 존중하자.',3],['확실한 건 아직 모르겠어요|확실한 건 아직 모르겠어','그럼 나중에 맞춰봐요.|그럼 나중에 맞춰보자.',1]]],
      ['다음 날 먼저 안부를 묻는 건 어때요?|다음 날 먼저 안부 묻는 건 어때?',[['좋아요. 서로 먼저 연락해요|좋아. 서로 먼저 연락하자','기다리기만 하지 않아도 되겠어요.|기다리기만 하지 않아도 되겠다.',3],['시간 여유 생길 때 연락해요|시간 여유 생길 때 연락하자','그게 편하겠네요.|그게 편하겠다.',2],['메시지는 짧게 시작해요|메시지는 짧게 시작하자','좋아요. 작은 안부면 충분해요.|좋아. 작은 안부면 충분해.',3]]],
      ['그러면 규칙보다 서로 기분을 솔직히 말하는 게 좋겠죠?|그럼 규칙보다 기분을 솔직히 말하는 게 좋겠지?',[['네, 서운할 땐 얘기해요|응, 서운할 땐 얘기하자','서로 잘 들어요.|서로 잘 듣자.',3],['부담되면 언제든 바꿔요|부담되면 언제든 바꾸자','편하게 정해요.|편하게 정하자.',3],['당분간 자연스럽게 지내요|당분간 자연스럽게 지내자','그럼 그렇게 해봐요.|그럼 그렇게 해보자.',2]]]
    ],
    misunderstand:[
      ['약속을 지킬 수 있게 같이 방법을 찾아볼까?|약속을 지킬 수 있게 같이 방법 찾을까?',[['늦으면 짧게라도 알려줄게|늦으면 짧게라도 알려줄게','그 정도면 좋아.|그 정도면 좋아.',3],['바쁜 시간은 미리 말할게|바쁜 시간은 미리 말할게','그러면 이해하기 쉬울 것 같아.|그러면 이해하기 쉬울 것 같아.',3],['한번 해보고 조정하자|한번 해보고 조정하자','그래, 서로 노력하자.|그래, 서로 노력하자.',2]]],
      ['그럼 나도 내 일정을 공유할게. 좋은 방법이 있을까?|그럼 나도 내 일정 공유할게. 좋은 방법 있을까?',[['일주일 계획을 미리 얘기하자|일주일 계획을 미리 얘기하자','좋다. 예상할 수 있어서 편해.|좋다. 예상할 수 있어서 편해.',3],['바뀌는 일정만 서로 알려주자|바뀌는 일정만 서로 알려주자','그렇게 하는 게 부담 없겠다.|그렇게 하는 게 부담 없겠다.',3],['일단 이번 주부터 해보자|일단 이번 주부터 해보자','좋아, 해보자.|좋아, 해보자.',2]]],
      ['훈련이 힘든 건 알아. 우리 얘기할 시간도 찾아볼 수 있을까?|훈련 힘든 건 알아. 우리 얘기할 시간도 찾아볼 수 있을까?',[['휴식일에 이야기하자|휴식일에 이야기하자','좋아, 기다릴게.|좋아, 기다릴게.',3],['오늘은 조금만 얘기하자|오늘은 조금만 얘기하자','그래. 짧아도 괜찮아.|그래. 짧아도 괜찮아.',2],['오늘은 쉬고 나중에 얘기하자|오늘은 쉬고 나중에 얘기하자','알았어. 다음에 꼭 얘기하자.|알았어. 다음에 꼭 얘기하자.',1]]],
      ['내 마음도 중요하게 생각해 주면 좋겠어.|내 마음도 중요하게 생각해 주면 좋겠어.',[['미안해. 네 얘기부터 들을게|미안해. 네 얘기부터 들을게','고마워. 나도 네 입장 이해할게.|고마워. 나도 네 입장 이해할게.',3],['서로 조금 진정하고 얘기하자|서로 조금 진정하고 얘기하자','그래. 감정 가라앉으면 얘기하자.|그래. 감정 가라앉으면 얘기하자.',2],['그 얘기는 이제 그만하자|그 얘기는 이제 그만하자','아직 해결되지 않은 것 같아서 아쉬워.|아직 해결되지 않은 것 같아서 아쉬워.',-1]]]
    ]
  };
  function talkLine(v,close){const a=v.split('|');return a[close?1:0]||a[0];}
  function talkOptions(a,close){return a.map(o=>[talkLine(o[0],close),talkLine(o[1],close),o[2],o[3]||null]);}
  function talkFollow(topic,index){const f=TALK_FOLLOW[topic.scene]?.[index];if(!f)return null;return {q:talkLine(f[0],topic.close),a:talkOptions(f[1],topic.close),key:'follow:'+topic.scene+':'+index,type:'이야기 이어가기'};}
  function talkMemory(){return S.talkV2||(S.talkV2={version:1,seen:{}});}
  function talkMark(id,t){if(!t?.key||!S.rel[id])return;if(t.own&&S.flags.newOwn)S.flags.newOwn.seen[id]=true;const m=talkMemory(),a=m.seen[id]||[];m.seen[id]=a.filter(k=>k!==t.key).concat(t.key).slice(-240);}
  function talkValidate(x){const t=x.talkV2;if(t===undefined)return true;return t&&t.version===1&&t.seen&&typeof t.seen==='object'&&!Array.isArray(t.seen)&&Object.entries(t.seen).every(([id,a])=>HEROINES.some(h=>h.id===id)&&Array.isArray(a)&&a.length<=240&&new Set(a).size===a.length&&a.every(k=>typeof k==='string'&&/^[a-z0-9:-]{1,65}$/i.test(k)));}
  function talkContext(k){
    if(!k)return true;
    if(k==='injury')return S.injury>0;
    if(k==='fame')return S.fame>=35;
    if(k==='transfer')return S.phase==='KBO'||S.phase==='MLB';
    if(k==='away')return S.phase==='MLB'||!!S.wk?.series?.some(v=>!v.home);
    if(k==='late')return S.age>=30;
    if(k==='win'){const t=S.weekReportsV1?.[0]?.report?.week;return talkCond()==='win'||!!(t&&(t.HR||t.W||t.SV));}
    return talkCond()===k;
  }
  function talkTopics(id,n,place){
    if(!S.rel[id])return [];
    const st=relStage(S.rel[id].aff,id),close=st>=4,seen=S.talkV2?.seen[id]||[],old=S.flags.talkSeen?.[id]||[];
    const labels={daily:'일상',personal:'상대의 일상',career:'선수 생활',relationship:'우리 관계',family:'가족과 미래'};
    const rank=t=>seen.includes(t.key)?seen.indexOf(t.key):t.key.startsWith('base:')&&old.includes(+t.key.split(':')[1])?-1:-100;
    const pickFresh=pool=>shuffle(pool).sort((a,b)=>rank(a)-rank(b));
    const generated=TALK_SCENES.filter(t=>st>=t[2]&&st<=t[3]&&(!t[4]||t[4]===id)&&talkContext(t[5])).map(t=>({key:'scene:'+t[0],scene:t[0],close,q:talkLine(t[6],close),a:talkOptions(t[7],close),type:labels[t[1]],category:t[1],context:t[5]}));
    if(place){
      const pt=(close?DATE_TALK:DATE_TALK_P)[place]||DATE_TALK[place],v=DATE_SCENES[place],pool=[];
      if(pt)pool.push({...pt,key:'date:'+place+':0',type:'장소 이야기'});
      if(v)pool.push({key:'date:'+place+':1',type:'장소 이야기',q:talkLine(v[0],close),a:talkOptions([[v[1],v[2],3],['오늘은 서로의 이야기를 듣고 싶어요|오늘은 서로 얘기 듣고 싶어','좋아요. 천천히 이야기해요.|좋아. 천천히 말하자.',3],['다음에도 다른 곳에 가봐요|다음엔 다른 곳도 가보자','다음이 기대되네요.|다음이 기대된다.',2],['오늘은 여유롭게 보내요|오늘은 여유롭게 보내자','좋아요. 무리하지 말아요.|좋아. 무리하지 말자.',2]],close)});
      const alternate={cafe:'요즘 가장 편하게 느끼는 공간은 어디예요?|요즘 가장 편하게 느끼는 공간은 어디야?',movie:'서로 영화 한 편씩 추천해 볼까요?|서로 영화 한 편씩 추천할까?',river:'다음에는 어떤 계절에 여기 오고 싶어요?|다음에는 어떤 계절에 여기 오고 싶어?',park:'오늘 해보고 싶은 놀이가 하나 남았다면요?|오늘 해보고 싶은 놀이 하나 남았다면?',dining:'다음에 같이 먹어보고 싶은 음식이 있어요?|다음에 같이 먹어보고 싶은 음식 있어?',drive:'다음에는 어느 방향으로 여행하고 싶어요?|다음에는 어느 방향으로 여행하고 싶어?',trip:'이번 여행에서 새로 발견한 게 있어요?|이번 여행에서 새로 발견한 거 있어?',myhome:'집에서 둘이 함께 만들고 싶은 일상이 있어요?|집에서 둘이 함께 만들고 싶은 일상 있어?',night:'다음에 또 쉬는 날에는 무엇을 하고 싶어요?|다음에 또 쉬는 날에는 뭐 하고 싶어?',hotel:'오늘 시간을 어떻게 기억하면 좋을까요?|오늘 시간 어떻게 기억하면 좋을까?'}[place];
      if(alternate)pool.push({key:'date:'+place+':2',type:'우리의 다음 이야기',q:talkLine(alternate,close),a:talkOptions([['서로 좋아하는 걸 하나씩 골라봐요|서로 좋아하는 거 하나씩 골라보자','좋아요. 취향을 더 알아가요.|좋아. 취향 더 알아가자.',3],['시간이 맞으면 천천히 계획해요|시간 맞으면 천천히 계획하자','급하지 않아서 좋네요.|급하지 않아서 좋다.',2],['다음엔 당신이 추천해 주세요|다음엔 네가 추천해 줘','제가 생각해 놓을게요.|내가 생각해 놓을게.',3],['지금 이 순간이 좋아요|지금 이 순간이 좋아','그럼 지금을 즐겨요.|그럼 지금을 즐기자.',2]],close)});
      const end=DATE_END[close?'c':'p'].map((t,i)=>({...t,key:'date:end:'+(close?'c':'p')+':'+i,type:'데이트 마무리'}));
      const personal=generated.filter(t=>!t.context&&['personal','relationship','daily','family'].includes(t.category));
      const a=pickFresh(pool)[0],b=pickFresh(personal.concat(end))[0];return [a,b].filter(Boolean).slice(0,n);
    }
    const legacy=(TALKS[id]||[]).map((t,i)=>({...t,key:'base:'+i,category:t.type?'personal':'daily',context:t.cond})).filter(t=>(close?t.st===4:t.st!==4&&t.st<=(st>=3?3:1))&&talkContext(t.cond));
    const all=generated.concat(legacy),out=[];
    const no=S.flags.newOwn;
    if(no&&S.stats.weeks-no.wk<=8&&!no.seen[id]&&st>=2&&OWN_TALK[no.k]){out.push({...OWN_TALK[no.k][close?'c':'p'],key:'own:'+no.k+':'+no.wk,own:true,type:'최근 소식',category:'career'});}
    const ranked=pickFresh(all);
    // Contextual messages appear only when not recently discussed; rotate categories and keep character topics.
    if(!out.length){const special=ranked.find(t=>t.context&&rank(t)<Math.max(0,seen.length-12));if(special)out.push(special);}
    while(out.length<n){const remaining=ranked.filter(t=>!out.some(o=>o.key===t.key));if(!remaining.length)break;
      const min=rank(remaining[0]),fresh=remaining.filter(t=>rank(t)===min);
      const other=fresh.find(t=>!out.some(o=>o.category===t.category))||fresh[0];out.push(other);}
    return out;
  }
  function talkFinish(id, gain, mode, fx) {
    const extra = fx ? applyFx(fx) : [];
    if (mode === 'date') return clamp(Math.round(gain * 0.5), -2, 5);
    const g = clamp(Math.round(gain * 0.7) + (S.partner === id || S.spouse === id ? 1 : 0), -3, 8);
    S.rel[id].aff = clamp(S.rel[id].aff + g, 0, 100);
    S.mental = clamp(S.mental + (gain >= 6 ? 4 : 2), 0, 100);
    save();
    talkFinish.extra = extra;
    return g;
  }
  function canContact(id) { return !(S.rel[id] && S.rel[id].ended) && S.contactWeek[id] !== S.year * 100 + S.week; }
  function contact(id) {
    const h = HEROINES.find((x) => x.id === id);
    S.contactWeek[id] = S.year * 100 + S.week;
    S.lastDate[id] = S.stats.weeks;
    save();
    return { line: talkGreeting(id) };
  }
  function reply(id, tone) {
    const like = HERO_TONE[id] === tone;
    const g = (like ? ri(3, 5) : ri(0, 2)) + (S.partner === id ? 1 : 0);
    S.rel[id].aff = clamp(S.rel[id].aff + g, 0, 100);
    S.mental = clamp(S.mental + (like ? 2 : 1), 0, 100);
    save();
    const R = {
      warm: like ? ['그렇게 말해주니까 하루 피로가 다 풀리네.', '…고마워. 진짜로.'] : ['응, 고마워.', '갑자기 왜 이렇게 다정해?'],
      fun: like ? ['아 진짜 웃겨 ㅋㅋㅋ 이래서 내가 연락한다니까.', '너랑 얘기하면 시간 가는 줄 몰라!'] : ['ㅋㅋ 뭐야 그게.', '장난은 그만~'],
      base: like ? ['그 타석 분석 나도 똑같이 했어! 역시 통하네.', '그 얘기 더 해줘. 진짜 재밌다.'] : ['아… 야구 얘기구나.', '경기 얘기는 다음에 해도 돼.'],
    }[tone];
    return { text: pick(R), gain: g, like };
  }
  function dateBlocked(id) {
    if(militaryActive())return "군 복무 중에는 직접 데이트할 수 없어요.";
    return S.rel[id] && S.rel[id].ended ? '인연을 정리했어요' : null;
  }
  // ---------- 인연 끝내기 ----------
  function endRelation(id, how) {
    const h = HEROINES.find((x) => x.id === id);
    const r = S.rel[id];
    const st = relStage(r.aff, id);
    const close = st >= 4;
    const obsessed = S.obsess && S.obsess[id] > 0;
    const out = [];
    let narr = '';
    if (mainLove() === id) out.push(...endMain('인연 정리'));
    if (S.secret) delete S.secret[id];
    if (obsessed) delete S.obsess[id];
    const ment = (v) => { S.mental = clamp(S.mental - v, 0, 100); if (v) out.push(`멘탈 -${v}`); };
    if (how === 'meet') { ment(close ? 10 : 3); narr = '직접 만나서 이야기했다. 서로 끝까지 예의를 지켰다.'; }
    else if (how === 'text') {
      ment(close ? 5 : 1); narr = '긴 문자를 보냈다. 읽음 표시가 뜨고 한참 뒤에 짧은 답장이 왔다.';
      if (close && S.fame >= 40 && chance(0.35)) { S.fame = clamp(S.fame - 5, 0, 100); out.push('인기 -5'); narr += `\n며칠 뒤 SNS에 "문자로 이별 통보하는 사람"이라는 글이 올라왔다. 누구 얘기인지 다들 알았다.`; }
    } else {
      narr = '아무 말 없이 연락을 끊었다. 메시지 알림을 꺼 두었다.';
      if (chance(close ? 0.5 : 0.15)) { S.fame = clamp(S.fame - 8, 0, 100); S.trust = clamp(S.trust - 3, 0, 100); out.push('인기 -8', '감독 신뢰 -3'); narr += `\n얼마 뒤 ${h.name}의 폭로 글이 커뮤니티에 올라왔다. "잠수 이별 당했습니다."`; }
    }
    if (obsessed && chance(0.6)) { S.fame = clamp(S.fame - 8, 0, 100); ment(10); narr += `\n그날 밤 ${h.name}이(가) 숙소 앞까지 찾아왔다. 기자들이 사진을 찍었다.`; out.push('인기 -8'); }
    S.rel[id] = { aff: 0, met: r.met, ended: true, endWk: S.stats.weeks };
    S.contactWeek[id] = null;
    addLog(`${h.name}와의 인연을 정리했다.`);
    save();
    const fw = FAREWELL[id] ? FAREWELL[id][close ? 'c' : 'p'] : ['…알겠어.'];
    const lines = how === 'meet' ? fw : how === 'text' ? [close ? '[메시지] 문자로 끝내는 거야? …그래, 알았어.' : '[메시지] 아… 네. 알겠어요. 잘 지내요.'] : [];
    return { lines, text: narr + (out.length ? '\n\n' + out.join(' · ') : '') };
  }
  function reconnectWait(id) { const r = S.rel[id]; return r && r.ended ? Math.max(0, 48 - (S.stats.weeks - (r.endWk || 0))) : 0; }
  function reconnect(id) {
    if (reconnectWait(id) > 0) return null;
    S.rel[id] = { aff: 12, met: S.rel[id].met };
    addLog(`${HEROINES.find((x) => x.id === id).name}에게 오랜만에 연락했다.`);
    save();
    return ['…오랜만이네요. 연락 올 줄은 몰랐어요.', '그냥 안부 정도라면, 받아줄게요.'];
  }
  function doDate(id, placeId, bonus = 0) {
    const h = HEROINES.find((x) => x.id === id);
    const pl = DATE_PLACES.find((x) => x.id === placeId);
    S.money -= pl.cost;
    const car = S.car ? CARS.find((x) => x.id === S.car).date : 0;
    let g = pl.aff * (h.fav === pl.id ? 1.5 : 1) * (1 + car * 0.04) * rnd(0.85, 1.2) + S.fame * 0.02;
    g = Math.round(g + bonus);
    const before = S.rel[id].aff;
    S.rel[id].aff = clamp(S.rel[id].aff + g, 0, 100);
    S.lastDate[id] = S.stats.weeks;
    const risk = cheating(id) ? dateRisk(pl) : 0;
    Object.keys(S.obsess || {}).forEach((k) => { if (k !== id && S.obsess[k] > 0) S.obsess[k] = clamp(S.obsess[k] + 12, 0, 100); });
    const tail = [];
    if (risk) { S.sus = clamp(S.sus + risk, 0, 100); S.lastCheat = id; tail.push(`들킬 위험 +${risk}`); const m = mainLove(); S.rel[m].aff = clamp(S.rel[m].aff - 2, 0, 100); }
    if (pl.special) {
      S.fat = clamp(S.fat + pl.fat, 0, 100);
      S.mental = clamp(S.mental + pl.mental, 0, 100);
      S.flags.kiss = S.flags.kiss || {}; S.flags.kiss[id] = true;
      const lines = (HERO_NIGHT[id] || []).concat(NIGHT_LINES);
      const line = chance(0.7) && HERO_NIGHT[id] ? pick(HERO_NIGHT[id]) : pick(lines);
      return { gains: [`${h.name} 호감도 +${g}`, `피로 +${pl.fat}`, `멘탈 +${pl.mental}`].concat(tail), place: pl.name, line, narr: true, night: true };
    }
    S.fat = clamp(S.fat - pl.cond, 0, 100);
    S.mental = clamp(S.mental + 5, 0, 100);
    const gains = [`${h.name} 호감도 +${g}`, `피로 -${pl.cond}`, '멘탈 +5'].concat(tail);
    if (h.fav === pl.id) gains.unshift('좋아하는 장소! 반응이 아주 좋다');
    S.flags.kiss = S.flags.kiss || {};
    if (pl.id === 'trip' && relStage(S.rel[id].aff, id) >= 3) { S.flags.kiss[id] = true; return { gains, place: pl.name, line: pick(TRIP_LINES), narr: true, night: true }; }
    if (!S.flags.kiss[id] && S.rel[id].aff >= 50 && FIRST_KISS[id]) {
      S.flags.kiss[id] = true; S.mental = clamp(S.mental + 8, 0, 100);
      gains.unshift('첫 키스'); 
      return { gains, place: pl.name, line: FIRST_KISS[id], narr: true };
    }
    return { gains, place: pl.name, line: heroLine(h) };
  }
  function gift(id, giftId) {
    const g = GIFTS.find((x) => x.id === giftId);
    if (S.money < g.cost) return { ok: false, msg: '돈이 부족합니다.' };
    S.money -= g.cost;
    if (g.ring) { S.ring = true; save(); return { ok: true, msg: '프러포즈 반지를 준비했다. 결정적인 순간을 위해 아껴두자.' }; }
    S.rel[id].aff = clamp(S.rel[id].aff + g.aff, 0, 100);
    save();
    return { ok: true, msg: `${g.name}을(를) 선물했다! 호감도 +${g.aff}` };
  }
  function confess(id) {
    const r = S.rel[id];
    const car = S.car ? CARS.find((x) => x.id === S.car).date : 0;
    const p = clamp((r.aff - 60) / 40 + S.fame * 0.002 + car * 0.01, 0.1, 0.95);
    if (chance(p)) {
      r.aff = clamp(r.aff + 5, 0, 100);
      S.mental = clamp(S.mental + 15, 0, 100);
      if (cheating(id)) { S.secret[id] = true; S.sus = clamp(S.sus + 10, 0, 100); S.lastCheat = id; addLog(`${HEROINES.find((x) => x.id === id).name}와 몰래 만나기 시작했다.`); save(); return true; }
      S.partner = id;
      addLog(`${HEROINES.find((x) => x.id === id).name}와 연인이 되었다!`);
      save();
      return true;
    }
    r.aff = clamp(r.aff - 10, 0, 100); S.mental = clamp(S.mental - 8, 0, 100);
    save();
    return false;
  }
  function proposeCheck(id) {
    if (S.spouse) return '이미 결혼했어요';
    if (S.partner !== id || S.engaged) return '연인에게만 할 수 있어요';
    if (!S.ring) return '프러포즈 반지가 필요해요 (선물 메뉴)';
    const h = HOUSES.find((x) => x.id === S.house);
    if (h.tier < 2) return '신혼집이 필요해요 (아파트 이상)';
    if (S.rel[id].aff < 92) return '호감도 92 이상 필요';
    return null;
  }
  function propose(id) {
    S.ring = false;
    if (chance(0.92)) {
      S.engaged = true; S.weddingWeek = S.stats.weeks + 6;
      addLog(`${HEROINES.find((x) => x.id === id).name}에게 프러포즈 성공!`);
      save(); return true;
    }
    S.rel[id].aff -= 8; save(); return false;
  }

  // ---------- 바람 / 연애 이벤트 ----------
  function dateRisk(pl) {
    const loud = { park: 6, river: 4, trip: 8, dining: 3, hotel: -5 }[pl.id] || 0;
    const car = S.car ? 3 : 0;
    return Math.round(clamp(6 + loud + (pl.special ? 8 : 0) + S.fame * 0.12 - car, 3, 35));
  }
  function secrets() { return Object.keys(S.secret || {}).filter((k) => S.secret[k]); }
  function endMain(why) {
    const m = mainLove();
    if (!m) return [];
    const h = HEROINES.find((x) => x.id === m);
    const out = [];
    if (S.spouse === m) {
      const cost = Math.round(S.money * 0.3 / 1e6) * 1e6;
      S.money -= cost; S.spouse = null; S.fame = clamp(S.fame - 10, 0, 100); S.mental = clamp(S.mental - 30, 0, 100);
      out.push(`이혼 · 위자료 ${won(cost)}`, '인기 -10', '멘탈 -30');
      addLog(`${h.name}와 이혼했다. (${why})`);
    } else {
      S.mental = clamp(S.mental - 20, 0, 100); out.push('이별', '멘탈 -20');
      addLog(`${h.name}와 헤어졌다. (${why})`);
    }
    S.partner = null; S.engaged = false; S.weddingWeek = null;
    S.rel[m].aff = Math.min(S.rel[m].aff, 15);
    return out;
  }
  function promoteLove(id) { delete S.secret[id]; S.partner = id; S.sus = 0; S.rel[id].aff = clamp(S.rel[id].aff + 8, 0, 100); }
  function maxChecks() {
    S.obsess = S.obsess || {};
    // 집착 중인 그녀
    const obs = Object.keys(S.obsess).filter((k) => S.obsess[k] > 0 && S.rel[k]);
    if (obs.length) {
      S.mental = clamp(S.mental - 2, 0, 100);
      const id = obs[0];
      if (S.obsess[id] >= 100) { S.pending.push({ type: 'obsCrisis', data: { hid: id } }); return true; }
      if (chance(0.5)) {
        const pool = OBSESS_EVENTS.filter((e) => S.stats.weeks - (S.flags['ob_' + e.id] || -99) >= 4);
        if (pool.length) { const e = pick(pool); S.flags['ob_' + e.id] = S.stats.weeks; S.pending.push({ type: 'obsess', data: { hid: id, ev: e.id } }); return true; }
      }
    }
    // 호감 MAX: 먼저 연락 / 아주 드물게 집착 시작
    const maxed = Object.keys(S.rel).filter((k) => S.rel[k].aff >= 100 && !S.rel[k].ended && !(S.obsess[k] > 0));
    for (const id of shuffle(maxed)) {
      const st = relStage(S.rel[id].aff, id);
      if (st >= 4 && !obs.length && S.stats.weeks - (S.flags['obEnd_' + id] || -99) > 24 && chance(0.02)) {
        S.obsess[id] = 60; S.pending.push({ type: 'obsStart', data: { hid: id } });
        addLog(`${HEROINES.find((x) => x.id === id).name}의 연락이 점점 잦아지기 시작했다.`);
        return true;
      }
      if (canContact(id)&&S.stats.weeks-(S.flags['lastIncoming_'+id]??-99)>=6&&chance(0.10)) { S.flags['lastIncoming_'+id]=S.stats.weeks; S.pending.push({ type: 'herCall', data: { hid: id } }); return true; }
    }
    return false;
  }
  function obsessInfo(d) {
    const e = OBSESS_EVENTS.find((x) => x.id === d.ev);
    return { title: e.title, hid: d.hid, lines: e.lines, opts: e.opts.map((o) => o.label), level: S.obsess[d.hid] };
  }
  function resolveObsess(d, choice) {
    const e = OBSESS_EVENTS.find((x) => x.id === d.ev);
    const o = e.opts[choice] || e.opts[0];
    const h = HEROINES.find((x) => x.id === d.hid);
    let msg = o.msg;
    const out = o.fx ? applyFx(o.fx) : [];
    if (o.aff) { S.rel[d.hid].aff = clamp(S.rel[d.hid].aff + o.aff, 0, 100); out.push(`호감 ${o.aff > 0 ? '+' : ''}${o.aff}`); }
    S.obsess[d.hid] = clamp((S.obsess[d.hid] || 0) + o.ob, 0, 100);
    out.push(`집착 ${o.ob > 0 ? '+' : ''}${o.ob}`);
    if (o.check) {
      const sec = secrets().filter((k) => k !== d.hid);
      const other = Object.keys(S.rel).find((k) => k !== d.hid && (S.secret[k] || S.lastDate[k] > S.stats.weeks - 6) && S.rel[k].aff >= 40);
      if (sec.length || other) {
        const who = HEROINES.find((x) => x.id === (sec[0] || other));
        S.obsess[d.hid] = clamp(S.obsess[d.hid] + 35, 0, 100);
        msg += `\n그녀의 손가락이 멈췄다. 화면에는 ${who.name}과(와)의 대화가 떠 있었다.\n"이 여자 누구야?"`;
        out.push('집착 +35');
        if (mainLove() === d.hid) S.sus = 100;
      } else { msg += '\n아무것도 나오지 않자 그녀가 휴대폰을 돌려주며 웃었다. "미안. 이제 진짜 믿을게."'; }
    }
    if (S.obsess[d.hid] <= 0) {
      delete S.obsess[d.hid]; S.flags['obEnd_' + d.hid] = S.stats.weeks;
      msg += `\n\n며칠 뒤 ${h.name}에게서 문자가 왔다. "나 요즘 너무 너를 힘들게 했지. 이제 괜찮아." 그녀가 안정을 되찾았다.`;
      addLog(`${h.name}이(가) 안정을 되찾았다.`);
    }
    return { title: e.title, text: msg + (out.length ? '\n\n' + out.join(' · ') : '') };
  }
  function loveChecks() {
    S.sus = Math.max(0, (S.sus || 0) - 3);
    if (S.flags.loveWk !== S.stats.weeks && maxChecks()) { S.flags.loveWk = S.stats.weeks; return; }
    const sec = secrets();
    sec.forEach((id) => { if (S.rel[id].aff < 25) { delete S.secret[id]; addLog(`${HEROINES.find((x) => x.id === id).name}와의 비밀 관계가 끝났다.`); } });
    const m = mainLove();
    const sec2 = secrets();
    if (!m && sec2.length) { const id = sec2[0]; S.pending.push({ type: 'love', data: { ev: 'free', hid: id } }); return; }
    if (S.flags.loveWk === S.stats.weeks) return;
    const push = (d) => { S.flags.loveWk = S.stats.weeks; S.pending.push({ type: 'love', data: d }); };
    if (m && sec2.length) {
      const other = S.lastCheat && S.secret[S.lastCheat] ? S.lastCheat : sec2[0];
      if (chance(S.sus / 260)) return push({ ev: 'caught', hid: m, other });
      if (S.fame >= 45 && S.sus >= 30 && chance(0.07)) return push({ ev: 'scandal', hid: m, other });
      const hot = sec2.find((id) => S.rel[id].aff >= 65);
      if (hot && chance(0.07)) return push({ ev: 'choose', hid: hot });
    }
    if (!chance(0.13)) return;
    const cands = [];
    LOVE_EVENTS.forEach((e) => {
      if (S.stats.weeks - (S.flags['lv_' + e.id] || -99) < 8) return;
      if (e.fame && S.fame < e.fame) return;
      let who = [];
      if (e.who === 'main' && S.partner && !S.spouse) who = [S.partner];
      else if (e.who === 'main' && S.spouse) who = e.id === 'public' ? [] : [S.spouse];
      else if (e.who === 'spouse' && S.spouse) who = [S.spouse];
      else if (e.who === 'secret') who = sec2;
      else if (e.who === 'any') who = [m].concat(sec2).filter(Boolean);
      who.filter((id) => !(e.id === 'public' && S.flags['pub_' + id])).forEach((id) => cands.push({ e, id }));
    });
    if (!cands.length) return;
    const c = pick(cands);
    S.flags['lv_' + c.e.id] = S.stats.weeks;
    if (c.e.id === 'public') S.flags['pub_' + c.id] = true;
    push({ ev: c.e.id, hid: c.id });
  }
  // 트레이드로 팀이 바뀌면, 구단에 소속된 그녀와는 멀어진다
  const TEAM_BOUND = { chaerin: 'KBO', ella: 'MLB', seoyun: 'ANY' };
  function tradeApart() {
    Object.keys(TEAM_BOUND).forEach((id) => {
      const r = S.rel[id];
      if (!r || r.ended) return;
      const lg = TEAM_BOUND[id];
      if (lg !== 'ANY' && lg !== S.phase) return;
      const close = S.partner === id || S.spouse === id || (S.secret && S.secret[id]);
      if (S.spouse === id) return;
      if (close) S.pending.push({ type: 'love', data: { ev: 'apart', hid: id } });
      else if (r.aff >= 20) { r.aff = clamp(r.aff - 12, 0, 100); }
    });
  }
  function loveInfo(d) {
    const h = HEROINES.find((x) => x.id === d.hid);
    const o = d.other ? HEROINES.find((x) => x.id === d.other) : null;
    const wife = S.spouse === d.hid;
    if (d.ev === 'caught') return { title: '들켰다', hid: d.hid, lines: [`어제 어디 있었어? 거짓말하지 마.`, `${o.name}. 맞지? 나 다 봤어.`, wife ? '우리 결혼까지 했잖아. 어떻게 나한테 이래?' : '어떻게 나한테 이럴 수 있어?'], opts: ['무릎 꿇고 싹싹 빈다', '끝까지 발뺌한다', `솔직하게, ${o.name}을(를) 택한다`] };
    if (d.ev === 'scandal') return { title: '열애설 기사', hid: d.hid, news: `[단독] ${S.name}, 심야 데이트 포착… 상대는 ${HEROINES.find((x) => x.id === d.hid).name} 아닌 다른 여성?`, lines: ['기사 봤어. 이거 뭐야?'], opts: ['사실무근이라고 해명한다', '노코멘트로 버틴다'] };
    if (d.ev === 'choose') { const m = HEROINES.find((x) => x.id === mainLove()); return { title: '선택해', hid: d.hid, lines: ['나 이제 숨어서 만나는 거 지쳤어.', `${m.name}이야, 나야? 오늘은 대답해 줘.`], opts: [`너를 택할게 (${m.name}와 정리)`, '조금만 더 기다려줘', '우리 여기서 그만하자'] }; }
    if (d.ev === 'apart') { const h2 = HEROINES.find((x) => x.id === d.hid); return { title: '다른 팀', hid: d.hid, lines: ['트레이드 기사 봤어.', `이제 우리 다른 팀이네. ${h2.job}인 나는… 어떻게 해야 해?`], opts: ['장거리라도 계속 만나자', '우리 팀으로 와 줄 수 있어?', '여기서 정리하자'] }; }
    if (d.ev === 'free') return { title: '이제 숨기지 않아도 돼', hid: d.hid, lines: ['소식 들었어.', '이제 우리… 숨어서 안 만나도 되는 거지?'], opts: ['응, 이제 정식으로 만나자', '당분간은 혼자 있고 싶어'] };
    const e = LOVE_EVENTS.find((x) => x.id === d.ev);
    return { title: e.title, hid: d.hid, lines: e.lines, opts: e.opts.map((x) => x.label) };
  }
  function resolveLove(d, choice) {
    const info = loveInfo(d);
    const h = HEROINES.find((x) => x.id === d.hid);
    const r = S.rel[d.hid];
    const out = [];
    const aff = (id, v) => { S.rel[id].aff = clamp(S.rel[id].aff + v, 0, 100); out.push(`${HEROINES.find((x) => x.id === id).name} 호감 ${v > 0 ? '+' : ''}${v}`); };
    let msg = '';
    if (d.ev === 'caught') {
      const o = HEROINES.find((x) => x.id === d.other);
      if (choice === 0) {
        aff(d.hid, -18); delete S.secret[d.other]; S.rel[d.other].aff = Math.min(S.rel[d.other].aff, 30); S.sus = 25; S.mental = clamp(S.mental - 10, 0, 100); out.push('멘탈 -10');
        msg = `${h.name}은(는) 한참을 울다가 마지막 기회라고 했다.\n${o.name}에게는 끝내자는 문자를 보냈다. 답장은 오지 않았다.`;
      } else if (choice === 1) {
        if (chance(clamp(0.5 + S.mental / 400 - S.sus / 300, 0.15, 0.75))) { aff(d.hid, -5); S.sus = Math.max(0, S.sus - 30); msg = '"…알았어. 이번만 믿을게." 그녀가 등을 돌렸다. 식은땀이 났다.'; }
        else { msg = `"끝까지 거짓말이네." 그녀가 휴대폰을 테이블에 내려놓았다. 화면에는 ${o.name}과(와) 찍힌 사진이 떠 있었다.`; out.push(...endMain('바람')); S.fame = clamp(S.fame - 5, 0, 100); out.push('인기 -5'); }
      } else {
        out.push(...endMain('다른 사람을 택함')); promoteLove(d.other);
        msg = `${h.name}에게 모든 걸 털어놓았다. 뺨이 얼얼했다.\n그날 밤 ${o.name}에게 전화를 걸었다. "이제 숨지 않아도 돼."`;
      }
    } else if (d.ev === 'scandal') {
      if (choice === 0) {
        if (chance(0.55)) { S.fame = clamp(S.fame - 4, 0, 100); S.sus = clamp(S.sus + 10, 0, 100); out.push('인기 -4'); msg = '구단 홍보팀을 통해 "지인과의 식사"라고 해명했다. 일단은 넘어갔다.'; }
        else { S.fame = clamp(S.fame - 14, 0, 100); S.trust = clamp(S.trust - 8, 0, 100); S.sus = 100; out.push('인기 -14', '감독 신뢰 -8'); msg = '다음 날 후속 사진이 나왔다. 해명은 거짓말이 됐고, 그녀의 전화가 쉬지 않고 울렸다.'; }
      } else { S.fame = clamp(S.fame - 9, 0, 100); S.trust = clamp(S.trust - 5, 0, 100); S.sus = clamp(S.sus + 30, 0, 100); aff(d.hid, -8); out.push('인기 -9', '감독 신뢰 -5'); msg = '"사생활이라 드릴 말씀이 없습니다." 기사는 사흘 동안 메인에 걸려 있었다.'; }
    } else if (d.ev === 'choose') {
      if (choice === 0) { out.push(...endMain('다른 사람을 택함')); promoteLove(d.hid); msg = `"정말이지? 이제 손 잡고 걸어도 되는 거지?" ${h.name}이(가) 울면서 웃었다.`; }
      else if (choice === 1) { aff(d.hid, -8); S.sus = clamp(S.sus + 8, 0, 100); msg = '"맨날 기다리래." 그녀가 한숨을 쉬었다.'; if (chance(0.25)) { S.sus = clamp(S.sus + 40, 0, 100); msg += '\n\n며칠 뒤, 모르는 번호로 연인에게 문자가 갔다는 걸 알게 됐다.'; } }
      else { delete S.secret[d.hid]; r.aff = Math.min(r.aff, 30); S.mental = clamp(S.mental - 6, 0, 100); out.push('멘탈 -6'); msg = '"그래, 알았어. 잘 지내." 짧은 대답이 오히려 오래 남았다.'; }
    } else if (d.ev === 'apart') {
      if (choice === 0) { aff(d.hid, -5); S.mental = clamp(S.mental - 3, 0, 100); msg = '"응. 주말마다 내가 갈게. 아니 네가 와." 통화를 끊고 한참을 휴대폰만 봤다.'; }
      else if (choice === 1) {
        if (r.aff >= 80 && chance(0.6)) { aff(d.hid, 8); msg = '며칠 뒤 그녀에게서 문자가 왔다. "나 이직 확정! 이제 매일 볼 수 있어."'; }
        else { aff(d.hid, -10); msg = '"그건… 나도 여기서 쌓아온 게 있잖아." 그녀가 조용히 고개를 저었다.'; }
      } else {
        if (mainLove() === d.hid) out.push(...endMain('트레이드로 이별'));
        if (S.secret) delete S.secret[d.hid];
        r.aff = Math.min(r.aff, 20); S.mental = clamp(S.mental - 8, 0, 100); out.push('멘탈 -8');
        msg = '"그래, 그게 맞는 것 같아. 새 팀에서 잘해." 마지막 인사는 생각보다 담담했다.';
      }
    } else if (d.ev === 'free') {
      if (choice === 0) { promoteLove(d.hid); msg = `${h.name}와 정식 연인이 됐다.`; out.push('연인'); }
      else { delete S.secret[d.hid]; aff(d.hid, -10); msg = '"그래, 기다릴게." 그녀가 조용히 전화를 끊었다.'; }
    } else {
      const e = LOVE_EVENTS.find((x) => x.id === d.ev);
      const o = e.opts[choice] || e.opts[0];
      const fx = o.fx;
      if (fx.aff) aff(d.hid, fx.aff);
      if (fx.sus && secrets().length) { S.sus = clamp(S.sus + fx.sus, 0, 100); if (fx.sus > 0) out.push(`들킬 위험 +${fx.sus}`); S.lastCheat = d.hid; }
      if (fx.money) { S.money += fx.money; out.push(`${won(-fx.money)} 지출`); }
      out.push(...applyFx({ mental: fx.mental, fat: fx.fat, fame: fx.fame, trust: fx.trust }));
      msg = o.msg;
      if (fx.narr && HERO_NIGHT[d.hid]) msg += '\n\n' + pick(HERO_NIGHT[d.hid]);
    }
    return { title: info.title, text: msg + (out.length ? '\n\n' + out.join(' · ') : '') };
  }

  // ---------- 돈 쓰기: 스태프 / 시설 / 기부 ----------
  const spendK = () => (S.phase === 'MLB' ? 2 : 1);
  function staffFee() { return (S.phase === 'KBO' || S.phase === 'MLB') ? STAFF.filter((x) => hasStaff(x.id)).reduce((a, x) => a + x.fee * spendK(), 0) : 0; }
  function spendInfo() {
    return {
      staff: STAFF.map((x) => Object.assign({}, x, { fee: x.fee * spendK(), on: hasStaff(x.id) })),
      fac: FACILITIES.map((x) => Object.assign({}, x, { own: hasFac(x.id) })),
      give: GIVING.map((x) => Object.assign({}, x, { done: (x.once && S.flags['gv_' + x.id]) || (x.yearly && S.flags['gv_' + x.id] === S.year) })),
      pro: S.phase === 'KBO' || S.phase === 'MLB', fee: staffFee(), donated: S.flags.donTotal || 0, donYear: S.flags['don' + S.year] || 0,
    };
  }
  function toggleStaff(id) {
    S.staff = S.staff || {};
    const x = STAFF.find((q) => q.id === id);
    if (S.staff[id]) { delete S.staff[id]; save(); return `${x.name}와 계약을 끝냈다.`; }
    const first = Math.round(x.fee * spendK() / 12);
    if (S.money < first) return null;
    S.money -= first; S.staff[id] = true;
    addLog(`${x.name} 고용 (연 ${won(x.fee * spendK())})`);
    save();
    return `${x.name} 고용. 첫 달 급여로 ${won(first)} 지출`;
  }
  function buyFacility(id) {
    const x = FACILITIES.find((q) => q.id === id);
    S.facil = S.facil || [];
    if (S.facil.includes(id) || S.money < x.price) return null;
    S.money -= x.price; S.facil.push(id);
    addLog(`${x.name} 완공 (${won(x.price)})`);
    save();
    return `${x.name}을(를) 지었다. ${x.desc}`;
  }
  function doGive(id) {
    const x = GIVING.find((q) => q.id === id);
    if (S.money < x.cost) return null;
    if (x.once && S.flags['gv_' + id]) return null;
    if (x.yearly && S.flags['gv_' + id] === S.year) return null;
    S.money -= x.cost;
    S.fame = clamp(S.fame + x.fame, 0, 100); S.mental = clamp(S.mental + x.mental, 0, 100);
    S.flags['gv_' + id] = x.once ? true : S.year;
    if (x.donate) { S.flags['don' + S.year] = (S.flags['don' + S.year] || 0) + x.cost; S.flags.donTotal = (S.flags.donTotal || 0) + x.cost; }
    addLog(`${x.name} (${won(x.cost)})`);
    save();
    const extra = x.donate && (S.flags['don' + S.year] >= 500000000) ? `\n올해 기부액 ${won(S.flags['don' + S.year])}. 시즌이 끝나면 상을 받을 수도 있어요.` : '';
    return `${x.name}. ${x.desc}${extra}`;
  }

  // ---------- 자산 ----------
  function buyHouse(id) {
    const h = HOUSES.find((x) => x.id === id);
    if (S.houses.includes(id)) { S.house = id; save(); return { ok: true, msg: `${h.name}(으)로 이사했다.` }; }
    if (h.mlbOnly && S.phase !== 'MLB') return { ok: false, msg: '메이저리그 선수만 구매할 수 있어요.' };
    if (S.money < h.price) return { ok: false, msg: '돈이 부족합니다.' };
    S.money -= h.price; S.houses.push(id); S.house = id;
    S.mental = clamp(S.mental + 10, 0, 100);
    S.flags.newOwn = { k: 'house', wk: S.stats.weeks, seen: {} };
    addLog(`${h.name} 구매!`);
    save();
    return { ok: true, msg: `${h.name} 구매 완료! 새 집으로 이사했다.` };
  }
  function sellHouse(id) {
    const h = HOUSES.find((x) => x.id === id);
    if (id === 'home' || !S.houses.includes(id)) return { ok: false };
    S.houses = S.houses.filter((x) => x !== id);
    S.money += h.price * 0.9;
    if (S.house === id) S.house = S.houses[S.houses.length - 1] || 'home';
    save();
    return { ok: true, msg: `${h.name} 매각 (+${won(h.price * 0.9)})` };
  }
  function buyCar(id) {
    const c = CARS.find((x) => x.id === id);
    if (S.cars.includes(id)) { S.car = id; save(); return { ok: true, msg: `오늘은 ${c.name}를 탄다.` }; }
    if (S.money < c.price) return { ok: false, msg: '돈이 부족합니다.' };
    S.money -= c.price; S.cars.push(id); S.car = id;
    S.mental = clamp(S.mental + 6, 0, 100);
    S.flags.newOwn = { k: 'car', wk: S.stats.weeks, seen: {} };
    addLog(`${c.name} 구매!`);
    save();
    return { ok: true, msg: `${c.name} 구매 완료!` };
  }
  function sellCar(id) {
    const c = CARS.find((x) => x.id === id);
    if (!S.cars.includes(id)) return { ok: false };
    S.cars = S.cars.filter((x) => x !== id);
    S.money += c.price * 0.6;
    if (S.car === id) S.car = S.cars[S.cars.length - 1] || null;
    save();
    return { ok: true, msg: `${c.name} 중고 판매 (+${won(c.price * 0.6)})` };
  }

  // ---------- 랜덤 이벤트 ----------
  function randomEvent() {
    const pro = S.phase === 'KBO' || S.phase === 'MLB';
    const pool = [
      () => { const k = isBatter() ? pick(['con', 'pow', 'eye']) : pick(['ctl', 'stf']); const g = growAttr(k, 0.8 * ageMult()); S.pending.push({ type: 'msg', data: { title: '코치의 조언', icon: 'star', text: `코치님이 따로 불러 원포인트 레슨을 해주셨다.\n${ATTR_NAME[k]} +${g}` } }); },
      () => { S.mental = clamp(S.mental - 10, 0, 100); S.pending.push({ type: 'msg', data: { title: '슬럼프 기미', icon: 'rest', text: '요즘 뭘 해도 잘 안 풀린다...\n멘탈 -10' } }); },
      () => { S.mental = clamp(S.mental + 8, 0, 100); S.fame = clamp(S.fame + 1, 0, 100); S.pending.push({ type: 'msg', data: { title: '팬레터', icon: 'heart', text: pro ? '어린 팬에게서 삐뚤빼뚤한 글씨의 편지가 왔다.\n"저도 커서 형처럼 될래요!"\n멘탈 +8' : '같은 반 친구들이 응원 현수막을 만들어 왔다.\n멘탈 +8' } }); },
      () => { const g = growAttr(isPitcher() && chance(0.5) ? 'sta' : 'spd', 0.6 * ageMult()); S.pending.push({ type: 'msg', data: { title: '동기와 특훈', icon: 'train', text: `동기와 밤늦게까지 함께 땀을 흘렸다.\n${isPitcher() ? '스태미나/주력' : '주력'} +${g}` } }); },
      () => { if (pro && S.money > 30000000) S.pending.push({ type: 'invest', data: { amt: Math.min(Math.round(S.money * 0.2 / 1e6) * 1e6, 500000000) } }); },
      () => { if (pro && S.money > 20000000) S.pending.push({ type: 'parents', data: { amt: Math.max(10000000, Math.round(S.money * 0.05 / 1e6) * 1e6) } }); },
      () => { if (pro) { S.fame = clamp(S.fame + 2, 0, 100); S.pending.push({ type: 'msg', data: { title: '인터뷰 요청', icon: 'star', text: '스포츠 매체에서 단독 인터뷰를 요청했다.\n인기 +2' } }); } },
      () => { if (S.phase === 'HS' && S.grade >= 2 && ovr() >= 45) { S.hs.scoutK += 4; S.hs.scoutM += S.pit.vel >= 142 ? 6 : 2; S.pending.push({ type: 'msg', data: { title: '스카우트 방문', icon: 'star', text: '훈련장에 프로 스카우트들이 찾아왔다. 스피드건과 수첩을 든 사람들이 내 쪽을 보고 있다.' } }); } },
    ];
    pick(pool)();
  }

  // ---------- 선택형 이벤트 ----------
  const CHOICE_GROUP = {"hero_interview": "media", "slump_q": "review", "coach_rest": "health", "team_dinner": "team", "fan_sign": "fans", "youtube": "media", "agent": "contract", "rookie_help": "team", "rival": "rival", "partner_call": "relationship", "hs_exam": "school", "hs_friend": "school", "hs_coach": "scout", "hs_pain": "health", "hs_video": "review", "hs_captain": "team", "hs_tournament": "health", "hs_scout_talk": "scout", "hs_schoolwork": "school", "uni_study": "school", "uni_scout": "scout", "indy_work": "daily", "indy_showcase": "scout", "farm_review": "review", "farm_wait": "scout", "kbo_rookie": "daily", "kbo_fans": "fans", "mlb_language": "daily", "milb_travel": "health", "mlb_video": "review", "mlb_media": "media", "good_routine": "review", "bad_review": "review", "pitch_plan": "review", "bat_plan": "review", "prime_leader": "team", "star_charity": "fans", "off_review": "review", "vet_recovery": "health", "vet_mentor": "team", "late_future": "daily", "rehab_check": "health", "family_schedule": "relationship", "partner_road": "relationship"};
  function maybeChoice(c) {
    if (S.phase === 'RETIRED' || S.flags.faUnsigned || S.pending.some(x=>x.type==='choice')) return;
    const now=S.stats.weeks, flags=S.flags;
    const elapsed=key=>Number.isFinite(flags[key])?now-flags[key]:Infinity;
    const lastOf=ids=>Math.min(Infinity,...ids.map(id=>elapsed('ch_'+id)));
    if(lastOf(CHOICES.map(x=>x.id))<5) return;
    const hs=amateur(), top=['KBO1','MLB'].includes(S.level);
    const legacyGate={hero_interview:top&&c.played,slump_q:top&&c.played,coach_rest:!S.injury,team_dinner:['KBO','MLB'].includes(S.phase),fan_sign:top,youtube:top&&c.off,agent:['KBO','MLB'].includes(S.phase),rookie_help:top&&S.age>=26,rival:top&&c.played,partner_call:['KBO','MLB'].includes(S.phase)&&c.played,hs_exam:S.phase==='HS'&&[17,18,19,26,27,28,39,40,41,48,49,50].includes(S.week),hs_friend:S.phase==='HS',hs_coach:S.phase==='HS',hs_pain:S.phase==='HS'&&c.played&&!S.injury};
    const pool=CHOICES.filter(x=>{
      if(!(hs?x.hs:x.pro)||legacyGate[x.id]===false||!x.cond(S,c))return false;
      const gap=['hero_interview','slump_q','coach_rest','hs_pain','rehab_check'].includes(x.id)?104:156;
      if(elapsed('ch_'+x.id)<gap)return false;
      return lastOf(CHOICES.filter(y=>CHOICE_GROUP[y.id]===CHOICE_GROUP[x.id]).map(y=>y.id))>=26;
    });
    if(!pool.length)return;
    const priority=pool.filter(x=>['hero_interview','slump_q','coach_rest','hs_pain','rehab_check','bad_review','good_routine'].includes(x.id));
    if(!chance(priority.length?0.12:0.085))return;
    const ev=pick(priority.length&&chance(0.45)?priority:pool);
    flags['ch_'+ev.id]=now;
    S.pending.push({type:'choice',data:{id:ev.id}});
  }
  function mainAttrs() { const a = []; if (isBatter()) a.push('con', 'pow', 'eye'); if (isPitcher()) a.push('ctl', 'stf'); return a; }
  function applyFx(fx) {
    const out = [];
    if (fx.mental) { S.mental = clamp(S.mental + fx.mental, 0, 100); out.push(`멘탈 ${fx.mental > 0 ? '+' : ''}${fx.mental}`); }
    if (fx.fame) { S.fame = clamp(S.fame + fx.fame, 0, 100); out.push(`인기 ${fx.fame > 0 ? '+' : ''}${fx.fame}`); }
    if (fx.fat) { S.fat = clamp(S.fat + fx.fat, 0, 100); out.push(`피로 ${fx.fat > 0 ? '+' : ''}${fx.fat}`); }
    if (fx.attr) { const k = pick(mainAttrs()); const g = growAttr(k, fx.attr * ageMult()); out.push(`${ATTR_NAME[k]} +${g}`); }
    if (fx.money === 'yt') { const m = Math.round(S.fame * 600000 / 1e5) * 1e5; S.money += m; out.push(`출연료 +${won(m)}`); }
    if (fx.aff && S.partner) { S.rel[S.partner].aff = clamp(S.rel[S.partner].aff + fx.aff, 0, 100); out.push(`호감 ${fx.aff > 0 ? '+' : ''}${fx.aff}`); }
    if (fx.scout && amateur()) { S.hs.scoutK = clamp(S.hs.scoutK + fx.scout, 0, 100); out.push('스카우트 관심 ↑'); }
    if (fx.injury) out.push(injure(fx.injury));
    if (fx.trust) { S.trust = clamp(S.trust + fx.trust, 0, 100); out.push(`감독 신뢰 ${fx.trust > 0 ? '+' : ''}${fx.trust}`); }
    if (fx.flag) S.flags[fx.flag] = true;
    return out;
  }
  function choiceInfo(id) { return CHOICES.find((x) => x.id === id); }


  // v3.7.0: bounded, career-scoped story chains; no random draws or real NPC mutations.
  const STORY_ARCS = {
    roots:{title:'처음 마음',origin:'hs_coach',delay:96,again:144,positive:[0],early:'고교 감독에게 프로에 도전하겠다고 약속했다.',late:'고교 감독과 진로를 고민했던 날이 있었다.',first:['옛 감독이 소식을 전해왔다. 프로의 꿈을 이야기하던 날을 기억하고 있다.','옛 감독이 연락했다. 그때는 진로가 확실하지 않았지만 지금의 마음이 궁금하다고 한다.'],options:['고교 야구부에 찾아가 후배들을 격려한다','지금의 훈련에 집중하고 안부만 전한다'],second:['몇 년 전 방문을 기억하는 후배들이 감사 편지를 보냈다.','옛 감독이 다시 안부를 물으며 후배들에게 전할 한마디를 부탁한다.'],final:['후배들에게 꾸준히 조언을 전한다','응원 메시지를 남기고 각자의 길을 걷는다'],effects:[[{trust:3,mental:3,fat:3},{mental:2,fat:-2}],[{fame:2,mental:4},{mental:2}]],legacy:['모교의 멘토','초심을 지킨 선수']},
    teammate:{title:'덕아웃의 인연',origin:'team_dinner',delay:96,again:144,positive:[0],early:'선배와 함께 식사하며 야구 이야기를 나눴다.',late:'회식 대신 혼자 훈련하기로 했다.',first:['예전 선배에게 연락이 왔다. 함께 야구 이야기를 나누던 시간이 생각난다고 한다.','예전 선배가 다시 연락했다. 서로 바빠 가까워질 기회가 적었다고 한다.'],options:['선배에게 경기 준비 조언을 구한다','감사를 전하고 스스로 준비한다'],second:['선배가 후배 선수들에게 경험을 전해 달라고 부탁한다.','동료들이 개인 훈련 루틴에 관심을 보인다.'],final:['동료와 노하우를 나눈다','개인 루틴을 유지한다'],effects:[[{trust:4,mental:2},{mental:3}],[{trust:3,fame:1},{fat:-4,mental:2}]],legacy:['덕아웃의 연결고리','자기만의 루틴']},
    fan:{title:'한 장의 사인',origin:'fan_sign',delay:144,again:96,positive:[0],early:'어린 팬에게 사인과 사진을 남겨줬다.',late:'식사 중이라 사인 요청을 정중히 양해했다.',first:['몇 년 전 만난 어린 팬이 커서 다시 편지를 보내왔다. 그때 사인이 소중했다고 한다.','한 팬이 예전 만남을 기억한다며 안부를 전했다. 이번에는 응원의 마음을 전하고 싶다고 한다.'],options:['팬에게 답장하고 시간을 내어 만난다','짧은 감사 인사만 전한다'],second:['팬들이 자발적으로 응원 메시지를 모아 보내왔다.','팬들이 오랜 선수 생활을 응원하는 짧은 메시지를 보냈다.'],final:['팬들과 작은 만남을 마련한다','경기장에서 보답하겠다고 전한다'],effects:[[{fame:3,mental:2,fat:2},{mental:2}],[{fame:2,mental:3},{trust:2,mental:1}]],approval:[[4,1],[3,1]],legacy:['팬들의 기억','그라운드의 약속']},
    junior:{title:'내가 키운 인연',origin:'rookie_help',delay:144,again:144,positive:[0],early:'훈련이 끝난 뒤 후배의 부탁을 들어줬다.',late:'개인 일정 때문에 후배의 부탁을 다음으로 미뤘다.',first:['그때 조언을 구했던 후배가 몇 년이 지나 다시 찾아왔다. 당시의 도움을 잊지 않았다고 한다.','몇 년 전 훈련을 부탁했던 후배가 다시 찾아왔다. 이제는 함께 이야기할 기회가 생겼다.'],options:['다시 시간을 내어 조언한다','자신의 경험을 짧게 전한다'],second:['후배가 이제 다른 신인에게도 도움을 주고 있다는 소식을 전했다.','후배가 자신만의 방식으로 성장하고 있다는 소식을 전했다.'],final:['후배와 함께 유소년 훈련을 돕는다','그의 독립적인 길을 응원한다'],effects:[[{trust:3,mental:4,fat:3},{mental:2}],[{fame:2,trust:2,mental:3},{mental:3}]],legacy:['이어지는 가르침','독립적인 성장의 응원자']},
    rival:{title:'경쟁자의 기억',origin:'rival',delay:96,again:144,positive:[0,2],early:'상대 선수의 도발에 공개적으로 대응했다.',late:'도발에 응하지 않고 경기에 집중했다.',first:['몇 년 전 인터뷰로 맞붙었던 상대 선수가 그때를 언급했다. 팬들도 다시 이야기를 꺼낸다.','한때 도발했던 상대 선수가 이제는 당시의 경쟁을 좋은 추억으로 이야기한다.'],options:['상대를 존중하며 경쟁을 이어가겠다고 한다','말보다 경기 준비에 집중한다'],second:['팬들이 오랜 경쟁을 돌아보며 두 선수의 스포츠맨십을 이야기한다.','예전 경쟁이 다시 화제가 됐지만 지금은 각자의 커리어가 중요하다.'],final:['경쟁의 가치를 이야기한다','조용히 자신의 길을 이어간다'],effects:[[{fame:2,mental:2},{fat:-3,trust:2}],[{fame:2,mental:3},{mental:2}]],approval:[[2,0],[2,0]],legacy:['존중으로 남은 라이벌','말보다 경기']},
    family:{title:'함께 보내는 시간',origin:'family_schedule',delay:96,again:96,positive:[0],early:'배우자와 함께 보낼 비시즌 일정을 확보했다.',late:'훈련 일정을 먼저 정하고 가족과 조율했다.',first:['배우자가 몇 년 전 함께 보냈던 시간을 떠올린다. 이번 비시즌에도 시간을 마련할 수 있을까?','배우자가 오랫동안 이어온 훈련 일정과 가족 일정에 대해 다시 이야기하고 싶어 한다.'],options:['가족 일정을 우선해 함께 시간을 보낸다','훈련과 가족 시간을 다시 조율한다'],second:['함께 쌓은 시간이 선수 생활을 버티는 힘이 됐다고 이야기한다.','서로의 일정을 존중해온 시간을 돌아본다.'],final:['앞으로도 가족과의 시간을 약속한다','서로의 목표를 함께 응원한다'],effects:[[{aff:4,mental:4,fat:-2},{aff:2,mental:2}],[{aff:4,mental:4},{aff:2,mental:3}]],legacy:['가족과 함께한 시간','서로의 꿈을 존중한 삶']},
    community:{title:'지역에 남긴 약속',origin:'star_charity',delay:96,again:144,positive:[0],early:'지역 야구 교실에 참여했다.',late:'일정 때문에 지역 야구 교실을 정중히 거절했다.',first:['지역 야구 교실에서 다시 연락이 왔다. 예전의 만남을 기억하거나 새로운 만남을 기대하고 있다.','지역 야구 교실이 다시 도움을 요청했다. 이번에는 일정을 조율할 수 있을까?'],options:['직접 시간을 내어 참여한다','응원 메시지로 마음을 전한다'],second:['지역 야구 교실에서 여러 아이가 성장했다는 소식을 전해왔다.','지역 팬들이 선수의 꾸준한 활동을 기억하고 있다.'],final:['앞으로도 유소년 야구를 돕겠다고 약속한다','응원과 격려를 이어간다'],effects:[[{fame:3,mental:3,fat:3},{mental:2}],[{fame:3,trust:2,mental:2},{mental:3}]],approval:[[3,1],[3,1]],legacy:['지역사회의 멘토','지역 팬의 응원자']},
    health:{title:'몸이 보내는 신호',origin:'coach_rest',delay:96,again:96,positive:[0],early:'감독의 휴식 권유를 받아들였다.',late:'피로가 쌓였지만 출전하겠다고 결정했다.',first:['몇 년 전 감독과 나눴던 컨디션 이야기가 떠오른다. 트레이너가 장기적인 회복 계획을 제안한다.','과거 무리해서 뛰었던 선택이 떠오른다. 트레이너가 지금부터라도 회복 계획을 점검하자고 한다.'],options:['회복 일정을 확보한다','훈련량을 조금만 조절한다'],second:['트레이너가 지난 회복 계획을 돌아보며 앞으로의 선수 생활을 함께 점검한다.','나이가 들면서 회복의 중요성을 다시 생각하게 됐다.'],final:['지속 가능한 회복 루틴을 선택한다','현재 컨디션에 맞춰 유연하게 관리한다'],effects:[[{fat:-12,mental:2},{fat:-4,trust:2}],[{fat:-10,mental:3},{fat:-5,mental:2}]],legacy:['몸을 돌보는 베테랑','유연한 자기관리']},
    loyalty:{title:'유니폼의 무게',origin:'contract',delay:96,again:144,positive:['stay'],early:'구단과 장기 동행을 선택했다.',late:'새로운 구단으로 이적하는 도전을 선택했다.',first:['몇 년 전 잔류 계약을 기억하는 팬들이 당시의 결정을 다시 이야기한다.','이적 당시를 기억하는 팬들이 새로운 도전에 대한 소감을 듣고 싶어 한다.'],options:['그때의 결정을 돌아보고 팬들에게 감사한다','지금의 팀과 경기 준비를 우선한다'],second:['오래전 계약 발표를 기억하는 팬들이 선수 생활을 돌아보는 메시지를 전해왔다.','지나온 구단과 현재의 커리어를 돌아볼 시간이 찾아왔다.'],final:['지나온 모든 구단과 팬들에게 감사한다','현재의 목표에 집중한다'],effects:[[{fame:2,mental:3},{trust:2,mental:2}],[{fame:2,mental:3},{trust:2,mental:2}]],approval:[[3,0],[3,0]],legacy:['유니폼 너머의 인연','현재에 충실한 선수']},
    media:{title:'팬들과의 거리',origin:'sns',delay:96,again:96,positive:['thanks','explain'],early:'CLUBHOUSE에서 팬들에게 감사하거나 차분히 설명했다.',late:'CLUBHOUSE의 비판에 침묵하거나 강하게 반박했다.',first:['몇 년 전 SNS 대응을 기억하는 팬들의 메시지가 도착했다. 다시 소통할 기회가 생겼다.','예전 SNS 논쟁을 기억하는 팬들이 다시 이야기하고 있다. 지금의 생각을 전할 기회다.'],options:['차분한 메시지로 팬들과 소통한다','SNS보다 경기와 일상에 집중한다'],second:['팬들이 오랜 소통의 기록을 다시 돌아보고 있다.','팬들이 SNS에서 조용히 이어온 선수 생활을 이야기한다.'],final:['팬들에게 감사 인사를 전한다','SNS와 사생활의 균형을 유지한다'],effects:[[{mental:1,fame:1},{mental:3}],[{fame:2,mental:2},{mental:3}]],approval:[[4,0],[3,0]],legacy:['팬들과의 신뢰','나만의 거리']}
  };
  function storyState(){return S.storyV1||(S.storyV1={version:1,arcs:[]});}
  function storyStart(origin,choice){if(S.phase==='RETIRED')return;const key=Object.keys(STORY_ARCS).find(k=>STORY_ARCS[k].origin===origin);if(!key)return;const def=STORY_ARCS[key],st=storyState();if(st.arcs.some(a=>a.key===key))return;st.arcs.push({key,originWeek:S.stats.weeks,originYear:S.year,originChoice:choice,stage:1,due:S.stats.weeks+def.delay,status:'waiting',partner:key==='family'?S.spouse:null,steps:[]});}
  function storyTick(){if(S.phase==='RETIRED'||militaryActive()||S.pending.some(e=>!quietNotice(e)))return;for(const a of storyState().arcs){if(a.status!=='waiting'||a.due>S.stats.weeks)continue;if(a.key==='family'&&(!S.spouse||S.spouse!==a.partner)){a.status='closed';continue;}if(a.key==='roots'&&amateur())continue;if(['teammate','fan','junior','rival','community','health','loyalty'].includes(a.key)&&!['KBO','MLB'].includes(S.phase))continue;a.status='queued';S.pending.push({type:'story',data:{key:a.key,stage:a.stage}});break;}}
  function storyEvent(d){const a=storyState().arcs.find(v=>v.key===d.key&&v.stage===d.stage&&v.status==='queued'),def=STORY_ARCS[d.key];if(!a||!def)return null;const first=a.stage===1,positive=def.positive.includes(a.originChoice),branch=first?(positive?0:1):a.steps[0].choice;return {title:def.title+' · '+(first?'다시 만난 순간':'오랜 인연의 결실'),origin:positive?def.early:def.late,year:a.originYear,elapsed:Math.max(0,Math.floor((S.stats.weeks-a.originWeek)/48)),text:(first?def.first:def.second)[branch],options:first?def.options:def.final};}
  function resolveStory(d,choice){const a=storyState().arcs.find(v=>v.key===d.key&&v.stage===d.stage&&v.status==='queued'),def=STORY_ARCS[d.key];if(!a||!def)return null;if(a.key==='family'&&S.spouse!==a.partner){a.status='closed';return {title:def.title,text:'관계가 달라져 이 이야기는 여기서 마무리된다.'};}const n=choice===1?1:0,stage=a.stage,info=storyEvent(d),fx={...def.effects[stage-1][n]};if(fx.aff){if(S.partner!==a.partner||!S.rel[a.partner])delete fx.aff;}const gains=applyFx(fx);if(def.approval&&S.snsV1?.active){const delta=def.approval[stage-1][n];S.snsV1.approval=clamp(S.snsV1.approval+delta,0,100);if(delta)gains.push('팬 호감도 +'+delta);}a.steps.push({week:S.stats.weeks,year:S.year,choice:n});if(stage===1){a.stage=2;a.due=S.stats.weeks+def.again;a.status='waiting';}else{a.status='complete';a.due=S.stats.weeks;}const text=info.options[n]+' — '+(stage===1?'그날의 선택은 다시 이어질 인연으로 남았다.':def.legacy[n]+'(으)로 이 이야기를 마무리했다.');addLog(text);if(stage===2)memoryMoment(a.key==='family'?'family':a.key==='health'?'comeback':a.key==='rival'?'rival':'game',def.title+' · '+def.legacy[n],'story:'+a.key);return {title:info.title,text:text+(gains.length?'\n\n'+gains.join(' · '):'')};}
  function storyInfo(){return storyState().arcs.map(a=>{const def=STORY_ARCS[a.key];return {...a,title:def.title,origin:def.positive.includes(a.originChoice)?def.early:def.late,history:a.steps.map((v,i)=>({...v,label:(i===0?def.options:def.final)[v.choice]})),legacy:a.status==='complete'?def.legacy[a.steps[1].choice]:null};});}
  function storyValidate(x){const st=x.storyV1,ps=x.pending.filter(e=>e.type==='story'),isInt=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b;if(st==null)return ps.length===0; if(!st||st.version!==1||!Array.isArray(st.arcs)||st.arcs.length>Object.keys(STORY_ARCS).length||new Set(st.arcs.map(a=>a?.key)).size!==st.arcs.length||ps.length>1)return false;for(const a of st.arcs){const d=a&&Object.hasOwn(STORY_ARCS,a.key)?STORY_ARCS[a.key]:null;if(!d||!isInt(a.originWeek,0,x.stats.weeks)||!isInt(a.originYear,2027,x.year)||!isInt(a.stage,1,2)||!isInt(a.due,a.originWeek,20200)||!['waiting','queued','complete','closed'].includes(a.status)||!Array.isArray(a.steps)||a.steps.length!==(a.status==='complete'?2:a.stage-1)||!(d.origin==='sns'?Object.hasOwn(SNS_REPLIES,a.originChoice):d.origin==='contract'?['stay','move'].includes(a.originChoice):isInt(a.originChoice,0,(choiceInfo(d.origin)?.opts.length||0)-1))||!(a.key==='family'?HEROINES.some(h=>h.id===a.partner):a.partner===null))return false;let last=a.originWeek;for(const [i,v] of a.steps.entries()){if(!v||!isInt(v.week,last+(i?d.again:d.delay),x.stats.weeks)||!isInt(v.year,a.originYear,x.year)||!isInt(v.choice,0,1))return false;last=v.week;}const due=a.status==='complete'?last:a.stage===1?a.originWeek+d.delay:last+d.again;if(a.due!==due||a.status==='complete'&&a.stage!==2||a.status==='queued'&&a.due>x.stats.weeks||a.status==='queued'&&!ps.some(e=>e.data.key===a.key&&e.data.stage===a.stage))return false;}return ps.every(e=>st.arcs.some(a=>a.key===e.data.key&&a.stage===e.data.stage&&a.status==='queued'));}

  // ---------- 대기 이벤트 해결 ----------
  // v4.0.1: deterministic, opt-in positional scouting during the offseason.
  const POSITION_RATE=.35, POSITION_COOLDOWN=48, POSITION_ACCEPT_COOLDOWN=96;
  function positionName(k){return k==='P'?'투수':FPOS[k]?.name||'미정';}
  function positionInfo(){return {rate:POSITION_RATE,history:(S.positionV1?.history||[]).map(h=>({...h}))};}
  function positionAdvice(){
    if(!S||S.pos!=='B'||S.age>32||!['HS','UNI','KBO','MLB','INDY'].includes(S.phase))return null;
    const b=S.bat,p=S.pit,c=S.caps,from=S.fpos;
    if(!FPOS[from])return null;
    const score=n=>Math.round(clamp(n,0,100));
    const bat=score(b.con*.42+b.pow*.37+b.eye*.21), defense=score(b.def*.55+b.arm*.45),arm=score(b.arm);
    const pitch=score(pitOVR(p)),potential=score(velScore(c.vel)*.3+c.ctl*.27+c.stf*.25+60*.12+c.sta*.06);
    const youth=amateur(), history=S.positionV1?.history||[];
    let to=null, reason=null, projected=null;
    if(['C','LF','CF','RF'].includes(from)&&defense-bat>=8&&arm>=(youth?43:55)&&c.vel>=(youth?140:145)&&c.ctl>=(youth?50:58)&&potential>=Math.max(youth?49:56,bat-3)&&!history.some(h=>h.choice==='accept'&&h.to==='P')){
      to='P';reason='arm';projected=pitch;
    }else if(['SS','CF'].includes(from)&&bat-defense>=8){
      to=from==='SS'?(S.throws==='R'&&arm>=55&&b.def>=45?'3B':'1B'):(arm>=55?'RF':'LF');
      projected=batOVR(b,to);reason='bat';
    }
    return to?{from,to,reason,bat,defense,arm,pitch,potential,projected:score(projected),year:S.year,week:S.week,clock:milClock()}:null;
  }
  function positionOfferTick(){
    if(!((S.week===3)||(amateur()&&S.week===41))||S.injury>0||militaryActive()||S.flags.faUnsigned||S.pending.some(e=>e.type!=='msg')||(amateur()&&S.hs.path))return false;
    const a=positionAdvice();if(!a)return false;
    const v=S.positionV1||(S.positionV1={version:1,lastCheck:-1,history:[]});
    const last=v.history[0];
    if(v.lastCheck===a.clock||v.history.length>=36||v.history.filter(h=>h.choice==='accept').length>=2||last&&a.clock-last.clock<(last.choice==='accept'?POSITION_ACCEPT_COOLDOWN:POSITION_COOLDOWN))return false;
    v.lastCheck=a.clock;
    if(faUnit('position|'+(S.look?.profileSeed||S.name)+'|'+a.year+'|'+a.week+'|'+a.from)>=POSITION_RATE)return false;
    S.pending.push({type:'positionOffer',data:a});return true;
  }
  function positionValidate(x){
    const offers=x.pending.filter(e=>e.type==='positionOffer');
    const v=x.positionV1;if(v===undefined)return !offers.length;
    const int=(n,a,b)=>Number.isInteger(n)&&n>=a&&n<=b;
    const now=(x.year-2027)*48+x.week;
    const valid=d=>d&&typeof d==='object'&&Object.hasOwn(FPOS,d.from)&&(['P','3B','1B','RF','LF'].includes(d.to))&&d.to!==d.from&&(['arm','bat'].includes(d.reason))&&(d.reason==='arm'?d.to==='P'&&['C','LF','CF','RF'].includes(d.from):d.from==='SS'?['3B','1B'].includes(d.to):d.from==='CF'&&['RF','LF'].includes(d.to))&&['bat','defense','arm','pitch','potential','projected'].every(k=>int(d[k],0,100))&&int(d.year,2027,x.year)&&int(d.week,0,47)&&[3,41].includes(d.week)&&d.clock===(d.year-2027)*48+d.week&&d.clock<=now;
    return v&&v.version===1&&int(v.lastCheck,-1,now)&&Array.isArray(v.history)&&v.history.length<=36&&v.history.every((d,i)=>valid(d)&&['accept','reject'].includes(d.choice)&&d.clock<=v.lastCheck&&(!i||d.clock<v.history[i-1].clock))&&v.history.filter(h=>h.choice==='accept').length<=2&&offers.length<=1&&offers.every(e=>valid(e.data)&&e.data.clock===v.lastCheck&&!v.history.some(h=>h.clock===e.data.clock));
  }
  function resolvePositionOffer(d,choice){
    const v=S.positionV1;
    if(!v||v.lastCheck!==d.clock||v.history.some(h=>h.clock===d.clock)||S.pos!=='B'||S.fpos!==d.from||S.phase==='RETIRED')return {title:'제안 종료',text:'현재 선수 상태가 바뀌어 전향 제안이 종료됐다.'};
    const accept=choice==='accept';
    v.history.unshift({...d,choice:accept?'accept':'reject'});
    if(!accept){addLog(positionName(d.from)+' 포지션 유지 · 전향 제안 거절');return {title:'기존 포지션 유지',text:'기존 포지션에서 계속 경쟁한다. 거절에 따른 능력치·신뢰도 불이익은 없다.'};}
    if(d.to==='P'){S.pos='P';S.fpos='RF';S.rot=0;}else S.fpos=d.to;
    const q=strategyState();q.prep=0;q.form=0;q.streak=0;q.last=null;q.strain=0;q.fit=0;
    S.recent=[];S.trust=clamp(S.trust-5,0,100);
    const label=positionName(d.from)+' → '+positionName(d.to), message=label+' 전향을 결정했다.';
    addLog(message);actualNews(S.name+', '+positionName(d.to)+' 전향 결정',message+' 새 역할에서 다시 경쟁한다.','game');memoryMoment('game',message,'position:'+d.clock);
    return {title:'새로운 도전',text:message+'\n기존 성적·계약·자산은 유지된다. 새 포지션의 훈련과 출전 경쟁이 적용되며, 감독 신뢰도 5 감소 및 최근 컨디션 평가 초기화가 발생한다.'};
  }
  function resolve(ev, choice) {
    const d = ev.data;
    switch (ev.type) {
      case 'positionOffer': return resolvePositionOffer(d,choice);
      case 'story': return resolveStory(d,choice);
      case 'militaryChoice': return militaryResolve(d,choice);
      case 'sponsorOffer': return resolveSponsor(d,choice);
      case 'extensionOffer': return resolveExtension(d,choice);
      case 'draftWait':
        if(choice==='talk'){S.mental=clamp(S.mental+3,0,100);addLog('감독과 이야기를 나누며 드래프트를 기다렸다.');}
        else if(choice==='focus'){S.mental=clamp(S.mental+1,0,100);addLog('결과를 예단하지 않고 평소 일정을 지켰다.');}
        else {S.mental=clamp(S.mental-2,0,100);addLog('예상 지명 기사와 소문을 계속 확인했다.');}
        return null;
      case 'draftReveal': {
        const r=d.result;const next=[10,30,60,90,110].find(v=>v>d.cursor)||110;
        if(choice==='skip'||(!r.undrafted&&r.pick<=next)||next===110) S.pending.unshift({type:'draft',data:r});
        else S.pending.unshift({type:'draftReveal',data:{cursor:next,result:r}});
        return null;
      }
      case 'path':
        if (choice === 'KBO') { S.hs.path = 'KBO'; beginDraftWatch(); addLog('KBO 신인 드래프트 참가를 선택했다.'); }
        else if (choice === 'UNI') { S.hs.path = 'UNI'; S.hs.uniPick = d.uni; addLog(`${UNIVS[d.uni].name} 진학을 결정했다.`); return { title: '대학 진학', text: `졸업 후 ${UNIVS[d.uni].name} 야구부에 입학한다.` }; }
        else {
          const off = d.offers[choice];
          S.hs.path = 'MLB'; S.team = off.team; S.money += off.bonus * USD;
          S.contract = { kind: 'milb', lg: 'MLB', salary: 35000 * USD };
          S.hs.draftDone = true;
          addLog(`${teamInfo(off.team).name}와 계약금 ${usd(off.bonus)}에 계약!`);
          memoryMoment('contract',S.log[0].t);
          S.fame = clamp(S.fame + 10, 0, 100);
          return { title: '마이너리그 계약 체결!', text: `${teamInfo(off.team).name}와 계약금 ${usd(off.bonus)} (약 ${won(off.bonus * USD)})에 사인했다!\n졸업 후 미국으로 건너갑니다.` };
        }
        return null;
      case 'draft':
        S.hs.draftDone = true; delete S.hs.draftWatch;
        if (d.undrafted) {
          S.mental = clamp(S.mental - 12, 0, 100);
          addLog('드래프트에서 이름이 불리지 않았다...');
          const stage = S.phase === 'HS' ? 'HS' : S.grade === 2 ? 'UNI2' : 'UNI4';
          // 지명은 못 받았어도 육성선수로 데려가려는 구단이 있을 수 있다
          const o = ovr() - Math.max(0,difficulty().competition);
          const shingo = stage !== 'UNI2' && o >= 42 && chance(clamp(0.25 + (o - 42) * 0.06 + (S.hs.scoutK || 0) * 0.004, 0.25, 0.9)) ? pick(KBO_TEAMS).id : null;
          S.pending.unshift({ type: 'undrafted', data: { stage, uni: stage === 'HS' ? uniOffer() : null, indy: pick(INDY_TEAMS).id, shingo } });
        } else {
          S.hs.drafted = true;
          if(S.phase==='UNI'&&S.grade>=4) S.flags.collegeGraduate=true;
          S.team = d.team; S.money += d.bonus; S.contract = { kind: 'annual', lg: 'KBO', salary: 33000000 };
          S.fame = clamp(S.fame + (d.round === 1 ? 10 : 4), 0, 100);
          addLog(`${teamInfo(d.team).name} ${d.round}라운드 ${d.inRound}순위 지명! 계약금 ${won(d.bonus)}`);
          memoryMoment('contract',S.log[0].t);
        }
        return null;
      case 'unidraft':
        if (choice === 'apply') { S.hs.path = 'KBO'; beginDraftWatch(); addLog('얼리 드래프트 참가를 신청했다.'); }
        else { S.hs.path = 'STAY'; addLog('4학년까지 다니기로 했다.'); }
        return null;
      case 'undrafted':
        if (choice === 'SHINGO') { S.hs.path = 'SHINGO'; S.hs.shingoTeam = d.shingo; addLog(`${teamInfo(d.shingo).name}와 육성선수 계약에 합의했다.`); return { title: '육성선수 계약', text: `${teamInfo(d.shingo).name}에서 육성선수로 데려가겠다고 했다.\n졸업하면 퓨처스(2군)에서 프로 생활을 시작한다. 정식 선수 등록은 실력으로 따내자.` }; }
        if (choice === 'UNI') { S.hs.path = 'UNI'; S.hs.uniPick = d.uni; addLog(`${UNIVS[d.uni].name} 진학을 결정했다.`); return { title: '대학 진학', text: `졸업 후 ${UNIVS[d.uni].name} 야구부에 입학한다. 4년 뒤를 노리자.` }; }
        if (choice === 'INDY') { S.hs.path = 'INDY'; S.hs.indyPick = d.indy; addLog(`${teamInfo(d.indy).name} 입단을 결정했다.`); return { title: '독립리그 행', text: `${S.phase === 'HS' ? '졸업' : '졸업'} 후 ${teamInfo(d.indy).name}에서 뛴다. 성적을 내서 프로의 문을 다시 두드리자.` }; }
        S.hs.path = 'STAY';
        return { title: '다시 도전', text: '아직 2학년이다. 4학년 드래프트에서 다시 도전하자.' };
      case 'tryout':
        if (choice === 'yes') { signShingo(d.team); return { title: '신고선수 계약!', text: `${teamInfo(d.team).name}와 신고선수(육성선수) 계약을 맺었다.\n퓨처스리그(2군)부터 시작한다. 드디어 프로다!` }; }
        S.mental = clamp(S.mental - 3, 0, 100);
        return null;
      case 'indyAsk':
        if (choice === 'retire') { retire(); return null; }
        return null;
      case 'indyEnd': retire(); return null;
      case 'nego': {
        let sal = d.offer, msg;
        if (choice === 'ask') {
          const p = clamp(0.45 + d.war * 0.06 + (S.flags.agent ? 0.2 : 0), 0.2, 0.92);
          if (chance(p)) { sal = Math.round(d.offer * 1.15 / 1e6) * 1e6; msg = `구단이 요구를 받아들였다! 연봉 ${won(sal)}`; }
          else { S.mental = clamp(S.mental - 5, 0, 100); msg = `인상 요구는 받아들여지지 않았다. 구단의 기존 제시액 ${won(sal)}에 합의했다.`; }
        } else msg = `${won(sal)}에 계약했다.`;
        S.contract.salary = sal;
        addLog(`${S.year} 연봉 ${won(sal)}`);
        actualNews(`${S.name}, 연봉 계약 완료`, `종전 ${won(d.prev)}에서 ${won(sal)}으로 확정됐다.` , "contract");
        return { title: '연봉 계약 완료', text: msg };
      }
      case 'faDeclare':
        if(choice==='declare') { if(S.phase==='KBO')faBegin();else S.pending.unshift({type:'fa',data:{offers:faOffers()}}); }
        else { if(S.contract.kind==='multi'){S.contract.kind='annual';S.contract.years=0;S.contract.optAmt=0;} actualNews(`${S.name}, FA 권리 행사 유보`, '원소속팀과 차기 시즌 계약을 논의할 예정이다.', 'contract'); }
        return null;
      case 'fa':
        if(d.marketV2)return faResolve(d,choice);
        // legacy FA event still accepts its saved terms.
      case 'posting':
        if (choice === 'stay' || choice === undefined || choice === null) {
          if (ev.type === 'posting') { S.flags.postYear = null; S.mental = clamp(S.mental - 3, 0, 100); return { title: '포스팅 철회', text: '메이저리그 제안을 모두 거절하고 팀에 남기로 했다.' }; }
          if(S.phase==='KBO'&&S.contract){const f=faState();if(!f.pay.length)f.pay.push({year:S.year,salary:S.contract.salary,option:0});}
          S.flags.faUnsigned=true; S.flags.faNext=S.stats.weeks+2; S.contract=null;
          actualNews(`${S.name}, FA 미계약 상태`, '제안을 수락하지 않아 계약이 확정되지 않았다. 이후 구단과 다시 협의할 수 있다.', 'contract');
          return {title:'FA 미계약',text:'계약 없이 개인 훈련을 이어간다. 2주 후 새 제안을 검토할 수 있다. 구단 급여와 공식 경기 출전은 중단된다.'};
        }
        S.flags.faUnsigned=false; delete S.flags.faNext;
        if(!d.offers?.[choice])return null;
        if(ev.type==='fa'&&S.phase==='KBO'){const f=faState();f.count++;f.baseService=S.service;if(!f.firstGrade)f.firstGrade='B';}
        const oldTeam=S.team;signFA(d.offers[choice]);storyStart('contract',oldTeam===S.team?'stay':'move');
        actualNews(`${S.name}, ${ev.type === "posting" ? "해외 진출" : "FA"} 계약 체결`, S.log[0].t, "contract");
        memoryMoment("contract", S.log[0].t);
        if (ev.type === 'posting') S.flags.postYear = null;
        return { title: ev.type === 'posting' ? '메이저리그 진출!' : 'FA 계약 체결!', text: S.log[0].t };
      case 'trade':
        if (choice === 'stay' || choice == null) { S.trust = clamp(S.trust + 6, 0, 100); return { title: '트레이드 요청 철회', text: '마지막 순간에 마음을 바꿨다. 감독님이 어깨를 툭 쳤다. (감독 신뢰 +6)' }; }
        doTrade(d.offers[choice].team);
        storyStart('contract','move');tradeApart();
        return { title: '트레이드 확정!', text: `${teamInfo(S.team).name} 유니폼을 입게 됐다.\n새 팀에서 다시 증명하자.` };
      case 'traded':
        if (choice === 'refuse') { S.trust = clamp(S.trust - 5, 0, 100); return { title: '거부권 행사', text: '계약서의 트레이드 거부권을 행사했다. 구단은 트레이드를 없던 일로 했다.' }; }
        doTrade(d.team);
        storyStart('contract','move');tradeApart();
        return { title: d.big ? '블록버스터 트레이드' : '트레이드 통보', text: `${teamInfo(S.team).name}(으)로 트레이드됐다. 짐을 싸야 한다.${d.big ? '\n이적 첫날부터 기자들이 숙소 앞에 몰려들었다.' : ''}` };
      case 'optout':
        if (choice === 'out') { if(S.phase==='KBO'&&!faEligibility().eligible)return {title:'FA 자격 미충족',text:'재취득 요건을 충족하지 않아 계약을 이어간다.'}; S.contract.optUsed = true; S.contract.years = 0; if(S.phase==='KBO'){faBegin();}else S.pending.unshift({ type: 'fa', data: { offers: faOffers() } }); return { title: '옵트아웃', text: `남은 ${d.left}년 계약을 포기하고 FA 시장에 나간다.` }; }
        S.contract.optUsed = true;
        return { title: '잔류', text: '옵트아웃하지 않고 남은 계약을 이어가기로 했다.' };
      case 'invest':
        if (choice === 'yes') {
          if (chance(0.45)) { S.money += d.amt; return { title: '투자 성공!', text: `투자금이 두 배가 되었다! +${won(d.amt)}` }; }
          if (chance(0.5)) { S.money -= d.amt * 0.5; return { title: '투자 손실', text: `절반을 잃었다... -${won(d.amt * 0.5)}` }; }
          S.money -= d.amt; S.mental = clamp(S.mental - 10, 0, 100); return { title: '투자 실패', text: `전액을 날렸다... -${won(d.amt)}` };
        }
        return null;
      case 'parents':
        if (choice === 'yes') { S.money -= d.amt; S.mental = clamp(S.mental + 15, 0, 100); return { title: '효도 완료', text: `부모님께 ${won(d.amt)}을 드렸다.\n어머니가 우셨다. 멘탈 +15` }; }
        return null;
      case 'retireAsk':
        if (choice === 'retire') { retire(); return null; }
        return null;
      case 'forcedRetire': retire(); return null;
      case 'wedding': {
        const h = HEROINES.find((x) => x.id === S.partner);
        const cost = Math.min(100000000, Math.max(20000000, S.money * 0.1));
        S.money -= cost; S.spouse = S.partner; S.engaged = false; S.mental = clamp(S.mental + 25, 0, 100); S.fame = clamp(S.fame + 5, 0, 100);
        addLog(`${h.name}와 결혼했다!`);
        return null;
      }
      case 'breakup': {
        const h = HEROINES.find((x) => x.id === d.hid);
        S.partner = null; S.engaged = false; S.mental = clamp(S.mental - 20, 0, 100);
        addLog(`${h.name}와 헤어졌다...`);
        return null;
      }
      case 'love': return resolveLove(d, choice);
      case 'obsess': return resolveObsess(d, choice);
      case 'herCall':
        if (choice === 'skip') { S.rel[d.hid].aff = clamp(S.rel[d.hid].aff - 3, 0, 100); return null; }
        return null;
      case 'obsStart': return null;
      case 'obsCrisis': {
        const h = HEROINES.find((x) => x.id === d.hid);
        S.fame = clamp(S.fame - 8, 0, 100); S.trust = clamp(S.trust - 6, 0, 100);
        if (choice === 'end') {
          delete S.obsess[d.hid]; S.flags['obEnd_' + d.hid] = S.stats.weeks;
          if (mainLove() === d.hid) endMain('집착'); else delete S.secret[d.hid];
          S.rel[d.hid].aff = 20; S.mental = clamp(S.mental - 15, 0, 100);
          return { title: '이별', text: `${h.name}와 끝내기로 했다. 마지막 메시지에는 답장하지 않았다.\n\n인기 -8 · 감독 신뢰 -6 · 멘탈 -15` };
        }
        S.obsess[d.hid] = 70; S.mental = clamp(S.mental - 10, 0, 100);
        return { title: '다시 한 번', text: `울고 있는 ${h.name}을(를) 끝내 밀어내지 못했다. "다시는 안 그럴게." 그 말을 믿어 보기로 했다.\n\n인기 -8 · 감독 신뢰 -6 · 멘탈 -10 · 집착 70` };
      }
      case 'choice': {
        const ev2 = choiceInfo(d.id);
        if (!ev2) return null;
        if (!Number.isFinite(S.flags['ch_'+ev2.id])) S.flags['ch_'+ev2.id]=S.stats.weeks;
        const o = ev2.opts[choice] || ev2.opts[0];
        let msg = o.msg, eff = applyFx(o.fx);
        storyStart(ev2.id,ev2.opts.indexOf(o));
        if (o.risk && chance(o.risk.p)) { msg += '\n\n' + o.risk.msg; eff = eff.concat(applyFx(o.risk.fx)); }
        return { title: ev2.title, text: msg + (eff.length ? '\n\n' + eff.join(' · ') : '') };
      }
      case 'allstar':
        S.fame = clamp(S.fame + 4, 0, 100);
        S.awards.push(`${S.year} ${league()} 올스타`);
        return null;
      default: return null;
    }
  }
  // v2.7.1: domestic fictional NPC roster, stable identity separate from club membership.
  const NPC_POS=['C','SS','2B','CF','3B','RF','LF','1B','DH'];
  const NPC_SLOT_POS=[...NPC_POS.slice(0,8),'SP','SP','SP','SP','CL','DH',...NPC_POS,'SP','SP','RP','RP','RP','RP','RP','CL','RP'];
  function npcRandom(key,min,max){return min+hashSeed(String(key))%(max-min+1);}
  function npcNewName(id){return KR_SURNAMES[npcRandom(id+'|s',0,39)]+KR_GIVEN_A[npcRandom(id+'|a',0,KR_GIVEN_A.length-1)]+KR_GIVEN_B[npcRandom(id+'|b',0,KR_GIVEN_B.length-1)];}
  function npcNew(L,team,slot,year,recruit=false,position=null){
    const id=recruit?'KBO-n'+(++L.nextId):team+'-'+slot;
    const pos=position||NPC_SLOT_POS[slot];const role=FPOS[pos]?'B':pos;
    const key=L.seed+'|'+id+'|'+year;return {id,team,originTeam:team,originSlot:recruit?null:slot,name:npcNewName(key),role,position:pos,age:npcRandom(key+'|age',recruit?19:20,recruit?23:34),skill:npcRandom(key+'|skill',recruit?45:slot<13?50:46,recruit?63:slot<13?75:70),joinYear:recruit?year:year-1,realName:null,realBirth:null,st:blankStats(),career:[],transfers:[]};
  }
  function npcBindLabels(L){bindRosterIdentities(L);}
  function bindRosterIdentities(L){
    const ro=RO||loadRoster(),key=p=>String(p).trim().toLowerCase().replace(/\s+/g,''), known=[...L.players,...(L.retired||[]),...(L.archive||[])].filter(n=>n.realName);
    const used=new Map();for(const n of known){const k=key(n.realName);used.set(k,[...(used.get(k)||[]),n]);}
    const isInitial=L.ecoV!==1;
    const compatible=(n,t)=>t==='B'?n.role==='B':n.role!=='B';
    const setPosition=(n,p)=>{if(p.pos){n.position=p.pos;n.role=Object.hasOwn(FPOS,p.pos)?'B':p.pos;}};
    const bind=(n,p)=>{n.realName=p.n;n.realBirth=Number.isInteger(p.by)?p.by:null;setPosition(n,p);if(isInitial&&n.realBirth){const age=L.year-n.realBirth;if(age>=16&&age<=50)n.age=age;}used.set(key(p.n),[...(used.get(key(p.n))||[]),n]);};
    // First update explicitly identified existing players without changing club, ID or career records.
    for(const group of Object.values(ro))for(const type of ['B','P'])for(const p of group[type]){
      if(!p.pos)continue;
      const matches=(used.get(key(p.n))||[]).filter(n=>p.by==null||n.realBirth==null||n.realBirth===p.by);
      if(matches.length===1&&L.players.includes(matches[0])&&compatible(matches[0],type))setPosition(matches[0],p);
    }
    for(const [team,group] of Object.entries(ro))for(const type of ['B','P']){
      const free=L.players.filter(n=>n.originTeam===team&&n.originSlot!=null&&!n.realName&&!n.transfers?.length&&compatible(n,type)).sort((a,b)=>a.originSlot-b.originSlot);
      const todo=group[type].filter(p=>!(used.get(key(p.n))||[]).some(n=>n.realBirth==null||p.by==null||n.realBirth===p.by));
      const remaining=[];
      // Reserve matching slots first. Explicit entries can use a compatible unused slot via reassignment.
      for(const p of todo){if(!p.pos){remaining.push(p);continue;}const index=free.findIndex(n=>n.position===p.pos);if(index<0){remaining.push(p);continue;}bind(free.splice(index,1)[0],p);}
      remaining.sort((a,b)=>Number(!!b.pos)-Number(!!a.pos));
      for(const p of remaining){if(!free.length)break;bind(free.shift(),p);}
    }
    npcCache=null;
  }
  function npcQuality(L,team){
    const a=L.players.filter(n=>n.team===team&&!n.military),top=(ns,k)=>ns.sort((x,y)=>y.skill-x.skill).slice(0,k);
    const bats=NPC_POS.map(pos=>top(a.filter(n=>n.position===pos),1)[0]?.skill||44);
    const p=top(a.filter(n=>n.role!=='B'),6).map(n=>n.skill);while(p.length<6)p.push(44);
    // Keep the old random team-strength baseline; add bounded changes in roster quality/depth.
    return (bats.reduce((v,x)=>v+x,0)+p.reduce((v,x)=>v+x,0))/15*.8+(a.reduce((v,n)=>v+n.skill,0)+Math.max(0,32-a.length)*44)/Math.max(32,a.length)*.2+(a.length-32)*.18;
  }
  // v2.7.2: deterministic offseason lifecycle. Monetary values are fictional estimates.
  function npcCareerInit(L,lg){
    if(L.ecoV===1)return;L.ecoV=1;L.archive=[];L.moves=[];L.sequence=0;
    for(const n of L.players){if(!n.deal){const years=Math.max(0,n.age-22);n.deal={salary:npcSalary(n,lg),until:L.year+Math.min(2,npcRandom(n.id+'|deal',0,2)),service:years,faCount:0,lastFA:0};}if(!n.older)n.older=[];while(n.career.length>8)n.older.push(npcPack(n.career.shift()));}
  }
  function npcSalary(n,lg){return lg==='MLB'?Math.round(Math.max(780000,(n.skill-48)*240000)*.0001)*10000:Math.round(Math.max(33000000,(n.skill-44)*18000000)*.000001)*1000000;}
  function npcPack(c){return [c.year,c.team,...Object.keys(blankStats()).map(k=>c.st[k]||0)];}
  function npcUnpack(a){return {year:a[0],team:a[1],st:Object.fromEntries(Object.keys(blankStats()).map((k,i)=>[k,a[i+2]]))};}
  function npcMoveLog(L,year,kind,n,from,to,extra={}){L.moves.push({year,kind,id:n.id,name:n.name,realName:n.realName||null,from,to,...extra});if(L.moves.length>300)L.moves.splice(0,L.moves.length-300);}
  function npcTransfer(L,n,to,year,kind){if(n.team===to)return;const from=n.team;n.transfers.push({year,faClass:year,week:S.stats.weeks,from,to,kind,statsAtMove:{...n.st}});n.team=to;npcMoveLog(L,year,kind,n,from,to);}
  function npcArchive(L,n,year,reason){
    if(n.transfers.some(t=>!t.kind||t.kind==='comp')){L.retired.push({...n,retiredYear:year,reason});}
    else L.archive.push({id:n.id,name:n.name,realName:n.realName,realBirth:n.realBirth,team:n.team,position:n.position,age:n.age,skill:n.skill,retiredYear:year,reason,...(n.duty?{duty:n.duty}:{}),...(n.nationality?{nationality:n.nationality}:{}),seasons:n.older.concat(n.career.map(npcPack)),transfers:n.transfers.map(t=>({year:t.year,from:t.from,to:t.to,kind:t.kind||'comp'}))});
    npcMoveLog(L,year,'retire',n,n.team,null,{reason});
  }
  function npcBrand(n,year=S.year){const since=n.transfers?.at(-1)?.year||n.joinYear||year,tenure=Math.max(0,year-since);return {since,tenure,label:tenure>=10&&n.skill>=70?'구단의 상징':tenure>=5&&n.skill>=65?'프랜차이즈 스타':''};}
  function npcOffseason(L,lg,next){
    const clubs=lg==='KBO'?KBO_TEAMS:MLB_TEAMS,target=lg==='KBO'?320:390,limit=lg==='KBO'?32:13,keep=[],vac=[];
    for(const n of L.players){
      const played=n.st.PA||n.st.OUTS||n.st.G||n.st.PG;
      if(played){
        let prior=blankStats();
        const add=(team,tot)=>{const st=Object.fromEntries(Object.keys(prior).map(k=>[k,Math.max(0,(tot[k]||0)-(prior[k]||0))]));if(Object.values(st).some(Boolean))n.career.push({year:L.year,team,st});prior=tot;};
        for(const t of n.transfers.filter(t=>t.year===L.year))add(t.from,t.statsAtMove);
        add(n.team,n.st);
        if(n.st.PA>=200||n.st.OUTS>=120||n.st.PG>=35)n.deal.service++;
      }
      while(n.career.length>8)n.older.push(npcPack(n.career.shift()));
      const duty=npcDuty(n,lg);
      if(dutyOverlap(duty,L.year)>=24)n.deal.until++;
      n.st=blankStats();n.age++;
      const key=L.seed+'|'+n.id+'|'+next;
      const injury=n.age>=30&&npcRandom(key+'|inj',1,100)<=Math.min(22,(n.age-29)*2);
      n.skill=clamp(n.skill+(n.age<28?npcRandom(key,0,3):n.age>33?-npcRandom(key,1,4):npcRandom(key,-1,1))-(injury?2:0),35,92);
      const risk=n.age>=42?100:n.age>=35?Math.max(2,(n.age-34)*7+(60-n.skill)*2+(injury?15:0)):n.age>=27&&n.skill<48&&!played?18:0;
      if(!n.military&&n.duty?.status!=='sports'&&npcRandom(key+'|ret',1,100)<=risk){npcArchive(L,n,next,injury?'부상 및 기량 저하':n.age>=35?'현역 은퇴':'전력 외 방출 후 은퇴');vac.push({team:n.team,pos:n.position});}else keep.push(n);
    }
    L.players=keep;
    npcMilitaryProgress(L,lg,next,0);
    // FA and trades are processed as one offseason transaction before draft replenishment.
    const counts=()=>Object.fromEntries(clubs.map(t=>[t.id,L.players.filter(n=>n.team===t.id).length]));
    const depth=(team,pos)=>L.players.filter(n=>n.team===team&&n.position===pos&&!n.military).reduce((m,n)=>Math.max(m,n.skill),44);
    const market=L.players.filter(n=>!n.military&&n.deal.until<next&&n.deal.service>=(lg==='KBO'?8:6)&&(!n.deal.faCount||n.deal.service-n.deal.lastFA>=(lg==='KBO'?4:1))).sort((a,b)=>b.skill-a.skill||a.id.localeCompare(b.id));
    const moved=new Set(L.players.filter(n=>n.transfers.some(t=>t.faClass===next&&(!t.kind||['comp','npc-comp','fa'].includes(t.kind)))).map(n=>n.id));
    for(const n of market){
      if(moved.has(n.id))continue;
      const origin=n.team,key=n.id+'|'+next,ct=counts();
      const other=clubs.filter(t=>t.id!==origin&&ct[t.id]<limit+3&&ct[origin]>limit-4).sort((a,b)=>depth(a.id,n.position)-depth(b.id,n.position)||a.id.localeCompare(b.id))[0];
      const salary=npcSalary(n,lg),grade=n.deal.firstGrade==='C'||n.age>=35||n.deal.faCount>=2?'C':n.deal.faCount===1?'B':n.deal.salary>=500000000?'A':n.deal.salary>=200000000?'B':'C';let dest=origin;
      if(other&&npcRandom(key+'|fa',1,100)<=(npcBrand(n,next).label?18:32)&&depth(other.id,n.position)<n.skill+5)dest=other.id;
      if(dest!==origin){
        // KBO grade/compensation are approximations based on fictional salary, age and prior FA count.
        if(lg==='KBO'){
          const comp=faComp(grade,Math.max(33000000,n.deal.salary),true);
          const pool=L.players.filter(p=>p.team===dest&&!moved.has(p.id)&&p.joinYear<next&&!p.military&&!p.foreign).sort((a,b)=>(b.skill+Math.max(0,29-b.age)*.55)-(a.skill+Math.max(0,29-a.age)*.55)||a.id.localeCompare(b.id));
          const protectedIds=pool.slice(0,comp.protect).map(p=>p.id),candidate=comp.players&&pool.length>comp.protect?pool.slice(comp.protect).sort((a,b)=>(b.skill+Math.max(0,30-b.age)*1.4)-(a.skill+Math.max(0,30-a.age)*1.4))[0]:null;
          const selected=candidate&&candidate.skill>=48&&npcRandom(key+'|comp',1,100)<=65?candidate:null;
          npcTransfer(L,n,dest,next,'fa');moved.add(n.id);
          if(selected){npcTransfer(L,selected,origin,next,'npc-comp');moved.add(selected.id);}
          npcMoveLog(L,next,'fa-compensation',n,origin,dest,{grade,cash:selected?comp.cash:comp.cashOnly,protectedIds,selectedId:selected?.id||null});
        }else{npcTransfer(L,n,dest,next,'fa');moved.add(n.id);}
      }else npcMoveLog(L,next,'renew',n,origin,origin);
      n.deal={salary,until:next+Math.max(0,Math.min(3,37-n.age,npcRandom(key+'|years',0,3))),service:n.deal.service,faCount:n.deal.faCount+1,lastFA:n.deal.service,firstGrade:n.deal.firstGrade||grade};
    }
    for(const n of L.players)if(!n.military&&n.deal.until<next){n.deal.salary=npcSalary(n,lg);n.deal.until=next;if(lg==='KBO'&&n.deal.faCount===0&&n.deal.service>=3&&n.deal.service<8&&n.skill>=65&&n.age<=32&&npcBrand(n,next).tenure>=3&&npcRandom(n.id+'|'+next+'|extend',1,100)<=35){n.deal.until=next+3;npcMoveLog(L,next,'extend',n,n.team,n.team);}}
    // A few paired, position-complementary trades; both identities remain canonical.
    const order=clubs.slice().sort((a,b)=>npcRandom(a.id+'|'+next,0,10000)-npcRandom(b.id+'|'+next,0,10000));
    for(let i=0;i<Math.min(4,order.length-1);i+=2){const a=order[i].id,b=order[i+1].id;
      const ca=L.players.filter(n=>n.team===a&&!n.military&&!moved.has(n.id)&&n.age<34&&n.skill>=48).sort((x,y)=>x.skill-y.skill),cb=L.players.filter(n=>n.team===b&&!n.military&&!moved.has(n.id)&&n.age<34&&n.skill>=48).sort((x,y)=>x.skill-y.skill);
      const x=ca.find(n=>depth(b,n.position)<depth(a,n.position)),y=x&&cb.find(n=>n.position!==x.position&&Math.abs(n.skill-x.skill)<=5&&depth(a,n.position)<depth(b,n.position));
      if(x&&y){npcTransfer(L,x,b,next,'trade');npcTransfer(L,y,a,next,'trade');moved.add(x.id);moved.add(y.id);}
    }
    // Draft order uses prior-season standings when available, otherwise roster need.
    const draftOrder=clubs.slice().sort((a,b)=>(S.phase==='KBO'&&lg==='KBO'?(S.teams?.[a.id]?.w||0)-(S.teams?.[b.id]?.w||0):0)||a.id.localeCompare(b.id));
    let ct=counts();while(L.players.length<target){const t=draftOrder.slice().sort((a,b)=>ct[a.id]-ct[b.id])[0],team=t.id;
      const v=vac.findIndex(x=>x.team===team),pos=v>=0?vac.splice(v,1)[0].pos:(lg==='KBO'?NPC_SLOT_POS: NPC_SLOT_POS.slice(0,13)).slice().sort((a,b)=>depth(team,a)-depth(team,b))[0];
      const n=lg==='KBO'?npcNew(L,team,null,next,true,pos):npcMlbNew(L,team,next,pos);n.deal={salary:lg==='KBO'?33000000:780000,until:next,service:0,faCount:0,lastFA:0};n.older=[];if(lg==='KBO'||n.nationality==='KR')n.duty=milBlank();L.players.push(n);ct[team]++;npcMoveLog(L,next,'draft',n,null,team);
    }
    L.year=next;L.through=null;npcCache=null;
  }
  function npcMlbNew(L,team,year,pos){const id='MLB-n'+(++L.nextId),key=L.seed+'|'+id,kr=npcRandom(key+'|nationality',1,100)===1;return {id,team,originTeam:team,originSlot:null,name:kr?npcNewName(key):enName(),...(kr?{nationality:'KR',duty:milBlank()}:{}),role:FPOS[pos]?'B':pos,position:pos,age:npcRandom(key+'|age',19,23),skill:npcRandom(key+'|skill',45,63),joinYear:year,realName:null,realBirth:null,st:blankStats(),career:[],transfers:[]};}
  function npcBindMlbLabels(L){bindRosterIdentities(L);}
  function npcMlb(){const life=careerLife();life.leagues=life.leagues||{};let L=life.leagues.MLB;
    if(!L){L={year:S.year,through:null,players:MLB_TEAMS.flatMap(t=>Array.from({length:13},(_,i)=>({id:t.id+'-'+i,team:t.id,name:enName(),role:i<8?'B':i<12?'SP':'CL',age:ri(20,34),skill:ri(50,75),st:blankStats(),career:[]})))};life.leagues.MLB=L;}
    if(L.rosterV1!==1){L.rosterV1=1;L.seed=hashSeed(S.name+'|MLB|'+S.num);L.nextId=0;L.retired=[];for(const n of L.players){const slot=Number(n.id.split('-').pop());n.originTeam=n.team;n.originSlot=slot;n.position=NPC_SLOT_POS[slot]||(n.role==='B'?'DH':n.role);n.joinYear=Math.max(2026,L.year-1);n.transfers=[];n.realName=null;n.realBirth=null;}npcBindMlbLabels(L);}
    npcCareerInit(L,'MLB');while(L.year<S.year)npcOffseason(L,'MLB',L.year+1);return L;
  }
  function npcWorld(lg='KBO'){const L=lg==='MLB'?npcMlb():npcKbo();return {year:L.year,players:L.players.length,serving:L.players.filter(n=>n.military).length,sports:L.players.filter(n=>n.duty?.status==='sports').length,retired:L.archive.length+L.retired.length,moves:L.moves.slice().reverse()};}
  function npcRetiredList(lg='KBO'){const L=lg==='MLB'?npcMlb():npcKbo();return L.archive.concat(L.retired.map(n=>({...n,seasons:(n.older||[]).concat(n.career.map(npcPack))}))).slice().sort((a,b)=>b.retiredYear-a.retiredYear||b.skill-a.skill).map(n=>({...n,name:npcSnapshotName(n),tot:n.seasons.reduce((t,c)=>{const st=npcUnpack(c).st;for(const k of Object.keys(t))t[k]+=st[k];return t;},blankStats())}));}
  function npcKbo(){
    const life=careerLife();life.leagues=life.leagues||{};let L=life.leagues.KBO;
    if(!L){L={year:S.year,through:null,players:[]};life.leagues.KBO=L;}
    if(L.rosterV1!==1){
      L.nextId=0;L.retired=[];L.seed=Number.isInteger(S.look?.profileSeed)&&S.look.profileSeed>0&&S.look.profileSeed<=2147483648?S.look.profileSeed:hashSeed(`${S.name}|${S.num}|${S.school}`);
      for(const n of L.players){const slot=Number(n.id.split('-').pop());n.originTeam=n.team;n.originSlot=slot;n.position=NPC_SLOT_POS[slot]||(n.role==='B'?'DH':n.role);n.joinYear=Math.max(2026,L.year-1);n.realName=null;n.realBirth=null;n.transfers=[];}
      const existing=new Set(L.players.map(n=>n.id));for(const t of KBO_TEAMS){for(let i=0;i<32;i++)if(!existing.has(t.id+'-'+i))L.players.push(npcNew(L,t.id,i,L.year));}
      L.rosterV1=1;npcBindLabels(L);L.baseline=Object.fromEntries(KBO_TEAMS.map(t=>[t.id,npcQuality(L,t.id)]));
    }
    npcCareerInit(L,'KBO');
    if(L.milV!==1){for(const n of L.players)npcDuty(n,'KBO');L.milV=1;}
    while(L.year<S.year)npcOffseason(L,'KBO',L.year+1);
    return L;
  }
  let npcCache=null;
  function npcDerived(L){if(npcCache?.L!==L||npcCache.year!==L.year){const teams=Object.fromEntries(KBO_TEAMS.map(t=>[t.id,[]]));for(const n of L.players)teams[n.team].push(n);for(const a of Object.values(teams))a.sort((x,y)=>y.skill-x.skill||x.id.localeCompare(y.id));npcCache={L,year:L.year,teams,power:Object.fromEntries(KBO_TEAMS.map(t=>[t.id,npcQuality(L,t.id)])),depth:{},active:null};}return npcCache;}
  function npcDepth(team,pos){
    const L=npcKbo(),c=npcDerived(L),key=team+'|'+pos;if(c.depth[key])return c.depth[key];const rows=(c.teams[team]||[]).filter(n=>!n.military&&(pos==='rotation'?n.role==='SP':n.position===pos));
    const index=pos==='rotation'?Math.min(3,Math.max(0,rows.length-1)):0;
    const n=rows[index],backup=rows[index+1];
    return c.depth[key]={player:n||null,depth:n?Math.round((n.skill*.8+(backup?.skill||44)*.2)*10)/10:44,count:rows.length};
  }
  function npcPower(id){const L=npcKbo(),base=S.teams?.[id]?.str||60;return clamp(base+clamp((npcDerived(L).power[id]-L.baseline[id])*.65,-6,6),45,76);}
  function npcRoster(id){const mlb=MLB_TEAMS.some(t=>t.id===id),L=mlb?npcMlb():npcKbo();return (mlb?L.players.filter(n=>n.team===id).sort((a,b)=>b.skill-a.skill):npcDerived(L).teams[id]||[]).map(n=>({...n,name:npcDisplayName(n)}));}
  function npcSnapshot(n){return {id:n.id,name:n.name,realName:n.realName,realBirth:n.realBirth,position:n.position,age:n.age,skill:n.skill};}
  function npcSnapshotName(n){return nameMode('players')==='real'&&n.realName?n.realName:n.name;}
  function npcProtection(offTeam,m,comp){
    if(!comp.players)return {protected:[],available:[],excluded:[],candidate:null,value:0};
    const L=npcKbo(),faClass=m.year+1,all=npcDerived(L).teams[offTeam]||[];
    const excluded=all.filter(n=>n.transfers.some(t=>t.faClass===faClass&&(!t.kind||['comp','npc-comp','fa'].includes(t.kind)))||n.military===true||n.foreign===true||n.faClass===faClass||(S.year>=faClass&&S.week>=4&&n.joinYear===S.year));
    const blocked=new Set(excluded.map(n=>n.id));
    const rank=n=>n.skill+Math.max(0,29-n.age)*.55+(n.role==='SP'?1:0);
    const eligible=all.filter(n=>!blocked.has(n.id)).sort((a,b)=>rank(b)-rank(a)||a.id.localeCompare(b.id));
    const protectedRows=eligible.slice(0,comp.protect),available=eligible.slice(comp.protect);
    // Approximate multi-year player surplus, not the player's salary or an actual appraisal.
    const value=n=>Math.max(0,n.skill-43)*45000000+Math.max(0,30-n.age)*90000000+(n.age<=24?300000000:0)+Math.max(0,n.skill-npcDepth(m.origin,n.role==='SP'?'rotation':n.position).depth)*20000000;
    const candidate=available.slice().sort((a,b)=>value(b)-value(a)||a.id.localeCompare(b.id))[0]||null;
    return {protected:protectedRows,available,excluded,candidate,value:candidate?value(candidate):0};
  }
  function npcCompensate(off,m,comp){
    const plan=npcProtection(off.team,m,comp),selected=plan.protected.length===comp.protect&&plan.candidate&&plan.value>comp.cashOnly-comp.cash?plan.candidate:null;
    const result={method:selected?'player':comp.cashOnly?'cash':'none',protected:plan.protected.map(npcSnapshot),available:plan.available.map(npcSnapshot),excluded:plan.excluded.map(npcSnapshot),selected:selected?npcSnapshot(selected):null,protectCount:comp.protect,faClass:m.year+1,week:S.stats.weeks,salary:m.profile.salary,cash:selected?comp.cash:comp.cashOnly};
    if(selected){
      // One canonical player object: no copy in the new club, no deletion of career or current stats.
      selected.transfers.push({year:S.year,faClass:m.year+1,week:S.stats.weeks,from:off.team,to:m.origin,statsAtMove:{...selected.st}});
      selected.team=m.origin;npcCache=null;npcMoveLog(npcKbo(),S.year,'comp',selected,off.team,m.origin);
      actualNews(`${npcDisplayName(selected)}, FA 보상선수로 이적`,`${teamInfo(off.team).name}에서 ${teamInfo(m.origin).name}으로 이동했다. 기존 개인 성적과 커리어 기록은 유지된다.`,'contract');
    }
    return result;
  }
  function npcCompHistory(){return (S.faV2?.history||[]).filter(h=>h.compensation?.protectCount||h.compensation?.method==='cash').slice().reverse();}
  function npcActiveKbo(L){
    const c=npcDerived(L);if(!c.active)c.active=KBO_TEAMS.flatMap(t=>{const a=c.teams[t.id].filter(n=>!n.military),top=(rows,k)=>rows.slice(0,k);return NPC_POS.flatMap(pos=>top(a.filter(n=>n.position===pos),1)).concat(top(a.filter(n=>n.role==='SP'),4),top(a.filter(n=>n.role==='CL'),1));});return c.active;
  }
  function npcLeague(lg=league()) {
    return lg==='MLB'?npcMlb():npcKbo();
  }
  function npcTick(W) {
    if(amateur()||S.phase==='INDY'||S.phase==='RETIRED'||W.exh||W.postMode||!inRegular())return;
    const L=npcLeague();
    const c=seasonCfg(), until=S.week;
    const start=L.through===null?c.reg[0]:L.through+1;
    const participants=league()==='KBO'?npcActiveKbo(L):L.players.filter(n=>!n.military);
    for(let wk=start;wk<=until;wk++) for(const n of participants){
      if(n.duty&&["army","sangmu"].includes(n.duty.kind)&&n.duty.start<=milClock(S.year,wk)&&milClock(S.year,wk)<n.duty.end)continue;
      const t=n.st; if(n.role==='B') { for(let g=0;g<6;g++){if(chance(.07))continue;t.G++;for(let pa=0;pa<4;pa++)tallyBat(t,batPA(genericBat(n.skill),league()==='MLB'?66:60));}}
      else {const starts=n.role==='SP'?1:ri(1,3);for(let g=0;g<starts;g++){t.PG++;if(n.role==='SP')t.GS++;let outs=n.role==='SP'?ri(12,22):3, k=0, h=0, bb=0, er=0; for(let i=0;i<outs;i++){if(chance(clamp(.25+(n.skill-60)*.003,.12,.4)))k++;if(chance(.23))h++;if(chance(.07))bb++;}er=Math.max(0,Math.round((h+bb)*rnd(.15,.55)));t.OUTS+=outs;t.PSO+=k;t.PH+=h;t.PBB+=bb;t.ER+=er;if(n.role==='SP'&&outs>=15&&chance(clamp(.45+(n.skill-60)*.01-er*.04,.1,.8)))t.W++;else if(n.role==='SP'&&er>=3&&chance(.5))t.L++;if(n.role==='CL'&&er===0&&chance(.5))t.SV++;}}
    }
    L.through=until;
  }
  function npcLeaders(){const L=careerLife().leagues?.[league()];if(!L||L.year!==S.year)return [];return L.players.filter(n=>n.role==='B').slice().sort((a,b)=>b.st.HR-a.st.HR).slice(0,5).map(n=>({...n,name:npcDisplayName(n)}));}
  function npcDisplayName(n){return nameMode('players')==='real'&&n.realName?n.realName:n.name;}
  function actualRanks(tg){const L=careerLife().leagues?.[league()];if(!L||L.year!==S.year||L.through===null)return null;const t=S.st, B=L.players.filter(n=>n.role==='B').map(n=>n.st),P=L.players.filter(n=>n.role!=='B').map(n=>n.st);const rank=(pool,f,ok=()=>true)=>1+pool.filter(x=>ok(x)&&f(x)>f(t)).length;const out={games:tg};if(t.AB){out.avgQ=t.PA>=tg*3.1;out.avg=out.avgQ?rank(B,x=>x.H/Math.max(1,x.AB),x=>x.PA>=tg*3.1):null;out.hr=t.HR?rank(B,x=>x.HR):null;}if(t.OUTS){out.eraQ=t.OUTS>=tg*3;out.era=out.eraQ?rank(P,x=>-x.ER*27/Math.max(1,x.OUTS),x=>x.OUTS>=tg*3):null;out.w=t.W?rank(P,x=>x.W):null;out.sv=t.SV?rank(P,x=>x.SV):null;out.so=t.PSO?rank(P,x=>x.PSO):null;}return out;}
  const HOME_REGIONS={LG:['서울'],OB:['서울'],KW:['서울'],SSG:['인천'],KT:['경기','강원'],SS:['대구','경북'],HH:['대전','충남','충북'],LT:['부산','울산'],HT:['광주','전남','전북'],NC:['경남']};
  function brandState(){if(!S.brandV1)S.brandV1={adEarned:0,adOfferYear:0,extensionYear:0,sponsor:null,extension:null,extensions:[],honors:[]};return S.brandV1;}
  function rowTeamId(c){if(c.teamId)return c.teamId;return [NAME_GROUPS[0].fiction,REAL_KBO_TEAMS,NAME_GROUPS[1].fiction,REAL_MLB_TEAMS].flat().find(t=>t.name===c.team||t.id===c.team)?.id||null;}
  function brandInfo(){const b=brandState(),region=SCHOOLS[S.school]?.region||'',pro=['KBO','MLB','RETIRED'].includes(S.phase),kbo=KBO_TEAMS.some(t=>t.id===S.team),home=kbo&&(HOME_REGIONS[S.team]||[]).includes(region);
    const rows=S.career.filter(c=>rowTeamId(c)===S.team&&['KBO','MLB'].includes(c.lg)&&(c.majorSt?(c.majorSt.PA>=100||c.majorSt.OUTS>=90):['1군','메이저리그'].includes(c.level)));
    const seasons=new Set(rows.map(c=>c.year)).size,clubWar=rows.reduce((a,c)=>a+(c.war||0),0),regional=pro&&home&&S.fame>=45&&(seasons>=2||S.lastWar>=1.5),franchise=pro&&seasons>=5&&clubWar>=15&&S.fame>=65,legend=franchise&&seasons>=10&&clubWar>=40&&S.fame>=85,superstar=pro&&S.fame>=90&&(S.lastWar>=3.5||S.career.filter(c=>['KBO','MLB'].includes(c.lg)&&c.war>=4).length>=3);
    const tier=legend?'구단의 상징':franchise?'프랜차이즈 스타':regional?'지역 연고 스타':superstar?'리그의 슈퍼스타':home&&pro?'지역 연고 선수':S.fame>=60&&pro?'인기 선수':'성장 중';
    const sponsor=b.sponsor&&S.year>=b.sponsor.start&&S.year<=b.sponsor.end&&(b.sponsor.tier!=='지역'||b.sponsor.team===S.team)?b.sponsor:null;
    return {tier,region,home,seasons,clubWar:+clubWar.toFixed(1),regional,franchise,legend,superstar,sponsor,adEarned:b.adEarned,extension:b.extension,extensions:b.extensions,honors:b.honors,mult:1+(regional?.35:0)+(franchise?.55:0)+(legend?.25:0)+(superstar?.25:0)};
  }
  function canAdvertise(){const a=brandInfo();return !militaryActive()&&!S.flags.faUnsigned&&['KBO','MLB'].includes(S.phase)&&(S.fame>90||a.regional||a.franchise||a.superstar||!!a.sponsor);}
  function adBase(){return Math.round(Math.pow(S.fame,1.6)*200000*(S.phase==='MLB'?2:1)*(hasStaff('pr')?1.3:1)*brandInfo().mult*(S.snsV1?.active?clamp(1+(S.snsV1.approval-60)*.002,.88,1.08):1)/1e4)*1e4;}
  function brandTick(){const b=brandState();if(b.extension&&(S.phase!=='KBO'||S.team!==b.extension.team||S.contract?.kind!=='annual'||S.flags.faUnsigned))b.extension=null;if(!['KBO','MLB'].includes(S.phase)||militaryActive()||S.flags.faUnsigned)return;const a=brandInfo();
    if(b.extension&&b.extension.round===1&&b.extension.next<=S.stats.weeks&&!S.pending.some(e=>e.type==='extensionOffer')){if(S.team===b.extension.team&&S.contract?.kind==='annual'&&!faEligibility().eligible)S.pending.push({type:'extensionOffer',data:{...b.extension}});else b.extension=null;}
    const week=S.phase==='KBO'?40:44;if(S.week!==week)return;
    if(a.franchise&&!b.honors.includes(S.team+' 주장')){b.honors.push(S.team+' 주장');actualNews(`${S.name}, 구단의 리더로 인정`, '장기 활약과 팬들의 지지를 바탕으로 주장에 선임됐다.','award');}
    if(!a.sponsor&&b.adOfferYear!==S.year&&S.flags.adYear!==S.year&&(a.regional||a.franchise||a.superstar||S.fame>90)){
      b.adOfferYear=S.year;const tier=S.phase==='MLB'?'글로벌':a.franchise||a.superstar||!a.regional?'전국':'지역';const amount=Math.max(20000000,Math.round(adBase()*(tier==='지역'?1.1:tier==='전국'?1.15:1.25)/1000000)*1000000);const d={tier,name:tier==='지역'?'지역 자동차 딜러':tier==='전국'?'국내 스포츠 브랜드':'글로벌 스포츠 브랜드',amount,start:S.year,end:S.year+(tier==='지역'?0:1),team:S.team};S.pending.push({type:'sponsorOffer',data:d});
    }
    if(S.phase==='KBO'&&S.contract?.kind==='annual'&&!faEligibility().eligible&&faState().count===0&&S.age<=33&&S.service>=3&&S.year-b.extensionYear>=2&&(a.franchise||a.regional||S.lastWar>=3)&&a.seasons>=3&&S.lastWar>=2){
      b.extensionYear=S.year;const years=clamp(Math.round(3+Math.max(0,S.lastWar-2)*.45+(a.franchise?1:0)),3,6),salary=Math.max(33000000,S.contract.salary,Math.round((80000000+Math.max(0,S.lastWar)*90000000)*(a.franchise?1.15:1)/1000000)*1000000),total=Math.round(salary*years*1.25/1000000)*1000000,bonus=Math.round(total*.2/1000000)*1000000;
      b.extension={team:S.team,year:S.year,years,total,bonus,optAmt:Math.round(salary*.18/1000000)*1000000,optWar:2.5,round:0,next:S.stats.weeks};S.pending.push({type:'extensionOffer',data:{...b.extension}});
    }
  }
  function resolveSponsor(d,choice){const b=brandState();if(choice!=='accept'||d.team!==S.team||d.start!==S.year||S.flags.adYear===S.year)return {title:'광고 제안 보류',text:'야구에 집중하기로 했다. 기존 광고 촬영 기회는 유지된다.'};b.sponsor={...d};addLog(`${d.name} 광고 계약 · 연 ${won(d.amount)}`);return {title:'광고 계약 체결',text:`${d.name} · ${d.end-d.start+1}년. 매년 광고 촬영 행동을 선택하면 ${won(d.amount)}을 받는다. 비시즌 촬영을 권장한다.`};}
  function resolveExtension(d,choice){const b=brandState(),o=b.extension;if(!o||S.team!==o.team||d.round!==o.round||d.year!==o.year||S.contract?.kind!=='annual'||faEligibility().eligible){b.extension=null;return {title:'제안 만료',text:'계약 상태가 바뀌어 제안이 종료됐다.'};}
    if(choice==='counter'&&o.round===0){const increment=faUnit(S.name+'|'+S.year+'|extend')<.65?.10:.03;const total=Math.round(o.total*(1+increment)/1000000)*1000000;b.extension={...o,total,bonus:Math.round(total*.2/1000000)*1000000,round:1,next:S.stats.weeks+1};return {title:'비FA 역제안 전달',text:'구단이 계약 조건을 다시 검토한다. 다음 주 회신이 도착하면 자동 진행도 멈춘다.'};}
    if(choice!=='accept'){b.extension=null;return {title:'비FA 계약 거절',text:'기존 연봉 계약을 유지하고 추후 FA 시장을 노리기로 했다.'};}
    S.money+=o.bonus;S.contract={kind:'multi',lg:'KBO',salary:(o.total-o.bonus)/o.years,years:o.years,yearsTotal:o.years,total:o.total,bonus:o.bonus,optAmt:o.optAmt,optWar:o.optWar,preFA:true,post:false,ntc:false,optout:0};b.extensions.push({...o});b.extension=null;const text=`${teamInfo(S.team).name}와 ${o.years}년 최대 ${won(o.total+o.optAmt*o.years)} 비FA 계약. 기존 FA 인정 연차와 FA 행사 횟수는 그대로 유지된다.`;addLog(text);actualNews(`${S.name}, 비FA 다년계약 체결`,text,'contract');memoryMoment('contract',text);storyStart('contract','stay');return {title:'비FA 장기계약 체결!',text};
  }
  // SMART LIFE 4.0: per-career, optional extension; core save keys are unchanged.
  const PHONE_FUNDS={saving:{name:'시즌 저축',desc:'가상 연 3% 저축 계좌 · 즉시 인출'},equity:{name:'다이아몬드 인덱스',desc:'가상 주식형 펀드 · 매주 평가액 변동, 원금 손실 가능'}};
  function phoneBlank(){return {version:1,snsSeen:0,newsSeen:-1,chatSeen:{},chats:{},plans:[],funds:{saving:{value:0,cost:0},equity:{value:0,cost:0}},lastTick:S.stats.weeks,transactions:[]};}
  function phoneState(){return S.phoneV1||phoneBlank();}
  function phoneValidate(x){
    if(!Object.hasOwn(x,'phoneV1'))return true;
    const p=x.phoneV1, obj=v=>v&&typeof v==='object'&&!Array.isArray(v),i=(v,a,b)=>Number.isSafeInteger(v)&&v>=a&&v<=b,m=v=>i(v,0,1e15),ids=HEROINES.map(h=>h.id), text=v=>typeof v==='string'&&v.length>0&&v.length<=500&&!/[<>]/.test(v);
    if(!obj(p)||p.version!==1||!i(p.snsSeen,0,(x.snsV1?.nextId||1)-1)||!i(p.newsSeen,-1,x.stats.weeks)||!i(p.lastTick,0,x.stats.weeks)||!obj(p.chatSeen)||!obj(p.chats)||!obj(p.funds)||Object.keys(p.funds).length!==2)return false;
    if(!Object.entries(p.chatSeen).every(([k,v])=>ids.includes(k)&&i(v,0,x.stats.weeks)))return false;
    if(!Object.entries(p.chats).every(([k,v])=>ids.includes(k)&&Array.isArray(v)&&v.length<=120&&v.every(a=>obj(a)&&i(a.week,0,x.stats.weeks)&&(a.date===undefined||typeof a.date==='string'&&a.date.length<=60)&&['her','me'].includes(a.side)&&text(a.text))))return false;
    if(p.plans!==undefined&&(!Array.isArray(p.plans)||p.plans.length>25||new Set(p.plans.map(v=>v?.week)).size!==p.plans.length||!p.plans.every(v=>obj(v)&&i(v.week,0,x.stats.weeks+24)&&typeof v.text==='string'&&v.text.trim().length>0&&v.text.length<=60&&!/[<>]/.test(v.text))))return false;
    if(!Object.keys(PHONE_FUNDS).every(k=>obj(p.funds[k])&&m(p.funds[k].value)&&m(p.funds[k].cost)&&(p.funds[k].value>0||p.funds[k].cost===0)))return false;
    return Array.isArray(p.transactions)&&p.transactions.length<=30&&p.transactions.every(t=>obj(t)&&i(t.week,0,x.stats.weeks)&&Object.hasOwn(PHONE_FUNDS,t.fund)&&['deposit','withdraw','retire'].includes(t.action)&&m(t.amount)&&t.amount>0);
  }
  function phoneCommit(fn){
    const was=S.phoneV1,cash=S.money;S.phoneV1=JSON.parse(JSON.stringify(phoneState()));
    try{const r=fn(S.phoneV1);if(r.ok&&save())return r;if(!was)delete S.phoneV1;else S.phoneV1=was;S.money=cash;return r.ok?{ok:false,error:'저장 실패 · 변경을 취소했습니다.'}:r;}
    catch(e){if(!was)delete S.phoneV1;else S.phoneV1=was;S.money=cash;return {ok:false,error:'스마트폰 처리 오류'};}
  }
  function talkGreeting(id){
    const close=relStage(S.rel[id].aff,id)>=4;
    const w=S.weekReportsV1?.[0]?.report?.week;
    const pair=(a,b)=>close?b:a;
    const pool=S.injury?[pair('몸 상태는 좀 괜찮아요?','몸 상태는 좀 괜찮아?'),pair('회복에만 집중해도 괜찮아요.','회복에만 집중해도 괜찮아.'),pair('필요하면 얘기해 주세요.','필요하면 얘기해 줘.')]:w&&(w.HR||w.W||w.SV)?[pair('최근 경기 인상적이었어요!','최근 경기 인상적이었어!'),pair('경기 끝나고 기분이 어때요?','경기 끝나고 기분 어때?'),pair('오늘 수고 많았어요.','오늘 수고 많았어.')]:[pair('오늘 잠깐 이야기할 시간 있어요?','오늘 잠깐 얘기할 시간 있어?'),pair('이번 주는 어땠어요?','이번 주는 어땠어?'),pair('문득 안부가 궁금했어요.','문득 네 안부 궁금했어.'),pair('요즘 어떤 일이 있었어요?','요즘 어떤 일이 있었어?'),pair('오늘은 조금 여유가 생겼어요.','오늘은 조금 여유가 생겼어.'),pair('하루 잘 보내고 있어요?','하루 잘 보내고 있어?'),pair('시간 될 때 답장해 주세요.','시간 될 때 답장해 줘.')];
    const msg=pool[(hashSeed(id)+S.stats.weeks)%pool.length];
    return msg;
  }
  function phoneInvitation(){
    if(S.phase==='HS'||S.phase==='RETIRED')return null;
    const people=HEROINES.filter(h=>S.rel[h.id]&&!S.rel[h.id].ended&&canContact(h.id));
    const h=people.find(h=>h.id===mainLove())||people.sort((a,b)=>S.rel[b.id].aff-S.rel[a.id].aff)[0];if(!h)return null;
    const msg=talkGreeting(h.id);
    return {id:h.id,name:h.name,text:msg};
  }
  function phoneInfo(){
    const p=phoneState(),s=snsInfo(),invite=phoneInvitation(),report=S.weekReportsV1?.[0]?.report;
    const sns=s.posts.filter(a=>a.id>p.snsSeen).reduce((n,a)=>n+a.comments.length,0);
    const news=p.newsSeen<S.stats.weeks?(report?.reportNews?.length||0)+(report?.reportNotices?.length||0):0;
    const chat=invite&&p.chatSeen[invite.id]!==S.stats.weeks?1:0;
    const plans=(p.plans||[]).filter(v=>v.week>=S.stats.weeks),calendar=plans.filter(v=>v.week===S.stats.weeks).length;
    return {sns,news,chat,calendar,total:sns+news+chat+calendar,invite,chats:p.chats,plans,funds:p.funds,transactions:p.transactions,invested:p.funds.saving.value+p.funds.equity.value};
  }
  function phoneRead(app,id){
    const p=phoneState();if(app==='sns'&&p.snsSeen===snsState().nextId-1||app==='news'&&p.newsSeen===S.stats.weeks||app==='chat'&&p.chatSeen[id]===S.stats.weeks)return {ok:true};
    if(!['sns','news','chat'].includes(app)||app==='chat'&&!HEROINES.some(h=>h.id===id&&S.rel[id]))return {ok:false,error:'알림 오류'};
    return phoneCommit(v=>{if(app==='sns')v.snsSeen=snsState().nextId-1;if(app==='news')v.newsSeen=S.stats.weeks;if(app==='chat')v.chatSeen[id]=S.stats.weeks;return {ok:true};});
  }
  function phoneLog(id,rows){
    if(!HEROINES.some(h=>h.id===id)||!S.rel[id]||!Array.isArray(rows)||!rows.length)return {ok:false,error:'대화 오류'};
    if(rows.length>24||!rows.every(a=>['her','me'].includes(a.side)&&typeof a.text==='string'&&a.text.length>0&&a.text.length<=500&&!/[<>]/.test(a.text)))return {ok:false,error:'대화 오류'};
    return phoneCommit(p=>{p.chats[id]=(p.chats[id]||[]).concat(rows.map(a=>({week:S.stats.weeks,date:dateStr(),side:a.side,text:a.text}))).slice(-120);p.chatSeen[id]=S.stats.weeks;return {ok:true};});
  }
  function phoneSchedule(week,text){
    if(!Number.isSafeInteger(week)||week<S.stats.weeks||week>S.stats.weeks+24||typeof text!=='string'||text.length>60||/[<>]/.test(text)||S.phase==='RETIRED')return {ok:false,error:'앞으로 24주 이내의 일정, 60자 이하 메모를 입력하세요.'};
    return phoneCommit(p=>{p.plans=(p.plans||[]).filter(v=>v.week>=S.stats.weeks&&v.week!==week);if(text.trim())p.plans.push({week,text:text.trim()});p.plans.sort((a,b)=>a.week-b.week);return {ok:true};});
  }
  function phoneInvest(fund,action,amount){
    if(!S||S.phase==='HS'||S.phase==='RETIRED'||S.pending.length||S.wk)return {ok:false,error:'현역 성인 선수만 이용할 수 있으며 진행 중인 이벤트를 먼저 확인해야 합니다.'};
    if(!Object.hasOwn(PHONE_FUNDS,fund)||!['deposit','withdraw'].includes(action)||!Number.isSafeInteger(amount)||amount<=0||amount>1e15)return {ok:false,error:'올바른 금액을 입력해 주세요.'};
    return phoneCommit(p=>{
      const f=p.funds[fund];if(action==='deposit'){if(amount<100000||amount>1e12||amount>S.money||f.value+amount>1e15||f.cost+amount>1e15)return {ok:false,error:'10만원 이상, 보유 현금과 거래 한도 이내로 입력해 주세요.'};S.money-=amount;f.value+=amount;f.cost+=amount;}
      else {if(amount>f.value)return {ok:false,error:'평가금액을 초과했습니다.'};f.cost=amount===f.value?0:Math.round(f.cost*(f.value-amount)/f.value);f.value-=amount;S.money+=amount;}
      p.transactions=[{week:S.stats.weeks,fund,action,amount},...p.transactions].slice(0,30);return {ok:true};
    });
  }
  function phoneTick(){
    const p=S.phoneV1;if(!p||p.lastTick>=S.stats.weeks)return;
    for(let w=p.lastTick+1;w<=S.stats.weeks;w++){
      for(const k of Object.keys(PHONE_FUNDS)){const f=p.funds[k];if(!f.value)continue;const rate=k==='saving'?Math.pow(1.03,1/48)-1:.001+(faUnit('smart-life|market|'+w)-.5)*.09;f.value=clamp(Math.round(f.value*(1+rate)),1,1e15);}
    }
    p.lastTick=S.stats.weeks;
  }
  function phoneRetire(){
    if(!S.phoneV1)return;phoneTick();const p=S.phoneV1;
    for(const k of Object.keys(PHONE_FUNDS)){const f=p.funds[k];if(f.value){S.money+=f.value;p.transactions=[{week:S.stats.weeks,fund:k,action:'retire',amount:f.value},...p.transactions].slice(0,30);f.value=0;f.cost=0;}}
  }

  // CLUBHOUSE: optional, career-local, deterministic fan simulation; no external service.
  const SNS_KINDS={daily:'일상',game:'경기 소감',contract:'계약 발표',transfer:'이적 발표',family:'가족·연애',asset:'집·자동차',career:'커리어 소식'};
  const SNS_REPLIES={thanks:'응원에 감사한다',explain:'차분하게 입장을 설명한다',ignore:'댓글에 대응하지 않는다',pushback:'강하게 반박한다'};
  const SNS_IMAGES=['school','draft','debut','homer','win','game','injury','comeback','award','trophy','contract','rival','national','family','retire'];
  const snsUnit=k=>hashSeed(String(k))/2147483648;
  function snsState(){return S.snsV1||{version:1,active:false,followers:0,approval:60,posts:[],used:[],lastPost:-1,lastReply:-1,nextId:1,lastTick:-1};}
  function snsBase(){return Math.round(45+Math.pow(clamp(S.fame,0,100),2.2)*3+(S.level==='MLB'?12000:S.level==='KBO1'?1200:0));}
  function snsInfo(){const s=snsState();return {...s,followers:s.active?s.followers:snsBase(),canPost:s.lastPost!==S.stats.weeks,canReply:s.lastReply!==S.stats.weeks,hasPending:!!S.pending.length};}
  function snsCommit(fn){const before={sns:S.snsV1,story:S.storyV1?JSON.parse(JSON.stringify(S.storyV1)):undefined,mental:S.mental,fame:S.fame,trust:S.trust};S.snsV1=JSON.parse(JSON.stringify(snsState()));let r;try{r=fn(S.snsV1);if(!r.ok||!save()){S.snsV1=before.sns;if(before.story===undefined)delete S.storyV1;else S.storyV1=before.story;S.mental=before.mental;S.fame=before.fame;S.trust=before.trust;return r.ok?{ok:false,error:'저장 실패 · SNS 변경을 취소했습니다.'}:r;}return r;}catch(e){S.snsV1=before.sns;if(before.story===undefined)delete S.storyV1;else S.storyV1=before.story;S.mental=before.mental;S.fame=before.fame;S.trust=before.trust;return {ok:false,error:'SNS 처리 오류'};}}
  function snsSources(){const s=snsState(),out=[],seen=new Set();const add=(kind,label,text,img,key)=>{const id='e'+hashSeed(key);if(seen.has(id)||s.used.includes(id))return;seen.add(id);out.push({id,kind,label,text,img});};
    const w=S.weekReportsV1?.[0]?.report;
    if(w?.week&&(w.week.PA||w.week.PG)){const a=w.week;let stat=[];if(a.PA)stat.push(`${a.AB}타수 ${a.H}안타${a.HR?' · '+a.HR+'홈런':''}`);if(a.PG)stat.push(`${fmtIp(a.OUTS)}이닝 · 탈삼진 ${a.PSO}`);add('game','최근 경기 소감',`${w.title} · ${stat.join(' / ')}. 응원해 주셔서 감사합니다. 더 좋은 모습 보여드리겠습니다.`,'game','week:'+S.weekReportsV1[0].seq);}
    for(const n of (S.news||[])){if(n.kind!=='contract'||!n.h?.startsWith(S.name+',')||!/계약 체결|연봉 계약 완료/.test(n.h))continue;const kind=/FA 이적|해외 진출/.test(n.h)?'transfer':'contract';add(kind,n.h,`${n.h.slice(S.name.length+2)}. 보내주신 응원에 감사드립니다. 앞으로도 최선을 다하겠습니다.`,'contract','contract:'+n.d);}
    for(const a of (S.lifeV2?.album||[]).slice(0,25)){if(!SNS_IMAGES.includes(a.kind))continue;if(a.kind==='contract'&&a.text==='새로운 구단으로 이적')continue;const kind=a.kind==='contract'?(/이적|새로운 구단|트레이드/.test(a.text)?'transfer':'contract'):a.kind==='family'?'family':'career';add(kind,`${a.date} · ${a.text.slice(0,65)}`,`${a.text.replace(/[<>]/g,'').slice(0,180)}. 함께해 주신 분들께 감사드립니다.`,a.kind,a.kind==='contract'?'contract:'+a.date:a.kind==='family'&&S.spouse?'family:married:'+S.spouse:'album:'+a.date+':'+a.kind+':'+a.text);}
    if(S.spouse||S.partner)add('family',S.spouse?'결혼 생활 근황':'연애 공개','소중한 사람과 함께하는 시간입니다. 따뜻하게 지켜봐 주세요.','family','family:'+(S.spouse?'married:':'dating:')+(S.spouse||S.partner));
    if(S.house&&S.house!=='home'){const h=HOUSES.find(a=>a.id===S.house);if(h)add('asset','새 집 근황',`${h.name}에서 새로운 일상을 시작합니다. 응원해 주셔서 감사합니다.`,null,'house:'+h.id);}
    if(S.car){const c=CARS.find(a=>a.id===S.car);if(c)add('asset','자동차 근황',`${c.name}와 함께하는 일상. 안전운전하겠습니다!`,null,'car:'+c.id);}
    return out.slice(0,35);
  }
  function snsForm(){const reports=S.weekReportsV1||[];let pa=0,ab=0,h=0,outs=0,er=0;for(const r of reports.slice(0,3)){const a=r.report?.week;if(a){pa+=a.PA;ab+=a.AB;h+=a.H;outs+=a.OUTS;er+=a.ER;}}let scores=[];if(pa>=12&&ab>0)scores.push(clamp((h/ab-.27)*2,-.3,.3));if(outs>=15)scores.push(clamp((4-er*27/outs)*.045,-.3,.3));return scores.length?scores.reduce((a,b)=>a+b,0)/scores.length:0;}
  function snsPost(source,text,withImage=false){if(!S||S.pending.length)return {ok:false,error:'먼저 진행 중인 이벤트를 확인해 주세요.'};text=typeof text==='string'?text.trim():'';if(!text||text.length>280||/[<>]/.test(text))return {ok:false,error:'게시물은 1~280자, 꺾쇠 문자 없이 작성해 주세요.'};const src=source==='daily'?{id:null,kind:'daily',img:null}:snsSources().find(a=>a.id===source);if(!src)return {ok:false,error:'이미 게시했거나 확인할 수 없는 소식입니다.'};if(snsState().lastPost===S.stats.weeks)return {ok:false,error:'게시물은 주당 한 번만 올릴 수 있습니다.'};return snsCommit(s=>{if(!s.active){s.active=true;s.followers=snsBase();}const diff={story:.10,normal:0,realism:-.09,hardcore:-.18}[S.settings.careerDifficulty]||0;const form=snsForm(),context={daily:-.02,game:0,contract:.04,transfer:-.12,family:.09,asset:-.06,career:.10}[src.kind];const key=[S.look.profileSeed,S.stats.weeks,s.nextId,src.kind].join('|');const positive=clamp(.64+(s.approval-60)*.004+form+context+diff+(snsUnit(key)-.5)*.10,.15,.94);const negative=clamp(1-positive-.12,.03,.78);const reach=Math.max(8,Math.round(s.followers*(.12+snsUnit(key+'reach')*.18)*(src.kind==='transfer'?1.8:1)));const likes=Math.round(reach*(.20+positive*.36));const count=Math.max(3,Math.round(reach*(.018+negative*.035)));const critic=Math.min(count,Math.max(0,Math.round(count*negative)));const comments=[];
    const pos={daily:['훈련도 일상도 응원합니다!','좋은 하루 보내세요.'],game:['오늘도 끝까지 응원했어요.','다음 경기 기대합니다!'],contract:['계약 축하합니다! 좋은 활약 기대할게요.','열심히 뛴 만큼 대우받았으면 좋겠어요.'],transfer:['새 팀에서도 잘해 주세요.','어디에서 뛰든 응원하겠습니다.'],family:['행복한 일만 가득하세요.','소중한 일상도 응원합니다.'],asset:['열심히 일한 만큼 즐기세요.','안전하고 행복한 생활 되세요.'],career:['여기까지 온 과정이 멋집니다.','앞으로의 커리어도 기대합니다.']}[src.kind];
    const neg={daily:['최근 성적부터 신경 썼으면.','SNS보다 훈련에 집중해 주세요.'],game:['기대만큼은 아니네요. 다음에는 달라지길.','응원하는 만큼 결과도 보여줬으면.'],contract:['계약 규모만큼 성적을 보여줘야죠.','기대에 못 미치면 비판받을 각오도 해야죠.'],transfer:['그동안 응원했는데 떠난다니 서운하네요.','결국 조건 좋은 팀으로 간 건가요?'],family:['사생활 공개는 조금 신중했으면 해요.','시즌 중에는 야구에 집중했으면.'],asset:['이런 자랑보다 성적이 먼저 아닌가요?','팬들 생각도 조금 해 주세요.'],career:['아직 결과로 증명해야 할 게 많아요.','지금에 만족하지 말고 더 노력하세요.']}[src.kind];
    pos.push('꾸준히 응원하겠습니다.','올해도 다치지 말고 시즌 마무리해요!','팬으로서 앞으로가 더 기대됩니다.','항상 힘내세요!');neg.push('말보다 결과로 증명해 주세요.','기대했던 만큼 실망스럽습니다.','팬들 마음은 좀 생각했으면.','이번에도 또 말뿐인가요?');
    const samples=Math.min(6,count);let nbad=Math.min(samples-1,Math.round(samples*negative));if(critic>0)nbad=Math.max(1,nbad);nbad=Math.min(critic,nbad);for(let i=0;i<samples;i++){const bad=i<nbad;const pool=bad?neg:pos;comments.push({user:(bad?'stand_':'diamond_')+String(100+Math.floor(snsUnit(key+'user'+i)*900)),text:pool[(i+Math.floor(snsUnit(key+(bad?'negative':'positive'))*pool.length))%pool.length],negative:bad,likes:Math.max(0,Math.round(likes*(.008+snsUnit(key+'like'+i)*.035)))});}
    comments.sort((a,b)=>b.likes-a.likes);const delta=Math.round((positive-.55)*7);s.approval=clamp(s.approval+delta,0,100);const gain=Math.round(reach*(.012+positive*.055)-(src.kind==='transfer'?reach*.025:0));s.followers=clamp(s.followers+gain,0,5000000);if(S.phase!=='RETIRED')S.mental=clamp(S.mental+(negative>.4?-2:positive>.75?1:0),0,100);if(positive>.72&&S.phase!=='RETIRED')S.fame=clamp(S.fame+1,0,100);const p={id:s.nextId++,week:S.stats.weeks,date:dateStr(),kind:src.kind,source:src.id,text,image:withImage?src.img:null,likes,count,critic,comments,response:null};s.posts.unshift(p);s.posts=s.posts.slice(0,100);if(src.id)s.used.push(src.id);s.lastPost=S.stats.weeks;return {ok:true,post:p};});}
  function snsRespond(id,reply){const p=snsState().posts.find(a=>a.id===id);if(!p||p.response||!p.critic||!Object.hasOwn(SNS_REPLIES,reply))return {ok:false,error:'이미 대응했거나 대응할 댓글이 없습니다.'};if(S.pending.length)return {ok:false,error:'먼저 진행 중인 이벤트를 확인해 주세요.'};if(snsState().lastReply===S.stats.weeks)return {ok:false,error:'댓글 대응은 주 1회만 가능합니다.'};return snsCommit(s=>{const q=s.posts.find(a=>a.id===id);s.lastReply=S.stats.weeks;const effects={thanks:[3,-1,1,0],explain:[2,0,1,0],ignore:[0,2,0,0],pushback:[-5,-2,-2,1]}[reply];s.approval=clamp(s.approval+effects[0],0,100);if(S.phase!=='RETIRED')S.mental=clamp(S.mental+effects[1],0,100);if(S.phase!=='RETIRED'){S.trust=clamp(S.trust+(effects[2]<0||q.critic/q.count>=.25?effects[2]:0),0,100);S.fame=clamp(S.fame+effects[3],0,100);}q.response=reply;storyStart('sns',reply);return {ok:true,text:`팬 호감도 ${effects[0]>=0?'+':''}${effects[0]} · 멘탈 ${effects[1]>=0?'+':''}${effects[1]}`};});}
  function snsTick(){const s=S.snsV1;if(!s?.active||s.lastTick===S.stats.weeks)return;s.lastTick=S.stats.weeks;const goal=snsBase()*(.65+s.approval/150);s.followers=clamp(Math.round(s.followers+(goal-s.followers)*.025),0,5000000);}

  function careerLife() {
    if (!S.lifeV2) S.lifeV2 = { album: [], keys: {}, rival: { name: krName(), age: 16, strength: 48, seasons: [], team: null }, national: [], traits: [], clutch: 0, clutchWins: 0, prev: null };
    return S.lifeV2;
  }
  function memoryMoment(kind, text, key) {
    const L = careerLife(); if (key && L.keys[key]) return;
    if (key) L.keys[key] = true;
    L.album.unshift({ kind, text, date: dateStr(), age: S.age });
    L.album = L.album.slice(0, 120);
  }
  function actualNews(h,b,kind) {
    S.news = [{h,b,m:MEDIA[0],d:dateStr(),kind}].concat(S.news || []).slice(0,40);
  }
  function chapter() { return amateur() ? '꿈의 시작' : S.age < 24 ? '프로의 벽' : S.age < 30 ? '전성기를 향해' : S.age < 35 ? '커리어의 정점' : '마지막 불꽃'; }
  function careerTick(rep) {
    const L=careerLife(), old=L.prev || {}, top=S.level==='KBO1'||S.level==='MLB';
    if (S.phase==='HS') memoryMoment('school','야구부에서 시작한 꿈','school');
    if (!amateur() && S.team) memoryMoment('draft','프로 구단 소속 선수가 되었다','pro');
    if (top && rep.week && (rep.week.PA || rep.week.PG) && !S.wk.exh) memoryMoment('debut','최상위 리그 출장','debut:'+S.phase);
    if (top && rep.week && rep.week.HR && !S.wk.exh) memoryMoment('homer','최상위 리그 홈런 기록','hr:'+S.phase);
    if (top && rep.week && rep.week.W && !S.wk.exh) memoryMoment('win','최상위 리그 승리투수 기록','win:'+S.phase);
    if (S.injury>0 && !old.injury) memoryMoment('injury',`부상으로 ${S.injury}주 재활 예정`);
    if (old.injury>0 && !S.injury) memoryMoment('comeback','재활을 마치고 복귀');
    if (S.spouse && !old.spouse) memoryMoment('family','결혼과 새로운 인생');
    if (old.team && S.team && old.team!==S.team) memoryMoment('contract','새로운 구단으로 이적');
    for (const t of S.trophies) memoryMoment('trophy',t,'t:'+t);
    for (const t of S.awards) if (/MVP|사이영|골든/.test(t)) memoryMoment('award',t,'a:'+t);
    const R=L.rival;
    if (R.year!==S.year) {
      if (R.year!=null) R.seasons.push({year:R.year, strength:R.strength, team:R.team});
      R.year=S.year; R.age=S.age; R.strength=Math.round(clamp(R.strength+(S.age<28?ri(1,5):S.age>34?-ri(1,4):ri(-1,2)),35,95));
      if (!amateur() && !R.team) R.team=pick(KBO_TEAMS.filter(t=>t.id!==S.team)).id;
      else if (R.team && S.age>=26 && S.age<37 && chance(.12)) R.team=pick(KBO_TEAMS).id;
    }
    if (rep.games.some(g=>g.key && g.win) && R.team && S.wk && S.wk.games.some(g=>g.key && g.opp.id===R.team)) memoryMoment('rival',`${R.name}의 소속팀과 중요 경기에서 승리`);
    if (L.clutch>=5 && L.clutchWins/L.clutch>=.6 && !L.traits.includes('승부사')) {L.traits.push('승부사');memoryMoment('award','승부사 특성 획득','clutch');}
    L.prev={injury:S.injury,spouse:S.spouse,team:S.team};
  }
  function archiveCareer() {
    try {const a=JSON.parse(localStorage.getItem('baseballLife.archive.v2')||'[]'); a.unshift({name:S.name,age:S.age,year:S.year,tot:careerTotals(),album:careerLife().album});localStorage.setItem('baseballLife.archive.v2',JSON.stringify(a.slice(0,15)));}catch(e){}
  }
  function archives(){try{return JSON.parse(localStorage.getItem('baseballLife.archive.v2')||'[]');}catch(e){return [];}}
  // Career endings are descriptive, not a new Hall of Fame or gameplay reward.
  const ENDINGS = Object.freeze([
    ['era','시대를 지배한 선수','기록과 전성기 모두에서 역사에 남을 만한 발자취를 남겼다.','award',m=>m.hof&&m.war>=90],
    ['pioneer','메이저리그 개척자','낯선 무대에서 오랜 시간 자신의 자리를 지켜냈다.','debut',m=>m.mlb>=8&&m.mlbWar>=30],
    ['franchise','영원한 프랜차이즈','한 구단에 오랜 시간을 바치며 팬들의 기억에 남았다.','retire',m=>m.clubYears>=10&&m.clubWar>=40&&m.fame>=85],
    ['champion','우승 청부사','여러 번의 정상 등극을 경험한 커리어였다.','trophy',m=>m.titles>=3&&m.war>=20],
    ['twoWay','두 개의 재능','타석과 마운드에서 모두 의미 있는 기록을 쌓았다.','game',m=>m.pa>=1500&&m.outs>=900&&m.war>=20],
    ['national','태극마크의 자부심','국제대회에서 나라를 대표하며 메달을 목에 걸었다.','national',m=>m.medals>=2],
    ['hall','전설의 이름','명예의 전당에 이름을 올리며 선수 생활의 결실을 맺었다.','award',m=>m.hof],
    ['power','담장을 넘긴 시대','수많은 홈런으로 자신만의 기록을 남겼다.','homer',m=>m.hr>=300],
    ['ace','마운드의 지배자','오랜 시간 팀의 승리를 책임졌다.','win',m=>m.wins>=150],
    ['closer','마지막 아웃카운트','경기 마지막 순간을 지켜낸 기록이 남았다.','win',m=>m.saves>=200],
    ['comeback','다시 일어선 선수','반복된 부상과 복귀 속에서도 값진 성적을 남겼다.','comeback',m=>m.injuries>=4&&m.comebacks>=1&&m.war>=20],
    ['mentor','다음 세대의 영웅','후배와 모교를 위해 시간을 내며 자신의 경험을 전했다.','school',m=>m.mentor>=2],
    ['family','야구보다 소중한 것','가족과 함께 보내기로 한 시간들이 커리어의 일부가 되었다.','family',m=>m.family&&m.familyStory&&m.aff>=75],
    ['community','지역에 남긴 약속','지역사회와 팬들을 향한 약속을 행동으로 이어갔다.','family',m=>m.community&&m.fame>=50],
    ['fan','팬들의 마음속 선수','오랜 소통을 통해 경기장 밖에서도 신뢰를 쌓았다.','game',m=>m.posts>=5&&m.approval>=85&&m.fanStory],
    ['controversy','빛과 그림자','높은 관심만큼 논쟁도 많았던 선수 생활이었다.','rival',m=>m.posts>=5&&m.approval<=35&&m.fame>=60],
    ['wealth','야구가 만든 새로운 삶','선수 생활을 통해 상당한 경제적 기반을 마련했다.','contract',m=>m.money>=10000000000],
    ['journey','떠돌이의 야구 지도','여러 유니폼을 입으며 새로운 환경에 적응해 왔다.','contract',m=>m.teams>=4&&m.seasons>=8],
    ['veteran','끝까지 그라운드에','오랜 세월 프로 무대에서 자신의 자리를 지켰다.','retire',m=>m.seasons>=15],
    ['late','늦게 피어난 꽃','서른 이후에 가장 빛나는 시즌을 맞이했다.','award',m=>m.peakAge>=30&&m.peakWar>=3&&m.war>=10],
    ['soldier','다시 입은 유니폼','군 복무를 마친 뒤 프로 무대의 기록을 이어갔다.','comeback',m=>m.served&&m.seasons>=5&&m.war>=5&&m.returned],
    ['unfulfilled','이루지 못한 꿈','높은 가능성을 품었지만 기대했던 기록을 모두 펼치지는 못했다.','retire',m=>m.pot>=80&&m.war<10],
    ['minor','꿈을 좇은 시간','최상위 리그에서 자리를 잡기까지의 도전 자체가 소중한 기록이다.','school',m=>m.seasons===0],
    ['steady','나만의 야구 인생','화려한 수식어가 없어도 그라운드에 남긴 시간은 누구의 것도 아닌 자신의 이야기다.','retire',()=>true]
  ]);
  const ENDING_ACHIEVEMENTS=Object.freeze([
    ['hof','명예의 전당',m=>m.hof],['war65','통산 WAR 65',m=>m.war>=65],['war30','통산 WAR 30',m=>m.war>=30],['peak','WAR 5 시즌',m=>m.peakWar>=5],['hr300','300홈런',m=>m.hr>=300],['hits2000','2,000안타',m=>m.hits>=2000],['wins100','100승',m=>m.wins>=100],['sv100','100세이브',m=>m.saves>=100],['k1500','1,500탈삼진',m=>m.ks>=1500],['champ','프로 우승',m=>m.titles>=1],['national','국제대회 메달',m=>m.medals>=1],['mlb','MLB 출장',m=>m.mlb>=1],['long','15시즌 생존',m=>m.seasons>=15],['club','한 구단 10시즌',m=>m.clubYears>=10],['comeback','부상 복귀 기록',m=>m.comebacks>=1],['service','군 복무 완료',m=>m.served],['family','가족과 함께',m=>m.family&&m.aff>=75],['mentor','후배를 위한 선택',m=>m.mentor>=1],['community','지역사회에 기여',m=>m.community],['stories','인연 5종 완결',m=>m.completed>=5],['fan','팬 호감도 85',m=>m.posts>0&&m.approval>=85],['sns','CLUBHOUSE 10개 게시물',m=>m.posts>=10],['money','현금 100억원',m=>m.money>=10000000000],['hardcore','하드코어 10시즌',m=>m.difficulty==='hardcore'&&m.seasons>=10]
  ]);
  function endingMetrics(){
    const rows=S.career.filter(c=>['KBO','MLB'].includes(c.lg)), top=rows.filter(c=>c.majorSt?(c.majorSt.PA>0||c.majorSt.PG>0):['1군','메이저리그'].includes(c.level)), t=careerTotals(), L=S.lifeV2||{}, a=S.storyV1?.arcs||[], sns=S.snsV1, completed=k=>a.some(x=>x.key===k&&x.status==='complete'&&x.steps[1]?.choice===0), clubs=new Map();
    for(const c of top){const key=rowTeamId(c)||c.team;if(!clubs.has(key))clubs.set(key,{years:new Set(),war:0});const v=clubs.get(key);v.years.add(c.year);v.war+=c.war||0;}
    const best=[...clubs.values()].sort((a,b)=>b.years.size-a.years.size||b.war-a.war)[0], peak=top.slice().sort((a,b)=>(b.war||0)-(a.war||0)||a.year-b.year)[0];
    return {difficulty:S.settings.careerDifficulty||'normal',hof:!!S.hof,war:t.war,seasons:new Set(top.map(c=>c.year)).size,mlb:new Set(top.filter(c=>c.lg==='MLB').map(c=>c.year)).size,mlbWar:top.filter(c=>c.lg==='MLB').reduce((v,c)=>v+(c.war||0),0),clubYears:best?.years.size||0,clubWar:best?.war||0,teams:clubs.size,fame:S.fame,titles:S.trophies.filter(v=>/한국시리즈 우승|월드시리즈 우승/.test(v)).length,medals:(L.national||[]).filter(n=>n.rank>=1&&n.rank<=3||n.rank==null&&/금메달|은메달|동메달/.test(n.result||'')).length,pa:t.PA,outs:t.OUTS,hr:t.HR,hits:t.H,wins:t.W,saves:t.SV,ks:t.PSO,injuries:S.injCount,comebacks:(L.album||[]).filter(v=>v.kind==='comeback'&&/재활|부상/.test(v.text)).length,mentor:['roots','junior','teammate'].filter(completed).length,family:!!S.spouse,familyStory:completed('family'),aff:S.spouse?S.rel[S.spouse]?.aff||0:0,community:completed('community'),fanStory:completed('fan')||completed('media'),posts:sns?.active?sns.nextId-1:0,approval:sns?.active?sns.approval:60,followers:sns?.active?sns.followers:0,completed:a.filter(x=>x.status==='complete').length,money:S.money,peakAge:peak?16+peak.year-2027:0,peakWar:peak?.war||0,pot:S.pot,served:S.militaryV1?.status==='done'&&['army','sangmu','sports'].includes(S.militaryV1.kind),returned:(L.album||[]).some(v=>v.kind==='comeback'&&/군 복무/.test(v.text))&&top.some(c=>c.year>2027+Math.floor((S.militaryV1?.end||0)/48))};
  }
  function classifyEnding(m){return {id:ENDINGS.find(e=>e[4](m))[0],achievements:ENDING_ACHIEVEMENTS.filter(e=>e[2](m)).map(e=>e[0])};}
  function captureEnding(){const m=endingMetrics();return {version:1,year:S.year,age:S.age,metrics:m,...classifyEnding(m)};}
  function endingInfo(){if(S.phase!=='RETIRED')return null;const v=S.endingV1||captureEnding(),e=ENDINGS.find(e=>e[0]===v.id);return {...v,title:e[1],description:e[2],image:e[3],badges:v.achievements.map(id=>ENDING_ACHIEVEMENTS.find(a=>a[0]===id)[1])};}
  function endingValidate(x){if(!Object.hasOwn(x,'endingV1'))return true;const v=x.endingV1,m=v?.metrics;if(x.phase!=='RETIRED'||v?.version!==1||v.year!==x.year||v.age!==x.age||!m||typeof m!=='object'||Array.isArray(m)||m.difficulty!==(x.settings.careerDifficulty||'normal')||m.hof!==!!x.hof)return false;const bool=['hof','family','familyStory','community','fanStory','served','returned'],nums=['war','seasons','mlb','mlbWar','clubYears','clubWar','teams','fame','titles','medals','pa','outs','hr','hits','wins','saves','ks','injuries','comebacks','mentor','aff','posts','approval','followers','completed','money','peakAge','peakWar','pot'];if(!bool.every(k=>typeof m[k]==='boolean')||!nums.every(k=>typeof m[k]==='number'&&Number.isFinite(m[k])&&Math.abs(m[k])<=1e15))return false;const signed=['war','mlbWar','clubWar','peakWar','money'];if(!nums.every(k=>signed.includes(k)||m[k]>=0)||m.approval>100||m.fame>100||m.followers>5000000||m.completed>10||m.mentor>3||m.clubYears>m.seasons||m.mlb>m.seasons)return false;const r=classifyEnding(m);return v.id===r.id&&Array.isArray(v.achievements)&&JSON.stringify(v.achievements)===JSON.stringify(r.achievements);}

  // Independent post-career timeline. The playing career remains an immutable snapshot.
  const AFTER_JOBS=Object.freeze({rest:['가족과 여유로운 삶',0,0],academy:['유소년 아카데미',18000000,30000000],coach:['프로 코치',24000000,0],manager:['프로 감독',75000000,0],media:['해설위원',32000000,0],business:['스포츠 사업가',0,80000000],ambassador:['구단 홍보대사',18000000,0]});
  const AFTER_ACTIONS=Object.freeze({work:'직업에 집중',network:'인맥과 교류',family:'가족과 휴식',fans:'팬들과 소통',study:'전문 역량 개발'});
  function afterInitial(m,id){return {version:1,quarter:0,job:'rest',team:null,cash:Math.round(m.money),reputation:clamp(Math.round(m.fame*.45+(m.posts?m.approval:60)*.35+(m.hof?15:0)),0,100),network:clamp(15+m.mentor*12+m.completed*3+m.clubYears*2+(id==='franchise'?10:0),0,100),skill:clamp(15+m.seasons*2+m.mentor*5+(m.hof?12:0),0,100),energy:85,family:m.family?clamp(m.aff,0,100):65,followers:m.followers,tenure:0,history:[]};}
  function afterOffers(a,m,id){const result=[];for(const [key,[name,base,cost]] of Object.entries(AFTER_JOBS)){let reason='';if(key==='coach'&&a.skill<35&&a.network<45)reason='지도 역량 35 또는 인맥 45 필요';if(key==='manager'&&(!(a.skill>=65&&a.network>=55&&(a.job==='coach'&&a.tenure>=4||m.hof||id==='franchise'))&&a.job!=='manager'))reason='지도 역량 65·인맥 55 및 코치 1년 또는 레전드 경력 필요';if(key==='media'&&a.reputation<40&&a.followers<10000)reason='평판 40 또는 팔로워 1만 필요';if(key==='ambassador'&&!(m.clubYears>=5&&a.reputation>=50))reason='한 구단 5시즌 및 평판 50 필요';if(cost&&a.job!==key&&a.cash<cost)reason='창업 자금 부족';const salary=Math.round(base*(.65+a.skill/200+a.reputation/300+(m.hof?.12:0))/100000)*100000;result.push({key,name,salary,cost:a.job===key?0:cost,reason});}return result;}
  function afterInfo(){if(S.phase!=='RETIRED')return null;const e=endingInfo(),a=S.afterV1||afterInitial(e.metrics,e.id);return {...a,age:e.age+Math.floor(a.quarter/4),year:e.year+Math.floor(a.quarter/4),season:a.quarter%4+1,finished:a.quarter>=Math.min(120,(90-e.age)*4),offers:afterOffers(a,e.metrics,e.id)};}
  function afterTransition(a,m,id,job,action,team,age){const o=afterOffers(a,m,id).find(v=>v.key===job);if(!o||o.reason||!Object.hasOwn(AFTER_ACTIONS,action)||a.quarter>=Math.min(120,(90-age)*4))throw Error('선택할 수 없는 진로 또는 활동입니다.');const club=['coach','manager','ambassador'].includes(job);if(club?!KBO_TEAMS.some(t=>t.id===team):team!==null)throw Error('소속 구단 오류');if(a.job===job&&a.team!==team)throw Error('현재 계약 중에는 구단을 변경할 수 없습니다.');const q=a.quarter+1,changed=a.job!==job;const r=faUnit('after|'+id+'|'+m.war+'|'+q+'|'+job+'|'+action+'|'+team);let income=o.salary,expense=(m.family?6500000:4000000)+o.cost,rep=0,net=0,skill=0,energy=0,family=0,followers=0,note='';if(job==='business'||job==='academy'){const scale=job==='business'?34000000:15000000;income=Math.round(scale*(.35+a.reputation/100+a.network/150)*(action==='work'?1.25:1)*(.5+r)*(.5+a.energy/160));expense+=job==='business'?28000000:12000000;note=income>expense?'운영 수익이 발생했다.':'운영 비용 부담이 커졌다.';}else if(job==='manager'){const wins=Math.round(clamp(.34+a.skill/450+a.network/750+(r-.5)*.18,.25,.75)*36);rep+=wins>=20?4:wins<=14?-4:0;note=`가상 분기 팀 성적 ${wins}승 ${36-wins}패.`;}else if(job==='coach'){skill+=2;note='선수들을 지도하며 현장 경험을 쌓았다.';}else if(job==='media'){rep+=r>.35?2:-2;followers+=Math.round(100+r*1200);note=r>.35?'해설이 좋은 반응을 얻었다.':'해설에 아쉬운 반응도 있었다.';}else if(job==='ambassador'){rep+=2;note='구단 행사와 팬 미팅에 참여했다.';}else note=job==='rest'?'가족과 여유로운 시간을 보냈다.':'새로운 진로에 적응했다.';if(action==='work'){skill+=3;energy-=12;family-=2;income=Math.round(income*1.08);}if(action==='network'){net+=6;energy-=5;expense+=1000000;}if(action==='family'){family+=5;energy+=18;income=Math.round(income*.85);}if(action==='fans'){rep+=4;followers+=Math.round(300+r*1700+a.followers*.002);energy-=4;}if(action==='study'){skill+=7;expense+=2000000;energy-=5;}if(job==='rest'){energy+=6;family+=1;}if(a.energy<25){rep-=2;income=Math.round(income*.85);}const cash=a.cash+income-expense;return {...a,quarter:q,job,team,cash,reputation:clamp(a.reputation+rep,0,100),network:clamp(a.network+net,0,100),skill:clamp(a.skill+skill,0,100),energy:clamp(a.energy+energy,0,100),family:clamp(a.family+family,0,100),followers:clamp(a.followers+followers,0,5000000),tenure:changed?1:a.tenure+1,history:a.history.concat({q,job,team,action,income,expense,cash,note})};}
  function afterAdvance(job,action,team=null){if(S.phase!=='RETIRED')return {ok:false,error:'은퇴 이후에만 가능합니다.'};const e=endingInfo(),old=S.afterV1;try{S.afterV1=afterTransition(old||afterInitial(e.metrics,e.id),e.metrics,e.id,job,action,team,e.age);if(!save()){if(old)S.afterV1=old;else delete S.afterV1;return {ok:false,error:'저장 실패 · 이번 분기를 취소했습니다.'};}return {ok:true,result:S.afterV1.history.at(-1)};}catch(err){return {ok:false,error:err.message};}}
  function afterValidate(x){if(!Object.hasOwn(x,'afterV1'))return true;const a=x.afterV1,e=x.endingV1;if(x.phase!=='RETIRED'||!e||!a||a.version!==1||!Array.isArray(a.history)||a.history.length>120||a.quarter!==a.history.length)return false;try{let b=afterInitial(e.metrics,e.id);for(const h of a.history){b=afterTransition(b,e.metrics,e.id,h.job,h.action,h.team,e.age);if(JSON.stringify(b.history.at(-1))!==JSON.stringify(h))return false;}return Object.keys(b).every(k=>JSON.stringify(b[k])===JSON.stringify(a[k]))&&Object.keys(a).length===Object.keys(b).length;}catch{return false;}}

  function retire() {
    phoneRetire();
    memoryMoment("retire", "현역 은퇴를 선언했다.", "retire");
    const b=brandState(),a=brandInfo();if(a.franchise){const honor=a.legend?'영구결번 기념':'구단 은퇴식';const key=S.team+' '+honor;if(!b.honors.includes(key)){b.honors.push(key);S.awards.push(`${S.year} ${teamInfo(S.team).name} ${honor}`);actualNews(`${S.name}, ${honor}`, '한 구단에서 쌓은 커리어와 팬들의 지지를 기념한다.','retire');}}
    b.extension=null;S.phase = 'RETIRED';
    addLog('현역 은퇴를 선언했다.');
    const rows = S.career.filter(c => (c.lg === 'KBO' || c.lg === 'MLB') && (c.majorSt ? (c.majorSt.PA >= 100 || c.majorSt.OUTS >= 90) : ['1군','메이저리그'].includes(c.level)));
    const wars = rows.map(c=>c.war||0).sort((a,b)=>b-a);
    const total = wars.reduce((a,b)=>a+b,0);
    const peak7 = wars.slice(0,7).reduce((a,b)=>a+b,0);
    // Fictional career award, not the rules of an actual Hall of Fame.
    S.hof = rows.length >= 10 && total >= 65 && peak7 >= 35 && wars.filter(w=>w>=5).length >= 4;
    S.endingV1=captureEnding();
  }
  function careerTotals() {
    const pro = S.career.filter((c) => c.lg === 'KBO' || c.lg === 'MLB');
    const t = blankStats(); let w = 0;
    pro.forEach((c) => { addStats(t, c.majorSt || c.st); w += c.war || 0; });
    t.war = +w.toFixed(1);
    t.seasons = pro.filter(c => !c.majorSt || c.majorSt.PA > 0 || c.majorSt.PG > 0).length;
    return t;
  }
  function derbyResult(hr) {
    const ai = [ri(4, 13), ri(4, 13), ri(3, 11)];
    const win = hr > Math.max(...ai);
    S.fame = clamp(S.fame + 2 + (win ? 5 : 0), 0, 100);
    if (win) S.awards.push(`${S.year} 홈런더비 우승`);
    S.awards.push(`${S.year} ${league()} 올스타`);
    save();
    return { ai, win };
  }

  return {
    get S() { return S; }, positionInfo, positionName, positionAdvice, PHONE_FUNDS, phoneInfo, phoneRead, phoneLog, phoneInvest, phoneSchedule, AFTER_JOBS, AFTER_ACTIONS, afterInfo, afterAdvance, endingInfo, storyInfo,storyEvent, SNS_KINDS,SNS_REPLIES,snsInfo,snsSources,snsPost,snsRespond, DIFFICULTIES,difficulty, slotList,selectSlot,slotBackup,allBackup,inspectAll,restoreAll,restoreToSlot,deleteSlot, draftOutlook, brandInfo, npcBrand, militaryInfo, militaryLabel, npcWorld, npcRetiredList, npcRoster, npcPower, npcDepth, npcCompHistory, npcSnapshotName, faEligibility, faProfile, faComp, faGradeFor, strategyInfo, quietNotice, noticeInbox, collectNotices, seasonEndWeek, autoSeasonTarget, autoTargetReached, npcLeaders, faYears, careerLife, chapter, archiveCareer, archives, actualNews, newGame, save, load, inspectBackup, restoreBackup, hasSave, wipe, rollTalent,
    won, usd, grade, dateStr, ovr, batOVR, pitOVR, velScore, repScore, affiliation, myColors, teamInfo, roleLabel, batRole, pitRole,
    setRoster, rosterText, rosterInfo, estRanks, awardBadges, spendInfo, toggleStaff, buyFacility, doGive, campInfo, setCamp, campActive, campNeedsPlan, requestState, requestTrade, requestPosting, negotiate, negoChance, clauseText, previewDemand: applyDemand, fallbackOffer, actions, trainingList, planWeek, finishWeek, keyPlayOptions, applyKeyResult, preSimFinal, playerForPlay, makeOppPitcher, makeOppBatter,
    resolve, standings, inRegular, isOffseason, league, seasonCfg, fmtAvg, fmtOps, fmtEra, fmtIp, war, seasonSummary, careerTotals,
    contact, reply, endRelation, reconnect, reconnectWait, obsessInfo, talkTopics, talkMark, talkFollow, talkGreeting, talkFinish, choiceInfo, loveInfo, cheating, mainLove, dateRiskOf: (pid) => dateRisk(DATE_PLACES.find((x) => x.id === pid)), canContact, doDate, gift, confess, proposeCheck, propose, dateBlocked, relStage, STAGE_NAME, heroLine,
    FPOS, fpos, setFpos(k) { if (isBatter()&&FPOS[k]&&!S.pending.some(e=>e.type==='positionOffer')) { S.fpos = k; addLog(`포지션을 ${FPOS[k].name}로 바꿨다.`); save(); } },
    buyHouse, sellHouse, buyCar, sellCar, lessonCost, derbyResult, simDerby, addLog, advance, PKEYS, fenceDist,
    weekSeries, period, timeline, PERIOD_INFO, amateur, amCal, chartLabel, LEVEL_LABEL, POS_LABEL, ATTR_NAME, PITCH_ORDER, HS_CAL, ROUNDS, isBatter, isPitcher, clamp, rnd, ri, pick, chance,
    // 테스트용
    _sim: { positionOfferTick, amateurMlbOffers, batPA, pitPA, simHalf, simOuting, simGame, blankStats },
  };
})();
