/* 마지오 MARGIO · 품목 분류 → 관세 분석 → 가격 협상
   세율과 금액은 규칙표·수식으로만 계산하고, AI는 품목 분류와 메일 초안에만 써요.
   AI(claude.use("sample"))가 없으면 키워드 규칙과 기본 템플릿으로 동작해요.
   UX 참고: 토스(리스트 행, 하단 고정 버튼, 토스트·되돌리기, 숫자 모션), Ramp(인사이트 알림) */
{
const CODES = [
  { hts: "8480.49.0010", kr: "8480.49-0000", name: "주철관 원심주조용 금형", annex: "부속서 III", src: "2026년 4월·6월 부속서 III 목록", icon: "pipe" },
  { hts: "8480.71.8045", kr: "8480.71-0000", name: "고무·플라스틱용 사출 금형", annex: "부속서 III", src: "2026년 4월·6월 부속서 III 목록", icon: "inject" },
  { hts: "8480.71.8060", kr: "8480.71-0000", name: "고무·플라스틱용 압축 금형", annex: "부속서 III", src: "2026년 4월·6월 부속서 III 목록", icon: "press" },
  { hts: "8480.79.9010", kr: "8480.79-0000", name: "고무·플라스틱용 블로우 금형", annex: "부속서 III", src: "2026년 4월·6월 부속서 III 목록", icon: "bottle" },
  { hts: "8480.41.00", kr: "8480.41-0000", name: "금속용 사출·압축 금형 (다이캐스팅)", annex: "일반(301조)", src: "부속서 미등재 (추론, 확인 필요)", icon: "cast" },
  { hts: "8480.20.00", kr: "8480.20-0000", name: "몰드베이스", annex: "일반(301조)", src: "부속서 미등재 (추론, 확인 필요)", icon: "base" }
];
const RATES0 = { "부속서 I-A": [.5, .5], "부속서 I-B": [.25, .25], "부속서 III": [.15, .25], "일반(301조)": [.125, .125] };
const THR = .15, D28 = new Date(2028, 0, 1);
const SAMPLE = [
  ["자동차 범퍼 사출금형", "자동차 범퍼를 만드는 대형 플라스틱 사출금형. P20 강재, 핫러너 포함.", "8480.71-0000", "8480.71.8045", .92, 180000, 140000, "A사 (자동차부품)", 4, "ok"],
  ["가전 하우징 사출금형", "냉장고 외장 하우징을 만드는 플라스틱 사출금형.", "8480.71-0000", "8480.71.8045", .90, 85000, 64000, "B사 (가전)", 10, "ok"],
  ["화장품 용기 다캐비티 사출금형", "화장품 뚜껑을 한 번에 16개 찍는 다캐비티 플라스틱 사출금형.", "8480.71-0000", "8480.71.8045", .88, 60000, 44000, "C사 (뷰티 패키징)", 12, "ai"],
  ["의료기기 부품 정밀 사출금형", "주사기 부품용 정밀 플라스틱 사출금형. 클린룸 대응.", "8480.71-0000", "8480.71.8045", .85, 120000, 86000, "D사 (의료기기)", 5, "ai"],
  ["고무 패킹 압축금형", "자동차 고무 패킹을 눌러 찍는 압축 성형 금형.", "8480.71-0000", "8480.71.8060", .93, 30000, 23000, "A사 (자동차부품)", 15, "ok"],
  ["PET 병 블로우 금형", "PET 생수병을 부풀려 만드는 블로우 금형.", "8480.79-0000", "8480.79.9010", .90, 45000, 33000, "E사 (음료 패키징)", 8, "ai"],
  ["사출금형 교체용 코어·캐비티 세트", "기존 플라스틱 사출금형에 끼우는 교체용 코어·캐비티 세트.", "8480.71-0000", "8480.71.8045", .97, 8000, 5600, "B사 (가전)", 40, "ai"],
  ["알루미늄 다이캐스팅 금형", "알루미늄 하우징 다이캐스팅 금형. 녹인 금속을 주입.", "8480.41-0000", "8480.41.00", .95, 150000, 118000, "A사 (자동차부품)", 3, "ok"],
  ["몰드베이스", "사출금형용 몰드베이스 (금형 틀만).", "8480.20-0000", "8480.20.00", .98, 12000, 9500, "B사 (가전)", 30, "ok"],
  ["소형 플라스틱 부품 사출금형", "소형 가전 버튼을 만드는 플라스틱 사출금형.", "8480.71-0000", "8480.71.8045", .86, 25000, 18500, "C사 (뷰티 패키징)", 20, "ai"]
];

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const usd = (n) => (n < 0 ? "-" : "") + "$" + Math.round(Math.abs(n)).toLocaleString("en-US");
const pct = (n) => { const v = n * 100; return (Math.abs(v % 1) > 0.05 ? v.toFixed(1) : Math.round(v)) + "%"; };
const money = (n) => `<span class="${n < 0 ? "neg-v" : ""}">${usd(n)}</span>`;
const ic = (name, cls = "") => `<svg class="ic ${cls}" aria-hidden="true"><use href="#i-${name}"/></svg>`;
const code = (h) => CODES.find((c) => c.hts === h) || CODES[5];
const track = (annex, metal) => ((annex === "부속서 III" || annex === "부속서 I-B") && metal < THR) ? "일반(301조)" : annex;
const tile = (it) => `<span class="tile">${ic(code(it.hts).icon)}</span>`;
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- 규칙 분류 (AI가 없을 때) ---------- */
function ruleClassify(desc, kr) {
  const t = String(desc).replace(/\s/g, "");
  let hts = "8480.71.8045", reason = "'사출'과 '플라스틱'이 보여서 플라스틱용 사출 금형으로 봤어요.";
  if (/다이캐스팅|알루미늄|금속용|아연|녹인금속/.test(t)) { hts = "8480.41.00"; reason = "녹인 금속을 넣는 다이캐스팅 금형이라 금속용 금형으로 봤어요."; }
  else if (/몰드베이스/.test(t)) { hts = "8480.20.00"; reason = "금형 본체가 아니라 몰드베이스(틀)로 봤어요."; }
  else if (/블로우|PET|병/.test(t)) { hts = "8480.79.9010"; reason = "병을 부풀려 만드는 블로우 금형으로 봤어요."; }
  else if (/주철관|원심/.test(t)) { hts = "8480.49.0010"; reason = "주철관 원심주조용 금형으로 봤어요."; }
  else if (/압축|패킹/.test(t)) { hts = "8480.71.8060"; reason = "눌러서 찍어내는 압축 성형 금형으로 봤어요."; }
  if (/교체|코어|캐비티세트/.test(t)) reason += " 금형 부품 세트라 부품 코드로 따로 볼 수도 있어요.";
  if (kr && code(hts).kr !== kr) { const alt = CODES.find((c) => c.kr === kr); if (alt) { hts = alt.hts; reason += " 한국 HS 코드에 맞춰 조정했어요."; } }
  return { hts, confidence: .6, reason, ask: "사출인지 압축인지, 플라스틱용인지 금속용인지 확인해 주세요.", by: "rule" };
}

/* ---------- 상태 ---------- */
const fresh = () => ({
  items: SAMPLE.map(([name, desc, kr, hts, metal, price, cost, buyer, qty, status], i) => {
    const r = ruleClassify(desc, kr);
    return { id: "s" + i, name, desc, kr, hts, aiHts: hts, metal, price, cost, buyer, qty, status, conf: status === "ok" ? .9 : r.confidence, reason: r.reason, ask: r.ask, by: "rule" };
  }),
  rates: JSON.parse(JSON.stringify(RATES0)),
  sel: "s2", open: {}, buyer: "B사 (가전)", basis: "inc", ratio: 50, filter: "all", q: "", sort: "inc", lossOnly: false, mailed: {}
});
let S = fresh();
try { const v = JSON.parse(localStorage.getItem("margio-v3") || "null"); if (v && Array.isArray(v.items)) S = { ...S, ...v }; } catch (e) { }
const save = () => { try { localStorage.setItem("margio-v3", JSON.stringify(S)); } catch (e) { } };

/* ---------- 계산 ---------- */
function calc(it) {
  const c = code(it.hts), t = track(c.annex, it.metal), r = S.rates[t];
  const K = it.price - it.cost, L = it.price * r[0], M = it.price * r[1];
  return { c, t, now: r[0], fut: r[1], K, L, M, rev: it.price * it.qty, dNow: L * it.qty, dFut: M * it.qty, inc: (M - L) * it.qty, pNow: (K - L) * it.qty, pFut: (K - M) * it.qty };
}
const sum = (rows, f) => rows.reduce((a, x) => a + f(x), 0);
const todo = () => S.items.filter((x) => x.status !== "ok");

/* ---------- 공통 UI: 숫자 모션, 토스트, 하단 버튼 ---------- */
function countUp(el, to, fmt) {
  const from = +(el.dataset.v || 0); el.dataset.v = to;
  if (reduce || from === to) { el.innerHTML = fmt(to); return; }
  const t0 = performance.now(), dur = 600;
  const step = (t) => { const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3); el.innerHTML = fmt(from + (to - from) * e); if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
let toastT = 0;
function toast(msg, act, fn) {
  $("toastMsg").textContent = msg; const b = $("toastAct");
  b.hidden = !act; b.textContent = act || ""; b.onclick = () => { $("toast").hidden = true; if (fn) fn(); };
  $("toast").hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { $("toast").hidden = true; }, 4000);
}
function renderCta(view) {
  const n = todo().length, btn = $("ctaBtn");
  if (view === "classify") {
    if (n) { btn.innerHTML = `다음 품목 확인하기 · ${n}개 남음`; btn.onclick = goNext; }
    else { btn.innerHTML = `관세 분석 보기 ${ic("next")}`; btn.onclick = () => { location.hash = "analysis"; }; }
  } else if (view === "analysis") { btn.innerHTML = `가격 협상하러 가기 ${ic("next")}`; btn.onclick = () => { location.hash = "negotiate"; }; }
  else { btn.innerHTML = `${ic("spark")}이 조건으로 메일 쓰기`; btn.onclick = () => { $("draft").scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" }); $("btnDraft").click(); }; }
  $("bottomCta").hidden = false;
}

/* ---------- 진행 단계 ---------- */
function renderJourney(view) {
  const ok = S.items.length - todo().length, rows = S.items.map((it) => ({ it, r: calc(it) }));
  const loss = rows.filter((x) => x.r.pFut < 0).length, buyers = [...new Set(S.items.map((x) => x.buyer))], mailed = buyers.filter((b) => S.mailed[b]).length;
  const steps = [
    ["classify", "check", "품목 확인", `${ok}/${S.items.length}개 확인`, S.items.length ? ok / S.items.length : 0],
    ["analysis", "chart", "관세 분석", loss ? `적자 전환 ${loss}개` : "적자 품목 없음", ok === S.items.length ? 1 : .5],
    ["negotiate", "deal", "가격 협상", `메일 초안 ${mailed}/${buyers.length}명`, buyers.length ? mailed / buyers.length : 0]
  ];
  $("journey").innerHTML = steps.map(([id, icn, t, s, p]) => `<li><a href="#${id}" ${id === view ? 'aria-current="step"' : ""}>
    <span class="tile ${p >= 1 ? "green" : ""}">${ic(p >= 1 ? "check" : icn)}</span>
    <span class="jt"><b>${t}</b><small>${esc(s)}</small><span class="bar"><i style="width:${Math.round(p * 100)}%"></i></span></span>${ic("next", "go")}</a></li>`).join("");
}

/* ---------- AI ---------- */
async function ai() { try { if (typeof claude === "undefined") return null; return await claude.use("sample"); } catch (e) { return null; } }
async function aiClassify(desc, kr) {
  const sample = await ai(); if (!sample) return null;
  const list = CODES.map((c) => `${c.hts} | ${c.name} | 한국 ${c.kr}`).join("\n");
  const q = `너는 미국 관세 품목 분류를 돕는 보조야. 아래 후보 중에서만 하나를 골라.\n후보:\n${list}\n\n제품 설명: ${desc}\n한국 HS: ${kr || "모름"}\n\nJSON만 답해: {"hts":"후보 코드 그대로","confidence":0~1 숫자,"reason":"쉬운 해요체 한국어 2문장","ask":"관세사에게 확인할 질문 1개, 해요체"}`;
  try {
    const res = await sample(q, { modelTier: "quick" }); const m = (res.text || "").match(/\{[\s\S]*\}/); if (!m) return null;
    const o = JSON.parse(m[0]); return CODES.some((c) => c.hts === o.hts) ? { ...o, by: "ai" } : null;
  } catch (e) { return null; }
}

/* ---------- 1. 품목 분류 ---------- */
function visibleItems() {
  const q = S.q.trim().toLowerCase();
  return S.items.filter((it) => (S.filter === "all" || (S.filter === "todo" ? it.status !== "ok" : it.status === "ok"))
    && (!q || [it.name, it.hts, it.buyer, it.desc].join(" ").toLowerCase().includes(q)));
}
function renderList() {
  const n = todo().length;
  $("filters").innerHTML = [["all", "전체", S.items.length], ["todo", "확인 필요", n], ["ok", "확인 완료", S.items.length - n]]
    .map(([k, l, c]) => `<button type="button" data-filter="${k}" aria-pressed="${S.filter === k}">${l} <em>${c}</em></button>`).join("");
  const list = visibleItems();
  $("itemList").innerHTML = list.length ? list.map((it) => `<li><button type="button" data-id="${esc(it.id)}" aria-current="${it.id === S.sel}">
    ${tile(it)}<span class="txt"><span class="nm">${esc(it.name)}</span><span class="cd">${esc(it.hts)} · ${esc(it.buyer)}</span></span>
    ${it.status === "ok" ? `<span class="badge ok">${ic("check")}확인</span>` : `<span class="badge ai">${ic("spark")}AI 추천</span>`}</button></li>`).join("")
    : `<li class="empty">조건에 맞는 품목이 없어요</li>`;
}
function candidates(it) {
  const pick = code(it.hts), ai0 = code(it.aiHts);
  const set = [ai0, pick, ...CODES.filter((c) => c.kr === ai0.kr)];
  if (set.length < 3) set.push(...CODES.filter((c) => c.annex === "부속서 III"));
  return [...new Map(set.map((c) => [c.hts, c])).values()].slice(0, 4);
}
function renderDetail() {
  const it = S.items.find((x) => x.id === S.sel) || S.items[0];
  if (!it) { $("detail").innerHTML = '<p class="empty">품목을 추가해 주세요.</p>'; return; }
  S.sel = it.id;
  const r = calc(it), cf = Math.round((it.conf || 0) * 100), diff = it.status === "ok" && it.hts !== it.aiHts, n = todo().length;
  const field = (k, label, v, step) => `<label>${label}<input data-f="${k}" type="number" step="${step}" value="${v}"></label>`;
  const banner = n ? `<div class="banner"><span class="tile">${ic("alert")}</span><p>확인이 필요한 품목이 ${n}개 있어요</p><button type="button" class="btn soft" data-next>다음 품목 확인 ${ic("next")}</button></div>`
    : `<div class="banner done"><span class="tile green">${ic("check")}</span><p>모든 품목을 확인했어요</p><a class="btn soft" href="#analysis">관세 분석 보기 ${ic("next")}</a></div>`;
  $("detail").innerHTML = banner + `
    <div class="d-head">${tile(it)}<div>
      <h2>${esc(it.name)} ${it.status === "ok" ? `<span class="badge ok">${ic("check")}사용자 확인 완료</span>` : `<span class="badge ai">${ic("spark")}AI 추천 · 확인 전</span>`}</h2>
      <p>${esc(it.desc)}</p><p class="muted">한국 HS ${esc(it.kr || "모름")} · 바이어 ${esc(it.buyer)}</p></div></div>
    <div class="dl">${field("metal", "금속 무게 (%)", Math.round(it.metal * 100), 1)}${field("price", "단가 (USD)", it.price, 100)}${field("cost", "원가 (USD)", it.cost, 100)}${field("qty", "연간 수량", it.qty, 1)}</div>
    <h2 class="mini" style="margin:0">미국 HTS 후보</h2>
    <div class="cands">${candidates(it).map((c) => {
      const t = track(c.annex, it.metal), rr = S.rates[t], chosen = c.hts === it.hts, isAi = c.hts === it.aiHts, done = chosen && it.status === "ok";
      return `<div class="cand ${chosen ? "pick" : ""}"><span class="tile ${chosen ? "" : "gray"}">${ic(c.icon)}</span>
        <div class="body"><span class="code">${esc(c.hts)}</span> ${isAi ? `<span class="badge ai">${ic("spark")}AI 추천</span>` : ""} ${done ? `<span class="badge ok">${ic("check")}확인됨</span>` : ""}
          <div class="meta">${esc(c.name)} · ${esc(t)} · 지금 ${pct(rr[0])} → 2028 ${pct(rr[1])}</div></div>
        ${done ? '<span class="muted">계산에 사용 중</span>' : `<button type="button" class="btn ${isAi ? "" : "ghost"}" data-confirm="${esc(c.hts)}">${isAi && n > 1 ? "확인하고 다음" : "이 코드로 확인"}</button>`}</div>`;
    }).join("")}</div>
    <div class="why"><h3>${ic("spark")}${it.by === "ai" ? "AI 판단 근거" : "판단 근거 · 키워드 규칙 (AI 연결 안 됨)"}</h3><p>${esc(it.reason)}</p>
      <div class="conf">확신도 <i><b style="width:${cf}%"></b></i> ${cf}%</div>${it.ask ? `<p class="muted" style="margin-top:8px">확인할 점 · ${esc(it.ask)}</p>` : ""}</div>
    <div class="why"><h3>${ic("chart")}세율 규칙</h3><p>${esc(r.c.hts)}는 ${esc(r.c.src)}에 따라 <b>${esc(r.c.annex)}</b>예요. ${r.c.annex === "부속서 III" ? `금속 무게 ${pct(it.metal)}${it.metal >= THR ? "가 기준(15%) 이상이라 부속서에 남아요." : "가 기준(15%) 미만이라 부속서에서 빠져 일반 트랙이 돼요."}` : "부속서 목록에 없어서 일반(301조) 트랙으로 계산해요."}</p>
      ${diff ? '<p class="muted" style="margin-top:6px">사용자가 AI 추천과 다른 코드로 확인했어요.</p>' : ""}</div>
    <div class="row"><button type="button" class="btn ghost" id="reAi">${ic("spark")}AI로 다시 판단</button></div>`;
}
function goNext() {
  const list = todo(); if (!list.length) { location.hash = "analysis"; return; }
  const i = list.findIndex((x) => x.id === S.sel); S.sel = (list[i + 1] || list[0]).id;
  if (S.filter === "ok") S.filter = "all";
  save(); renderAll();
  if (location.hash !== "#classify") location.hash = "classify";
  $("detail").scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
}
$("filters").addEventListener("click", (e) => { const b = e.target.closest("[data-filter]"); if (!b) return; S.filter = b.dataset.filter; save(); renderList(); });
$("q").addEventListener("input", (e) => { S.q = e.target.value; renderList(); });
$("itemList").addEventListener("click", (e) => { const b = e.target.closest("button[data-id]"); if (!b) return; S.sel = b.dataset.id; save(); renderList(); renderDetail(); });
$("detail").addEventListener("click", async (e) => {
  const it = S.items.find((x) => x.id === S.sel); if (!it) return;
  if (e.target.closest("[data-next]")) { goNext(); return; }
  const c = e.target.closest("[data-confirm]");
  if (c) {
    const prev = { hts: it.hts, status: it.status }, wasAi = c.dataset.confirm === it.aiHts;
    it.hts = c.dataset.confirm; it.status = "ok"; save();
    toast(`'${it.name}' 코드를 확인했어요`, "되돌리기", () => { Object.assign(it, prev); S.sel = it.id; save(); renderAll(); });
    if (wasAi && todo().length) goNext(); else renderAll();
    return;
  }
  const re = e.target.closest("#reAi");
  if (re) {
    re.disabled = true; re.innerHTML = `${ic("spark")}AI가 설명을 읽고 있어요`;
    const o = (await aiClassify(it.desc, it.kr)) || ruleClassify(it.desc, it.kr);
    Object.assign(it, { aiHts: o.hts, hts: o.hts, conf: o.confidence, reason: o.reason, ask: o.ask, by: o.by, status: "ai" });
    save(); renderAll(); toast(o.by === "ai" ? "AI가 다시 판단했어요" : "AI 연결이 없어서 규칙으로 다시 판단했어요");
  }
});
$("detail").addEventListener("change", (e) => {
  const k = e.target.dataset.f; if (!k) return;
  const it = S.items.find((x) => x.id === S.sel); const v = +e.target.value || 0;
  it[k] = k === "metal" ? v / 100 : v; save(); renderAll();
});
$("addForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const f = new FormData(e.target), btn = e.target.querySelector("button");
  btn.disabled = true; btn.innerHTML = `${ic("spark")}AI가 분류하고 있어요`;
  const desc = String(f.get("desc")), kr = String(f.get("kr"));
  const o = (await aiClassify(desc, kr)) || ruleClassify(desc, kr);
  const it = { id: "u" + Date.now(), name: String(f.get("name")), desc, kr: kr || code(o.hts).kr, hts: o.hts, aiHts: o.hts, metal: (+f.get("metal") || 0) / 100, price: +f.get("price") || 0, cost: +f.get("cost") || 0, buyer: String(f.get("buyer") || "신규 바이어"), qty: +f.get("qty") || 1, status: "ai", conf: o.confidence, reason: o.reason, ask: o.ask, by: o.by };
  S.items.push(it); S.sel = it.id; S.filter = "all"; save(); e.target.reset(); $("addBox").open = false;
  btn.disabled = false; btn.innerHTML = `${ic("spark")}AI로 분류하고 추가`; renderAll(); toast(`'${it.name}'을 추가했어요. 코드를 확인해 주세요`);
});

/* ---------- 2. 관세 분석 ---------- */
function renderAnalysis() {
  const rows = S.items.map((it) => ({ it, r: calc(it) }));
  const inc = sum(rows, (x) => x.r.inc), now = sum(rows, (x) => x.r.pNow), fut = sum(rows, (x) => x.r.pFut);
  const dNow = sum(rows, (x) => x.r.dNow), dFut = sum(rows, (x) => x.r.dFut), be = dFut ? 1 - dNow / dFut : 0;
  const days = Math.max(0, Math.ceil((D28 - new Date()) / 864e5)), pend = todo().length;
  $("dday").innerHTML = `${ic("cal")}세율 인상까지 D-${days}`;
  if (!$("k1")) $("kpis").innerHTML = `
    <div class="kpi"><span class="tile">${ic("coin")}</span><div><div class="l">2028년 연간 관세 증가</div><div class="v" id="k1"></div><div class="s" id="k1s"></div></div></div>
    <div class="kpi"><span class="tile">${ic("chart")}</span><div><div class="l">그대로 두면 2028년 이익</div><div class="v" id="k2"></div><div class="s" id="k2s"></div></div></div>
    <div class="kpi"><span class="tile">${ic("deal")}</span><div><div class="l">이익 유지에 필요한 바이어 부담</div><div class="v" id="k3"></div><div class="s">관세 전체 기준 · 늘어난 관세 기준이면 100%</div></div></div>`;
  countUp($("k1"), inc, (v) => "+" + usd(v)); $("k1s").textContent = `${usd(dNow)} → ${usd(dFut)}`;
  countUp($("k2"), fut, (v) => money(v)); $("k2s").textContent = `지금 ${usd(now)} 대비 ${pct(now ? (fut - now) / now : 0)}`;
  countUp($("k3"), be, (v) => pct(v));
  const loss = rows.filter((x) => x.r.pFut < 0 && x.r.pNow >= 0), top = rows.slice().sort((a, b) => b.r.inc - a.r.inc)[0];
  $("insights").innerHTML = `
    <div class="ins"><span class="tile ${loss.length ? "red" : "green"}">${ic(loss.length ? "alert" : "check")}</span><p><b>${loss.length ? `적자로 바뀌는 품목 ${loss.length}개` : "적자로 바뀌는 품목 없음"}</b>2028년 관세 인상 때문에</p>${loss.length ? `<button type="button" data-ins="loss">${S.lossOnly ? "전체 보기" : "모아 보기"}</button>` : ""}</div>
    <div class="ins"><span class="tile">${ic("coin")}</span><p><b>${top ? esc(top.it.name) : "-"}</b>관세가 가장 많이 늘어요 · +${top ? usd(top.r.inc) : "$0"}</p>${top ? `<button type="button" data-ins="top" data-id="${esc(top.it.id)}">근거 보기</button>` : ""}</div>
    <div class="ins"><span class="tile ${pend ? "" : "green"}">${ic(pend ? "spark" : "check")}</span><p><b>${pend ? `코드 확인 전 ${pend}개` : "모든 코드 확인 완료"}</b>${pend ? "확인하면 숫자가 바뀔 수 있어요" : "계산이 확정됐어요"}</p>${pend ? '<button type="button" data-ins="todo">확인하기</button>' : ""}</div>`;
  $("sorts").innerHTML = [["inc", "증가 큰 순"], ["profit", "이익 낮은 순"], ["name", "이름순"]].map(([k, l]) => `<button type="button" data-sort="${k}" aria-pressed="${S.sort === k}">${l}</button>`).join("")
    + `<button type="button" data-loss aria-pressed="${S.lossOnly}">적자 품목만</button>`;
  const maxInc = Math.max(1, ...rows.map((x) => x.r.inc));
  const list = rows.filter((x) => !S.lossOnly || x.r.pFut < 0);
  list.sort(S.sort === "inc" ? (a, b) => b.r.inc - a.r.inc : S.sort === "profit" ? (a, b) => a.r.pFut - b.r.pFut : (a, b) => a.it.name.localeCompare(b.it.name, "ko"));
  const head = `<thead><tr><th>품목</th><th>미국 HTS</th><th>분류</th><th>트랙</th><th class="n">지금 관세</th><th class="n">2028 관세</th><th class="n">증가</th><th class="n">지금 이익</th><th class="n">2028 이익</th></tr></thead>`;
  const body = list.map(({ it, r }) => {
    const open = !!S.open[it.id];
    const main = `<tr class="${open ? "open" : ""}"><td><button type="button" class="rowbtn" data-open="${esc(it.id)}" aria-expanded="${open}">${ic("next", "chev")}${tile(it)}${esc(it.name)}</button></td>
      <td class="num">${esc(it.hts)}</td><td>${it.status === "ok" ? `<span class="badge ok">${ic("check")}확인</span>` : `<span class="badge ai">${ic("spark")}확인 전</span>`}</td><td><span class="badge track">${esc(r.t)}</span></td>
      <td class="n">${usd(r.dNow)}</td><td class="n">${usd(r.dFut)}</td><td class="n"><span class="incbar"><i><b style="width:${Math.round(r.inc / maxInc * 100)}%"></b></i>+${usd(r.inc)}</span></td><td class="n">${money(r.pNow)}</td><td class="n">${money(r.pFut)}</td></tr>`;
    const detail = open ? `<tr class="basis"><td colspan="9"><div class="calc">
      <div><h4>① 세율 판단</h4><p>${esc(it.hts)} → ${esc(r.c.annex)}<br>${r.c.annex === "부속서 III" ? `금속 ${pct(it.metal)} ${it.metal >= THR ? "≥ 15% → 부속서 유지" : "< 15% → 일반 트랙"}<br>` : ""}지금 ${pct(r.now)} → 2028 ${pct(r.fut)}</p></div>
      <div><h4>② 관세 계산</h4><p>${usd(it.price)} × ${it.qty}개 = ${usd(r.rev)}<br>지금 ${usd(r.rev)} × ${pct(r.now)} = ${usd(r.dNow)}<br>2028 ${usd(r.rev)} × ${pct(r.fut)} = ${usd(r.dFut)}</p></div>
      <div><h4>③ 이익 계산</h4><p>개당 마진 ${usd(r.K)} × ${it.qty}개 = ${usd(r.K * it.qty)}<br>지금 ${usd(r.K * it.qty)} − ${usd(r.dNow)} = ${money(r.pNow)}<br>2028 ${usd(r.K * it.qty)} − ${usd(r.dFut)} = ${money(r.pFut)}</p></div>
      </div><p class="muted" style="margin:8px 0 0">근거: ${esc(r.c.src)}${it.status !== "ok" ? " · AI 추천 코드라 품목 분류에서 확인이 필요해요" : ""}</p></td></tr>` : "";
    return main + detail;
  }).join("") || `<tr><td colspan="9" class="empty">적자 품목이 없어요</td></tr>`;
  const foot = `<tfoot><tr><td>합계${pend ? ` <span class="muted">(확인 전 ${pend}개 포함)</span>` : ""}</td><td></td><td></td><td></td><td class="n">${usd(dNow)}</td><td class="n">${usd(dFut)}</td><td class="n">+${usd(inc)}</td><td class="n">${money(now)}</td><td class="n">${money(fut)}</td></tr></tfoot>`;
  $("anaTbl").innerHTML = head + "<tbody>" + body + "</tbody>" + foot;
  $("rateTbl").innerHTML = `<thead><tr><th>트랙</th><th class="n">지금 ~ 2027 (%)</th><th class="n">2028 ~ (%)</th></tr></thead><tbody>` + Object.entries(S.rates).map(([k, v]) =>
    `<tr><td>${esc(k)}</td>${[0, 1].map((j) => `<td class="n"><input aria-label="${esc(k)} ${j ? "2028" : "지금"} 세율" data-rate="${esc(k)}" data-j="${j}" type="number" step="0.5" value="${+(v[j] * 100).toFixed(1)}"></td>`).join("")}</tr>`).join("") + "</tbody>";
}
$("insights").addEventListener("click", (e) => {
  const b = e.target.closest("[data-ins]"); if (!b) return;
  if (b.dataset.ins === "loss") { S.lossOnly = !S.lossOnly; S.sort = "profit"; }
  if (b.dataset.ins === "top") { S.open[b.dataset.id] = true; S.lossOnly = false; S.sort = "inc"; }
  if (b.dataset.ins === "todo") { S.filter = "todo"; S.sel = (todo()[0] || {}).id || S.sel; save(); location.hash = "classify"; renderAll(); return; }
  save(); renderAnalysis(); $("anaTbl").scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
});
$("sorts").addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.sort) S.sort = b.dataset.sort; if (b.hasAttribute("data-loss")) S.lossOnly = !S.lossOnly; save(); renderAnalysis(); });
$("anaTbl").addEventListener("click", (e) => { const b = e.target.closest("[data-open]"); if (!b) return; S.open[b.dataset.open] = !S.open[b.dataset.open]; save(); renderAnalysis(); const nb = document.querySelector(`[data-open="${CSS.escape(b.dataset.open)}"]`); if (nb) nb.focus(); });
$("rateTbl").addEventListener("change", (e) => { const t = e.target; if (!t.dataset.rate) return; S.rates[t.dataset.rate][+t.dataset.j] = (+t.value || 0) / 100; save(); renderAll(); toast("세율 가정을 바꿨어요. 모든 계산에 반영했어요"); });
$("reset").onclick = () => { const old = JSON.stringify(S); S = fresh(); save(); renderAll(); toast("예시 데이터로 되돌렸어요", "취소", () => { S = JSON.parse(old); save(); renderAll(); }); };

/* ---------- 3. 가격 협상 ---------- */
function negRows(buyer = S.buyer) {
  return S.items.filter((it) => buyer === "__all" || it.buyer === buyer).map((it) => {
    const r = calc(it), base = S.basis === "inc" ? (r.M - r.L) : r.M, per = base * S.ratio / 100;
    return { it, r, per, extra: per * it.qty, newPrice: it.price + per, profit: r.pFut + per * it.qty };
  });
}
function keepLine(rows) { const dNow = sum(rows, (x) => x.r.dNow), dFut = sum(rows, (x) => x.r.dFut); return S.basis === "inc" ? (dFut > dNow ? 1 : 0) : (dFut ? 1 - dNow / dFut : 0); }
function renderNeg() {
  const buyers = [...new Set(S.items.map((x) => x.buyer))];
  if (S.buyer !== "__all" && !buyers.includes(S.buyer)) S.buyer = buyers[0] || "__all";
  $("buyers").innerHTML = ["__all", ...buyers].map((b) => {
    const rows = negRows(b), inc = sum(rows, (x) => x.r.inc);
    return `<button type="button" role="radio" data-buyer="${esc(b)}" aria-checked="${S.buyer === b}"><b>${b === "__all" ? "전체 바이어" : esc(b)}</b><small>${rows.length}개 품목 · 관세 +${usd(inc)}/년</small>${S.mailed[b] ? `<span class="badge ok" style="margin-top:6px">${ic("mail")}초안 작성</span>` : ""}</button>`;
  }).join("");
  document.querySelectorAll("input[name=basis]").forEach((x) => { x.checked = x.value === S.basis; });
  const rows = negRows(), keep = keepLine(rows);
  $("ratio").value = S.ratio; $("ratioV").textContent = S.ratio + "%";
  const keepP = Math.min(100, Math.ceil(keep * 20) * 5);
  $("quick").innerHTML = [[0, "0%"], [25, "25%"], [50, "50%"], ...(S.basis === "all" && keepP < 100 && ![0, 25, 50].includes(keepP) ? [[keepP, `유지선 ${keepP}%`]] : []), [100, "100%"]]
    .map(([v, l]) => `<button type="button" data-q="${v}" aria-pressed="${S.ratio === v}">${l}</button>`).join("");
  const now = sum(rows, (x) => x.r.pNow), base = sum(rows, (x) => x.r.pFut), prof = sum(rows, (x) => x.profit);
  const extra = sum(rows, (x) => x.extra), rev = sum(rows, (x) => x.r.rev);
  if (!$("negHero")) $("negOut").innerHTML = `
    <div class="panel-head"><h2 id="negTitle"></h2><span class="muted" id="negCnt"></span></div>
    <div class="muted">2028년 우리 연간 이익</div>
    <div class="hero"><span class="v" id="negHero"></span><span class="delta" id="negDelta"></span></div>
    <div class="res"><div><div class="l">지금 이익 (2027까지)</div><div class="v" id="r1"></div></div><div><div class="l">바이어 추가 부담</div><div class="v" id="r2"></div></div><div><div class="l">평균 단가 인상</div><div class="v" id="r3"></div></div></div>
    <div class="meter" aria-hidden="true"><b id="mB"></b><i id="mI"></i></div>
    <div class="meter-l"><span>바이어 부담 0%</span><span id="mL"></span><span>100%</span></div>
    <div class="verdict" id="verdict"></div>`;
  $("negTitle").textContent = `${S.buyer === "__all" ? "전체 바이어" : S.buyer} · 2028년 기준`; $("negCnt").textContent = `${rows.length}개 품목`;
  countUp($("negHero"), prof, (v) => money(v));
  $("negDelta").textContent = `안 나눌 때보다 +${usd(prof - base)}`;
  $("r1").textContent = usd(now); countUp($("r2"), extra, (v) => usd(v) + "/년"); $("r3").textContent = pct(rev ? extra / rev : 0);
  $("mB").style.width = S.ratio + "%"; $("mI").style.left = `calc(${Math.min(100, keep * 100)}% - 1px)`; $("mL").textContent = `지금 이익 유지선 ${pct(keep)}`;
  const ok = prof >= now - 0.5, vd = $("verdict");
  vd.className = "verdict" + (ok ? " ok" : "");
  vd.innerHTML = ok ? `${ic("check")}이 비율이면 지금 이익을 지킬 수 있어요` : `${ic("alert")}지금 이익보다 ${usd(now - prof)} 적어요 · 유지선까지 ${Math.max(0, Math.ceil(keep * 100 - S.ratio))}%p 더 필요해요`;
  $("negTbl").innerHTML = `<thead><tr><th>품목</th><th class="n">수량</th><th class="n">지금 단가</th><th class="n">바이어 부담/개</th><th class="n">제안 단가</th><th class="n">2028 이익 (연)</th></tr></thead><tbody>` +
    rows.map((x) => `<tr><td>${esc(x.it.name)}</td><td class="n">${x.it.qty}</td><td class="n">${usd(x.it.price)}</td><td class="n">+${usd(x.per)}</td><td class="n">${usd(x.newPrice)}</td><td class="n">${money(x.profit)}</td></tr>`).join("") + "</tbody>";
}
$("buyers").addEventListener("click", (e) => { const b = e.target.closest("[data-buyer]"); if (!b) return; S.buyer = b.dataset.buyer; save(); renderNeg(); });
document.querySelectorAll("input[name=basis]").forEach((x) => x.onchange = () => { S.basis = x.value; save(); renderNeg(); });
$("ratio").oninput = (e) => { S.ratio = +e.target.value; save(); renderNeg(); };
$("quick").addEventListener("click", (e) => { const b = e.target.closest("[data-q]"); if (!b) return; S.ratio = +b.dataset.q; save(); renderNeg(); });

function draftFacts() {
  const rows = negRows();
  return { buyer: S.buyer === "__all" ? "our partners" : S.buyer.replace(/\s*\(.*\)/, "").replace(/^([A-Z])사$/, "$1 Co."), items: rows.map((x) => x.it.name), extra: sum(rows, (x) => x.extra), inc: sum(rows, (x) => x.r.inc), rev: sum(rows, (x) => x.r.rev), ratio: S.ratio, basis: S.basis };
}
function template(f) {
  const share = f.basis === "inc" ? `${f.ratio}% of the added duty` : `${f.ratio}% of the total duty`;
  return {
    subject: "Proposal on the 2028 Section 232 tariff change",
    body: `Dear ${f.buyer} team,\n\nThank you for your continued partnership.\n\nUnder the current U.S. Section 232 rules, the molds we supply are expected to move from a combined maximum of 15% to 25% from January 1, 2028. For this year's volumes, the added duty would be about ${usd(f.inc)} per year.\n\nTo keep our pricing stable and our partnership sustainable, we would like to propose sharing ${share}. This would mean about ${usd(f.extra)} per year, or an average unit price adjustment of ${pct(f.rev ? f.extra / f.rev : 0)}, from January 2028.\n\nWe would be glad to walk you through the numbers in a short call. Please let us know a time that works for you.\n\nBest regards,\nHanbit Precision Mold (sample company)`
  };
}
$("btnDraft").onclick = async () => {
  const f = draftFacts(), tone = $("tone").value, btn = $("btnDraft");
  btn.disabled = true; btn.innerHTML = `${ic("spark")}AI가 쓰고 있어요`; $("skel").hidden = false; $("draftBody").hidden = true;
  let o = null; const sample = await ai();
  if (sample) {
    const q = `한국 금형 회사가 미국 바이어에게 보내는 영어 이메일을 써줘.\n바이어: ${f.buyer}\n품목: ${f.items.join(", ")}\n사실: 미국 232조로 이 금형들은 2027년까지 합산 최대 15%, 2028.1.1부터 25%로 오를 예정(가정).\n연간 관세 증가액: ${usd(f.inc)}\n제안: ${f.basis === "inc" ? "늘어난 관세" : "관세 전체"}의 ${f.ratio}%를 바이어가 부담 → 연 ${usd(f.extra)}, 평균 단가 ${pct(f.rev ? f.extra / f.rev : 0)} 인상, 2028년 1월부터\n말투: ${tone}\n회사명: Hanbit Precision Mold (sample company)\n숫자는 위에 준 것만 써. 200단어 이내.\nJSON만 답해: {"subject":"...","body":"..."}`;
    try { const res = await sample(q, { modelTier: "default" }); const m = (res.text || "").match(/\{[\s\S]*\}/); if (m) o = JSON.parse(m[0]); if (o && !(o.subject && o.body)) o = null; } catch (e) { o = null; }
  }
  const out = o || template(f);
  $("dSubj").value = out.subject; $("dBody").value = out.body; $("skel").hidden = true; $("draftBody").hidden = false;
  $("draftInfo").textContent = o ? "AI가 쓴 초안이에요. 보내기 전에 고쳐 쓰세요." : "기본 템플릿이에요 (AI 연결 안 됨). 보내기 전에 고쳐 쓰세요.";
  S.mailed[S.buyer] = true; save(); renderNeg(); renderJourney(currentView());
  btn.disabled = false; btn.innerHTML = `${ic("spark")}다시 쓰기`; toast("메일 초안을 만들었어요", "복사", copyDraft);
};
async function copyDraft() {
  try { await navigator.clipboard.writeText($("dSubj").value + "\n\n" + $("dBody").value); toast("복사했어요"); }
  catch (e) { toast("복사가 막혀 있어요. 본문을 직접 선택해서 복사해 주세요"); }
}
$("copy").onclick = copyDraft;

/* ---------- 탭 ---------- */
const VIEWS = ["classify", "analysis", "negotiate"];
const currentView = () => { const h = location.hash.slice(1); return VIEWS.includes(h) ? h : "classify"; };
function route() {
  const v = currentView();
  VIEWS.forEach((id) => { $(id).hidden = id !== v; });
  document.querySelectorAll("#nav a").forEach((a) => { if (a.getAttribute("href") === "#" + v) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
  renderJourney(v); renderCta(v);
}
function renderAll() { renderList(); renderDetail(); renderAnalysis(); renderNeg(); route(); }
window.addEventListener("hashchange", () => { route(); window.scrollTo(0, 0); });
renderAll();
}
