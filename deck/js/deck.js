/*
 * 강의 덱 엔진
 * - 각 <section class="slide">는 data-scene 이름으로 장면 함수를 찾는다.
 * - 장면 함수는 단계(step) 함수 배열을 돌려준다. → / Space 로 다음 단계, 단계가 끝나면 다음 장.
 * - 단계 함수는 GSAP 타임라인을 돌려줄 수 있다. 뒤로 가거나 인쇄할 때는 타임라인을 끝 상태로 즉시 이동한다.
 * - ?print 로 열면 모든 장을 마지막 단계 상태로 펼쳐 PDF로 저장할 수 있다.
 */
(() => {
  const W = 1920, H = 1080;
  const params = new URLSearchParams(location.search);
  const PRINT = params.has("print");

  const stage = document.querySelector(".stage");
  const slides = [...stage.querySelectorAll(".slide")];
  const templates = slides.map((s) => s.innerHTML);
  const notesPanel = document.querySelector(".notes-panel");
  const bar = document.querySelector(".hud .bar");
  const count = document.querySelector(".hud-count");
  const chip = document.querySelector(".hud-chip");
  // 처음으로 돌아가는 버튼 (첫 장에서는 숨김)
  const home = document.createElement("button");
  home.type = "button";
  home.className = "hud-home";
  home.textContent = "⟲ 처음으로";
  home.title = "첫 장으로 (Home)";
  home.addEventListener("click", () => { home.blur(); go(0); });
  stage.appendChild(home);
  // 동일한 점을 장 사이에 유지하며 옮긴다 (Shared Element Transition).
  const sharedPoint = document.createElement('i');
  sharedPoint.className = 'shared-point'; stage.appendChild(sharedPoint);
  const CHAPTER_NUMBER = { ki: "01", seung: "02", jeon: "03", gyeol: "04" };

  let cur = -1;
  let step = 0;
  let scene = null;   // { steps, gctx, cleanups }

  /* ---------- 공용 도구 ---------- */

  // 텍스트 노드를 글자 단위 span으로 나눈다. <br>과 하위 태그는 유지한다.
  function split(el) {
    if (el.dataset.split) return [...el.querySelectorAll(".ch")];
    const walk = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          [...n.textContent].forEach((c) => {
            const s = document.createElement("span");
            s.className = "ch";
            s.textContent = c;
            frag.appendChild(s);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && n.tagName !== "BR") {
          walk(n);
        }
      });
    };
    walk(el);
    el.dataset.split = "1";
    return [...el.querySelectorAll(".ch")];
  }

  // 커서가 따라가며 한 글자씩 생성되는 타이핑
  function typeIn(el, { speed = 0.055, caret = true } = {}) {
    const chars = split(el);
    const tl = gsap.timeline();
    let c = null;
    if (caret) {
      c = document.createElement("span");
      c.className = "caret";
      el.appendChild(c);
    }
    gsap.set(chars, { opacity: 0 });
    chars.forEach((ch, i) => {
      tl.set(ch, { opacity: 1 }, i * speed);
      if (c) tl.call(() => ch.after(c), null, i * speed);
    });
    return tl;
  }

  function rise(targets, opts = {}) {
    return gsap.from(targets, {
      y: 60, opacity: 0, duration: 0.8, ease: "power3.out", stagger: 0.08, ...opts,
    });
  }

  function makeCtx(el, instant, cleanups = []) {
    return {
      el, instant, cleanups,
      $: (sel) => el.querySelector(sel),
      $$: (sel) => [...el.querySelectorAll(sel)],
      split, typeIn, rise,
      onLeave: (fn) => cleanups.push(fn),
      // 로컬 영상 재생. 즉시 이동·인쇄 중에는 재생하지 않는다.
      play(video, { from = 0 } = {}) {
        if (instant || PRINT) return Promise.resolve();
        video.currentTime = from;
        cleanups.push(() => video.pause());
        return video.play().then(
          () => new Promise((res) => video.addEventListener("ended", res, { once: true })),
          () => {}
        );
      },
      yt: (box) => YT_SEGMENT.mount(box, { autoplay: !instant && !PRINT, cleanups }),
    };
  }

  /* ---------- 장 이동 ---------- */

  function teardown() {
    if (!scene) return;
    scene.cleanups.forEach((fn) => { try { fn(); } catch (e) { console.warn(e); } });
    scene.gctx.revert();
    slides[cur].innerHTML = templates[cur];
    slides[cur].classList.remove("is-active");
    scene = null;
  }

  function runStep(i, instant) {
    instant = instant || matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fn = scene.steps[i];
    if (!fn) return;
    scene.gctx.add(() => {
      const r = fn(scene.ctxFor(instant));
      if (instant && r && typeof r.progress === "function") r.progress(1);
    });
  }

  function go(index, targetStep = 0, { instant = false } = {}) {
    index = Math.max(0, Math.min(slides.length - 1, index));
    teardown();
    cur = index;
    const el = slides[cur];
    el.classList.add("is-active");

    const name = el.dataset.scene || "reveal";
    const factory = SCENES[name] || SCENES.reveal;
    const gctx = gsap.context(() => {}, el);
    const cleanups = [];
    scene = {
      gctx, cleanups,
      ctxFor: (inst) => makeCtx(el, inst, cleanups),
      steps: [],
    };
    scene.steps = factory(scene.ctxFor(false)) || [];
    if (window.PaperBackground) cleanups.push(window.PaperBackground.mount(el, {instant: PRINT || instant}));

    if (targetStep < 0) targetStep = scene.steps.length - 1;
    targetStep = Math.max(0, Math.min(scene.steps.length - 1, targetStep));
    for (let i = 0; i <= targetStep; i++) runStep(i, instant || i < targetStep);
    step = targetStep;

    // Four paper transitions; GSAP context restores every property on leave.
    const transitionKind = ['paper-wipe','zoom-blur','paper-rise','dissolve'][index % 4];
    el.dataset.transition = transitionKind;
    if (!instant && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const entrances = {
        'paper-wipe': {clipPath:'polygon(0 0, 0 0, 3% 15%, 0 32%, 2% 51%, 0 70%, 3% 88%, 0 100%, 0 100%)',x:-18,opacity:.8},
        'zoom-blur': {scale:1.035,filter:'blur(7px)',opacity:.3},
        'paper-rise': {y:48,rotation:.35,opacity:0},
        'dissolve': {opacity:0,filter:'blur(2px)'}
      };
      gctx.add(() => gsap.fromTo(el, entrances[transitionKind], {
        x:0,y:0,scale:1,rotation:0,opacity:1,filter:'blur(0px)',
        clipPath:'polygon(0 0, 100% 0, 100% 15%, 100% 32%, 100% 51%, 100% 70%, 100% 88%, 100% 100%, 0 100%)',
        duration:transitionKind==='paper-wipe'?.85:.7,ease:'power3.out',clearProps:'transform,filter,clipPath'
      }));
    }
    updateHud();
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const actIndex = ['ki','seung','jeon','gyeol'].indexOf(el.dataset.act);
    const pos = {x: 120 + Math.max(0,actIndex)*510, y: 1040, backgroundColor:getComputedStyle(el).getPropertyValue('--chapter'),duration:instant||reduced?0:.85,ease:'power3.inOut'};
    gsap.to(sharedPoint,pos);
    if((el.dataset.motions||'').includes('Bounce')&&!instant&&!reduced)gsap.fromTo(sharedPoint,{scale:2.4},{scale:1,duration:1.1,ease:'bounce.out'});
    if (!PRINT) history.replaceState(null, "", `#${cur + 1}`);
  }

  function next() {
    if (step < scene.steps.length - 1) {
      step += 1;
      runStep(step, false);
      updateHud();
    } else if (cur < slides.length - 1) {
      go(cur + 1, 0);
    }
  }

  function prev() {
    if (step > 0) go(cur, step - 1, { instant: true });
    else if (cur > 0) go(cur - 1, -1, { instant: true });
  }

  function updateHud() {
    const el = slides[cur];
    if (bar) {
      bar.style.width = `${((cur + 1) / slides.length) * 100}%`;
      bar.style.background = getComputedStyle(el).getPropertyValue("--chapter");
    }
    if (count) count.textContent = `${cur + 1} / ${slides.length}`;
    home.classList.toggle("on", cur > 0);
    stage.classList.toggle("dark-hud", el.classList.contains("dark"));
    if (chip) {
      const chapterNumber = CHAPTER_NUMBER[el.dataset.chapter] || "";
      chip.textContent = chapterNumber;
      chip.style.color = getComputedStyle(el).getPropertyValue("--chapter");
      chip.style.visibility = chapterNumber && !el.hasAttribute("data-no-chip") ? "visible" : "hidden";
    }
    if (notesPanel) {
      const n = el.querySelector(".notes");
      notesPanel.textContent = n ? n.textContent.trim().replace(/^\s+/gm, "") : "(노트 없음)";
    }
  }

  /* ---------- 입력 ---------- */

  function fit() {
    const s = Math.min(innerWidth / W, innerHeight / H);
    stage.style.setProperty("--s", s);
  }

  let jump = "";
  function onKey(e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key;
    if (["ArrowRight", "PageDown", " ", "Enter"].includes(k) && !jump) { e.preventDefault(); next(); }
    else if (["ArrowLeft", "PageUp", "Backspace"].includes(k)) { e.preventDefault(); prev(); }
    else if (k === "Home") go(0);
    else if (k === "End") go(slides.length - 1);
    else if (k === "f" || k === "F") {
      document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
    } else if (k === "n" || k === "N") notesPanel.classList.toggle("on");
    else if (k === "h" || k === "H") document.body.classList.toggle("hide-hud");
    else if (/^[0-9]$/.test(k)) { jump += k; }
    if (k === "Enter" && jump) { go(parseInt(jump, 10) - 1); jump = ""; }
    if (k === "Escape") jump = "";
  }

  /* ---------- 시작 ---------- */

  window.Deck = { go, next, prev, split, typeIn, rise, state: () => ({index:cur, step, steps:scene?.steps.length,total:slides.length}) };

  document.fonts.ready.then(() => {
    if (PRINT) {
      document.body.classList.add("print");
      // 모든 장을 마지막 단계 상태로 펼친다
      slides.forEach((el, i) => {
        cur = i;
        el.classList.add("is-active");
        const factory = SCENES[el.dataset.scene || "reveal"] || SCENES.reveal;
        const gctx = gsap.context(() => {}, el);
        const ctx = makeCtx(el, true);
        let steps = factory(ctx) || [];
        // data-print-step 이 있으면 그 단계까지만 펼친다 (예: 질문 오버레이 전 장면)
        if (el.dataset.printStep !== undefined) steps = steps.slice(0, +el.dataset.printStep + 1);
        steps.forEach((fn) => gctx.add(() => {
          const r = fn(ctx);
          if (r && typeof r.progress === "function") r.progress(1);
        }));
      });
      gsap.globalTimeline.progress(1);
      document.body.dataset.ready = "1";
      return;
    }
    fit();
    addEventListener("resize", fit);
    addEventListener("keydown", onKey);
    stage.addEventListener("click", (e) => {
      if (e.target.closest("a, button, iframe, video, .no-advance")) return;
      next();
    });
    const start = parseInt(location.hash.slice(1), 10);
    go(Number.isFinite(start) ? start - 1 : 0);
  });
})();
