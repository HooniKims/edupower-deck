/*
 * 7장(s07) 세 교사 → 학생: 선을 따라 움직이는 레이저 (Claude QA, 2026-11-02)
 *  0단계: 강미선·이강실(과학) → 학생 / 1단계: 김형훈(국어) → 학생 / 2단계: 세 갈래 모두 계속 흐름
 *  레이저 = 밝은 머리 + 코랄 잔광 꼬리, 한 갈래 약 2.6초, 학생에 닿을 때 학생 박스가 맥박친다.
 */
(() => {
  const base = SCENES["team-network"];
  if (!base) return;
  const NS = "http://www.w3.org/2000/svg";
  // 마크업의 network-line 좌표(viewBox 1712×680) 기준
  const LINKS = [
    { id: "kms", d: "M300 140L856 550" },   // 강미선 → 학생
    { id: "lks", d: "M856 140V550" },       // 이강실(가운데) → 학생
    { id: "khh", d: "M1410 140L856 550" },  // 김형훈(오른쪽) → 학생
  ];
  const STEP_LINKS = [["kms", "lks"], ["khh"], ["kms", "lks", "khh"]];

  SCENES["team-network"] = (c) => {
    const steps = base(c) || [];
    if (c.el.id !== "s07") return steps;
    const el = c.el;
    const stage = el.querySelector(".network-stage");
    const oldDot = el.querySelector(".network-dot");
    if (oldDot) oldDot.style.display = "none";
    const nodes = [...el.querySelectorAll(".network-node")];
    const student = nodes[3];
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("class", "s07-laser");
    svg.setAttribute("viewBox", "0 0 1712 680");
    svg.innerHTML = `<defs>
        <filter id="s07glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      </defs>` + LINKS.map(l => `<g class="s07-link" data-id="${l.id}">
        <path class="s07-glow" d="${l.d}"/><path class="s07-core" d="${l.d}"/><circle class="s07-head" r="13"/></g>`).join("");
    stage.appendChild(svg);
    const loops = [];
    c.onLeave(() => loops.forEach(t => t.kill()));
    const started = new Set();

    const fire = (id, delay = 0) => {
      if (started.has(id)) return;
      started.add(id);
      const g = svg.querySelector(`.s07-link[data-id="${id}"]`);
      const glow = g.querySelector(".s07-glow"), core = g.querySelector(".s07-core"), head = g.querySelector(".s07-head");
      const L = core.getTotalLength(), tail = 260;
      [glow, core].forEach(p => gsap.set(p, { strokeDasharray: `${tail} ${L + tail}`, strokeDashoffset: tail }));
      const cur = { p: 0 };
      const tl = gsap.timeline({ repeat: -1, repeatDelay: 0.25, delay });
      tl.set(g, { autoAlpha: 1 })
        .to(cur, { p: 1, duration: 2.6, ease: "power1.inOut", onUpdate: () => {
          const off = tail - (L + tail) * cur.p;
          glow.style.strokeDashoffset = core.style.strokeDashoffset = off;
          const pt = core.getPointAtLength(Math.min(L, L * cur.p));
          head.setAttribute("cx", pt.x); head.setAttribute("cy", pt.y);
        } })
        .to(student, { scale: 1.08, boxShadow: "0 0 0 6px rgba(226,114,91,.35), 0 18px 40px rgba(226,114,91,.25)", duration: 0.22, ease: "power2.out" }, ">-0.05")
        .to(student, { scale: 1, boxShadow: "0 8px 20px rgba(38,39,36,.05)", duration: 0.5, ease: "power2.inOut" })
        .to(g, { autoAlpha: 0, duration: 0.25 }, "<");
      loops.push(tl);
    };

    const extra = [
      (x) => { const tl = gsap.timeline(); gsap.set(svg.querySelectorAll(".s07-link"), { autoAlpha: 0 }); tl.call(() => { fire("kms", 0); fire("lks", 1.3); }, null, 1.0); return tl; },
      (x) => {
        const tl = gsap.timeline();
        tl.to(nodes[2], { backgroundColor: "#1f5c5a", color: "#fffdf8", borderColor: "#1f5c5a", duration: 0.5 }, 0.2);
        tl.call(() => fire("khh", 0), null, 0.4);
        return tl;
      },
      (x) => {
        const tl = gsap.timeline();
        tl.to(nodes[2], { backgroundColor: "#fffdf8", color: "#262724", duration: 0.5 }, 0);
        tl.to(student, { backgroundColor: "#e2725b", color: "#fffdf8", borderColor: "#e2725b", duration: 0.6 }, 0.2);
        tl.call(() => STEP_LINKS[2].forEach((id, i) => fire(id, i * 0.8)), null, 0.3);
        return tl;
      },
    ];
    return steps.map((fn, i) => (x) => {
      const r = fn(x);
      // 뒤로 가기 등 즉시 이동일 때도 해당 단계까지의 레이저는 켠다
      if (x.instant) STEP_LINKS.slice(0, i + 1).flat().forEach(id => fire(id));
      const mine = extra[i] ? extra[i](x) : null;
      if (!mine) return r;
      if (r && typeof r.add === "function") { r.add(mine, 0); return r; }
      return mine;
    });
  };
})();
