/*
 * 시그니처 장면 (Claude 제작)
 *  - sig-opening : 데이터 입자 → 질문 스크램블 → 입자가 모여 제목 글자를 이룸 → 팀 소개
 *  - sig-chapter : 막 전환 01~04 (종이 패널 와이프 + 초대형 숫자 획 그리기 + 4막 진행선)
 *  - sig-climax  : 실제 학생 질문(타자기) → 국어 교사의 깨달음(단어별 점등) → 빛 스윕
 *  - sig-ending  : 첫 질문이 답으로 스크램블 모핑 → 마지막 문장 스프링 착지 → 절제된 입자 축포
 *
 * 엔진 규약(deck.js): SCENES[name](ctx) → 단계 함수 배열, 단계 함수는 GSAP 타임라인을 돌려준다.
 * x.instant 가 참이면 엔진이 타임라인을 끝 상태로 보낸다. 캔버스는 이때 최종 상태를 한 번만 그린다.
 * 마크업 규약은 _orchestration/claude_signature/CONTRACT.md 참고.
 */
(() => {
  const REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const PRINT = new URLSearchParams(location.search).has("print");
  const css = (el, name, fb) => (getComputedStyle(el).getPropertyValue(name).trim() || fb);

  /* ------------------------------------------------------------------ */
  /* 텍스트 스크램블: from → to 로 글자가 뒤섞이며 바뀐다                  */
  /* ------------------------------------------------------------------ */
  const GLYPHS = "가나다라마바사아자차카타파하01△○□◇·—/\\#%&∑∆≈";
  function scramble(el, to, { duration = 1.4, from = null } = {}) {
    if (el._scr) el._scr.kill();
    const start = from ?? el.textContent;
    const len = Math.max(start.length, to.length);
    const o = { p: 0 };
    const tw = gsap.to(o, {
      p: 1, duration, ease: "none",
      onUpdate() {
        let out = "";
        for (let i = 0; i < len; i++) {
          const settle = (i / len) * 0.7 + 0.3;      // 앞 글자부터 차례로 확정
          if (o.p >= settle) out += to[i] ?? "";
          else if (o.p >= settle - 0.35) out += /\s/.test(to[i] || "") ? to[i] : GLYPHS[(Math.random() * GLYPHS.length) | 0];
          else out += start[i] ?? "";
        }
        el.textContent = out;
      },
      onComplete() { el.textContent = to; el._scr = null; },
    });
    el._scr = tw;
    return tw;
  }
  function settle(el, text) { if (el && el._scr) { el._scr.kill(); el._scr = null; el.textContent = text ?? el.dataset.final ?? el.textContent; } }

  /* 단어 단위 분할 (공백 유지, <em>/<b> 같은 하위 태그는 단어로 보존) */
  function splitWords(el) {
    if (el.dataset.words) return [...el.querySelectorAll(".w")];
    const nodes = [...el.childNodes];
    el.textContent = "";
    nodes.forEach((n) => {
      if (n.nodeType === 3) {
        n.textContent.split(/(\s+)/).forEach((t) => {
          if (!t) return;
          if (/^\s+$/.test(t)) { el.appendChild(document.createTextNode(t)); return; }
          const s = document.createElement("span"); s.className = "w"; s.textContent = t; el.appendChild(s);
        });
      } else if (n.nodeType === 1 && n.tagName === "BR") {
        el.appendChild(n);
      } else {
        const s = document.createElement("span"); s.className = "w"; s.appendChild(n); el.appendChild(s);
      }
    });
    el.dataset.words = "1";
    return [...el.querySelectorAll(".w")];
  }

  /* ------------------------------------------------------------------ */
  /* 데이터 입자장: 떠다니기(drift) ↔ 글자 모양으로 모이기(form)         */
  /* ------------------------------------------------------------------ */
  function field(canvas, { count = 900, color = "#1f5c5a", accent = "#e2725b", link = "31,92,90", size = 1, strong = 0.9 } = {}) {
    const W = 1920, H = 1080, DPR = Math.min(2, devicePixelRatio || 1);
    canvas.width = W * DPR; canvas.height = H * DPR;
    const g = canvas.getContext("2d");
    g.scale(DPR, DPR);
    const P = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * W, y: Math.random() * H,
      vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35,
      r: Math.random() * 1.6 + 0.6, tx: null, ty: null, a: Math.random() * 0.6 + 0.25, hot: i % 23 === 0,
    }));
    const state = { form: 0, link: 0, alpha: 1, burst: 0 };
    let raf = 0, targets = null;

    function sampleText(lines, { font = "900 150px Pretendard", lineH = 170, cx = W / 2, cy = H / 2, gap = 7 } = {}) {
      const off = document.createElement("canvas"); off.width = W; off.height = H;
      const o = off.getContext("2d");
      o.fillStyle = "#fff"; o.font = font; o.textAlign = "center"; o.textBaseline = "middle";
      const top = cy - ((lines.length - 1) * lineH) / 2;
      lines.forEach((t, i) => o.fillText(t, cx, top + i * lineH));
      const d = o.getImageData(0, 0, W, H).data, pts = [];
      for (let y = 0; y < H; y += gap) for (let x = 0; x < W; x += gap) if (d[(y * W + x) * 4 + 3] > 128) pts.push([x, y]);
      for (let i = pts.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [pts[i], pts[j]] = [pts[j], pts[i]]; }
      targets = pts;
      P.forEach((p, i) => { const t = pts[i % pts.length]; p.tx = t[0]; p.ty = t[1]; });
      return pts.length;
    }

    function draw() {
      g.clearRect(0, 0, W, H);
      const f = state.form, ease = f * f * (3 - 2 * f);
      for (const p of P) {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > W) p.vx *= -1;
        if (p.y < 0 || p.y > H) p.vy *= -1;
        p.dx = p.tx == null ? p.x : p.x + (p.tx - p.x) * ease;
        p.dy = p.ty == null ? p.y : p.y + (p.ty - p.y) * ease;
        if (state.burst) { p.dx += (p.dx - W / 2) * state.burst * 0.9; p.dy += (p.dy - H / 2) * state.burst * 0.9 - state.burst * 120; }
      }
      if (state.link > 0) {                       // 가까운 점끼리 연결선 (네트워크)
        g.lineWidth = 0.6;
        const step = 3;
        for (let i = 0; i < P.length; i += step) {
          const a = P[i];
          for (let j = i + step; j < Math.min(P.length, i + 60); j += step) {
            const b = P[j], dx = a.dx - b.dx, dy = a.dy - b.dy, d2 = dx * dx + dy * dy;
            if (d2 < 9000) {
              g.strokeStyle = `rgba(${link},${(1 - d2 / 9000) * 0.45 * state.link * state.alpha})`;
              g.beginPath(); g.moveTo(a.dx, a.dy); g.lineTo(b.dx, b.dy); g.stroke();
            }
          }
        }
      }
      for (const p of P) {
        // 글자 형상으로 모일수록 진하고 크게 (밝은 종이 배경에서도 또렷하게)
        const a = p.a + (strong - p.a) * ease;
        g.globalAlpha = a * state.alpha;
        g.fillStyle = p.hot ? accent : color;
        const r = (p.hot ? p.r * 1.8 : p.r) * size * (1 + 0.35 * ease);
        g.beginPath(); g.arc(p.dx, p.dy, r, 0, 6.283); g.fill();
      }
      g.globalAlpha = 1;
    }
    function loop() { draw(); raf = requestAnimationFrame(loop); }
    return {
      state, sampleText, draw,
      start() { if (REDUCED || PRINT) { draw(); return; } cancelAnimationFrame(raf); loop(); },
      stop() { cancelAnimationFrame(raf); },
      get targets() { return targets; },
    };
  }

  /* 막(act) 메타 */
  const ACTS = {
    ki:    { n: "01", en: "WHY",    color: "#1f5c5a" },
    seung: { n: "02", en: "DESIGN", color: "#6f7f62" },
    jeon:  { n: "03", en: "LISTEN", color: "#e2725b" },
    gyeol: { n: "04", en: "NEXT",   color: "#c99a3a" },
  };
  const ORDER = ["ki", "seung", "jeon", "gyeol"];

  Object.assign(SCENES, {

    /* ================================================================ */
    "sig-opening"(c) {
      const fx = field(c.$(".sig-field"), { count: REDUCED ? 500 : (c.el.dataset.formText ? 2600 : 1100), color: "#174a48", accent: "#d9603f", size: 1.5, strong: 0.95 });
      c.onLeave(() => fx.stop());
      const titleLines = (c.el.dataset.formText || "").split("|").filter(Boolean);
      return [
        // 0: 배경 영상 + 입자 떠다님 + 키커 타이핑 + 질문 스크램블
        (x) => {
          fx.start();
          const tl = gsap.timeline();
          const v = x.$(".sig-bgvideo");
          if (v) {
            if (!x.instant && !PRINT && !REDUCED) { v.currentTime = 0; v.play().catch(() => {}); x.onLeave(() => v.pause()); }
            tl.fromTo(v, { autoAlpha: 0, scale: 1.12 }, { autoAlpha: 1, scale: 1, duration: 3.2, ease: "power2.out" }, 0);
          }
          gsap.set(x.$$(".sig-title .l, .sig-sub, .sig-team li"), { autoAlpha: 0 });
          tl.fromTo(fx.state, { alpha: 0 }, { alpha: 1, duration: 1.6, ease: "power1.out" }, 0);
          const k = x.$(".sig-kicker");
          if (k) tl.add(x.typeIn(k, { speed: 0.035, caret: false }), 0.3);
          const q = x.$(".sig-question");
          if (q) {
            const text = (q.dataset.final || q.textContent).replace(/\s*\|\s*/g, "\n");
            q.dataset.final = text;
            tl.fromTo(q, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2 }, 0.9);
            tl.add(scramble(q, text, { duration: 1.6, from: text.replace(/[^\s]/g, "·") }), 0.9);
          }
          if (x.instant) fx.draw();
          return tl;
        },
        // 1: 질문 글자가 흩어지고 → 입자가 모여 글자 형상 → 실제 제목이 마스크 리빌
        (x) => {
          const tl = gsap.timeline();
          const q = x.$(".sig-question");
          if (q) {
            settle(q);
            if (!q.dataset.split) q.innerHTML = q.textContent.split("\n").map(t => t.replace(/[&<>]/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[m]))).join("<br>");
            const chars = x.split(q);
            tl.to(chars, {
              x: () => gsap.utils.random(-500, 500), y: () => gsap.utils.random(-300, 300),
              rotation: () => gsap.utils.random(-90, 90), autoAlpha: 0, filter: "blur(6px)",
              duration: 0.9, ease: "power3.in", stagger: { each: 0.012, from: "center" },
            }, 0);
          }
          if (titleLines.length) {
            fx.sampleText(titleLines, { font: `900 ${c.el.dataset.formSize || 150}px Pretendard`, lineH: (+c.el.dataset.formSize || 150) * 1.15, gap: 5, cx: +(c.el.dataset.formX || 760) });
            const veil = x.$(".sig-veil");
            if (veil) tl.to(veil, { opacity: 1, duration: 0.8 }, 0.3);
            tl.to(fx.state, { form: 1, link: 1, duration: 2.2, ease: "power2.inOut" }, 0.4);
            tl.to(fx.state, { alpha: 0.14, duration: 0.9 }, 4.1);
          }
          const lines = x.$$(".sig-title .l");
          tl.fromTo(lines, { yPercent: 110, autoAlpha: 0, clipPath: "inset(0 0 100% 0)" },
            { yPercent: 0, autoAlpha: 1, clipPath: "inset(0 0 0% 0)", duration: 1.1, ease: "expo.out", stagger: 0.14 }, titleLines.length ? 4.2 : 0.6);
          tl.fromTo(x.$$(".sig-sub"), { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.8 }, "-=0.5");
          const veil = x.$(".sig-veil");
          
          if (x.instant) { fx.state.form = titleLines.length ? 1 : 0; fx.state.alpha = 0.16; fx.state.link = 1; fx.draw(); }
          return tl;
        },
        // 2: 팀 소개 (스프링 등장)
        (x) => {
          const tl = gsap.timeline();
          tl.fromTo(x.$$(".sig-team li"), { autoAlpha: 0, y: 50, scale: 0.85 },
            { autoAlpha: 1, y: 0, scale: 1, duration: 0.9, ease: "elastic.out(1, 0.65)", stagger: 0.12 });
          return tl;
        },
      ];
    },

    /* ================================================================ */
    "sig-chapter"(c) {
      const act = ACTS[c.el.dataset.act] || ACTS.ki;
      c.el.style.setProperty("--act", act.color);
      // 한자를 SVG 텍스트로 만들어 외곽선 그리기 → 채우기
      const hanBox = c.$(".sig-han");
      if (hanBox && !hanBox.querySelector("svg")) {
        hanBox.innerHTML = `<svg viewBox="0 0 1000 1000" aria-hidden="true">
          <text class="han-stroke" x="500" y="560" text-anchor="middle" dominant-baseline="middle">${act.n}</text>
          <text class="han-fill" x="500" y="560" text-anchor="middle" dominant-baseline="middle">${act.n}</text></svg>
          <span class="sr">${act.n}막</span>`;
      }
      // 4막 진행선
      if (!c.$(".sig-acts")) {
        const nav = document.createElement("ol");
        nav.className = "sig-acts";
        nav.innerHTML = ORDER.map((k) => `<li class="${k === c.el.dataset.act ? "on" : ""} ${ORDER.indexOf(k) < ORDER.indexOf(c.el.dataset.act) ? "done" : ""}" style="--c:${ACTS[k].color}"><b>${ACTS[k].n}</b><span>${ACTS[k].en}</span></li>`).join("") + `<i class="rail"><i class="fill"></i></i>`;
        c.el.appendChild(nav);
        const n = document.createElement("div");
        n.className = "sig-actno"; n.textContent = `PART ${act.n}`;
        c.el.appendChild(n);
        const w = document.createElement("div");
        w.className = "sig-wipe"; w.innerHTML = "<i></i><i></i><i></i>";
        c.el.appendChild(w);
      }
      return [
        (x) => {
          const tl = gsap.timeline();
          // 패널 와이프 (Page Transition)
          tl.fromTo(x.$$(".sig-wipe i"), { scaleX: 1 }, { scaleX: 0, transformOrigin: "100% 50%", duration: 0.9, ease: "expo.inOut", stagger: 0.08 }, 0);
          // 한자 획 그리기 (Line Drawing) → 채우기
          const st = x.$(".han-stroke"), fi = x.$(".han-fill");
          tl.fromTo(st, { strokeDashoffset: 3000 }, { strokeDashoffset: 0, duration: 2.0, ease: "power2.inOut" }, 0.4);
          tl.fromTo(fi, { opacity: 0 }, { opacity: 0.16, duration: 0.9, ease: "power1.out" }, 1.8);
          tl.fromTo(x.$(".sig-han svg"), { scale: 1.15, rotation: -4 }, { scale: 1, rotation: 0, duration: 2.6, ease: "power3.out" }, 0.4);
          // ACT 번호 + 영문 키워드 스크램블
          tl.fromTo(x.$(".sig-actno"), { autoAlpha: 0, x: -40 }, { autoAlpha: 1, x: 0, duration: 0.6 }, 0.9);
          const en = x.$(".sig-act-en");
          if (en) { const t = en.textContent; tl.set(en, { autoAlpha: 1 }, 1.0); tl.add(scramble(en, t, { duration: 1.0, from: t.replace(/\S/g, "#") }), 1.0); }
          // 제목: 글자 단위 Split Text (아래에서 회전하며)
          const title = x.$(".sig-act-title");
          if (title) {
            const ch = x.split(title);
            tl.fromTo(ch, { yPercent: 120, rotationX: -90, autoAlpha: 0 }, { yPercent: 0, rotationX: 0, autoAlpha: 1, duration: 0.9, ease: "back.out(1.7)", stagger: 0.028 }, 1.4);
          }
          tl.fromTo(x.$$(".sig-act-sub"), { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.7 }, "-=0.3");
          // 진행선: 현재 막까지 채움 (Motion Path 느낌)
          const idx = ORDER.indexOf(c.el.dataset.act);
          tl.fromTo(x.$$(".sig-acts li"), { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.07 }, 1.2);
          tl.fromTo(x.$(".sig-acts .fill"), { scaleX: Math.max(0, idx - 1) / 3 }, { scaleX: idx / 3, duration: 1.0, ease: "power3.inOut" }, 1.6);
          tl.fromTo(x.$(".sig-acts li.on b"), { scale: 1 }, { scale: 1.35, duration: 0.5, yoyo: true, repeat: 1, ease: "power2.out" }, 2.4);
          return tl;
        },
      ];
    },

    /* ================================================================ */
    "sig-climax"(c) {
      const fx = field(c.$(".sig-field"), { count: REDUCED ? 250 : 700, color: "#e2725b", accent: "#1f5c5a", link: "226,114,91" });
      c.onLeave(() => fx.stop());
      const bq = c.$(".sig-quote blockquote");
      const hasMorph = bq && bq.dataset.to;
      const steps = [
        // 0: 처음 결론 — 어둠 속 타자기
        (x) => {
          fx.start();
          const tl = gsap.timeline();
          gsap.set(x.$$(".sig-insight, .sig-insight-sub, .sig-sweep, .sig-evidence"), { autoAlpha: 0 });
          tl.fromTo(fx.state, { alpha: 0 }, { alpha: 0.35, duration: 2 }, 0);
          const q = x.$(".sig-quote blockquote");
          tl.fromTo(x.$(".sig-quote"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, 0.2);
          if (q) tl.add(x.typeIn(q, { speed: 0.07 }), 0.4);
          tl.fromTo(x.$$(".sig-quote figcaption"), { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.6 }, "+=0.2");
          if (x.instant) fx.draw();
          return tl;
        },
      ];
      if (hasMorph) steps.push(
        // 1: 원자료를 다시 열자 결론이 바뀐다 (Text Morph) + 근거 수치 팝업
        (x) => {
          const q = x.$(".sig-quote blockquote");
          const tl = gsap.timeline();
          const caret = q.querySelector(".caret"); if (caret) caret.remove();
          const from = q.textContent, to = q.dataset.to;
          tl.to(q, { color: "#c4553f", duration: 0.5 }, 0);
          tl.add(scramble(q, to, { duration: 1.8, from }), 0);
          tl.fromTo(x.$$(".sig-evidence"), { autoAlpha: 0, scale: 0.6, y: 30 }, { autoAlpha: 1, scale: 1, y: 0, duration: 0.9, ease: "back.out(2)" }, 1.6);
          tl.to(fx.state, { link: 0.6, alpha: 0.5, duration: 1.2 }, 0.4);
          return tl;
        });
      steps.push(
        // 2: 결론이 위로 물러나고, 깨달음 문장이 단어별로 점등
        (x) => {
          const q = x.$(".sig-quote blockquote");
          if (q) settle(q, q.dataset.to || q.textContent);
          const tl = gsap.timeline();
          tl.to(x.$$(".sig-evidence"), { autoAlpha: 0, duration: 0.4 }, 0);
          tl.to(x.$(".sig-quote"), { scale: 0.58, y: -190, autoAlpha: 0.55, transformOrigin: "50% 0%", duration: 1.1, ease: "power3.inOut" }, 0);
          tl.to(fx.state, { link: 1, alpha: 0.6, duration: 1.5 }, 0.2);
          const ins = x.$(".sig-insight");
          if (ins) {
            const words = splitWords(ins);
            tl.set(ins, { autoAlpha: 1 }, 0.7);
            tl.fromTo(words, { autoAlpha: 0, y: 40, filter: "blur(14px)" },
              { autoAlpha: 1, y: 0, filter: "blur(0px)", duration: 1.0, ease: "power3.out", stagger: 0.16 }, 0.8);
          }
          tl.fromTo(x.$$(".sig-insight-sub"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 1.0 }, "+=0.3");
          return tl;
        },
        // 3: 핵심어 <em> 에 빛이 스치고 확대 (Scale + 하이라이트)
        (x) => {
          const tl = gsap.timeline();
          const em = x.$$(".sig-insight em");
          tl.to(fx.state, { alpha: 0.9, duration: 0.6 }, 0);
          tl.fromTo(em, { "--hl": "0%", color: "#c4553f" }, { "--hl": "100%", color: "#262724", duration: 0.9, ease: "power2.inOut", stagger: 0.25 }, 0);
          tl.fromTo(em, { scale: 1 }, { scale: 1.08, duration: 0.5, yoyo: true, repeat: 1, ease: "power2.out", stagger: 0.25 }, 0.3);
          tl.fromTo(x.$(".sig-sweep"), { autoAlpha: 1, xPercent: -120 }, { xPercent: 120, duration: 1.4, ease: "power2.inOut" }, 0.2);
          tl.to(x.$(".sig-sweep"), { autoAlpha: 0, duration: 0.2 });
          return tl;
        });
      return steps;
    },

    /* ================================================================ */
    "sig-ending"(c) {
      const fx = field(c.$(".sig-field"), { count: REDUCED ? 300 : 900, color: "#c99a3a", accent: "#1f5c5a", link: "201,154,58" });
      c.onLeave(() => fx.stop());
      return [
        // 0: 첫 질문이 다시 떠오른다
        (x) => {
          fx.start();
          const tl = gsap.timeline();
          gsap.set(x.$$(".sig-final, .sig-thanks, .sig-credits"), { autoAlpha: 0 });
          tl.fromTo(fx.state, { alpha: 0 }, { alpha: 0.4, duration: 1.5 }, 0);
          const q = x.$(".sig-echo");
          if (q) {
            const t = (q.dataset.from || q.textContent).replace(/\s*\|\s*/g, "\n");
            tl.set(q, { autoAlpha: 1 }, 0.3);
            tl.add(scramble(q, t, { duration: 1.2, from: t.replace(/[^\s]/g, "·") }), 0.3);
          }
          if (x.instant) fx.draw();
          return tl;
        },
        // 1: 질문이 답으로 바뀐다 (Text Morph)
        (x) => {
          const q = x.$(".sig-echo");
          const tl = gsap.timeline();
          if (q && q.dataset.to) {
            settle(q, q.dataset.from);
            tl.to(q, { color: css(c.el, "--sig-warm", "#c4553f"), duration: 0.6 }, 0);
            tl.add(scramble(q, q.dataset.to, { duration: 1.8, from: (q.dataset.from || q.textContent).replace(/\s*\|\s*/g, "\n") }), 0);
          }
          return tl;
        },
        // 2: 마지막 문장 — 단어가 하나씩 스프링으로 착지, 입자가 모여 받친다
        (x) => {
          const tl = gsap.timeline();
          settle(x.$(".sig-echo"), x.$(".sig-echo")?.dataset.to);
          tl.to(x.$(".sig-echo"), { y: -260, scale: 0.55, autoAlpha: 0.5, duration: 1.0, ease: "power3.inOut" }, 0);
          const fin = x.$(".sig-final");
          if (fin) {
            const words = splitWords(fin);
            tl.set(fin, { autoAlpha: 1 }, 0.5);
            tl.fromTo(words, { autoAlpha: 0, y: -120, rotation: () => gsap.utils.random(-8, 8) },
              { autoAlpha: 1, y: 0, rotation: 0, duration: 1.2, ease: "elastic.out(1, 0.55)", stagger: 0.18 }, 0.6);
          }
          tl.to(fx.state, { link: 1, alpha: 0.7, duration: 2 }, 0.6);
          return tl;
        },
        // 3: 감사 인사 + 절제된 입자 축포 (Confetti)
        (x) => {
          const tl = gsap.timeline();
          tl.to(fx.state, { burst: 0.35, duration: 1.4, ease: "power4.out" }, 0);
          tl.to(fx.state, { burst: 0, alpha: 0.35, duration: 2.4, ease: "power2.inOut" }, 1.4);
          tl.to(x.$$(".sig-echo, .sig-final"), { autoAlpha: 0.0, y: "-=40", duration: 0.7 }, 0.2);
          const th = x.$(".sig-thanks");
          if (th) { const ch = x.split(th); tl.set(th, { autoAlpha: 1 }, 0.6); tl.fromTo(ch, { autoAlpha: 0, scale: 2.2, filter: "blur(10px)" }, { autoAlpha: 1, scale: 1, filter: "blur(0px)", duration: 0.8, ease: "expo.out", stagger: 0.06 }, 0.6); }
          tl.fromTo(x.$$(".sig-credits"), { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.8 }, 1.5);
          return tl;
        },
      ];
    },
  });

  // 빠른 연속 클릭 대비: 다음 단계로 넘어가면 이전 단계 타임라인을 즉시 끝 상태로 보낸다
  ["sig-opening", "sig-chapter", "sig-climax", "sig-ending"].forEach((name) => {
    const factory = SCENES[name];
    SCENES[name] = (c) => {
      c.el._sigTl = null;
      return (factory(c) || []).map((fn) => (x) => {
        const prev = c.el._sigTl;
        if (prev && prev.progress() < 1) prev.progress(1);
        const tl = fn(x);
        c.el._sigTl = tl || null;
        return tl;
      });
    };
  });

  window.SIG = { scramble, splitWords, field };
})();
