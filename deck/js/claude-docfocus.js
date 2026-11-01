/*
 * 문서 장면 보정 (Claude QA, 2026-11-02)
 *  A. 문서 카메라(T2: s09·s14): 단계마다 카드 문구에 해당하는 '실제 문장'으로 줌인하고 그 문장에 형광펜
 *  B. 문서 펼치기(s20 포스터): 작은 문서를 단계에 맞춰 크게 펼치고 해당 줄에 형광펜
 *  좌표는 문서 이미지 대비 비율(x,y,w,h). 원래 장면 동작 위에 덧입힌다.
 */
(() => {
  // A. 카메라 초점 — page: 장 안의 몇 번째 문서인지
  const FOCUS = {
    s09: [ // 이강실 지도안 2쪽(DOC09), 8쪽(DOC10)
      { page: 0, x: 0.125, y: 0.247, w: 0.75, h: 0.080 }, // 무선 온도·기압 센서 … 1.4기압 … 3초 동안
      { page: 1, x: 0.378, y: 0.474, w: 0.312, h: 0.098 }, // 두 조건의 그래프를 나란히 … 네 값을 비교표에
      { page: 1, x: 0.690, y: 0.752, w: 0.168, h: 0.146 }, // 질문에 답할 때는 반드시 자기 데이터의 수치를
    ],
    s14: [ // 8월 24일 회의록(DOC08)
      { page: 0, x: 0.095, y: 0.392, w: 0.80, h: 0.046 }, // 초안 작성-교차 컨설팅-수정·보완-공개수업의 과정을 단계별로
      { page: 0, x: 0.065, y: 0.579, w: 0.87, h: 0.026 }, // 공개수업의 우선순위와 컨설팅 기록 방식을 확인
      { page: 0, x: 0.065, y: 0.637, w: 0.87, h: 0.034 }, // 3학년과 1학년이 멘토-멘티 … 지도안 작성·후속 컨설팅 준비
    ],
  };
  const IMG = { DOC08: [1241, 1754], DOC09: [1240, 1753], DOC10: [1240, 1753] };

  const wrap = (name, patch) => {
    const base = SCENES[name];
    if (!base) return;
    SCENES[name] = (c) => {
      const steps = base(c) || [];
      const extra = patch(c);
      if (!extra) return steps;
      return steps.map((fn, i) => (x) => {
        const r = fn(x);
        const mine = extra[i] ? extra[i](x) : null;
        if (!mine) return r;
        if (r && typeof r.add === "function") { r.add(mine, 0); return r; }
        return mine;
      });
    };
  };

  const cameraPatch = (c) => {
    const plan = FOCUS[c.el.id];
    if (!plan) return null;
    const pages = [...c.el.querySelectorAll(".document-page")];
    const cams = pages.map(p => p.querySelector(".document-camera"));
    cams.forEach(cam => {
      const old = cam.querySelector(".document-highlight"); if (old) old.style.display = "none";
      const hl = document.createElement("i"); hl.className = "claude-hl"; cam.appendChild(hl);
    });
    return plan.map((f) => (x) => {
      const tl = gsap.timeline();
      const page = pages[f.page], cam = cams[f.page];
      if (!page || !cam) return tl;
      const img = cam.querySelector("img");
      const key = (img.getAttribute("src").match(/(DOC\d+)/) || [])[1];
      const [iw, ih] = IMG[key] || [1240, 1753];
      const PW = page.clientWidth, PH = page.clientHeight;
      // object-fit: contain 으로 그려진 실제 이미지 영역
      const s0 = Math.min(PW / iw, PH / ih), dw = iw * s0, dh = ih * s0, ox = (PW - dw) / 2, oy = (PH - dh) / 2;
      const rx = ox + f.x * dw, ry = oy + f.y * dh, rw = f.w * dw, rh = f.h * dh;
      const s = Math.min(PW * 0.88 / rw, PH * 0.42 / rh, 3.4);
      const tx = PW / 2 - s * (rx + rw / 2), ty = PH / 2 - s * (ry + rh / 2);
      const hl = cam.querySelector(".claude-hl");
      gsap.set(hl, { left: rx - 4, top: ry - 2, width: rw + 8, height: rh + 4, scaleX: 0, transformOrigin: "0 50%" });
      cams.forEach(other => { if (other !== cam) gsap.set(other.querySelector(".claude-hl"), { scaleX: 0 }); });
      tl.set(cam, { transformOrigin: "0 0" }, 0);
      tl.fromTo(cam, { x: 0, y: 0, xPercent: 0, yPercent: 0, scale: 1 }, { x: tx, y: ty, xPercent: 0, yPercent: 0, scale: s, transformOrigin: "0 0", duration: 1.1, ease: "power3.inOut", overwrite: "auto" }, 0.25);
      tl.to(hl, { scaleX: 1, duration: 0.7, ease: "power2.inOut" }, 1.25);
      return tl;
    });
  };
  ["doc-lesson", "meeting-cut"].forEach(n => wrap(n, cameraPatch));

  // B. 20장 포스터 펼치기 — 9.21 일정 칸만 크게
  wrap("poster-route", (c) => {
    if (c.el.id !== "s20") return null;
    const el = c.el;
    const smallDoc = el.querySelector(".mask-evidence, .poster-hero, .media-zone figure");
    const SRC = "assets/docs/DOC16.png", W0 = 2200, H0 = 2960;
    const CROP = { x: 0.0, y: 0.655, w: 1.0, h: 0.142 };       // 9.21 일정 칸
    const BOX = { width: 1240, left: 560, top: 660 };
    const imgW = BOX.width / CROP.w, imgH = imgW * H0 / W0, boxH = imgH * CROP.h;
    const rows = { who: [0.62, 0.76], where: [0.80, 0.95] };   // 칸 안의 '대상'·'장소' 줄
    const box = document.createElement("div");
    box.className = "claude-poster";
    box.style.cssText = `left:${BOX.left}px;top:${BOX.top}px;width:${BOX.width}px`;
    box.innerHTML = `<div class="claude-poster-paper" style="height:${boxH}px">
        <img src="${SRC}" alt="공개수업 안내 포스터 9월 21일 칸" style="width:${imgW}px;height:${imgH}px;left:${-CROP.x * imgW}px;top:${-CROP.y * imgH}px">
        <i class="claude-prow who" style="top:${rows.who[0] * 100}%;height:${(rows.who[1] - rows.who[0]) * 100}%"></i>
        <i class="claude-prow where" style="top:${rows.where[0] * 100}%;height:${(rows.where[1] - rows.where[0]) * 100}%"></i>
      </div><p class="claude-poster-label"><b>근거</b> 2026학년도 학교교육력제고 공개수업 안내 포스터</p>`;
    el.appendChild(box);
    const q = (s) => box.querySelector(s);
    return [
      (x) => { const tl = gsap.timeline(); gsap.set(box, { autoAlpha: 0, y: 60 }); gsap.set(box.querySelectorAll(".claude-prow"), { scaleX: 0 }); return tl; },
      (x) => {
        const tl = gsap.timeline();
        if (smallDoc) tl.to(smallDoc, { autoAlpha: 0, scale: 0.6, duration: 0.4 }, 0);
        tl.to(box, { autoAlpha: 1, y: 0, duration: 0.9, ease: "expo.out" }, 0.2);
        tl.to(q(".claude-prow.who"), { scaleX: 1, duration: 0.7, ease: "power2.inOut" }, 1.0);
        return tl;
      },
      (x) => { const tl = gsap.timeline(); tl.to(q(".claude-prow.where"), { scaleX: 1, duration: 0.7, ease: "power2.inOut" }, 0.2); return tl; },
    ];
  });
})();
