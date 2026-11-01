/*
 * 4장(s04) 사업 흐름 — 단계마다 해당 박스를 강조 (Claude QA, 2026-11-02)
 *  0단계 운영 경로: 01→05 박스가 차례로 강조되고 박스 사이 화살표가 그려짐
 *  1단계 우리 팀의 점검 방식: '연구 실천'·'중간점검' 강조 + 아래로 수업 협의·교차컨설팅·공개수업 가지
 *  2단계 계획·실시: '공모(계획서)'·'결과보고와 발표' 강조 + "오늘 이 자리" 표시
 */
(() => {
  const base = SCENES["process"];
  if (!base) return;
  const TEAL = "#1f5c5a", PAPER = "#fffdf8", INK = "#262724";

  SCENES["process"] = (c) => {
    const steps = base(c) || [];
    if (c.el.id !== "s04") return steps;
    const el = c.el;
    el.classList.add("s04-x");
    const nodes = [...el.querySelectorAll(".timeline-node")];
    const track = el.querySelector(".timeline-track");
    const branches = [...el.querySelectorAll(".timeline-branches p")];
    if (!nodes.length || !track) return steps;

    // 박스 사이 화살표
    nodes.slice(0, -1).forEach((n) => {
      const a = document.createElement("i");
      a.className = "s04-arrow";
      a.innerHTML = '<svg viewBox="0 0 40 24"><path d="M2 12H34M24 3l10 9-10 9"/></svg>';
      n.appendChild(a);
    });
    // "오늘 이 자리" 표시
    const today = document.createElement("b");
    today.className = "s04-today"; today.textContent = "오늘 이 자리";
    nodes[3].appendChild(today);
    // 가지 연결선(연구 실천 → 세 칩)
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("class", "s04-branch-lines");
    el.querySelector(".timeline-window").appendChild(svg);
    const layoutBranches = () => {
      const win = el.querySelector(".timeline-window").getBoundingClientRect();
      const sx = 1712 / win.width;
      const nb = nodes[1].getBoundingClientRect();
      const fromX = (nb.left + nb.width / 2 - win.left) * sx, fromY = (nb.bottom - win.top) * sx;
      svg.innerHTML = branches.map((b) => {
        const r = b.getBoundingClientRect();
        const tx = (r.left + r.width / 2 - win.left) * sx, ty = (r.top - win.top) * sx;
        const midY = fromY + (ty - fromY) * 0.5;
        return `<path d="M${fromX} ${fromY} V${midY} H${tx} V${ty}"/>`;
      }).join("");
      return [...svg.querySelectorAll("path")];
    };

    const styleNodes = (tl, active, visited, dur = 0.5) => {
      nodes.forEach((n, i) => {
        const on = active.includes(i), seen = visited.includes(i);
        tl.to(n, {
          backgroundColor: on ? TEAL : PAPER, color: on ? PAPER : INK,
          borderColor: on || seen ? TEAL : "#dedfd9", opacity: on || seen ? 1 : 0.42,
          scale: on ? 1.07 : 1, boxShadow: on ? "0 18px 40px rgba(31,92,90,.28)" : "0 8px 14px rgba(38,39,36,.04)",
          duration: dur, ease: "power2.out",
        }, "<");
      });
    };

    const extra = [
      // 0: 01→05 차례로 강조, 화살표 그리기
      (x) => {
        const tl = gsap.timeline();
        gsap.set(el.querySelectorAll(".timeline-line"), { autoAlpha: 0 });
        gsap.set(el.querySelectorAll(".s04-arrow path"), { strokeDasharray: 60, strokeDashoffset: 60 });
        gsap.set([...branches, today], { autoAlpha: 0 });
        gsap.set(svg, { autoAlpha: 0 });
        nodes.forEach((n, i) => {
          tl.to(n, { backgroundColor: TEAL, color: PAPER, borderColor: TEAL, scale: 1.07, duration: 0.3 }, 0.8 + i * 0.5);
          tl.to(n, { backgroundColor: PAPER, color: INK, scale: 1, duration: 0.3 }, 0.8 + i * 0.5 + 0.42);
          const ar = n.querySelector(".s04-arrow path");
          if (ar) tl.to(ar, { strokeDashoffset: 0, duration: 0.35 }, 0.8 + i * 0.5 + 0.3);
        });
        return tl;
      },
      // 1: 연구 실천·중간점검 강조 + 팀의 세 가지 가지
      (x) => {
        const tl = gsap.timeline();
        styleNodes(tl, [1, 2], [0]);
        const paths = layoutBranches();
        tl.set(svg, { autoAlpha: 1 }, 0.3);
        paths.forEach((p) => { const L = p.getTotalLength(); gsap.set(p, { strokeDasharray: L, strokeDashoffset: L }); tl.to(p, { strokeDashoffset: 0, duration: 0.6, ease: "power2.inOut" }, 0.4); });
        tl.fromTo(branches, { autoAlpha: 0, y: 20, scale: 0.8 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.6, ease: "back.out(1.8)", stagger: 0.12 }, 0.8);
        return tl;
      },
      // 2: 공모(계획서)·결과보고와 발표 강조 + 오늘 이 자리
      (x) => {
        const tl = gsap.timeline();
        styleNodes(tl, [0, 3], [1, 2, 4]);
        tl.to([svg, ...branches], { autoAlpha: 0.35, duration: 0.4 }, 0);
        tl.fromTo(today, { autoAlpha: 0, y: -14, scale: 0.6 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.6, ease: "back.out(2)" }, 0.5);
        return tl;
      },
    ];
    return steps.map((fn, i) => (x) => {
      const r = fn(x);
      const mine = extra[i] ? extra[i](x) : null;
      if (!mine) return r;
      if (r && typeof r.add === "function") { r.add(mine, 0); return r; }
      return mine;
    });
  };
})();
