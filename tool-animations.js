/*!
 * tool-animations.js — atlas-anim, pluto-anim (as-built / agentic toggles) and watcher-anim
 * Self-contained web components for suyashsingh.com (no dependencies).
 * Usage:  load this file with a deferred script tag, then place
 *         atlas-anim / watcher-anim elements anywhere in the page.
 * Edit CONFIG below to change the footer numbers.
 */
(() => {
  "use strict";

  const CONFIG = {
    atlasCurrent: [
      ["300+ → ~10", "WEEKLY FAILURES · RULES ERA"],
      ["97%+", "FAILURE REDUCTION"],
      ["20+", "ERROR TYPES HANDLED"],
    ],
    atlasOps: [
      ["10% → <0.0015%", "30-DAY FAILED-TASK RATE"],
      ["300+ → ~10", "WEEKLY FAILED TASKS"],
      ["8–10 HRS → 5 MIN", "REPORTING EFFORT"],
    ],
    atlasAgentic: [
      ["7", "SPECIALIZED AGENTS"],
      ["T0 – T3", "AUTHORITY BY RISK TIER"],
      ["0", "POLICY SELF-EDITS BY THE MODEL"],
    ],
    plutoCurrent: [
      ["600K+", "DEPLOYMENTS AUTOMATED"],
      ["30%", "OF TIKTOK US DATA DEPLOYS"],
      ["5 DAYS → 10 MIN", "RELEASE CYCLE"],
    ],
    plutoAgentic: [
      ["T0 – T3", "AUTHORITY BY RISK TIER"],
      ["100%", "RELEASES STILL PASS PLUTO GATES"],
      ["0", "GATE BYPASSES BY THE MODEL"],
    ],
    watcher: [
      ["100K+", "UPSTREAM TASKS WATCHED"],
      ["120+ → <15", "SLA BREACHES / QUARTER"],
      ["87%", "FEWER SLA BREACHES"],
    ],
  };

  /* ───────────────────────── shared ───────────────────────── */

  const BASE_CSS = `
  :host{display:block;container-type:inline-size;
    --bg:#0b0c0e;--line:rgba(255,255,255,.08);--line2:rgba(255,255,255,.16);
    --dim:rgba(255,255,255,.66);--faint:rgba(255,255,255,.5);
    --blue:#2f6bff;--sky:#6d9bff;--green:#22c55e;--red:#ef4444;--amber:#f59e0b;
    --mono:"Geist Mono",ui-monospace,SFMono-Regular,Menlo,monospace;
    --display:var(--site-display,"Bebas Neue",Impact,"Arial Narrow",sans-serif);--dw:var(--site-display-weight,400);
    color:#fff;font-family:var(--mono)}
  *{box-sizing:border-box;margin:0;padding:0}
  .frame{position:relative;background:var(--bg);border:1px solid var(--line);border-radius:2px;overflow:hidden;font-size:11px;letter-spacing:.03em}
  .bar{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:10px 16px;border-bottom:1px solid var(--line);font-size:9px;letter-spacing:.2em;color:var(--faint)}
  .bar .r{display:flex;align-items:center;gap:14px;white-space:nowrap}
  .live{display:inline-flex;align-items:center;gap:7px;color:var(--dim)}
  .live i{width:6px;height:6px;border-radius:50%;background:var(--green);animation:ping 1.8s infinite}
  @keyframes ping{0%{box-shadow:0 0 0 0 rgba(34,197,94,.55)}70%,100%{box-shadow:0 0 0 7px rgba(34,197,94,0)}}
  .body{transition:opacity .45s ease}
  .body.out{opacity:0}
  .foot{display:grid;grid-template-columns:repeat(3,1fr)}
  .foot>div{padding:14px 16px;border-right:1px solid var(--line)}
  .foot>div:last-child{border-right:0}
  .foot b{display:block;font-family:var(--display);font-weight:var(--dw);font-size:28px;letter-spacing:.04em;line-height:1;margin-bottom:4px}
  .foot span{font-size:8.5px;letter-spacing:.15em;color:var(--faint)}
  .in{animation:in .35s ease-out both}
  @keyframes in{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}
  @keyframes blink{50%{opacity:.25}}
  @container (max-width:480px){
    .foot{grid-template-columns:1fr}
    .foot>div{border-right:0;border-bottom:1px solid var(--line)}
    .foot>div:last-child{border-bottom:0}
    .bar .hide-sm{display:none}
    .foot>div{padding:10px 16px}
    .foot b{font-size:22px}
  }
  @media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}
  `;

  const CANCEL = Symbol("cancel");
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const footHTML = (rows) =>
    `<div class="foot">${rows.map(([v, l]) => `<div><b>${esc(v)}</b><span>${esc(l)}</span></div>`).join("")}</div>`;

  class AnimBase extends HTMLElement {
    connectedCallback() {
      if (!this.shadowRoot) {
        this.attachShadow({ mode: "open" });
        this.build();
      }
      this.reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      this.speed = this.reduced ? 0 : 1;
      this.visible = false;
      this.io = new IntersectionObserver((es) => (this.visible = es[es.length - 1].isIntersecting), { threshold: 0.15 });
      this.io.observe(this);
      const gen = (this.gen = (this.gen || 0) + 1);
      this.run(gen).catch((e) => { if (e !== CANCEL) console.error(e); });
    }
    disconnectedCallback() {
      this.gen++;
      if (this.io) this.io.disconnect();
    }
    async run(gen) {
      do { await this.scene(); } while (!this.reduced && gen === this.gen);
    }
    // Pause-aware tween: only advances while the element is on screen.
    tween(ms, fn = () => {}) {
      const g = this.gen, dur = ms * this.speed;
      return new Promise((res, rej) => {
        let t = 0, last = performance.now();
        const step = (now) => {
          if (g !== this.gen) return rej(CANCEL);
          const dt = now - last; last = now;
          if (this.visible || dur === 0) t += dt;
          const p = dur <= 0 ? 1 : Math.min(1, t / dur);
          fn(p);
          p >= 1 ? res() : requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      });
    }
    sleep(ms) { return this.tween(ms); }
    $(sel) { return this.shadowRoot.querySelector(sel); }
  }

  const ease = (p) => 1 - Math.pow(1 - p, 3);

  /* ───────────────────────── ATLAS (shared) ───────────────────────── */

  const SANS = `-apple-system,BlinkMacSystemFont,"Segoe UI",Inter,Roboto,sans-serif`;

  const ATLAS_CSS = `
  .badge{font-size:8px;letter-spacing:.16em;padding:2px 6px;border:1px solid currentColor;color:var(--green);white-space:nowrap}
  .badge.prop{color:var(--amber)}
  .stages{display:grid;grid-template-columns:repeat(var(--n),1fr);border-bottom:1px solid var(--line)}
  .stg{padding:11px 14px 0;border-right:1px solid var(--line);color:var(--faint);transition:color .3s;min-width:0}
  .stg:last-child{border-right:0}
  .stg small{display:block;font-size:8px;letter-spacing:.2em;margin-bottom:4px;white-space:nowrap}
  .stg b{display:block;font-family:var(--display);font-weight:var(--dw);font-size:19px;letter-spacing:.07em;line-height:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .stg .tr{height:2px;margin:10px -14px 0;position:relative}
  .stg .tr i{position:absolute;left:0;top:0;bottom:0;width:0;background:var(--sky)}
  .stg.on{color:#fff}
  .stg.on .tr i{width:100%;transition:width 1.6s linear}
  .stg.done{color:var(--dim)}
  .stg.done .tr i{width:100%;background:rgba(96,165,250,.4)}
  .stg.skip{color:rgba(255,255,255,.17)}
  .stg.skip b{text-decoration:line-through;text-decoration-thickness:1px}
  .stg.warn .tr i{background:var(--amber)} .stg.ok .tr i{background:var(--green)}
  .stg.loop small::after{content:" ↺";color:var(--amber)}
  .cols{display:grid;grid-template-columns:var(--cols);gap:1px;background:var(--line);border-bottom:1px solid var(--line)}
  .col{background:var(--bg);padding:14px 16px;min-height:var(--colh);display:flex;flex-direction:column;min-width:0}
  .col h4{font-weight:500;font-size:8.5px;letter-spacing:.22em;color:var(--faint);margin-bottom:12px}
  .task{display:flex;align-items:center;gap:8px;margin-bottom:10px;flex-wrap:wrap}
  .eng{font-size:8.5px;letter-spacing:.16em;padding:2px 6px;border:1px solid var(--line2);color:var(--dim)}
  .job{font-size:11px;color:#fff}
  .pill{margin-left:auto;font-size:8.5px;letter-spacing:.16em;padding:2px 7px;border:1px solid currentColor;color:var(--sky);transition:color .25s}
  .pill.red{color:var(--red)} .pill.green{color:var(--green)} .pill.amber{color:var(--amber)}
  .prog{height:3px;background:rgba(255,255,255,.06);margin-bottom:12px}
  .prog i{display:block;height:100%;width:0;background:var(--sky);transition:background .25s}
  .prog.red i{background:var(--red)} .prog.green i{background:var(--green)}
  .term{flex:1;background:rgba(0,0,0,.35);border:1px solid var(--line);padding:10px 11px;font-size:9.8px;line-height:1.55;color:rgba(255,255,255,.6);display:flex;flex-direction:column;gap:3px;overflow:hidden;min-height:120px}
  .term .w{color:#fcd34d} .term .e{color:#fca5a5}
  .term mark,.matchln mark{background:rgba(34,197,94,.18);color:#bbf7d0;padding:0 3px}
  .term .a b{color:var(--sky);font-weight:500}
  .rows{display:flex;flex-direction:column;gap:4px;font-size:9.8px;line-height:1.45}
  .rows div{padding:3px 8px;border-left:2px solid var(--line2);color:rgba(255,255,255,.7)}
  .rows .chk{border-color:var(--green);background:rgba(34,197,94,.06)} .rows .chk::before{content:"✓ ";color:var(--green)}
  .rows .bad{border-color:var(--red);background:rgba(239,68,68,.06)} .rows .bad::before{content:"✗ ";color:var(--red)}
  .rows .act{border-color:var(--sky);background:rgba(96,165,250,.06)} .rows .act::before{content:"→ ";color:var(--sky)}
  .rows .esc{border-color:var(--amber);background:rgba(245,158,11,.06);color:#fde68a} .rows .esc::before{content:"→ ";color:var(--amber)}
  .rows .new{border-color:var(--green);color:#bbf7d0} .rows .new::before{content:"+ ";color:var(--green)}
  .gate{margin-top:8px;padding:6px 9px;border:1px solid var(--line2);font-size:9px;letter-spacing:.08em;color:var(--faint);display:flex;gap:4px 10px;flex-wrap:wrap;align-items:center;opacity:0;transition:opacity .3s}
  .gate.show{opacity:1}
  .gate b{font-family:var(--display);font-weight:var(--dw);font-size:14px;letter-spacing:.1em;color:#fff;margin-right:2px}
  .gate span::before{content:"○ "}
  .gate span.on{color:var(--green)} .gate span.on::before{content:"✓ "}
  .card{margin:8px 0 2px;padding:9px 11px;border:1px solid var(--line2);border-radius:5px;background:#0f141e;font-family:${SANS};font-size:11px;line-height:1.4;letter-spacing:0;color:rgba(255,255,255,.78);display:none}
  .card.show{display:block;animation:in .35s ease-out both}
  .card .ct{font-weight:700;color:#fff;margin-bottom:3px;display:flex;gap:6px;align-items:center}
  .card .ct span{font-size:8.5px;padding:1px 4px;background:rgba(255,255,255,.1);border-radius:3px;color:var(--dim);font-weight:600}
  .card .ct em{margin-left:auto;font-style:normal;font-weight:400;font-size:10px;color:var(--faint)}
  .card .cb{display:flex;gap:6px;margin-top:8px}
  .card .who{margin-top:6px;font-size:10px;color:var(--faint);min-height:13px}
  .btn{font-size:10.5px;font-weight:600;padding:3px 10px;border:1px solid rgba(255,255,255,.22);border-radius:4px;color:#fff;transition:transform .15s,background .25s,border-color .25s,color .25s}
  .btn.pri{background:var(--blue);border-color:var(--blue)}
  .btn.press{transform:scale(.93);background:#1d6ae5}
  .btn.done{background:transparent;border-color:rgba(34,197,94,.55);color:var(--green)}
  .res{margin-top:auto;padding-top:12px;opacity:0;transform:translateY(6px);transition:opacity .4s,transform .4s}
  .res.on{opacity:1;transform:none}
  .res b{display:block;font-family:var(--display);font-weight:var(--dw);font-size:34px;letter-spacing:.06em;line-height:1;margin-bottom:4px}
  .res span{font-size:8.5px;letter-spacing:.14em;color:var(--dim)}
  .res.green b{color:var(--green)} .res.amber b{color:var(--amber)} .res.sky b{color:var(--sky)}
  @container (max-width:820px){
    .cols{grid-template-columns:1fr}
    .col{min-height:0}
    .col:last-child{min-height:var(--colhm)}
  }
  @container (max-width:560px){
    .stg{padding:9px 6px 0}
    .stg small{font-size:7px;letter-spacing:.1em}
    .stg b{font-size:12px;letter-spacing:.03em;visibility:hidden}
    .stg.on b{visibility:visible;overflow:visible}
    .stg .tr{margin:8px -6px 0}
  }
    /* wide enough to sit side by side: less empty space, smaller headings, larger labels */
  @container (min-width:821px){
    .bar{padding:7px 16px;font-size:9.4px}
    .badge{font-size:9.4px}
    .stg{padding:8px 14px 0}.stg small{font-size:9.4px;margin-bottom:3px}.stg b{font-size:14px}.stg .tr,.stg div{margin-top:7px}
    .foot>div{padding:8px 16px;display:flex;align-items:baseline;gap:10px;flex-wrap:wrap}.foot b{font-size:18px;margin:0}.foot span{font-size:9.2px;letter-spacing:.1em}

    .col{padding:10px 14px}.col h4{font-size:9.2px;margin-bottom:8px}.job{font-size:11.5px}.eng,.pill{font-size:9px}
    .term,.rows,.matchln{font-size:10.2px}.term{min-height:96px;padding:8px 10px}.gate{font-size:9.4px;padding:5px 9px;letter-spacing:.03em;gap:3px 8px}.gate b{font-size:12px}
    .card{margin:6px 0 2px;padding:7px 11px}.card .cb{margin-top:6px}.card .who{margin-top:4px}
    .res{padding-top:8px;display:flex;align-items:baseline;gap:3px 10px;flex-wrap:wrap}.res b{font-size:18px;letter-spacing:.04em;margin:0}.res span{font-size:9.2px;letter-spacing:.1em}
  }
  @container (min-width:821px) and (max-width:1000px){.col{min-height:calc(var(--colh)*1.08)}}
  `;

  class AtlasBase extends AnimBase {
    shell({ tag, badge, badgeCls, aria, stages, cols, colh, colhm, columns, foot }) {
      const st = stages.map(([n, cls], i) =>
        `<div class="stg ${cls || ""}"><small>0${i + 1}</small><b>${n}</b><div class="tr"><i></i></div></div>`).join("");
      this.shadowRoot.innerHTML = `
      <style>${BASE_CSS}${ATLAS_CSS}${this.extraCSS || ""}</style>
      <div class="frame" role="img" aria-label="${esc(aria)}">
        <div class="bar">
          <span>${tag}</span>
          <span class="r"><span class="badge ${badgeCls}">${badge}</span><span class="live hide-sm"><i></i><span class="inc">—</span></span></span>
        </div>
        <div class="stages" style="--n:${stages.length}">${st}</div>
        <div class="body"><div class="cols" style="--cols:${cols};--colh:${colh}px;--colhm:${colhm}px">${columns}</div></div>
        ${footHTML(foot)}
      </div>`;
      this.stgEls = [...this.shadowRoot.querySelectorAll(".stg")];
      this.stgBase = stages.map(([, c]) => c || "");
      this.skipped = new Set();
    }
    stage(i, tone = "") {
      this.stgEls.forEach((s, j) => {
        let st = j < i ? (this.skipped.has(j) ? "skip" : "done") : j === i ? "on" : "";
        if (j === i && tone) st += " " + tone;
        s.className = `stg ${this.stgBase[j]} ${st}`;
      });
    }
    skip(i) { this.skipped.add(i); }
    pill(el, text, tone = "") { el.textContent = text; el.className = "pill " + tone; }
    line(parent, cls, html, max = 0) {
      const d = document.createElement("div");
      d.className = (cls ? cls + " " : "") + "in";
      d.innerHTML = html;
      parent.appendChild(d);
      if (max) while (parent.children.length > max) parent.firstChild.remove();
      return d;
    }
    async press(btn, label) {
      btn.classList.add("press"); await this.sleep(220);
      btn.className = "btn done"; btn.textContent = label;
    }
    result(el, tone, big, small) {
      el.querySelector("b").textContent = big;
      el.querySelector("span").textContent = small;
      el.className = "res on " + tone;
    }
  }

  /* ───────────────────── ATLAS · AS BUILT (rules engine) ───────────────────── */

  const RULES = [
    ["TRANSIENT_INFRA", "/Connection reset|preempted|503/"],
    ["SPARK_MEMORY", "/OutOfMemoryError|exit code 137/"],
    ["PARTITION_SKEW", "/skew|> 10x median/"],
    ["LOW_DATA_VOLUME", "/row_count < 1000/"],
    ["SCHEMA_DRIFT", "/cannot resolve column/"],
  ];

  const CURRENT_SCENARIOS = [
    {
      id: "INC-4471", engine: "SPARK", job: "ods_ad_events_hi",
      logs: [["", "attempt 1 · stage 3 / 9"], ["w", "WARN container preempted by YARN"], ["e", "ERROR Connection reset by peer"]],
      match: 0, token: "Connection reset",
      resolve: [["act", "playbook: rerun task"], ["chk", "retry budget 1 / 3"], ["chk", "no platform incident active"]],
      result: ["green", "RESOLVED", "RERUN SUCCEEDED · NO HUMAN PAGED"],
    },
    {
      id: "INC-4472", engine: "SPARK", job: "dwd_ad_impression_di",
      logs: [["", "stage 14 (shuffle) 1,912 / 2,000"], ["e", "ERROR java.lang.OutOfMemoryError"], ["e", "executor 41 · exit code 137"]],
      match: 1, token: "OutOfMemoryError",
      resolve: [["act", "playbook: bump memory within limits"], ["chk", "executor 8g → 12g ≤ ceiling 16g"], ["chk", "cost within budget"]],
      result: ["green", "RESOLVED", "BOUNDED MEMORY CHANGE · REDEPLOYED"],
    },
    {
      id: "INC-4473", engine: "SPARK", job: "dws_campaign_perf_di",
      logs: [["", "task 1913 runtime 47m · median 2m"], ["w", "WARN skew: task > 10x median"], ["e", "ERROR executor lost · memory at 16g"]],
      match: 2, token: "> 10x median",
      resolve: [["act", "playbook: move to larger container"], ["bad", "memory already at ceiling 16g"], ["esc", "boundary limit → needs approval"]],
      approve: {
        title: "Approve container change?",
        body: "dws_campaign_perf_di · skew on 1 key (38% of rows). Move to large pool. Rollback: restore pool.",
        who: "approved by @campaign-dw-owner · 1 tap",
      },
      result: ["green", "RESOLVED", "APPROVED IN 1 TAP · REDEPLOYED"],
    },
    {
      id: "INC-4474", engine: "PYTHON", job: "dim_region_enrich_di",
      logs: [["", "load geo_lookup UDF · 2.1M rows"], ["e", "ERROR geo_lookup returned NULL for 14%"], ["e", "assertion failed: region coverage"]],
      match: -1,
      resolve: [["esc", "no rule matched → unknown queue"], ["esc", "owner notified with log evidence"]],
      learn: [["act", "on-call reviews unknown queue"], ["new", "rule GEO_UDF_NULL added"]],
      newRule: ["GEO_UDF_NULL", "/geo_lookup returned NULL/"],
      result: ["sky", "LEARNED", "UNKNOWN → HUMAN REVIEW → NEW RULE"],
    },
  ];

  const CURRENT_EXTRA_CSS = `
  .dict{display:flex;flex-direction:column;gap:3px;font-size:9.4px}
  .rule{display:grid;grid-template-columns:112px minmax(0,1fr);gap:8px;padding:4px 8px;border-left:2px solid var(--line2);color:rgba(255,255,255,.45);transition:background .15s,border-color .15s}
  .rule b{font-weight:500;color:rgba(255,255,255,.78);letter-spacing:.05em;font-size:8.8px}
  .rule code{font-family:var(--mono);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .rule.scan{background:rgba(96,165,250,.1);border-left-color:var(--sky)}
  .rule.hit{background:rgba(34,197,94,.1);border-left-color:var(--green)} .rule.hit b{color:var(--green)}
  .rule.miss{background:rgba(245,158,11,.1);border-left-color:var(--amber)} .rule.miss b{color:var(--amber)}
  .rule.unk{border-left-style:dashed}
  .rule.added{animation:added 1.8s ease-out both}
  @keyframes added{0%{background:rgba(34,197,94,.4);opacity:0}25%{opacity:1}100%{background:rgba(34,197,94,.08)}}
  .rule.added b{color:var(--green)}
  .matchln{margin-top:10px;font-size:9.8px;line-height:1.5;color:var(--dim);min-height:30px}
  .src{margin-top:auto;padding-top:10px;font-size:8.5px;letter-spacing:.14em;color:var(--faint)}
  `;

  class AtlasCurrentAnim extends AtlasBase {
    build() {
      this.extraCSS = CURRENT_EXTRA_CSS;
      this.shell({
        tag: `TOOL-01 · ATLAS<span class="hide-sm"> · AUTO-REMEDIATION</span>`,
        badge: "AS BUILT · RULES ENGINE", badgeCls: "",
        aria: "Atlas as built: a scheduled scan finds a failed task, a rules dictionary classifies the error, a bounded playbook resolves it, risky changes go to a one-tap approval card, and Pluto validates before redeploying. Unknown failures go to human review and become new rules.",
        stages: [["DETECT"], ["CLASSIFY"], ["RESOLVE"], ["APPROVE"], ["REDEPLOY"], ["LEARN", "loop"]],
        cols: ".95fr 1fr 1.12fr", colh: 318, colhm: 300,
        columns: `
          <div class="col">
            <h4>FAILED TASK · CRON SCAN</h4>
            <div class="task"><span class="eng"></span><span class="job"></span><span class="pill"></span></div>
            <div class="prog"><i></i></div>
            <div class="term"></div>
          </div>
          <div class="col">
            <h4>RULES DICTIONARY · REGEX → CLASS</h4>
            <div class="dict"></div>
            <div class="matchln"></div>
            <div class="src">NO LLM IN THE LOOP · DETERMINISTIC MATCH</div>
          </div>
          <div class="col">
            <h4>BOUNDED ACTION</h4>
            <div class="rows"></div>
            <div class="card">
              <div class="ct">Atlas <span>APP</span><em>action card</em></div>
              <div class="cbody"></div>
              <div class="cb"><span class="btn pri">Approve</span><span class="btn">Reject</span><span class="btn">View logs</span></div>
              <div class="who"></div>
            </div>
            <div class="gate"><b>PLUTO</b><span>SQL SYNTAX</span><span>FIELDS</span><span>SCHEDULE</span></div>
            <div class="res"><b></b><span></span></div>
          </div>`,
        foot: CONFIG.atlasCurrent,
      });
      const $ = (s) => this.$(s);
      this.el = {
        body: $(".body"), inc: $(".inc"), eng: $(".eng"), job: $(".job"), pill: $(".pill"), prog: $(".prog"),
        bar: $(".prog i"), term: $(".term"), dict: $(".dict"), matchln: $(".matchln"), rows: $(".rows"),
        card: $(".card"), cbody: $(".cbody"), approve: $(".card .btn.pri"), who: $(".card .who"),
        gate: $(".gate"), gates: [...this.shadowRoot.querySelectorAll(".gate span")], res: $(".res"),
      };
      this.idx = 0;
    }
    renderDict() {
      this.el.dict.innerHTML = RULES.map(([c, r]) => `<div class="rule"><b>${c}</b><code>${esc(r)}</code></div>`).join("")
        + `<div class="rule unk"><b>UNKNOWN</b><code>— no pattern matched —</code></div>`;
      this.ruleEls = [...this.el.dict.children];
    }
    async scene() {
      const s = CURRENT_SCENARIOS[this.idx++ % CURRENT_SCENARIOS.length];
      const e = this.el;
      e.term.innerHTML = e.rows.innerHTML = e.matchln.innerHTML = e.who.textContent = "";
      this.renderDict();
      e.card.className = "card"; e.approve.className = "btn pri"; e.approve.textContent = "Approve";
      e.gate.className = "gate"; e.gates.forEach((g) => (g.className = ""));
      e.res.className = "res"; e.prog.className = "prog"; e.bar.style.width = "0%";
      this.skipped = new Set(); this.stage(-1);
      e.inc.textContent = s.id; e.eng.textContent = s.engine; e.job.textContent = s.job;
      this.pill(e.pill, "FAILED", "red");
      e.body.classList.remove("out");
      await this.sleep(300);

      // 01 DETECT — 6-hourly cron over the last 7 days of failed instances
      this.stage(0);
      this.pill(e.pill, "SCANNING");
      this.line(e.term, "a", `<b>cron 06:00</b> · scan failed instances · last 7d`);
      await this.tween(900, (p) => (e.bar.style.width = (ease(p) * 100).toFixed(1) + "%"));
      e.prog.className = "prog red";
      this.pill(e.pill, "FAILED", "red");
      const logEls = [];
      for (const [c, t] of s.logs) { logEls.push(this.line(e.term, c, esc(t))); await this.sleep(380); }
      await this.sleep(300);

      // 02 CLASSIFY — walk the dictionary top to bottom
      this.stage(1);
      this.pill(e.pill, "CLASSIFYING");
      const stop = s.match >= 0 ? s.match : this.ruleEls.length - 1;
      for (let i = 0; i <= stop; i++) {
        this.ruleEls[i].classList.add("scan");
        await this.sleep(230);
        if (i < stop) this.ruleEls[i].classList.remove("scan");
      }
      this.ruleEls[stop].className = "rule " + (s.match >= 0 ? "hit" : "unk miss");
      if (s.match >= 0) {
        const hitLine = logEls.find((l) => l.textContent.includes(s.token));
        if (hitLine) hitLine.innerHTML = esc(hitLine.textContent).replace(esc(s.token), `<mark>${esc(s.token)}</mark>`);
        e.matchln.innerHTML = `match <mark>${esc(s.token)}</mark> → <b style="color:var(--green);font-weight:500">${RULES[s.match][0]}</b>`;
      } else {
        e.matchln.innerHTML = `no pattern matched → <b style="color:var(--amber);font-weight:500">UNKNOWN</b>`;
      }
      await this.sleep(700);

      // 03 RESOLVE — category playbook inside hard limits
      this.stage(2, s.match < 0 ? "warn" : "");
      this.pill(e.pill, s.match < 0 ? "UNCLASSIFIED" : "RESOLVING", s.match < 0 ? "amber" : "");
      for (const [c, t] of s.resolve) { await this.sleep(430); this.line(e.rows, c, esc(t)); }
      await this.sleep(500);

      // 04 APPROVE — only at a limit or on ambiguity
      if (s.approve) {
        this.stage(3, "warn");
        this.pill(e.pill, "AWAITING APPROVAL", "amber");
        e.cbody.innerHTML = `<b style="color:#fff">${esc(s.approve.title)}</b><br>${esc(s.approve.body)}`;
        e.card.className = "card show";
        await this.sleep(1500);
        await this.press(e.approve, "✓ Approved");
        e.who.textContent = s.approve.who;
        await this.sleep(700);
      } else {
        this.skip(3);
        if (s.match >= 0) this.line(e.rows, "chk", "within limits · no approval needed");
      }

      if (s.match >= 0) {
        // 05 REDEPLOY — Pluto validates before the task runs again
        this.stage(4);
        this.pill(e.pill, "VALIDATING");
        e.gate.classList.add("show");
        for (const g of e.gates) { await this.sleep(330); g.className = "on"; }
        await this.sleep(250);
        this.stage(4, "ok");
        this.pill(e.pill, "RERUNNING");
        e.prog.className = "prog"; e.bar.style.width = "0%";
        await this.tween(1100, (p) => (e.bar.style.width = (ease(p) * 100).toFixed(1) + "%"));
        e.prog.className = "prog green";
        this.pill(e.pill, "SUCCEEDED", "green");
        this.skip(5);
        this.stage(6);
      } else {
        // 06 LEARN — reviewed unknowns become new rules
        this.skip(3); this.skip(4);
        this.stage(5, "warn");
        this.pill(e.pill, "IN REVIEW", "amber");
        for (const [c, t] of s.learn) { await this.sleep(650); this.line(e.rows, c, esc(t)); }
        const [n, r] = s.newRule;
        const added = document.createElement("div");
        added.className = "rule added"; added.innerHTML = `<b>${n}</b><code>${esc(r)}</code>`;
        e.dict.insertBefore(added, this.ruleEls[this.ruleEls.length - 1]);
        await this.sleep(500);
        this.pill(e.pill, "RULE ADDED", "green");
        this.stage(5, "ok");
      }
      this.result(e.res, ...s.result);
      await this.sleep(2900);
      e.body.classList.add("out");
      await this.sleep(480);
    }
  }

  /* ───────────────────── AGENTIC TARGET (proposed) · shared engine ───────────────────── */

  const TIERS = [["T0", "OBSERVE"], ["T1", "BOUNDED"], ["T2", "REVIEW"], ["T3", "CONTROLLED"]];

  const AGENTIC_EXTRA_CSS = `
  .agent{font-family:var(--display);font-weight:var(--dw);font-size:24px;letter-spacing:.06em;line-height:1;margin-bottom:7px;min-height:24px}
  .chip:empty{visibility:hidden}
  .chip{align-self:flex-start;font-size:8px;letter-spacing:.16em;padding:2px 6px;border:1px solid var(--line2);color:var(--dim);margin-bottom:10px;min-height:17px}
  .trace{flex:1;background:rgba(0,0,0,.35);border:1px solid var(--line);padding:10px 11px;font-size:9.6px;line-height:1.5;color:rgba(255,255,255,.65);display:flex;flex-direction:column;gap:3px;overflow:hidden;min-height:150px}
  .trace span{color:var(--sky)}
  .trace .w{color:#fcd34d}
  .json{flex:1;font-size:9.4px;line-height:1.75;background:rgba(0,0,0,.35);border:1px solid var(--line);padding:10px 11px;overflow:hidden}
  .json div{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:rgba(255,255,255,.28);padding:0 3px;transition:background .7s,color .3s}
  .json div.set{color:rgba(255,255,255,.82)}
  .json div.w{background:rgba(96,165,250,.2);transition:none}
  .json .k{color:#93c5fd} .json div:not(.set) .k{color:rgba(147,197,253,.35)}
  .json .v{color:#bbf7d0} .json .v.amb{color:#fde68a} .json .v.red{color:#fca5a5}
  .contract{margin-top:8px;font-size:8.5px;letter-spacing:.14em;color:var(--faint)}
  .tiers{display:grid;grid-template-columns:repeat(4,1fr);gap:3px;margin-bottom:9px}
  .tier{border:1px solid var(--line2);padding:4px 6px 5px;font-size:7.5px;letter-spacing:.12em;color:var(--faint);transition:all .2s;min-width:0;overflow:hidden}
  .tier b{display:block;font-family:var(--display);font-weight:var(--dw);font-size:17px;letter-spacing:.06em;color:rgba(255,255,255,.35);line-height:1.05}
  .tier.scan{border-color:var(--sky)}
  .tier.on{color:#fff}
  .tier.on b{color:#fff}
  .tier.on.t0,.tier.on.t1{border-color:var(--green);background:rgba(34,197,94,.12)}
  .tier.on.t2{border-color:var(--amber);background:rgba(245,158,11,.12)}
  .tier.on.t3{border-color:var(--red);background:rgba(239,68,68,.12)}
  .auth{font-size:9.5px;letter-spacing:.12em;min-height:15px;margin-bottom:8px}
  .auth.green{color:var(--green)} .auth.amber{color:var(--amber)} .auth.red{color:var(--red)}
  .note{font-size:9.5px;color:#fde68a;margin-top:6px;min-height:14px}
  .note:not(:empty)::before{content:"⚑ ";color:var(--amber)}
    @container (min-width:821px){
    .agent{font-size:15px;min-height:15px;margin-bottom:5px}.chip{font-size:9px;margin-bottom:7px}.trace{font-size:9.8px;line-height:1.42;gap:2px;padding:7px 10px}.json{font-size:9.6px;line-height:1.6;padding:7px 10px}
    .auth{margin-bottom:5px}.note{margin-top:4px}.tier{font-size:8.4px;letter-spacing:.06em}.tier b{font-size:13px}.rows{gap:3px}
  }
  `;

  // cfg: { tag, aria, foot, agents[[stage,name,chip]], keys{...}, px{...}, hypWord, open(s), plan(s), scenarios[] }
  class AgenticAnim extends AtlasBase {
    build() {
      const c = this.cfg;
      this.extraCSS = AGENTIC_EXTRA_CSS;
      this.shell({
        tag: c.tag, badge: "PROPOSED DESIGN · NOT DEPLOYED", badgeCls: "prop", aria: c.aria,
        stages: c.agents.map(([s]) => [s]),
        cols: "1.12fr 1fr 1.1fr", colh: 440, colhm: 470,
        columns: `
          <div class="col">
            <h4>ACTIVE AGENT</h4>
            <div class="agent">—</div>
            <div class="chip"></div>
            <div class="trace"></div>
          </div>
          <div class="col">
            <h4>${c.recordTitle}</h4>
            <div class="json"></div>
            <div class="contract">EVERY HANDOFF + TOOL CALL VALIDATES AGAINST SCHEMA</div>
          </div>
          <div class="col">
            <h4>POLICY GATE · AUTHORITY BY RISK TIER</h4>
            <div class="tiers">${TIERS.map(([t, n], i) => `<div class="tier t${i}"><b>${t}</b>${n}</div>`).join("")}</div>
            <div class="auth"></div>
            <div class="rows"></div>
            <div class="note"></div>
            <div class="card">
              <div class="ct">${c.appName} <span>APP</span><em>tier 2 · review</em></div>
              <div class="cbody"></div>
              <div class="cb"><span class="btn pri">Approve</span><span class="btn">Reject</span><span class="btn">Evidence</span></div>
              <div class="who"></div>
            </div>
            <div class="gate"><b>VERIFY</b></div>
            <div class="res"><b></b><span></span></div>
          </div>`,
        foot: c.foot,
      });
      const $ = (s) => this.$(s);
      this.el = {
        body: $(".body"), inc: $(".inc"), agent: $(".agent"), chip: $(".chip"), trace: $(".trace"), json: $(".json"),
        tiers: [...this.shadowRoot.querySelectorAll(".tier")], auth: $(".auth"), rows: $(".rows"), note: $(".note"),
        card: $(".card"), cbody: $(".cbody"), approve: $(".card .btn.pri"), who: $(".card .who"),
        gate: $(".gate"), res: $(".res"),
      };
      this.idx = 0;
    }
    renderJSON(id) {
      const keys = Object.values(this.cfg.keys);
      this.el.json.innerHTML = "<div class=\"set\">{</div>" + keys.map((k, i) =>
        `<div data-k="${k}">&nbsp;&nbsp;<span class="k">"${k}"</span>: <span class="v">…</span>${i < keys.length - 1 ? "," : ""}</div>`).join("") + "<div class=\"set\">}</div>";
      this.keyEls = Object.fromEntries([...this.el.json.querySelectorAll("[data-k]")].map((d) => [d.dataset.k, d]));
      this.set("id", `"${id}"`);
    }
    set(role, val, tone = "") {
      const d = this.keyEls[this.cfg.keys[role]];
      const v = d.querySelector(".v");
      v.textContent = val; v.className = "v " + tone;
      d.classList.add("set", "w");
      requestAnimationFrame(() => requestAnimationFrame(() => d.classList.remove("w")));
    }
    agent(i, tone = "") {
      const [, name, chip] = this.cfg.agents[i];
      this.stage(i, tone);
      this.el.agent.textContent = name;
      this.el.chip.textContent = chip;
    }
    tr(role, text, cls = "") {
      this.line(this.el.trace, cls, `<span>[${this.cfg.px[role]}]</span> ${esc(text)}`, 11);
    }
    async scene() {
      const c = this.cfg;
      const s = c.scenarios[this.idx++ % c.scenarios.length];
      const e = this.el;
      const fmt = (v) => (typeof v === "number" ? v.toFixed(2) : v);
      e.trace.innerHTML = e.rows.innerHTML = e.note.textContent = e.auth.textContent = e.who.textContent = "";
      e.auth.className = "auth";
      e.tiers.forEach((t, i) => (t.className = `tier t${i}`));
      e.card.className = "card"; e.approve.className = "btn pri"; e.approve.textContent = "Approve";
      e.gate.className = "gate"; e.gate.innerHTML = "<b>VERIFY</b>";
      e.res.className = "res";
      e.agent.textContent = "—"; e.chip.textContent = "";
      this.skipped = new Set(); this.stage(-1);
      e.inc.textContent = s.id;
      this.renderJSON(s.id);
      e.body.classList.remove("out");
      await this.sleep(300);

      // 1 OBSERVE
      this.agent(0);
      this.tr("observe", c.open(s), "w");
      for (let i = 0; i < s.evidence.length; i++) {
        await this.sleep(360);
        const [src, fact] = s.evidence[i];
        this.tr("observe", `read ${src} → ${fact}`);
        this.set("evidence", `[ ${i + 1} cited fact${i ? "s" : ""} ]`);
      }
      await this.sleep(450);

      // 2 REASON
      this.agent(1);
      for (const [h, v] of s.hyp) { await this.sleep(420); this.tr("reason", `${c.hypWord} ${h} · ${fmt(v)}`); }
      this.set("cls", `"${s.cls}"`);
      this.set("hyp", `[${s.hyp.map(([h, v]) => `${h} ${fmt(v)}`).join(", ")}]`);
      await this.sleep(550);

      // 3 PLAN
      this.agent(2);
      const [p1, p2] = c.plan(s);
      await this.sleep(300);
      this.tr("plan", p1);
      this.set("playbook", `"${s.playbook}"`);
      await this.sleep(400);
      this.tr("plan", p2);
      this.set("action", s.action, s.tier >= 3 ? "amb" : "");
      this.set("rollback", s.rollback, s.rollback === "null" ? "amb" : "");
      await this.sleep(550);

      // 4 AUTHORIZE — tier decides, not confidence
      this.agent(3, s.tier >= 2 ? "warn" : "");
      for (const [cl, t] of s.guards) { await this.sleep(360); this.line(e.rows, cl, esc(t)); }
      const allOk = s.guards.every(([cl]) => cl === "chk");
      this.set("guards", allOk ? `{"all_passed":true}` : `{"review_required":true}`, allOk ? "" : "amb");
      for (let i = 0; i <= s.tier; i++) {
        e.tiers.forEach((t, j) => t.classList.toggle("scan", j === i));
        await this.sleep(200);
      }
      e.tiers.forEach((t, j) => { t.classList.remove("scan"); t.classList.toggle("on", j === s.tier); });
      this.set("tier", String(s.tier), s.tier >= 3 ? "red" : s.tier === 2 ? "amb" : "");
      e.auth.className = "auth " + s.auth[0]; e.auth.textContent = s.auth[1];
      this.tr("authorize", `risk tier ${s.tier} → ${s.auth[1].toLowerCase()}`);
      this.set("approval", s.approval, s.tier >= 2 ? "amb" : "");
      if (s.note) { await this.sleep(300); e.note.textContent = s.note; }
      if (s.card) {
        await this.sleep(400);
        e.cbody.innerHTML = `<b style="color:#fff">${esc(s.card.title)}</b><br>${esc(s.card.body)}`;
        e.card.className = "card show";
        await this.sleep(1500);
        await this.press(e.approve, "✓ Approved");
        e.who.textContent = s.card.who;
        this.tr("authorize", "owner approved · decision recorded");
      }
      await this.sleep(700);

      // 5 EXECUTE
      this.agent(4);
      for (const t of s.exec) { await this.sleep(480); this.tr("execute", t); }
      await this.sleep(400);

      // 6 VERIFY
      if (s.verify) {
        this.agent(5);
        e.gate.className = "gate show";
        const spans = s.verify.map((v) => { const sp = document.createElement("span"); sp.textContent = v; e.gate.appendChild(sp); return sp; });
        const win = document.createElement("span"); win.style.marginLeft = "auto"; win.textContent = s.window || "30M WINDOW"; e.gate.appendChild(win);
        for (const sp of spans) { await this.sleep(340); sp.className = "on"; }
        this.tr("verify", `${s.verify.join(" · ").toLowerCase()} ok`);
        this.set("verification", s.verification);
      } else {
        this.skip(5);
        this.set("verification", s.verification, "amb");
      }
      await this.sleep(500);

      // 7 LEARN
      this.agent(6);
      for (const t of s.learn) { await this.sleep(420); this.tr("learn", t); }
      this.stage(6, s.tier >= 3 ? "warn" : "ok");
      this.result(e.res, ...s.result);
      await this.sleep(3200);
      e.body.classList.add("out");
      await this.sleep(480);
    }
  }

  /* ── Atlas · agentic config (from the Atlas Architecture & AI Agents Guide, pp. 6–8) ── */
  class AtlasAgenticAnim extends AgenticAnim {}
  AtlasAgenticAnim.prototype.cfg = {
    tag: `TOOL-01 · ATLAS<span class="hide-sm"> · AGENTIC CONTROL PLANE</span>`,
    aria: "Proposed agentic Atlas: seven specialized agents pass a typed case record. Authority to act comes from a risk tier, not model confidence. Tier 1 changes run automatically with verification, tier 2 needs one-tap owner approval, and tier 3 is escalated to two-person human review.",
    recordTitle: "CASE RECORD · TYPED HANDOFF", appName: "Atlas",
    foot: [["7", "SPECIALIZED AGENTS"], ["T0 – T3", "AUTHORITY BY RISK TIER"], ["0", "POLICY SELF-EDITS BY THE MODEL"]],
    agents: [
      ["OBSERVE", "EVIDENCE AGENT", "READ-ONLY TOOLS"], ["REASON", "DIAGNOSIS AGENT", "SCHEMA OUTPUT"],
      ["PLAN", "REMEDIATION AGENT", "POLICY ENGINE"], ["AUTHORIZE", "APPROVAL ORCHESTRATOR", "HUMAN GATE"],
      ["EXECUTE", "EXECUTION AGENT", "TOOL GATEWAY"], ["VERIFY", "VERIFICATION AGENT", "PLUTO + CHECKS"],
      ["LEARN", "CASE MEMORY", "NO SELF-EDIT"],
    ],
    keys: { id: "case_id", cls: "failure_class", evidence: "evidence", hyp: "hypotheses", playbook: "playbook_version",
      action: "proposed_action", guards: "guardrail_checks", tier: "risk_tier", approval: "approval",
      verification: "verification", rollback: "rollback" },
    px: { observe: "evidence", reason: "diagnosis", plan: "remediation", authorize: "orchestrator", execute: "execution", verify: "verification", learn: "memory" },
    hypWord: "hypothesis",
    open: (s) => `case opened · ${s.job} failed`,
    plan: (s) => [`select playbook ${s.playbook}`, "minimal, reversible plan"],
    scenarios: [
      {
        id: "C-7731", job: "dwd_ad_impression_di",
        evidence: [["task_log", "executor OOM · exit 137"], ["resource_history", "input +41% over 7d"], ["lineage", "12 downstream · 1 D1"], ["platform_health", "no active incident"]],
        hyp: [["memory_pressure", 0.93], ["data_skew", 0.21]],
        cls: "spark_memory", playbook: "spark-memory/v4",
        action: `{"tool":"update_resources","executor_gb":+4}`, rollback: `{"tool":"restore_resources"}`,
        guards: [["chk", "action in allowlist"], ["chk", "12g ≤ ceiling 16g"], ["chk", "cost budget ok"], ["chk", "rollback snapshot taken"]],
        tier: 1, auth: ["green", "AUTO-EXECUTE · AUDIT + VERIFY"], approval: `{"required":false}`,
        exec: ["update_resources(executor_gb:+4) · idem c7731-1", "receipt ✓ · rerun task"],
        verify: ["TASK", "SLA", "COST"], verification: `{"window_min":30,"passed":true}`,
        learn: ["store case · fingerprint spark_oom/shuffle", "replay set +1 · policy unchanged"],
        result: ["green", "RECOVERED", "TIER 1 · AUTO-EXECUTED · VERIFIED IN 30M WINDOW"],
      },
      {
        id: "C-7732", job: "dws_campaign_perf_di",
        evidence: [["task_log", "executor lost · memory at 16g"], ["partition_stats", "1 key = 38% of rows"], ["resource_history", "ceiling hit 3× in 7d"], ["ownership", "@campaign-dw-owner"]],
        hyp: [["data_skew", 0.89], ["memory_pressure", 0.4]],
        cls: "partition_skew", playbook: "partition-skew/v2",
        action: `{"tool":"move_container","pool":"large"}`, rollback: `{"tool":"restore_pool"}`,
        guards: [["chk", "action in allowlist"], ["esc", "container change → review tier"], ["chk", "cost budget ok"], ["chk", "rollback snapshot taken"]],
        tier: 2, auth: ["amber", "ONE-TAP OWNER APPROVAL"], approval: `{"required":true,"by":"@owner"}`,
        card: { title: "Approve container change?", body: "Skew on 1 key (38% of rows). Pool standard → large. Verify 30m. Rollback: restore pool.", who: "approved by @campaign-dw-owner · 1 tap" },
        exec: ["move_container(pool:large) · idem c7732-1", "receipt ✓ · rerun task"],
        verify: ["TASK", "SLA", "QUALITY", "COST"], verification: `{"window_min":30,"passed":true}`,
        learn: ["store case + human decision", "counts toward promotion gate"],
        result: ["green", "RECOVERED", "TIER 2 · OWNER APPROVED · VERIFIED"],
      },
      {
        id: "C-7733", job: "fct_orders_di",
        evidence: [["task_log", "cannot resolve `campaign_id`"], ["deploy_history", "upstream change 01:12"], ["schema_diff", "campaign_id → cmp_id"], ["lineage", "34 downstream consumers"]],
        hyp: [["schema_drift", 0.88], ["upstream_rename", 0.84]],
        cls: "schema_drift", playbook: "schema-drift/v1",
        action: `{"tool":"notify_owner","attach":["diff","impact"]}`, rollback: `null`,
        guards: [["chk", "action in allowlist"], ["bad", "semantics change · 34 consumers"], ["bad", "top hypotheses too close"]],
        tier: 3, auth: ["red", "TWO-PERSON REVIEW · NO AUTO-FIX"], approval: `{"required":true,"by":"2 reviewers"}`,
        note: "confidence 0.88 is evidence, not permission",
        exec: ["notify_owner(diff, impact) · ticket opened", "hold downstream to protect D1"],
        verify: null, verification: `{"status":"handed_off"}`,
        learn: ["store case for offline replay", "no policy change without human review"],
        result: ["amber", "ESCALATED", "TIER 3 · HUMANS DECIDE · DIAGNOSIS ATTACHED"],
      },
    ],
  };

  /* ── Pluto · agentic config (PROPOSED — mirrors the Atlas guide's control-plane pattern) ── */
  class PlutoAgenticAnim extends AgenticAnim {}
  PlutoAgenticAnim.prototype.cfg = {
    tag: `TOOL-02 · PLUTO<span class="hide-sm"> · AGENTIC RELEASE PLANE</span>`,
    aria: "Proposed agentic Pluto: agents read a change, review its impact, plan the rollout and assign a risk tier. Every release still passes Pluto's deterministic gates. Low-risk changes ship automatically, metric-moving changes need one-tap owner approval with a canary, and compliance-sensitive changes are held for human review.",
    recordTitle: "CHANGE RECORD · TYPED HANDOFF", appName: "Pluto",
    foot: CONFIG.plutoAgentic,
    agents: [
      ["INTAKE", "INTAKE AGENT", "READ-ONLY TOOLS"], ["REVIEW", "REVIEW AGENT", "SCHEMA OUTPUT"],
      ["PLAN", "ROLLOUT PLANNER", "POLICY ENGINE"], ["AUTHORIZE", "APPROVAL ORCHESTRATOR", "HUMAN GATE"],
      ["RELEASE", "PLUTO GATES", "DETERMINISTIC"], ["VERIFY", "VERIFICATION AGENT", "DATA CHECKS"],
      ["LEARN", "CHANGE MEMORY", "NO SELF-EDIT"],
    ],
    keys: { id: "change_id", cls: "change_type", evidence: "impact", hyp: "review_findings", playbook: "rollout_plan",
      action: "release", guards: "gate_results", tier: "risk_tier", approval: "approval",
      verification: "verification", rollback: "rollback" },
    px: { observe: "intake", reason: "review", plan: "planner", authorize: "orchestrator", execute: "pluto", verify: "verify", learn: "memory" },
    hypWord: "finding",
    open: (s) => `change submitted · ${s.job}`,
    plan: (s) => [`rollout: ${s.playbook}`, "release through Pluto gates only"],
    scenarios: [
      {
        id: "CHG-5101", job: "dws_ad_revenue_di",
        evidence: [["diff", "+1 column · additive"], ["lineage", "6 downstream · no breaking reads"], ["history", "38 similar changes · 0 rollbacks"], ["ownership", "@ads-dw"]],
        hyp: [["additive_change", "low risk"], ["style", "1 nit auto-fixed"]],
        cls: "additive_column", playbook: "direct · no backfill",
        action: `{"via":"pluto","canary":false}`, rollback: `{"tool":"revert_version"}`,
        guards: [["chk", "Pluto: SQL · fields · schedule"], ["chk", "PII scan clean"], ["chk", "no downstream contract break"], ["chk", "rollback version pinned"]],
        tier: 1, auth: ["green", "AUTO-RELEASE · AUDIT + VERIFY"], approval: `{"required":false}`,
        exec: ["pluto.release(chg-5101) · gates 4/4 ✓", "deployed v42 · schedule registered"],
        verify: ["FIRST RUN", "ROW COUNT", "SLA"], window: "FIRST RUN", verification: `{"first_run":"ok","rows":"+0.1%"}`,
        learn: ["store change · fingerprint additive_column", "replay set +1 · policy unchanged"],
        result: ["green", "SHIPPED", "TIER 1 · AUTO-RELEASED · VERIFIED"],
      },
      {
        id: "CHG-5102", job: "dws_revenue_daily",
        evidence: [["diff", "join key user_id → account_id"], ["lineage", "18 downstream · 2 finance D1"], ["shadow_run", "revenue −0.3% vs prod"], ["ownership", "@finance-dw"]],
        hyp: [["metric_shift", "medium · −0.3%"], ["duplicate_risk", "low · keys unique"]],
        cls: "logic_change", playbook: "canary 10% → compare → promote",
        action: `{"via":"pluto","canary":0.10}`, rollback: `{"tool":"revert_version","to":"v41"}`,
        guards: [["chk", "Pluto: SQL · fields · schedule"], ["chk", "PII scan clean"], ["esc", "finance metric moves → review tier"], ["chk", "rollback version pinned"]],
        tier: 2, auth: ["amber", "ONE-TAP OWNER APPROVAL"], approval: `{"required":true,"by":"@owner"}`,
        card: { title: "Approve revenue logic change?", body: "Join key user_id → account_id. Shadow run: revenue −0.3% (dedup). Canary 10%, then promote. Rollback: v41.", who: "approved by @finance-dw-owner · 1 tap" },
        exec: ["pluto.release(canary 10%) · gates 4/4 ✓", "canary matches shadow · promote 100%"],
        verify: ["CANARY", "METRIC DIFF", "SLA", "COST"], window: "24H WINDOW", verification: `{"canary":"match","promoted":true}`,
        learn: ["store change + human decision", "counts toward promotion gate"],
        result: ["green", "SHIPPED", "TIER 2 · OWNER APPROVED · CANARY VERIFIED"],
      },
      {
        id: "CHG-5103", job: "dim_user_profile_df",
        evidence: [["diff", "filter removed: age >= 13"], ["lineage", "40 consumers · 3 exports"], ["policy", "COPPA minor-data rule applies"], ["ownership", "@identity-dw"]],
        hyp: [["compliance_risk", "high · minors' rows exposed"], ["breaking_change", "high · 40 consumers"]],
        cls: "compliance_sensitive", playbook: "no auto path · human review",
        action: `{"via":"pluto","status":"held"}`, rollback: `null`,
        guards: [["chk", "Pluto: SQL · fields · schedule pass"], ["bad", "removes COPPA age filter"], ["bad", "40 consumers · 3 exports"]],
        tier: 3, auth: ["red", "TWO-PERSON + COMPLIANCE REVIEW"], approval: `{"required":true,"by":"2 reviewers"}`,
        note: "syntax-valid is not the same as safe to ship",
        exec: ["release held · nothing deployed", "impact report → @identity-dw + compliance"],
        verify: null, verification: `{"status":"held_for_review"}`,
        learn: ["store case for offline replay", "propose new gate rule → human approval"],
        result: ["amber", "HELD", "TIER 3 · CAUGHT WHAT SYNTAX CHECKS MISS"],
      },
    ],
  };

  /* ───────────────────── PLUTO · AS BUILT ───────────────────── */

  const PLUTO_GROUPS = [
    ["REVIEW", [["style", "naming + style conventions"], ["pfilter", "partition filter on sources"], ["star", "no SELECT * in prod"]]],
    ["VALIDATE", [["syntax", "SQL syntax"], ["fields", "required fields · owner · SLA"], ["sched", "schedule + dependencies"]]],
    ["COMPLY", [["pii", "PII columns tagged"], ["coppa", "COPPA / CT SB3 access policy"]]],
  ];

  const PLUTO_SCENARIOS = [
    {
      id: "PR-2291", table: "dws_ad_revenue_di", sched: "daily 02:00", author: "@ads-dw",
      diff: [["ctx", "SELECT dt, advertiser_id,"], ["add", "       SUM(spend_usd) AS spend_usd,"], ["ctx", "       SUM(clicks) AS clicks"], ["ctx", "FROM dwd_ad_spend_di"], ["ctx", "WHERE dt = '${date}'"], ["ctx", "GROUP BY dt, advertiser_id"]],
      fail: {}, time: 582,
      result: ["green", "DEPLOYED", "9M 42S · ZERO MANUAL STEPS"],
    },
    {
      id: "PR-2292", table: "dwd_order_detail_di", sched: "daily 01:30", author: "@orders-dw",
      diff: [["ctx", "INSERT OVERWRITE dwd_order_detail_di"], ["ctx", "SELECT o.order_id, o.amount, u.region"], ["ctx", "FROM ods_orders o"], ["ctx", "JOIN dim_user u ON o.user_id = u.user_id"]],
      fail: { pfilter: "full scan · 2.1 PB", fields: "owner missing" },
      flagLine: 2,
      fix: { at: 4, lines: [["add", "WHERE o.dt = '${date}'"]], meta: "owner: @orders-dw · SLA 05:00" },
      time: 548,
      result: ["green", "DEPLOYED", "CAUGHT BEFORE PROD · FIXED IN ONE PASS"],
    },
    {
      id: "PR-2293", table: "dim_user_profile_df", sched: "daily 03:00", author: "@identity-dw",
      diff: [["ctx", "SELECT user_id,"], ["ctx", "       region,"], ["add", "       birth_date,"], ["ctx", "       signup_ts"], ["ctx", "FROM ods_user_profile"], ["ctx", "WHERE dt = '${date}'"]],
      fail: { pii: "birth_date untagged", coppa: "minor-data rule" },
      flagLine: 2,
      fix: { replace: 2, lines: [["add", "       birth_date,  -- PII:DOB · COPPA-restricted"]] },
      time: 571,
      result: ["green", "DEPLOYED", "COMPLIANCE GATE PASSED BEFORE PROD"],
    },
  ];

  const PLUTO_CUR_CSS = `
  .cr{flex:1;font-size:9.6px;line-height:1.6;background:rgba(0,0,0,.35);border:1px solid var(--line);padding:10px 11px;overflow:hidden;min-height:140px}
  .cr .meta{color:var(--faint);margin-bottom:7px;font-size:9px;letter-spacing:.06em;transition:color .3s}
  .cr .meta.ok{color:#bbf7d0}
  .cr div{white-space:pre;overflow:hidden;text-overflow:ellipsis;padding:0 4px;transition:background .3s}
  .cr .add{color:#bbf7d0} .cr .add::before{content:"+ ";color:var(--green)}
  .cr .ctx{color:rgba(255,255,255,.55)} .cr .ctx::before{content:"  "}
  .cr .flag{background:rgba(239,68,68,.14);outline:1px dashed rgba(239,68,68,.55)}
  .cr .fixd{background:rgba(34,197,94,.16)}
  .oneclick{margin-top:9px;display:flex;align-items:center;gap:8px;font-size:9px;letter-spacing:.12em;color:var(--faint)}
  .oneclick .btn{font-family:${SANS};letter-spacing:0}
  .grp{margin-bottom:10px}
  .grp small{display:block;font-size:8px;letter-spacing:.2em;color:var(--faint);margin-bottom:4px;transition:color .3s}
  .grp.on small{color:#fff}
  .ck{display:flex;gap:8px;align-items:baseline;font-size:9.8px;padding:2px 0;color:rgba(255,255,255,.4);transition:color .2s}
  .ck i{flex:none;width:12px;font-style:normal;text-align:center}
  .ck i::before{content:"○"}
  .ck.run{color:#fff} .ck.run i::before{content:"◌";color:var(--sky)}
  .ck.ok{color:rgba(255,255,255,.82)} .ck.ok i::before{content:"✓";color:var(--green)}
  .ck.bad{color:#fecaca} .ck.bad i::before{content:"✗";color:var(--red)}
  .ck em{margin-left:auto;font-style:normal;font-size:9px;color:var(--faint);white-space:nowrap;padding-left:8px}
  .ck.bad em{color:var(--red)} .ck.ok em{color:var(--green)}
  .race{display:flex;flex-direction:column;gap:10px;margin-bottom:12px}
  .race .lbl{display:flex;justify-content:space-between;gap:8px;font-size:8.5px;letter-spacing:.14em;color:var(--faint);margin-bottom:4px}
  .race .lbl b{font-weight:500;color:#fff;font-variant-numeric:tabular-nums}
  .race .tk{height:4px;background:rgba(255,255,255,.06)}
  .race .tk i{display:block;height:100%;width:0;background:var(--sky)}
  .race .man .tk i{background:rgba(255,255,255,.35);min-width:1px}
  .race .pl.done .tk i{background:var(--green)}
  `;

  class PlutoCurrentAnim extends AtlasBase {
    build() {
      this.extraCSS = PLUTO_CUR_CSS;
      const groups = PLUTO_GROUPS.map(([g, cks]) => `<div class="grp" data-g="${g}"><small>${g}</small>${cks.map(([k, t]) =>
        `<div class="ck" data-c="${k}"><i></i><span>${t}</span><em></em></div>`).join("")}</div>`).join("");
      this.shell({
        tag: `TOOL-02 · PLUTO<span class="hide-sm"> · DEPLOYMENT AUTOMATION</span>`,
        badge: "AS BUILT · IN PRODUCTION", badgeCls: "",
        aria: "Pluto as built: an engineer submits a change with one click; Pluto runs review, validation and compliance gates, sends failures back to the author with the exact fix, then deploys and verifies in minutes instead of a multi-day manual process.",
        stages: [["SUBMIT"], ["REVIEW"], ["VALIDATE"], ["COMPLY"], ["DEPLOY"], ["VERIFY"]],
        cols: "1.1fr 1fr 1fr", colh: 300, colhm: 300,
        columns: `
          <div class="col">
            <h4>CHANGE REQUEST · ONE CLICK</h4>
            <div class="task"><span class="eng"></span><span class="job"></span><span class="pill"></span></div>
            <div class="cr"><div class="meta"></div><div class="code"></div></div>
            <div class="oneclick"><span class="btn pri">Deploy with Pluto</span><span class="by"></span></div>
          </div>
          <div class="col">
            <h4>AUTOMATED GATES</h4>
            ${groups}
          </div>
          <div class="col">
            <h4>RELEASE</h4>
            <div class="race">
              <div class="pl"><div class="lbl"><span>PLUTO</span><b class="pt">00:00</b></div><div class="tk"><i></i></div></div>
              <div class="man"><div class="lbl"><span>MANUAL BASELINE · ~150 STEPS</span><b class="mt">5 DAYS</b></div><div class="tk"><i></i></div></div>
            </div>
            <div class="rows"></div>
            <div class="res"><b></b><span></span></div>
          </div>`,
        foot: CONFIG.plutoCurrent,
      });
      const $ = (s) => this.$(s), sr = this.shadowRoot;
      this.el = {
        body: $(".body"), inc: $(".inc"), eng: $(".eng"), job: $(".job"), pill: $(".pill"),
        meta: $(".meta"), code: $(".code"), click: $(".oneclick .btn"), by: $(".oneclick .by"),
        grps: Object.fromEntries([...sr.querySelectorAll(".grp")].map((g) => [g.dataset.g, g])),
        cks: Object.fromEntries([...sr.querySelectorAll(".ck")].map((c) => [c.dataset.c, c])),
        pl: $(".race .pl"), pt: $(".pt"), pbar: $(".race .pl .tk i"), mt: $(".mt"), mbar: $(".race .man .tk i"),
        rows: $(".rows"), res: $(".res"),
      };
      this.idx = 0;
    }
    ck(k, st, note = "") {
      const c = this.el.cks[k];
      c.className = "ck " + st;
      c.querySelector("em").textContent = note;
    }
    clock(sec) {
      this.t = sec;
      const m = Math.floor(sec / 60), s = Math.floor(sec % 60);
      this.el.pt.textContent = `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
      this.el.pbar.style.width = Math.min(100, (sec / this.total) * 100) + "%";
      const manualPct = (sec / (5 * 86400)) * 100;          // 5-day manual baseline
      this.el.mbar.style.width = manualPct.toFixed(3) + "%";
      this.el.mt.textContent = sec < 2880 ? "STEP 1 OF ~150" : "STEP 2 OF ~150";
    }
    async advance(to, ms = 380) {
      const a = this.t;
      await this.tween(ms, (p) => this.clock(a + (to - a) * p));
    }
    renderCode(lines) {
      this.el.code.innerHTML = "";
      return lines.map(([c, t]) => this.line(this.el.code, c, esc(t)));
    }
    async scene() {
      const s = PLUTO_SCENARIOS[this.idx++ % PLUTO_SCENARIOS.length];
      const e = this.el;
      this.total = s.time;
      // reset
      Object.keys(e.cks).forEach((k) => this.ck(k, ""));
      Object.values(e.grps).forEach((g) => g.classList.remove("on"));
      e.rows.innerHTML = e.code.innerHTML = e.by.textContent = "";
      e.meta.className = "meta"; e.meta.textContent = `${s.table} · ${s.sched}` + (s.fail.fields ? " · owner: —" : ` · owner: ${s.author}`);
      e.click.className = "btn pri"; e.click.textContent = "Deploy with Pluto";
      e.pl.className = "pl"; e.res.className = "res";
      this.clock(0);
      this.skipped = new Set(); this.stage(-1);
      e.inc.textContent = s.id; e.eng.textContent = "SQL"; e.job.textContent = s.table;
      this.pill(e.pill, "DRAFT");
      e.body.classList.remove("out");
      await this.sleep(250);

      // 01 SUBMIT
      this.stage(0);
      const lines = [];
      for (const [c, t] of s.diff) { lines.push(this.line(e.code, c, esc(t))); await this.sleep(150); }
      await this.sleep(350);
      await this.press(e.click, "✓ Submitted");
      e.by.textContent = `by ${s.author}`;
      this.pill(e.pill, "IN PIPELINE");
      await this.advance(25);

      // 02–04 gates
      let fixed = false;
      for (let gi = 0; gi < PLUTO_GROUPS.length; gi++) {
        const [g, cks] = PLUTO_GROUPS[gi];
        this.stage(gi + 1);
        e.grps[g].classList.add("on");
        const failed = [];
        for (const [k] of cks) {
          this.ck(k, "run");
          await this.advance(this.t + 22, 300);
          if (s.fail[k] && !fixed) { this.ck(k, "bad", s.fail[k]); failed.push(k); }
          else this.ck(k, "ok");
        }
        // failures may straddle two groups (review + validate); collect them before blocking
        const nextHasFail = gi + 1 < PLUTO_GROUPS.length && PLUTO_GROUPS[gi + 1][1].some(([k]) => s.fail[k]) && failed.length;
        if (failed.length && !nextHasFail) {
          const all = Object.keys(s.fail);
          this.stage(gi + 1, "warn");
          this.pill(e.pill, "BLOCKED", "red");
          if (s.flagLine != null) lines[s.flagLine].classList.add("flag");
          await this.sleep(500);
          this.line(e.rows, "esc", "blocked before prod · nothing deployed");
          await this.sleep(450);
          this.line(e.rows, "act", "returned to author with exact fix");
          await this.sleep(900);
          // author applies the fix
          if (s.fix.replace != null) {
            const [c, t] = s.fix.lines[0];
            lines[s.fix.replace].className = c + " fixd"; lines[s.fix.replace].textContent = t;
          } else {
            if (s.flagLine != null) lines[s.flagLine].classList.remove("flag");
            for (const [c, t] of s.fix.lines) {
              const d = document.createElement("div"); d.className = c + " fixd in"; d.textContent = t;
              e.code.insertBefore(d, e.code.children[s.fix.at] || null);
            }
          }
          if (s.fix.meta) { e.meta.textContent = `${s.table} · ${s.sched} · ${s.fix.meta}`; e.meta.className = "meta ok"; }
          this.pill(e.pill, "RESUBMITTED");
          await this.advance(this.t + 180, 500);
          fixed = true;
          for (const k of all) { this.ck(k, "run"); await this.advance(this.t + 15, 260); this.ck(k, "ok", "fixed"); }
          this.stage(gi + 1, "ok");
          await this.sleep(350);
        } else if (failed.length) {
          await this.sleep(200); // carry failures into next group
        }
      }

      // 05 DEPLOY
      this.stage(4);
      this.pill(e.pill, "DEPLOYING");
      for (const t of ["package + version", "stage → prod", "register schedule"]) {
        await this.advance(this.t + 40, 360);
        this.line(e.rows, "chk", t);
      }

      // 06 VERIFY
      this.stage(5, "ok");
      this.pill(e.pill, "VERIFYING");
      await this.advance(s.time, 700);
      this.line(e.rows, "chk", "first run succeeded");
      e.pl.className = "pl done";
      this.pill(e.pill, "LIVE", "green");
      this.stage(6);
      this.result(e.res, ...s.result);
      await this.sleep(3000);
      e.body.classList.add("out");
      await this.sleep(480);
    }
  }

  /* ───────────────────── ATLAS · OPERATIONS (production, at scale) ───────────────────── */

  const OPS_FAMILIES = [
    ["OWNER OUT OF DATE", 25],
    ["TRANSIENT / UPSTREAM", 20],
    ["CHANNEL CONFIG", 15],
    ["SPARK OUT OF MEMORY", 10],
  ];

  const OPS_SCENARIOS = [
    {
      id: "OPS-2201", lane: 0, fam: 0, engine: "SPARK", job: "dwd_shop_orders_di",
      logs: [["w", "WARN alert undeliverable"], ["e", "ERROR task owner not found"]],
      cat: "owner out of date", action: ["act", "owner reassignment"], extra: [["chk", "reused from Pluto"], ["chk", "owner synced from scheduler"]],
      rule: "OWNER_STALE", out: "reassigned",
      result: ["green", "RESOLVED", "OWNER REASSIGNED · NO ONE PAGED"],
    },
    {
      id: "OPS-2202", lane: 1, fam: 1, engine: "FLINK", job: "dws_creator_rt_hi",
      logs: [["w", "WARN upstream partition late"], ["e", "ERROR dependency not ready · SLA 06:00"]],
      cat: "upstream delay", action: ["act", "rerun, incl. multi-day"], extra: [["chk", "retry budget 1 / 3"], ["chk", "bad-upstream alert sent"]],
      rule: "UPSTREAM_DELAY", out: "rerun ok",
      result: ["green", "RESOLVED", "RERUN INSIDE THE SLA WINDOW"],
    },
    {
      id: "OPS-2203", lane: 0, fam: 2, engine: "PYTHON", job: "ods_notify_channel_di",
      logs: [["w", "WARN delivery target rejected"], ["e", "ERROR invalid channel id"]],
      cat: "channel id invalid", action: ["act", "correct channel config"], extra: [["chk", "rule owned by warehouse POC"], ["chk", "change recorded"]],
      rule: "CHANNEL_ID", out: "fixed",
      result: ["green", "RESOLVED", "CONFIG CORRECTED · NEXT RUN CLEAN"],
    },
    {
      id: "OPS-2204", lane: 1, fam: 3, engine: "SPARK", job: "dwd_ad_impression_hi",
      logs: [["e", "ERROR java.lang.OutOfMemoryError"], ["e", "executor lost · exit code 137"]],
      cat: "spark out of memory", action: ["act", "raise memory, retry"], extra: [["chk", "executor 8g → 12g ≤ ceiling"], ["chk", "re-validated before rerun"]],
      rule: "SPARK_OOM", out: "retried",
      result: ["green", "RESOLVED", "BOUNDED MEMORY CHANGE · RETRIED"],
    },
  ];

  const OPS_CSS = `
  .grid{display:grid;grid-template-columns:repeat(16,1fr);gap:3px;margin-bottom:10px}
  .grid i{aspect-ratio:1;background:rgba(255,255,255,.07);transition:background .25s}
  .grid i.fail{background:var(--red)} .grid i.fix{background:var(--green)} .grid i.pick{outline:1px solid #fff;outline-offset:1px}
  .cnt{display:flex;gap:14px;margin-bottom:10px;flex-wrap:wrap}
  .cnt div{font-size:8px;letter-spacing:.16em;color:var(--faint)}
  .cnt b{display:block;font-family:var(--display);font-weight:var(--dw);font-size:24px;letter-spacing:.05em;color:#fff;line-height:1}
  .lane{border:1px solid var(--line2);padding:9px 11px;margin-bottom:8px;transition:border-color .25s,background .25s;position:relative}
  .lane h5{font-weight:500;font-size:8.5px;letter-spacing:.18em;color:var(--dim);margin-bottom:3px}
  .lane p{font-size:9.4px;color:var(--faint);line-height:1.45;margin-bottom:7px}
  .lane .pb{height:3px;background:rgba(255,255,255,.07)} .lane .pb i{display:block;height:100%;width:0;background:var(--sky)}
  .lane.on{border-color:var(--sky);background:rgba(96,165,250,.06)} .lane.on h5{color:#fff}
  .lane.b.on{border-color:var(--amber);background:rgba(245,158,11,.06)} .lane.b.on .pb i{background:var(--amber)}
  .lane.done{border-color:rgba(34,197,94,.5)}
  .log{font-size:8.8px;border:1px solid var(--line);margin-bottom:10px;background:rgba(0,0,0,.3)}
  .log div{display:grid;grid-template-columns:62px minmax(0,1fr) 62px;gap:6px;padding:3px 7px;border-bottom:1px solid var(--line);color:rgba(255,255,255,.65);white-space:nowrap;overflow:hidden}
  .log div:last-child{border-bottom:0}
  .log .hd{color:var(--faint);letter-spacing:.14em;font-size:7.5px}
  .log .nw{background:rgba(34,197,94,.1);color:#bbf7d0;animation:in .35s ease-out both}
  .log span{overflow:hidden;text-overflow:ellipsis}
  .par{display:flex;flex-direction:column;gap:5px;margin-bottom:6px}
  .par div{display:grid;grid-template-columns:104px 1fr 28px;gap:7px;align-items:center;font-size:8px;letter-spacing:.1em;color:var(--faint)}
  .par em{height:5px;background:rgba(255,255,255,.07);display:block;font-style:normal}
  .par em i{display:block;height:100%;background:rgba(96,165,250,.55);transition:width .6s ease,background .3s}
  .par .hot em i{background:var(--green)} .par .hot{color:#fff}
  .par b{font-weight:500;color:var(--dim);text-align:right}
  .rep{font-size:8.5px;letter-spacing:.12em;color:var(--faint);margin:4px 0 8px;display:flex;gap:8px;align-items:baseline;flex-wrap:wrap}
  .rep b{font-family:var(--display);font-weight:var(--dw);font-size:18px;letter-spacing:.06em;color:var(--amber)}
  .src2{font-size:8px;letter-spacing:.12em;color:var(--faint);margin-top:2px}
    @container (min-width:821px){
    .term{min-height:64px}.cnt{margin-bottom:7px}.cnt div{font-size:9px;letter-spacing:.1em}.cnt b{font-size:17px}.grid{margin-bottom:8px}.lane h5{font-size:9.2px;letter-spacing:.12em}.lane p{font-size:9.8px}
    .log{font-size:9.4px}.log .hd{font-size:8.6px}.par div{font-size:9px;letter-spacing:.04em;grid-template-columns:128px 1fr 30px}.rep{font-size:9.2px;letter-spacing:.06em}.rep b{font-size:15px;letter-spacing:.02em}.src2{font-size:9px;letter-spacing:.06em}
  }
  `;

  class AtlasOpsAnim extends AtlasBase {
    build() {
      this.extraCSS = OPS_CSS;
      this.shell({
        tag: `TOOL-01 · ATLAS<span class="hide-sm"> · OPERATIONS AT SCALE</span>`,
        badge: "PRODUCTION · TWO LANES", badgeCls: "",
        aria: "Atlas operations: failures from over 100,000 daily tasks are categorized, routed to a batch lane for non-SLA tasks or a ten-minute micro-batch lane for SLA tasks, resolved by action modules, written to an operations log, and shown on a dashboard that replaced manual reporting.",
        stages: [["INGEST"], ["CATEGORIZE"], ["ROUTE"], ["ACT"], ["LOG"], ["REPORT"]],
        cols: "1fr 1fr 1.05fr", colh: 328, colhm: 360,
        columns: `
          <div class="col">
            <h4>FAILURE FEED · 8 WAREHOUSES</h4>
            <div class="cnt"><div><b class="n1">0</b>TASKS / DAY</div><div><b class="n2">0</b>FAILED</div></div>
            <div class="grid"></div>
            <div class="task"><span class="eng"></span><span class="job"></span><span class="pill"></span></div>
            <div class="term"></div>
          </div>
          <div class="col">
            <h4>ROUTE · COST VS LATENCY</h4>
            <div class="lane a"><h5>LANE A · NON-SLA · BATCH</h5><p>Periodic sweep. Bulk rules, multi-day reruns, daily owner summary.</p><div class="pb"><i></i></div></div>
            <div class="lane b"><h5>LANE B · SLA · MICRO-BATCH</h5><p>10-minute cycle. ~100K upstream tasks checked in ~2 min. State tracked per task.</p><div class="pb"><i></i></div></div>
            <div class="rows"></div>
          </div>
          <div class="col">
            <h4>OPS LOG → DASHBOARD</h4>
            <div class="log"><div class="hd"><span>TASK</span><span>CATEGORY · ACTION</span><span>OUTCOME</span></div></div>
            <div class="par"></div>
            <div class="src2">E-COMMERCE ONBOARDING MIX · SHARE OF FAILURES</div>
            <div class="rep">REPORTING <b>8–10 HRS/WK</b> → <b class="r2">~5 MIN/DAY</b></div>
            <div class="res"><b></b><span></span></div>
          </div>`,
        foot: CONFIG.atlasOps,
      });
      const $ = (s) => this.$(s);
      this.el = {
        body: $(".body"), inc: $(".inc"), eng: $(".eng"), job: $(".job"), pill: $(".pill"), term: $(".term"),
        grid: $(".grid"), n1: $(".n1"), n2: $(".n2"), lanes: [$(".lane.a"), $(".lane.b")], bars: [$(".lane.a .pb i"), $(".lane.b .pb i")],
        rows: $(".rows"), log: $(".log"), par: $(".par"), res: $(".res"), r2: $(".r2"),
      };
      this.idx = 0;
      this.cells = [];
      for (let i = 0; i < 96; i++) { const c = document.createElement("i"); this.el.grid.appendChild(c); this.cells.push(c); }
    }
    renderPareto(hot = -1, bump = 0) {
      this.el.par.innerHTML = OPS_FAMILIES.map(([n, v], i) =>
        `<div class="${i === hot ? "hot" : ""}"><span>${n}</span><em><i style="width:${Math.min(100, (v + (i === hot ? bump : 0)) * 3.2)}%"></i></em><b>~${v}%</b></div>`).join("");
    }
    async scene() {
      const s = OPS_SCENARIOS[this.idx++ % OPS_SCENARIOS.length];
      const e = this.el;
      e.term.innerHTML = e.rows.innerHTML = "";
      this.cells.forEach((c) => (c.className = ""));
      e.n1.textContent = "0"; e.n2.textContent = "0";
      e.lanes.forEach((l) => (l.className = "lane " + (l === e.lanes[1] ? "b" : "a")));
      e.bars.forEach((b) => (b.style.width = "0%"));
      this.renderPareto();
      e.res.className = "res";
      if (this.idx === 1 || e.log.children.length > 4) e.log.innerHTML = `<div class="hd"><span>TASK</span><span>CATEGORY · ACTION</span><span>OUTCOME</span></div>`;
      this.skipped = new Set(); this.stage(-1);
      e.inc.textContent = s.id; e.eng.textContent = s.engine; e.job.textContent = s.job;
      this.pill(e.pill, "FAILED", "red");
      e.body.classList.remove("out");
      await this.sleep(300);

      // 01 INGEST — scale: 100K+ tasks a day, a few fail
      this.stage(0);
      this.pill(e.pill, "WATCHING");
      const failIdx = [11, 37, 52, 78].map((n) => (n + this.idx * 7) % 96);
      await this.tween(1500, (p) => {
        e.n1.textContent = Math.round(ease(p) * 100) + "K+";
        const k = Math.floor(p * 4);
        e.n2.textContent = String(k);
        failIdx.slice(0, k).forEach((i) => (this.cells[i].className = "fail"));
      });
      e.n1.textContent = "100K+"; e.n2.textContent = "4";
      const pickCell = this.cells[failIdx[0]]; pickCell.classList.add("pick");
      this.pill(e.pill, "FAILED", "red");
      for (const [c, t] of s.logs) { this.line(e.term, c, esc(t)); await this.sleep(420); }
      await this.sleep(300);

      // 02 CATEGORIZE — short category, numbers and secrets stripped
      this.stage(1);
      this.pill(e.pill, "CATEGORIZING");
      await this.sleep(500);
      this.line(e.term, "a", `<b>category</b> · <mark>${esc(s.cat)}</mark>`);
      this.renderPareto(s.fam);
      await this.sleep(900);

      // 03 ROUTE — SLA tasks take the fast lane
      this.stage(2);
      this.pill(e.pill, s.lane ? "SLA TASK" : "NON-SLA", s.lane ? "amber" : "");
      const L = e.lanes[s.lane], B = e.bars[s.lane];
      L.classList.add("on");
      this.line(e.rows, s.lane ? "esc" : "act", s.lane ? "SLA task → micro-batch lane" : "no SLA → batch lane");
      await this.tween(s.lane ? 1100 : 1500, (p) => (B.style.width = (ease(p) * 100).toFixed(1) + "%"));
      await this.sleep(250);

      // 04 ACT — small composable action modules
      this.stage(3);
      this.pill(e.pill, "ACTING");
      await this.sleep(350);
      this.line(e.rows, s.action[0], esc("action: " + s.action[1]));
      for (const [c, t] of s.extra) { await this.sleep(420); this.line(e.rows, c, esc(t)); }
      pickCell.className = "fix";
      L.classList.remove("on"); L.classList.add("done");
      this.pill(e.pill, "RESOLVED", "green");
      await this.sleep(500);

      // 05 LOG — one fact row per action, joined to small dimensions
      this.stage(4, "ok");
      const row = document.createElement("div");
      row.className = "nw";
      row.innerHTML = `<span>${esc(s.id)}</span><span>${esc(s.cat)} · ${esc(s.rule)}</span><span>${esc(s.out)}</span>`;
      e.log.appendChild(row);
      while (e.log.children.length > 5) e.log.children[1].remove();
      await this.sleep(800);

      // 06 REPORT — the dashboard reads straight from the log
      this.stage(5, "ok");
      this.renderPareto(s.fam, 2);
      await this.sleep(700);
      this.stage(6);
      this.result(e.res, ...s.result);
      await this.sleep(2800);
      e.body.classList.add("out");
      await this.sleep(480);
    }
  }

  /* ───────────────────── toggles: <atlas-anim>, <pluto-anim> ───────────────────── */

  const toggle = (asBuiltTag, agenticTag, asBuiltLabel, opsTag) => class extends HTMLElement {
    connectedCallback() {
      if (this.shadowRoot) return;
      this.attachShadow({ mode: "open" });
      this.shadowRoot.innerHTML = `
      <style>
        :host{display:block;--mono:"Geist Mono",ui-monospace,Menlo,monospace}
        .tg{display:flex;flex-wrap:wrap;border-bottom:1px solid rgba(255,255,255,.08);margin-bottom:4px}
        button{font-family:var(--mono);font-size:9.5px;font-weight:600;letter-spacing:.12em;border:0;cursor:pointer;padding:.5rem 1rem;background:transparent;color:rgba(255,255,255,.55);border-bottom:2px solid transparent;transition:all .2s}
        button[aria-pressed="true"]{background:rgba(0,82,204,.25);color:#fff;border-bottom-color:#0052cc}
        button:focus-visible{outline:1px solid #60a5fa;outline-offset:-1px}
        button small{font-size:.8em;opacity:.6;margin-left:.5em;letter-spacing:.1em}
      </style>
      <div class="tg" role="group" aria-label="View">
        <button data-m="current">AS BUILT<small>${asBuiltLabel}</small></button>
        ${opsTag ? `<button data-m="ops">AT SCALE<small>OPERATIONS</small></button>` : ""}
        <button data-m="agentic">AI VERSION<small>PROPOSED</small></button>
      </div>
      <div class="host"></div>`;
      this.shadowRoot.querySelectorAll("button").forEach((b) => b.addEventListener("click", () => this.show(b.dataset.m)));
      const m = this.getAttribute("mode");
      this.show(m === "agentic" || (m === "ops" && opsTag) ? m : "current");
    }
    show(mode) {
      if (mode === this.mode) return;
      this.mode = mode;
      this.shadowRoot.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.m === mode)));
      const tag = mode === "agentic" ? agenticTag : mode === "ops" ? opsTag : asBuiltTag;
      this.shadowRoot.querySelector(".host").replaceChildren(document.createElement(tag));
    }
  };
  const AtlasAnim = toggle("atlas-current-anim", "atlas-agentic-anim", "RULES ENGINE", "atlas-ops-anim");
  const PlutoAnim = toggle("pluto-current-anim", "pluto-agentic-anim", "GATED PIPELINE");

  /* ───────────────────────── WATCHER ───────────────────────── */

  const W = 120, H = 38, DY = 18;
  const NODES = [
    { id: "oo", name: "ods_orders", x: 6, y: 0 },
    { id: "ou", name: "ods_users", x: 6, y: 72 },
    { id: "oa", name: "ods_ad_events", x: 6, y: 144 },
    { id: "wo", name: "dwd_orders_di", x: 160, y: 30 },
    { id: "wa", name: "dwd_ad_events_di", x: 160, y: 114 },
    { id: "dm", name: "dm_revenue_daily", x: 314, y: 72 },
  ].map((n) => ({ ...n, y: n.y + DY }));
  const EDGES = [["oo", "wo"], ["ou", "wo"], ["ou", "wa"], ["oa", "wa"], ["wo", "dm"], ["wa", "dm"]];
  const DQ = ["FRESHNESS", "NULL-RATE", "REF. INTEGRITY", "VOLUME ANOMALY"];

  const WATCHER_CSS = `
  .main{display:grid;grid-template-columns:1.45fr 1fr;border-bottom:1px solid var(--line)}
  .dag{padding:14px 12px 10px;border-right:1px solid var(--line);min-width:0}
  .dag svg{width:100%;height:auto;display:block;overflow:visible}
  .colh{font-size:7.6px;letter-spacing:.2em;fill:var(--faint)}
  .node .box{fill:rgba(255,255,255,.02);stroke:rgba(255,255,255,.16);stroke-width:1;transition:stroke .3s,fill .3s}
  .node .dot{fill:rgba(255,255,255,.22);transition:fill .3s}
  .node .nm{font-size:8.6px;fill:#fff}
  .node .st{font-size:7.4px;letter-spacing:.1em;fill:var(--faint);transition:fill .3s}
  .node.run .box{stroke:var(--sky)} .node.run .dot{fill:var(--sky);animation:blink 1s infinite} .node.run .st{fill:var(--sky)}
  .node.done .box{stroke:rgba(34,197,94,.5)} .node.done .dot{fill:var(--green)} .node.done .st{fill:var(--green)}
  .node.stall .box{stroke:var(--amber);fill:rgba(245,158,11,.07)} .node.stall .dot{fill:var(--amber);animation:blink .45s infinite} .node.stall .st{fill:var(--amber)}
  .node.retry .box{stroke:var(--sky);stroke-dasharray:4 3;animation:march .6s linear infinite} .node.retry .dot{fill:var(--sky);animation:blink .6s infinite} .node.retry .st{fill:var(--sky)}
  .halo{fill:none;stroke:var(--amber);opacity:0;transform-box:fill-box;transform-origin:center}
  .node.stall .halo{animation:halo 1.2s ease-out infinite}
  @keyframes halo{0%{opacity:.75;transform:scale(1)}100%{opacity:0;transform:scale(1.22,1.5)}}
  @keyframes march{to{stroke-dashoffset:-14}}
  .edge{fill:none;stroke:rgba(255,255,255,.12);stroke-width:1;transition:stroke .3s}
  .edge.flow{stroke:var(--sky);stroke-dasharray:3 5;animation:flow .7s linear infinite}
  .edge.ok{stroke:rgba(34,197,94,.45)}
  .edge.blocked{stroke:var(--amber);stroke-dasharray:2 4}
  @keyframes flow{to{stroke-dashoffset:-16}}
  .tgt{font-size:7.6px;letter-spacing:.16em;fill:var(--sky)}
  .dq text{font-size:7.6px;letter-spacing:.12em;fill:var(--green);opacity:0;transition:opacity .3s}
  .dq text.on{opacity:1}
  .scan{opacity:0;transition:opacity .4s}
  .scanning .scan{opacity:1;animation:sweep 2.8s linear infinite}
  @keyframes sweep{from{transform:translateX(-70px)}to{transform:translateX(372px)}}
  .log{display:flex;flex-direction:column;padding:14px 16px;min-width:0}
  .log h4{font-weight:500;font-size:8.5px;letter-spacing:.22em;color:var(--faint);margin-bottom:12px;display:flex;justify-content:space-between}
  .clock{color:#fff;letter-spacing:.12em}
  .lines{flex:1;display:flex;flex-direction:column;gap:8px;min-height:200px;overflow:hidden}
  .ln{display:grid;grid-template-columns:36px 36px 1fr;gap:6px;font-size:9.8px;line-height:1.45;color:rgba(255,255,255,.8)}
  .ln time{color:var(--faint)}
  .lv{font-size:8px;letter-spacing:.12em;padding-top:1.5px}
  .lv.SCAN{color:var(--faint)} .lv.INFO{color:var(--sky)} .lv.WARN{color:var(--amber)} .lv.ACT{color:#fff} .lv.OK{color:var(--green)}
  .log{position:relative}
  .msg{position:absolute;left:12px;right:12px;bottom:12px;background:#0f141e;border:1px solid var(--line2);border-radius:6px;padding:12px 14px 12px;box-shadow:0 18px 44px rgba(0,0,0,.6);opacity:0;transform:translateY(18px) scale(.98);transition:opacity .35s,transform .4s cubic-bezier(.2,.8,.2,1);pointer-events:none;
    font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Inter,Roboto,sans-serif;font-size:11.5px;letter-spacing:0;line-height:1.45}
  .msg.on{opacity:1;transform:none}
  .lines{transition:opacity .35s}
  .log.alert .lines{opacity:.28}
  .mh{display:flex;align-items:center;gap:8px;margin-bottom:8px}
  .av{flex:none;width:28px;height:28px;border-radius:6px;background:var(--blue);display:grid;place-items:center;font-family:var(--display);font-weight:var(--dw);font-size:16px;letter-spacing:.04em;color:#fff}
  .who{font-weight:700;color:#fff;font-size:12px}
  .app{font-size:8.5px;font-weight:600;padding:1px 4px;background:rgba(255,255,255,.1);color:var(--dim);border-radius:3px}
  .ch{font-size:10.5px;color:var(--faint);margin-left:auto;white-space:nowrap}
  .mt{font-weight:700;color:var(--amber);margin-bottom:3px;transition:color .3s}
  .mt.ok{color:var(--green)}
  .mb{color:rgba(255,255,255,.75);margin-bottom:9px}
  .mb b{color:#fff;font-weight:600}
  .todo{display:flex;flex-direction:column;gap:5px;margin-bottom:11px;padding:8px 10px;background:rgba(255,255,255,.03);border-left:3px solid var(--amber);border-radius:0 4px 4px 0;transition:border-color .3s}
  .todo.ok{border-left-color:var(--green)}
  .todo small{font-size:9.5px;font-weight:700;letter-spacing:.06em;color:var(--faint);margin-bottom:1px}
  .td{display:flex;gap:8px;align-items:center;color:rgba(255,255,255,.85)}
  .td i{flex:none;width:13px;height:13px;border:1.5px solid rgba(255,255,255,.3);border-radius:3px;font-style:normal;font-size:9px;font-weight:700;line-height:10px;text-align:center;color:transparent;transition:all .25s}
  .td.run i{border-color:var(--sky);animation:blink .8s infinite}
  .td.ok i{background:var(--green);border-color:var(--green);color:#04130a}
  .td.ok span{color:var(--dim)}
  .td em{margin-left:auto;font-style:normal;font-size:10px;color:var(--faint);white-space:nowrap;transition:color .25s}
  .td.run em{color:var(--sky)} .td.ok em{color:var(--green)}
  .btns{display:flex;gap:6px;flex-wrap:wrap}
  .btn{font-size:11px;font-weight:600;padding:4px 10px;border:1px solid rgba(255,255,255,.22);border-radius:4px;color:#fff;transition:transform .15s,background .25s,border-color .25s,color .25s}
  .btn.pri{background:var(--blue);border-color:var(--blue)}
  .btn.press{transform:scale(.93);background:#1d6ae5}
  .btn.done{background:transparent;border-color:rgba(34,197,94,.55);color:var(--green)}
  .ack{font-size:10.5px;color:var(--faint);margin-top:8px;min-height:15px}
  .tl{padding:16px 16px 12px;border-bottom:1px solid var(--line)}
  .tl-head{display:flex;justify-content:space-between;gap:12px;font-size:8.5px;letter-spacing:.18em;color:var(--faint);margin-bottom:30px}
  .eta-txt{transition:color .3s;text-align:right} .eta-txt.ok{color:var(--green)} .eta-txt.bad{color:var(--red)}
  .track{position:relative;height:6px;background:rgba(255,255,255,.06)}
  .now{position:absolute;left:0;top:0;bottom:0;width:0;background:linear-gradient(90deg,rgba(0,82,204,.35),var(--sky))}
  .now::after{content:"";position:absolute;right:-1px;top:-5px;bottom:-5px;width:2px;background:#fff}
  .proj{position:absolute;top:0;bottom:0;opacity:0;color:var(--green);background:repeating-linear-gradient(90deg,currentColor 0 4px,transparent 4px 8px);transition:width .8s cubic-bezier(.3,.7,.2,1),opacity .3s,color .3s}
  .proj.bad{color:var(--red)}
  .sla{position:absolute;left:75%;top:-16px;bottom:-6px;border-left:1px dashed var(--red)}
  .sla em{position:absolute;top:-13px;left:0;transform:translateX(-50%);font-style:normal;font-size:8px;letter-spacing:.16em;color:var(--red);white-space:nowrap}
  .eta{position:absolute;top:50%;left:0;width:10px;height:10px;margin:-5px 0 0 -5px;transform:rotate(45deg);background:var(--green);opacity:0;transition:left .8s cubic-bezier(.3,.7,.2,1),background .3s,opacity .3s,box-shadow .3s}
  .eta.bad{background:var(--red);box-shadow:0 0 14px var(--red)}
  .eta.landed{background:#fff;box-shadow:0 0 12px var(--green)}
  .ticks{display:flex;justify-content:space-between;margin-top:10px;font-size:8px;color:var(--faint);letter-spacing:.08em}
  @container (max-width:700px){
    .main{grid-template-columns:1fr}
    .dag{border-right:0;border-bottom:1px solid var(--line)}
    .lines{flex:none;min-height:0;height:350px}
    .ticks span:nth-child(even){visibility:hidden}
  }
    /* wide enough to sit side by side: less empty space, smaller headings, larger labels */
  @container (min-width:821px){
    .bar{padding:7px 16px;font-size:9.4px}
    .badge{font-size:9.4px}
    .stg{padding:8px 14px 0}.stg small{font-size:9.4px;margin-bottom:3px}.stg b{font-size:14px}.stg .tr,.stg div{margin-top:7px}
    .foot>div{padding:8px 16px;display:flex;align-items:baseline;gap:10px;flex-wrap:wrap}.foot b{font-size:18px;margin:0}.foot span{font-size:9.2px;letter-spacing:.1em}

    .main{grid-template-columns:1.12fr 1fr}.dag{padding:10px 12px 8px}.log{padding:10px 16px}.log h4{font-size:9.2px;margin-bottom:9px}
    .ln{font-size:10.2px;grid-template-columns:38px 38px 1fr}.lv{font-size:9px}.lines{gap:6px;min-height:0}
    .msg{padding:9px 13px;bottom:8px}.mh{margin-bottom:5px}.av{width:24px;height:24px;font-size:13px}.mb{margin-bottom:6px}.todo{gap:3px;padding:6px 10px;margin-bottom:8px}.ack{margin-top:4px}
    .dag{display:grid;align-content:center}
    .tl{padding:9px 16px 8px}.tl-head{font-size:9.2px;margin-bottom:23px}.ticks{margin-top:7px;font-size:8.8px}.sla{top:-9px}.sla em{font-size:8.8px;top:-13px}
  }
  @container (min-width:821px) and (max-width:1000px){.log{min-height:292px}}
  `;

  const fmt = (m) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(Math.round(m % 60)).padStart(2, "0")}`;
  const pct = (m) => (m / 480) * 100; // timeline spans 00:00 – 08:00

  class WatcherAnim extends AnimBase {
    build() {
      const byId = Object.fromEntries(NODES.map((n) => [n.id, n]));
      const edges = EDGES.map(([a, b]) => {
        const A = byId[a], B = byId[b];
        const x1 = A.x + W, y1 = A.y + H / 2, x2 = B.x, y2 = B.y + H / 2, mx = (x1 + x2) / 2;
        return `<path class="edge" data-e="${a}${b}" d="M${x1} ${y1} C${mx} ${y1},${mx} ${y2},${x2} ${y2}"/>`;
      }).join("");
      const nodes = NODES.map((n) => `
        <g class="node" data-n="${n.id}">
          <rect class="halo" x="${n.x}" y="${n.y}" width="${W}" height="${H}" rx="2"/>
          <rect class="box" x="${n.x}" y="${n.y}" width="${W}" height="${H}" rx="2"/>
          <circle class="dot" cx="${n.x + 11}" cy="${n.y + H / 2}" r="3.2"/>
          <text class="nm" x="${n.x + 21}" y="${n.y + 16}">${n.name}</text>
          <text class="st" x="${n.x + 21}" y="${n.y + 28.5}">PENDING</text>
        </g>`).join("");
      const dm = byId.dm;
      const dq = DQ.map((d, i) => `<text x="${dm.x + 4}" y="${dm.y + H + 18 + i * 13}">✓ ${d}</text>`).join("");
      const ticks = Array.from({ length: 9 }, (_, i) => `<span>${fmt(i * 60)}</span>`).join("");

      this.shadowRoot.innerHTML = `
      <style>${BASE_CSS}${WATCHER_CSS}</style>
      <div class="frame" role="img" aria-label="The Watcher animation: it scans upstream tasks feeding a D1 table, detects a stalled task, re-forecasts the ETA past the SLA, triggers an early retry, and the table lands before its SLA with quality checks passing.">
        <div class="bar">
          <span>TOOL-04 · THE WATCHER<span class="hide-sm"> · PROACTIVE SLA DEFENSE</span></span>
          <span class="r"><span class="live"><i></i>WATCHING</span></span>
        </div>
        <div class="body">
          <div class="main">
            <div class="dag">
              <svg viewBox="0 0 440 ${NODES[2].y + H + 4}" aria-hidden="true">
                <defs><linearGradient id="wsg" x1="0" x2="1"><stop offset="0" stop-color="#60a5fa" stop-opacity="0"/><stop offset="1" stop-color="#60a5fa" stop-opacity=".14"/></linearGradient></defs>
                <text class="colh" x="6" y="8">ODS</text>
                <text class="colh" x="160" y="8">DWD</text>
                <text class="colh" x="314" y="8">DM · D1 TARGET</text>
                ${edges}${nodes}
                <text class="tgt" x="${dm.x}" y="${dm.y - 7}">SLA 06:00 UTC</text>
                <g class="dq">${dq}</g>
                <g class="scan"><rect x="0" y="0" width="70" height="${NODES[2].y + H + 4}" fill="url(#wsg)"/><rect x="69" y="0" width="1.2" height="${NODES[2].y + H + 4}" fill="#60a5fa" opacity=".7"/></g>
              </svg>
            </div>
            <div class="log">
              <h4><span>WATCH LOG</span><span class="clock">00:00 UTC</span></h4>
              <div class="lines"></div>
              <div class="msg" aria-hidden="true">
                <div class="mh"><div class="av">W</div><span class="who">The Watcher</span><span class="app">APP</span><span class="ch">#ads-dw-oncall · 2:32 AM</span></div>
                <div class="mt">⚠ SLA risk · D1 dm_revenue_daily</div>
                <div class="mb"><b>dwd_orders_di</b> stalled 34m (p95 12m). Forecast ETA <b>06:47</b> → breach <b>+47m</b> vs 06:00 SLA. Impact: 12 downstream dashboards.</div>
                <div class="todo">
                  <small>ACTION ITEMS</small>
                  <div class="td"><i>✓</i><span>Retry on healthy queue B</span><em>auto</em></div>
                  <div class="td"><i>✓</i><span>Owner acknowledges within 15m</span><em>@oncall</em></div>
                  <div class="td"><i>✓</i><span>D1 lands before 06:00 SLA</span><em>pending</em></div>
                </div>
                <div class="btns"><span class="btn pri">Acknowledge</span><span class="btn">Snooze 30m</span><span class="btn">View lineage</span><span class="btn">Escalate</span></div>
                <div class="ack"></div>
              </div>
            </div>
          </div>
          <div class="tl">
            <div class="tl-head"><span>D1 · DM_REVENUE_DAILY</span><span class="eta-txt">FORECAST ETA —</span></div>
            <div class="track">
              <div class="now"></div><div class="proj"></div>
              <div class="sla"><em>SLA 06:00</em></div>
              <div class="eta"></div>
            </div>
            <div class="ticks">${ticks}</div>
          </div>
        </div>
        ${footHTML(CONFIG.watcher)}
      </div>`;

      const sr = this.shadowRoot;
      this.el = {
        body: this.$(".body"), svg: this.$("svg"), lines: this.$(".lines"), clock: this.$(".clock"),
        now: this.$(".now"), proj: this.$(".proj"), eta: this.$(".eta"), etaTxt: this.$(".eta-txt"),
        dq: [...sr.querySelectorAll(".dq text")],
        msg: this.$(".msg"), mt: this.$(".mt"), todo: this.$(".todo"), td: [...sr.querySelectorAll(".td")],
        ackBtn: this.$(".btn.pri"), ack: this.$(".ack"),
        nodes: Object.fromEntries([...sr.querySelectorAll(".node")].map((g) => [g.dataset.n, g])),
        edges: Object.fromEntries([...sr.querySelectorAll(".edge")].map((p) => [p.dataset.e, p])),
      };
    }
    node(id, cls, status) {
      const g = this.el.nodes[id];
      g.setAttribute("class", "node " + cls);
      g.querySelector(".st").textContent = status;
    }
    edge(key, cls) { this.el.edges[key].setAttribute("class", "edge " + cls); }
    setNow(m) {
      this.nowM = m;
      this.el.now.style.width = pct(m) + "%";
      this.el.clock.textContent = fmt(m) + " UTC";
      this.proj();
    }
    setEta(m, tone, text) {
      this.etaM = m; this.etaTone = tone;
      const e = this.el.eta;
      e.style.opacity = m == null ? 0 : 1;
      if (m != null) e.style.left = pct(m) + "%";
      e.className = "eta " + (tone || "");
      this.el.etaTxt.className = "eta-txt " + (tone === "landed" ? "ok" : tone || "");
      this.el.etaTxt.textContent = text;
      this.proj();
    }
    proj() {
      const p = this.el.proj;
      if (this.etaM == null || this.etaTone === "landed") { p.style.opacity = 0; return; }
      p.style.opacity = 0.9;
      p.style.left = pct(this.nowM) + "%";
      p.style.width = Math.max(0, pct(this.etaM) - pct(this.nowM)) + "%";
      p.className = "proj " + (this.etaTone === "bad" ? "bad" : "");
    }
    log(t, lvl, msg) {
      const d = document.createElement("div");
      d.className = "ln in";
      d.innerHTML = `<time>${t}</time><span class="lv ${lvl}">${lvl}</span><span>${esc(msg)}</span>`;
      this.el.lines.appendChild(d);
      while (this.el.lines.children.length > 8) this.el.lines.firstChild.remove();
    }
    item(i, state, note) {
      const t = this.el.td[i];
      t.className = "td " + state;
      if (note != null) t.querySelector("em").textContent = note;
    }
    resetMsg() {
      const e = this.el;
      e.msg.classList.remove("on"); e.msg.parentNode.classList.remove("alert");
      e.mt.className = "mt"; e.mt.textContent = "⚠ SLA risk · D1 dm_revenue_daily";
      e.todo.className = "todo";
      ["auto", "@oncall", "pending"].forEach((n, i) => this.item(i, "", n));
      e.ackBtn.className = "btn pri"; e.ackBtn.textContent = "Acknowledge";
      e.ack.textContent = "";
    }
    async clockTo(m, ms) {
      const a = this.nowM;
      await this.tween(ms, (p) => this.setNow(a + (m - a) * ease(p)));
    }
    async scene() {
      const e = this.el;
      // reset
      NODES.forEach((n) => this.node(n.id, "", "PENDING"));
      EDGES.forEach(([a, b]) => this.edge(a + b, ""));
      e.dq.forEach((t) => t.classList.remove("on"));
      e.lines.innerHTML = "";
      this.resetMsg();
      this.setNow(120);
      this.setEta(null, "", "FORECAST ETA —");
      e.body.classList.remove("out");
      e.svg.classList.add("scanning");

      this.log("02:00", "SCAN", "sweep 1,284 upstream tasks → D1 dm_revenue_daily");
      ["oo", "ou", "oa"].forEach((id) => this.node(id, "run", "RUNNING"));
      await this.sleep(1100);
      this.node("oo", "done", "SUCCESS 02:06"); await this.sleep(260);
      this.node("ou", "done", "SUCCESS 02:08"); await this.sleep(260);
      this.node("oa", "done", "SUCCESS 02:11");
      ["oowo", "ouwo", "ouwa", "oawa"].forEach((k) => this.edge(k, "flow"));
      ["wo", "wa"].forEach((id) => this.node(id, "run", "RUNNING"));
      await this.clockTo(135, 800);
      this.setEta(320, "ok", "FORECAST ETA 05:20 · ON TRACK");
      this.log("02:15", "INFO", "forecast ETA 05:20 · SLA 06:00 · 40m buffer");
      await this.sleep(1500);

      await this.clockTo(151, 900);
      this.node("wa", "done", "SUCCESS 02:29");
      ["ouwa", "oawa"].forEach((k) => this.edge(k, "ok"));
      this.edge("wadm", "ok");
      this.node("wo", "stall", "STALLED · 34M");
      ["oowo", "ouwo"].forEach((k) => this.edge(k, "ok"));
      this.edge("wodm", "blocked");
      this.log("02:31", "WARN", "dwd_orders_di no progress 34m · p95 runtime 12m");
      await this.sleep(900);
      this.setEta(407, "bad", "FORECAST ETA 06:47 · BREACH +47M");
      this.log("02:31", "WARN", "re-forecast ETA 06:47 → D1 breach risk +47m");
      await this.sleep(1500);

      await this.clockTo(152, 300);
      this.log("02:32", "ACT", "alert #ads-dw-oncall · auto-retry on healthy queue");
      e.msg.classList.add("on"); e.msg.parentNode.classList.add("alert");
      this.node("wo", "retry", "RETRY · QUEUE B");
      this.item(0, "run", "running");
      await this.sleep(1500);
      await this.clockTo(155, 500);
      e.ackBtn.classList.add("press"); await this.sleep(220);
      e.ackBtn.className = "btn done"; e.ackBtn.textContent = "✓ Acknowledged";
      this.item(1, "ok", "02:35");
      e.ack.textContent = "@oncall-primary acknowledged · 2:35 AM";
      this.log("02:35", "INFO", "owner acknowledged in 3m");
      await this.sleep(1300);
      await this.clockTo(164, 800);
      this.item(0, "ok", "done 02:44");
      this.node("wo", "done", "SUCCESS 02:44");
      this.edge("wodm", "flow"); this.edge("wadm", "flow");
      this.setEta(338, "ok", "FORECAST ETA 05:38 · SAFE");
      this.log("02:44", "OK", "dwd_orders_di recovered · ETA 05:38 · SLA safe");
      this.node("dm", "run", "RUNNING");
      await this.sleep(1200);

      await this.clockTo(338, 2200);
      this.node("dm", "done", "LANDED 05:38");
      ["wodm", "wadm"].forEach((k) => this.edge(k, "ok"));
      this.setEta(338, "landed", "LANDED 05:38 · 22M BEFORE SLA");
      this.log("05:38", "OK", "D1 landed · 22m before SLA");
      this.item(2, "ok", "landed 05:38");
      e.todo.className = "todo ok";
      e.mt.className = "mt ok"; e.mt.textContent = "✓ Resolved · D1 landed 22m before SLA";
      await this.sleep(2200);
      e.msg.classList.remove("on"); e.msg.parentNode.classList.remove("alert");
      for (const t of e.dq) { await this.sleep(260); t.classList.add("on"); }
      this.log("05:39", "OK", "quality gates 4/4 · freshness · nulls · RI · anomaly");
      e.svg.classList.remove("scanning");
      await this.sleep(3200);
      e.body.classList.add("out");
      await this.sleep(480);
    }
  }

  /* ───────────────────────── PROVENANT and WATCHTOWER ───────────────────────── */

  /* Canvas scenes. Add the attribute "mini" for the small version in the Platforms tile. */
  const OWN_CSS = `
  .badge{font-size:8px;letter-spacing:.16em;padding:2px 6px;border:1px solid currentColor;color:var(--green);white-space:nowrap}
  .stages{display:grid;grid-template-columns:repeat(5,1fr);border-bottom:1px solid var(--line)}
  .stg{padding:11px 14px 0;border-right:1px solid var(--line);color:var(--faint);transition:color .3s;min-width:0}.stg:last-child{border-right:0}
  .stg small{display:block;font-size:8px;letter-spacing:.2em;margin-bottom:4px}
  .stg b{display:block;font-family:var(--display);font-weight:var(--dw);font-size:19px;letter-spacing:.04em;line-height:1;white-space:nowrap}
  .stg div{height:2px;margin:10px -14px 0}.stg.on{color:#fff}.stg.on div{background:var(--sky)}.stg.done{color:var(--dim)}.stg.done div{background:rgba(96,165,250,.35)}.stg.on.bad div{background:var(--amber)}
  .say{display:flex;gap:10px;align-items:center;min-height:46px;padding:10px 16px;border-bottom:1px solid var(--line);font:500 15px/1.35 var(--display);letter-spacing:0;color:#fff}
  .say i{font-style:normal;color:var(--sky)}.say span::after{content:"";display:inline-block;width:2px;height:1em;margin-left:3px;vertical-align:-.15em;background:var(--sky);animation:blink 1s step-end infinite}
  canvas{display:block;width:100%;height:350px}
  .cap{padding:0 16px 14px;font:400 14px/1.4 var(--display);letter-spacing:0;color:var(--dim);min-height:34px}
  .foot b{letter-spacing:-.01em}
  .mini{position:relative;height:100%}.mini canvas{height:100%}
  .chips{position:absolute;left:0;right:0;bottom:0;display:flex;gap:6px;justify-content:center;flex-wrap:wrap}
  .chips button{font:500 14px/1 var(--display);padding:9px 13px;border-radius:10px;border:0;cursor:pointer;background:var(--up);color:var(--dim2)}.chips button[aria-pressed=true]{background:var(--ink);color:var(--tile)}
  @container (max-width:560px){canvas{height:470px}.stg{padding:9px 6px 0}.stg small{font-size:7px;letter-spacing:.1em}.stg b{font-size:11.5px;letter-spacing:0;visibility:hidden}.stg.on b{visibility:visible}.stg div{margin:8px -6px 0}}
    /* wide enough to sit side by side: less empty space, smaller headings, larger labels */
  @container (min-width:821px){
    .bar{padding:7px 16px;font-size:9.4px}
    .badge{font-size:9.4px}
    .stg{padding:8px 14px 0}.stg small{font-size:9.4px;margin-bottom:3px}.stg b{font-size:14px}.stg .tr,.stg div{margin-top:7px}
    .foot>div{padding:8px 16px;display:flex;align-items:baseline;gap:10px;flex-wrap:wrap}.foot b{font-size:18px;margin:0}.foot span{font-size:9.2px;letter-spacing:.1em}

    .say{min-height:36px;padding:7px 16px;font-size:14px}canvas{height:236px}.mini canvas{height:100%}.cap{font-size:12.5px;padding-bottom:8px;min-height:26px}
  }
  `;
  const clamp = (v) => Math.max(0, Math.min(1, v));
  const mix = (a, b, p) => a + (b - a) * p;
  const smooth = (p) => { p = clamp(p); return p * p * (3 - 2 * p); };
  const seeded = (n) => () => ((n = (n * 16807) % 2147483647) - 1) / 2147483646;

  class SceneAnim extends AnimBase {
    build() {
      this.mini = this.hasAttribute("mini"); this.s = {}; this.ptr = null;
      const o = this.opts();
      this.shadowRoot.innerHTML = `<style>${BASE_CSS}${OWN_CSS}</style>` + (this.mini
        ? `<div class="mini"><canvas role="img" aria-label="${esc(o.aria)}"></canvas>${o.chips ? `<div class="chips">${o.chips.map((c) => `<button>${c}</button>`).join("")}</div>` : ""}</div>`
        : `<div class="frame"><div class="bar"><span>${o.tag}</span><span class="r"><span class="badge">WORKING</span><span class="live hide-sm"><i></i>SAMPLE DATA</span></span></div>
        <div class="stages">${o.stages.map((n, i) => `<div class="stg"><small>0${i + 1}</small><b>${n}</b><div></div></div>`).join("")}</div>
        <div class="say"><i>${o.mark}</i><span></span></div><canvas role="img" aria-label="${esc(o.aria)}"></canvas><p class="cap"></p>${footHTML(o.foot)}</div>`);
      this.cv = this.$("canvas"); this.cx = this.cv.getContext("2d");
      this.shadowRoot.querySelectorAll(".chips button").forEach((b, i) => (b.onclick = () => this.pick(i)));
      this.cv.addEventListener("pointermove", (e) => { const r = this.cv.getBoundingClientRect(), z = r.width / this.cv.clientWidth || 1; this.ptr = { x: (e.clientX - r.left) / z, y: (e.clientY - r.top) / z }; });
      this.cv.addEventListener("pointerleave", () => (this.ptr = null));
    }
    connectedCallback() {
      super.connectedCallback();
      const g = (this.dg = (this.dg || 0) + 1);
      const loop = (t) => {
        if (g !== this.dg) return;
        if (this.visible || !this.drawn) this.paint(t);
        requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
    }
    disconnectedCallback() { super.disconnectedCallback(); this.dg++; }
    paint(t) {
      const c = this.cv, w = c.clientWidth, h = c.clientHeight, q = Math.min(3, (devicePixelRatio || 1) * (c.getBoundingClientRect().width / (w || 1)));
      if (!w) return;
      this.drawn = true;
      if (c.width !== Math.round(w * q) || c.height !== Math.round(h * q)) { c.width = Math.round(w * q); c.height = Math.round(h * q); }
      const lit = this.mini && document.body.classList.contains("lit");
      this.C = lit ? { ink: "#14161a", dim: "#5b6370", off: "#a9b2c2", blue: "#1f5eff", amber: "#c26a00", green: "#0c8a45", gold: "255,170,30" } : { ink: "#fff", dim: "#9aa1ad", off: "#4d5461", blue: "#6d9bff", amber: "#f5a524", green: "#3ddc84", gold: "255,196,84" };
      const x = this.cx; x.setTransform(q, 0, 0, q, 0, 0); x.clearRect(0, 0, w, h); x.globalAlpha = 1;
      this.draw(x, w, h, this.reduced ? 0 : t);
      x.globalAlpha = 1;
    }
    text(x, s, a, b, size, col, al = "left", wt = 400) { x.font = `${wt} ${size}px Geist, sans-serif`; x.textAlign = al; x.textBaseline = "middle"; x.fillStyle = col; x.fillText(s, a, b); }
    dot(x, a, b, r, col) { x.fillStyle = col; x.beginPath(); x.arc(a, b, Math.max(0, r), 0, 7); x.fill(); }
    stage(i, bad) { this.shadowRoot.querySelectorAll(".stg").forEach((e, j) => (e.className = "stg " + (j < i ? "done" : j === i ? "on" + (bad ? " bad" : "") : ""))); }
    cap(s) { const e = this.$(".cap"); if (e) e.textContent = s; }
    async say(s) { const e = this.$(".say span"); if (e) await this.tween(s.length * 34, (p) => (e.textContent = s.slice(0, Math.round(p * s.length)))); }
    async to(k, v, ms) { const a = this.s[k] || 0; await this.tween(ms, (p) => (this.s[k] = mix(a, v, p))); }
  }

  const TEAM = 213;
  const FINDS = [
    { q: "Who has fraud detection experience?", chip: "Fraud detection", rows: [["Anika Osei", "4 finished tickets"], ["Bao Varga", "2 tickets, résumé"], ["Dalia Fujita", "3 finished tickets"], ["Enzo Becker", "Résumé"], ["Leila Reyes", "6 finished tickets"], ["Tariq Herrera", "1 ticket, résumé"]] },
    { q: "Who has shipped work in Kubernetes?", chip: "Kubernetes", rows: [["Benedikt Bhatt", "5 finished tickets"], ["Imani Madsen", "2 finished tickets"], ["Kenji Sharma", "3 tickets, résumé"], ["Rosa Hansen", "7 finished tickets"], ["Zoe Weber", "1 finished ticket"]] },
    { q: "Who knows Terraform?", chip: "Terraform", rows: [["Daniel Khalil", "Résumé"], ["Emeka Madsen", "3 finished tickets"], ["Maya Arslan", "2 tickets, résumé"], ["Olu Zhang", "4 finished tickets"], ["Sana Chandra", "2 finished tickets"], ["Yusuf Delgado", "Résumé"]] },
  ];

  class ProvenantAnim extends SceneAnim {
    opts() {
      return { tag: "PROVENANT · SKILLS WITH PROOF", mark: "?", stages: ["ASK", "SEARCH", "MATCH", "PROVE", "ANSWER"], chips: FINDS.map((f) => f.chip),
        aria: "A question sweeps through 213 people. The ones who match light up, records from Workday, Greenhouse and Jira reach them as proof, and they line up in alphabetical order. A question about promotion is refused.",
        foot: [["213", "PEOPLE IN THE DEMO"], ["3", "SYSTEMS READ FOR PROOF"], ["0", "PEOPLE RANKED"]] };
    }
    build() {
      super.build(); this.qi = 0; const r = seeded(77);
      this.folk = Array.from({ length: TEAM }, (_, i) => { const d = Math.sqrt((i + 0.5) / TEAM), a = i * 2.39996; return { d, a, ph: r() * 7, sp: 0.5 + r() }; });
      this.hits = FINDS.map((f, k) => f.rows.map((_, i) => 24 + ((i * 31 + k * 47 + 9) % (TEAM - 30))));
      this.press();
    }
    press() { this.shadowRoot.querySelectorAll(".chips button").forEach((b, i) => b.setAttribute("aria-pressed", i === this.qi)); }
    pick(i) { this.qi = i; const g = ++this.gen; this.run(g).catch((e) => { if (e !== CANCEL) console.error(e); }); }
    draw(x, w, h, t) {
      const s = this.s, C = this.C, wide = w > 560, F = FINDS[this.qi], n = F.rows.length, H = this.mini ? h - 40 : h, gap = Math.min(38, H / n);
      const cx = wide ? w * 0.42 : w / 2, cy = wide ? H / 2 : this.mini ? H / 2 : 190, ry = Math.min(H * 0.44, wide ? 160 : 118), rx = wide ? Math.min(w * 0.19, ry * 1.5) : Math.min(w * 0.42, ry * 1.4);
      const src = ["Workday", "Greenhouse", "Jira"].map((l, i) => (wide ? { l, x: w * 0.06, y: H * (0.24 + i * 0.26) } : { l, x: w * (0.17 + i * 0.33), y: 22 }));
      const small = !wide && this.mini, scan = s.scan || 0, lit = s.lit || 0, no = s.no || 0;
      const at = this.folk.map((p) => { const wob = t / 1400 * p.sp + p.ph; let a = cx + Math.cos(p.a) * p.d * rx + Math.cos(wob) * 3, b = cy + Math.sin(p.a) * p.d * ry + Math.sin(wob) * 3;
        if (this.ptr) { const dx = a - this.ptr.x, dy = b - this.ptr.y, d = Math.hypot(dx, dy) || 1, f = Math.max(0, 1 - d / 70); a += dx / d * f * f * 26; b += dy / d * f * f * 26; } return [a, b]; });
      const hit = new Map(this.hits[this.qi].map((k, i) => [k, i]));
      if (scan > 0 && scan < 1) { x.strokeStyle = C.blue; x.lineWidth = 1.5; x.globalAlpha = 1 - scan * 0.8; x.beginPath(); x.ellipse(cx, cy, rx * scan * 1.15, ry * scan * 1.15, 0, 0, 7); x.stroke(); x.globalAlpha = 1; }
      at.forEach(([a, b], i) => { if (hit.has(i) && lit > 0) return; const near = scan > 0 && scan < 1 ? Math.max(0, 1 - Math.abs(this.folk[i].d - scan * 1.15) * 7) : 0;
        x.globalAlpha = mix(1, 0.4, Math.max(lit, no)); this.dot(x, a, b, 2.5 + near * 2.2, near > 0.05 ? C.blue : C.off); });
      x.globalAlpha = 1;
      if (!small) src.forEach((o) => { x.globalAlpha = mix(0.45, 1, clamp((s.prove || 0) * 3)) * (1 - no * 0.6); this.dot(x, o.x, wide ? o.y : o.y, 4, C.blue); this.text(x, o.l, wide ? o.x + 12 : o.x, wide ? o.y : o.y + 16, 14, C.ink, wide ? "left" : "center", 500); });
      x.globalAlpha = 1;
      const names = clamp((s.list || 0));
      this.hits[this.qi].forEach((k, i) => {
        if (lit <= 0) return;
        const grow = smooth(lit * 1.8 - i * 0.12), go = smooth(names * 1.7 - i * 0.12), [a, b] = at[k];
        const rowY = wide ? (H - n * gap) / 2 + gap / 2 + i * gap : small ? b : 342 + i * 21.5, rowX = wide ? w * 0.7 : small ? a : 24;
        const X = mix(a, rowX, go), Y = mix(b, rowY, go) - Math.sin(go * Math.PI) * 18;
        if (!small && s.prove > 0 && names < 1) [i % 3, (i + 1 + (i % 2)) % 3].forEach((j, m) => { if (m && F.rows[i][1].indexOf(",") < 0) return; const o = src[j], sx = wide ? o.x + 88 : o.x, sy = wide ? o.y : o.y + 26, mx = (sx + X) / 2, my = wide ? sy : (sy + Y) / 2;
          x.globalAlpha = 0.34 * clamp(s.prove * 4 - i * 0.2) * (1 - go); x.strokeStyle = C.blue; x.lineWidth = 1; x.beginPath(); x.moveTo(sx, sy); x.quadraticCurveTo(mx, my, X, Y); x.stroke();
          for (let c = 0; c < 3; c++) { const u = s.prove * 2.1 - i * 0.09 - c * 0.16; if (u <= 0 || u >= 1) continue; const v = 1 - u; x.globalAlpha = 1 - go; this.dot(x, v * v * sx + 2 * v * u * mx + u * u * X, v * v * sy + 2 * v * u * my + u * u * Y, 2.6, C.ink); } x.globalAlpha = 1; });
        const got = clamp((s.prove || 0) * 2.6 - 1 - i * 0.1);
        x.globalAlpha = 0.2 * grow; this.dot(x, X, Y, 13 * grow * (1 - go * 0.3), C.blue); x.globalAlpha = 1; this.dot(x, X, Y, 5.5 * grow, C.blue);
        if (got > 0) { x.globalAlpha = got; x.strokeStyle = C.green; x.lineWidth = 1.8; x.beginPath(); x.arc(X, Y, 9.5, -1.57, -1.57 + 6.28 * got); x.stroke(); }
        if (!small && go > 0.75) { x.globalAlpha = (go - 0.75) * 4; if (wide && gap < 36) { this.text(x, F.rows[i][0], X + 20, Y, 15, C.ink, "left", 500); this.text(x, F.rows[i][1], w - 6, Y, 13, C.dim, "right"); } else if (wide) { this.text(x, F.rows[i][0], X + 20, Y - 8, 15, C.ink, "left", 500); this.text(x, F.rows[i][1], X + 20, Y + 10, 13, C.dim); } else { this.text(x, F.rows[i][0], X + 18, Y, 14, C.ink, "left", 500); this.text(x, F.rows[i][1], w - 16, Y, 13, C.dim, "right"); } }
        x.globalAlpha = 1;
      });
      if (no > 0) { const e = smooth(no); x.globalAlpha = e; x.strokeStyle = C.amber; x.lineWidth = 2; x.beginPath(); x.ellipse(cx, cy, rx * mix(1.4, 1.08, e), ry * mix(1.4, 1.08, e), 0, 0, 7); x.stroke();
        const X = wide ? w * 0.7 : 24, Y = wide ? H / 2 - 22 : 356; this.text(x, "Not something I answer", X, Y, 17, C.ink, "left", 600); this.text(x, "0 records opened", X, Y + 24, 14, C.amber); this.text(x, "Ask People Partners instead", X, Y + 44, 14, C.dim); }
    }
    async scene() {
      const F = FINDS[this.qi]; this.s = {}; this.press();
      this.stage(0); this.cap("A question comes in, in plain English."); await this.say(F.q); await this.sleep(500);
      this.stage(1); this.cap("It checks all 213 people, not just the ones someone remembers."); await this.to("scan", 1, 1500);
      this.stage(2); this.cap(`${F.rows.length} people match. Everyone who fits is included.`); await this.to("lit", 1, 1000);
      this.stage(3); this.cap("Résumés and finished tickets arrive as proof."); await this.to("prove", 1, 2600);
      this.stage(4); this.cap("Listed A to Z, with the proof beside each name. Nobody is ranked."); if (!(this.mini && this.cv.clientWidth <= 560)) await this.to("list", 1, 1600);
      await this.sleep(this.mini ? 3200 : 4200);
      if (this.reduced) return;
      if (!this.mini) {
        this.s = {}; this.stage(0); this.cap("Now a question it shouldn’t answer."); await this.say("Is anyone ready for a promotion?"); await this.sleep(500);
        this.stage(1, true); this.cap("It stops before opening a single record, and points to the right team."); await this.to("no", 1, 700); await this.sleep(3800);
      }
      this.qi = (this.qi + 1) % FINDS.length;
    }
  }

  const JOBS = [["Staff Data Engineer", 93, 128], ["Sales Engineer", 22, 61], ["Data Team Manager", 89, 165], ["BI Analyst", 41, 30], ["Principal Data Engineer", 86, 97]];

  class WatchTowerAnim extends SceneAnim {
    opts() {
      return { tag: "WATCHTOWER · 198 JOB BOARDS", mark: "◉", stages: ["SWEEP", "SPOT", "SCORE", "CHECK", "DIGEST"],
        aria: "A lighthouse sweeps its beam across 198 company job boards. New jobs light up, each gets a score out of 100, weak matches drop away, two silent boards are flagged, and three jobs go out in a digest.",
        foot: [["198", "COMPANIES WATCHED"], ["25,396", "JOBS STORED"], ["0", "APPLICATIONS SENT BY ITSELF"]] };
    }
    build() {
      super.build(); this.ang = 0.2; const rows = [22, 27, 31, 35, 39, 44]; this.boards = [];
      rows.forEach((n, r) => { for (let i = 0; i < n; i++) this.boards.push({ a: ((i + 0.5) / n) * Math.PI, r: 0.4 + r * 0.12, on: 0 }); });
      this.down = new Set([48, 142]);
    }
    draw(x, w, h, t) {
      const s = this.s, C = this.C, wide = w > 560, small = this.mini && !wide, low = wide || small ? h - 12 : 262, tx = wide ? w * 0.33 : w / 2;
      const top = low - 62, R = Math.min(top - 6 + 40, wide ? w * 0.29 : w * 0.47), base = top + 40;
      const dt = Math.min(50, t - (this.pt || t)); this.pt = t;
      let target = null; if (this.ptr && this.ptr.y < base && Math.abs(this.ptr.x - tx) < R * 1.25) target = Math.atan2(top - this.ptr.y, this.ptr.x - tx);
      if (target !== null) this.ang += (clamp(target / Math.PI) * Math.PI - this.ang) * 0.16;
      else { this.auto = (this.auto || 0) + dt * 0.00085; const want = Math.PI / 2 - Math.cos(this.auto) * (Math.PI / 2 - 0.05); this.ang += (want - this.ang) * 0.09; }
      const a = this.ang, L = R * 1.16, g = x.createRadialGradient(tx, top, 4, tx, top, L);
      g.addColorStop(0, `rgba(${C.gold},.62)`); g.addColorStop(0.6, `rgba(${C.gold},.2)`); g.addColorStop(1, `rgba(${C.gold},0)`);
      x.fillStyle = g; x.beginPath(); x.moveTo(tx, top); x.arc(tx, top, L, -a - 0.13, -a + 0.13); x.closePath(); x.fill();
      const pos = this.boards.map((b) => [tx + Math.cos(b.a) * b.r * R, base - Math.sin(b.a) * b.r * R]);
      const jobs = new Map(JOBS.map((j, i) => [j[2], i]));
      pos.forEach(([X, Y], i) => { const b = this.boards[i], d = Math.abs(Math.atan2(top - Y, X - tx) - a); if (d < 0.14) b.on = 1; else b.on *= Math.pow(0.9975, dt);
        const bad = this.down.has(i) && s.check > 0;
        if (bad) { const p = smooth(s.check); x.globalAlpha = p; x.strokeStyle = C.amber; x.lineWidth = 1.6; x.beginPath(); x.arc(X, Y, 6 + 3 * Math.sin(t / 200) * p, 0, 7); x.stroke(); }
        x.globalAlpha = mix(0.75, 1, b.on); this.dot(x, X, Y, 2.3 + b.on * 1.5, bad ? C.amber : b.on > 0.12 ? `rgba(${C.gold},${0.45 + b.on * 0.55})` : C.off); });
      x.globalAlpha = 1;
      /* the tower */
      x.fillStyle = C.ink; x.beginPath(); x.moveTo(tx - 6, top + 9); x.lineTo(tx + 6, top + 9); x.lineTo(tx + 11, low + 12); x.lineTo(tx - 11, low + 12); x.closePath(); x.fill();
      x.fillRect(tx - 10, top + 6, 20, 3.5); x.beginPath(); x.moveTo(tx - 9, top - 7); x.lineTo(tx, top - 16); x.lineTo(tx + 9, top - 7); x.closePath(); x.fill();
      x.fillStyle = C.blue; x.fillRect(tx - 7.5, top + 24, 15, 7); x.fillRect(tx - 9, top + 44, 18, 7);
      x.shadowColor = `rgb(${C.gold})`; x.shadowBlur = 16; this.dot(x, tx, top, 5.5, `rgb(${C.gold})`); x.shadowBlur = 0;
      /* new jobs */
      const gap = wide ? Math.min(54, h / 5.6) : 36;
      JOBS.forEach(([name, score, b], i) => { const up = smooth((s.spot || 0) * 2 - i * 0.22); if (up <= 0) return; const go = small ? 0 : smooth((s.fly || 0) * 1.7 - i * 0.14), [bx, by] = pos[b], bye = score < 60 ? smooth(s.cut || 0) : 0;
        const rank = [0, 4, 1, 3, 2][i], kept = smooth(s.cut || 0), RX = wide ? w * 0.7 : 26, start = wide ? (h - gap * 5) / 2 + gap / 2 : 296, ry = start + mix(i, rank, kept) * gap;
        const X = mix(bx, RX, go), Y = mix(by, ry, go) - Math.sin(go * Math.PI) * 26, sc = clamp((s.score || 0) * 1.5 - i * 0.12), good = score >= 60, col = good ? C.blue : C.dim;
        x.globalAlpha = 1 - bye * 0.72; if (go < 1) { x.globalAlpha *= 0.22; this.dot(x, X, Y, 12 * up, C.blue); x.globalAlpha = 1 - bye * 0.72; }
        this.dot(x, X, Y, 5 * up * (1 - go * 0.2), col);
        if (go > 0.8) { x.globalAlpha = (go - 0.8) * 5 * (1 - bye * 0.72); if (sc > 0) { x.strokeStyle = col; x.lineWidth = 3; x.lineCap = "round"; x.beginPath(); x.arc(X, Y, 12, -1.57, -1.57 + 6.283 * smooth(sc) * score / 100); x.stroke(); }
          const end = wide ? w - 22 : w - 16; this.text(x, name, X + 24, Y, wide ? 15 : 14, C.ink, "left", 500); if (sc > 0) this.text(x, String(Math.round(score * smooth(sc))), end, Y, 17, good ? C.ink : C.dim, "right", 600);
          if (bye > 0) { x.font = "500 15px Geist, sans-serif"; x.strokeStyle = C.dim; x.lineWidth = 1.2; x.beginPath(); x.moveTo(X + 24, Y); x.lineTo(X + 24 + x.measureText(name).width * bye, Y); x.stroke(); } }
        x.globalAlpha = 1; });
    }
    async scene() {
      this.s = {}; const S = (n, a, b) => { this.stage(n); this.cap(b); return this.say(a); };
      await S(0, "Reading 198 job boards", "Every company’s public job page gets a look. Move your pointer to steer the light."); await this.sleep(this.mini ? 1200 : 2400);
      await S(1, "5 new jobs since last time", "Anything already seen is skipped."); await this.to("spot", 1, 1300); await this.sleep(400);
      this.stage(2); this.to("fly", 1, 1500).catch(() => {}); await S(2, "Scoring each one out of 100", "Title, skills, location, pay and age all count, by fixed rules."); await this.sleep(700); await this.to("score", 1, 1700); await this.sleep(400); await this.to("cut", 1, 900); await this.sleep(700);
      await S(3, "2 boards didn’t answer", "They’re flagged, so silence is never mistaken for no news."); await this.to("check", 1, 700); await this.sleep(1900);
      await S(4, "3 jobs worth a look", "One short digest goes out. Applying stays with a person."); await this.sleep(4200);
    }
  }

  if (!customElements.get("provenant-anim")) customElements.define("provenant-anim", ProvenantAnim);
  if (!customElements.get("watchtower-anim")) customElements.define("watchtower-anim", WatchTowerAnim);

  if (!customElements.get("atlas-current-anim")) customElements.define("atlas-current-anim", AtlasCurrentAnim);
  if (!customElements.get("atlas-agentic-anim")) customElements.define("atlas-agentic-anim", AtlasAgenticAnim);
  if (!customElements.get("atlas-ops-anim")) customElements.define("atlas-ops-anim", AtlasOpsAnim);
  if (!customElements.get("atlas-anim")) customElements.define("atlas-anim", AtlasAnim);
  if (!customElements.get("pluto-current-anim")) customElements.define("pluto-current-anim", PlutoCurrentAnim);
  if (!customElements.get("pluto-agentic-anim")) customElements.define("pluto-agentic-anim", PlutoAgenticAnim);
  if (!customElements.get("pluto-anim")) customElements.define("pluto-anim", PlutoAnim);
  if (!customElements.get("watcher-anim")) customElements.define("watcher-anim", WatcherAnim);
})();
