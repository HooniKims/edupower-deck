/*
 * 3장(s03) 근거 문서 연출 (Claude QA, 2026-11-02)
 *  공문에서 '2 추진 목적' 제목과 '나'·'다' 두 문장만 잘라 보여 준다(다른 항목·문서 제목은 노출하지 않음).
 *  0단계: 마스크 글자 + 오른쪽 아래 작은 '추진 목적' 조각
 *  1단계: 글자는 위로 작아지고 조각이 가운데 아래로 크게 펼쳐짐 → '나' 형광펜
 *  2단계: '다' 형광펜
 */
(() => {
  const base = SCENES["doc-focus"];
  if (!base) return;
  const SRC = "assets/docs/DOC01.png", W0 = 1240, H0 = 1753;
  const X0 = 0.08, XW = 0.87;                                   // 가로 크롭 비율
  const STRIPS = [{ y: 0.400, h: 0.038, cls: "head" }, { y: 0.493, h: 0.077, cls: "body" }];
  const HL = { na: [0.05, 0.57], da: [0.68, 0.97] };            // 본문 조각 안 세로 비율
  const BOX = { width: 1300, left: 310, top: 610 };

  SCENES["doc-focus"] = (c) => {
    const steps = base(c) || [];
    if (c.el.id !== "s03") return steps;
    const el = c.el;
    const ev = el.querySelector(".mask-evidence");
    if (ev) ev.style.display = "none";
    const imgW = BOX.width / XW, imgH = imgW * H0 / W0;
    const strip = (s, extra = "") => `<div class="s03-strip ${s.cls}" style="height:${s.h * imgH}px">
        <img src="${SRC}" alt="" style="width:${imgW}px;height:${imgH}px;left:${-X0 * imgW}px;top:${-s.y * imgH}px">${extra}</div>`;
    const wrap = document.createElement("div");
    wrap.className = "s03-doc";
    wrap.style.cssText = `left:${BOX.left}px;top:${BOX.top}px;width:${BOX.width}px`;
    wrap.innerHTML = `<div class="s03-paper">
        ${strip(STRIPS[0])}
        ${strip(STRIPS[1], `<i class="s03-hl na" style="top:${HL.na[0] * 100}%;height:${(HL.na[1] - HL.na[0]) * 100}%"></i><i class="s03-hl da" style="top:${HL.da[0] * 100}%;height:${(HL.da[1] - HL.da[0]) * 100}%"></i>`)}
      </div>
      <p class="s03-label"><b>근거</b> 강서양천교육지원청 · 학교교육력 제고 사업 「추진 목적」</p>`;
    el.appendChild(wrap);
    const $ = (s) => wrap.querySelector(s);
    const words = () => [...el.querySelectorAll(".mask-copy")];
    // 작은 상태: 오른쪽 아래 구석으로 축소
    const small = { x: 1920 - 104 - BOX.left - BOX.width * 0.28, y: 960 - BOX.top - 260 * 0.28 - 40, scale: 0.28 };

    const extra = [
      (x) => {
        const tl = gsap.timeline();
        gsap.set(wrap, { x: small.x, y: small.y, scale: small.scale, transformOrigin: "0 0", rotation: 2 });
        gsap.set($(".s03-label"), { autoAlpha: 0 });
        gsap.set(wrap.querySelectorAll(".s03-hl"), { scaleX: 0 });
        tl.fromTo(wrap, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6 }, 1.0);
        return tl;
      },
      (x) => {
        const tl = gsap.timeline();
        tl.to(words(), { scale: 0.5, y: -30, transformOrigin: "50% 0%", duration: 1.0, ease: "power3.inOut" }, 0);
        tl.to(wrap, { x: 0, y: 0, scale: 1, rotation: 0, duration: 1.0, ease: "expo.inOut" }, 0.1);
        tl.fromTo($(".s03-label"), { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.5 }, 0.9);
        tl.to($(".s03-hl.na"), { scaleX: 1, duration: 0.8, ease: "power2.inOut" }, 1.2);
        return tl;
      },
      (x) => {
        const tl = gsap.timeline();
        tl.to($(".s03-hl.da"), { scaleX: 1, duration: 0.8, ease: "power2.inOut" }, 0.2);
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
