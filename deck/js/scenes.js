/*
 * 공용 장면 정의. SCENES[이름](ctx)는 단계 함수 배열을 돌려준다.
 * 단계 함수는 (x) => 타임라인 형태이며, x.instant가 참이면 엔진이 타임라인을 끝 상태로 보낸다.
 * 차시별 장면은 js/scenes-s1.js 같은 파일에서 Object.assign(SCENES, {...})로 더한다.
 */
const show = (els, vars = {}) =>
  gsap.fromTo(els, { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.7, ease: "power3.out", stagger: 0.08, ...vars });

// 숫자 올리기: <span class="count" data-to="1438" data-decimals="1"></span>
function countUp(el, { duration = 1.6 } = {}) {
  const to = parseFloat(el.dataset.to);
  const dec = parseInt(el.dataset.decimals || "0", 10);
  const o = { v: 0 };
  const fmt = (v) => v.toLocaleString("ko-KR", { minimumFractionDigits: dec, maximumFractionDigits: dec });
  el.textContent = fmt(0);
  return gsap.to(o, { v: to, duration, ease: "power2.out", onUpdate: () => { el.textContent = fmt(o.v); } });
}

// 등장한 요소 안의 타이핑([data-type])과 숫자([.count])를 이어서 재생한다
function extras(x, els, tl) {
  els.forEach((el) => {
    const typed = el.matches("[data-type]") ? [el] : [...el.querySelectorAll("[data-type]")];
    typed.forEach((t) => tl.add(x.typeIn(t, { speed: parseFloat(t.dataset.type) || 0.05, caret: false }), "<0.15"));
    const counts = el.matches(".count") ? [el] : [...el.querySelectorAll(".count")];
    counts.forEach((c) => tl.add(countUp(c), "<0.1"));
  });
  return tl;
}

// 로컬 영상을 start~end 구간만 재생한다
function playSegment(x, video) {
  const start = parseFloat(video.dataset.start || "0");
  const end = parseFloat(video.dataset.end || "0");
  if (x.instant) return;
  video.currentTime = start;
  const stop = () => { if (end && video.currentTime >= end) { video.pause(); video.removeEventListener("timeupdate", stop); } };
  video.addEventListener("timeupdate", stop);
  x.onLeave(() => { video.pause(); video.removeEventListener("timeupdate", stop); });
  video.play().catch(() => {});
}

const SCENES = {
  // Shared era sequence: search (3 eras) and trust (4 eras).
  eraHistory(c) {
    const trust = c.el.classList.contains('trust-history');
    const slots = trust ? [170, 580, 990, 1400] : [180, 730, 1280];
    return [
      x => {
        const tl = gsap.timeline();
        tl.set(x.$$('.history-art, .tl-item, .ask-tag, .history-quote, .history-conclusion'), { autoAlpha: 0 });
        tl.add(show(x.$$('[data-in]')));
        return tl;
      },
      ...slots.map((_, index) => x => {
        const tl = gsap.timeline(), images = x.$$('.history-art'), quotes = x.$$('.history-quote');
        if (index) tl.to(images[index - 1], { x: slots[index - 1], y: trust ? 480 : 490, scale: trust ? .36 : .4, rotation: 0, autoAlpha: .38, duration: .65, ease: 'power3.inOut' }, 0);
        tl.fromTo(images[index], { x: trust ? 1320 : 1120, y: 350, scale: .68, rotation: 0, autoAlpha: 0 }, { x: trust ? 1300 : 1100, y: trust ? 250 : 280, scale: .82, rotation: index === 1 ? 3 : -3, autoAlpha: 1, duration: .85, ease: 'back.out(1.5)' }, .1);
        tl.add(show([x.$$('.tl-item')[index]], { duration: .5 }), .2);
        if (trust) {
          if (index) tl.to(quotes[index - 1], { autoAlpha: 0, duration: .2 }, 0);
          quotes[index].classList.add('is-speaking');
          tl.fromTo(quotes[index], { x: 630, y: 370, width: 650, fontSize: 48, scale: .9, autoAlpha: 0 }, { x: 630, y: 350, scale: 1, autoAlpha: 1, duration: .5, ease: 'back.out(1.3)' }, .3);
        } else if (index === 2) {
          tl.to(images[index], { filter: 'drop-shadow(0 0 24px #ffce6080)', duration: .7 }, .3);
          tl.to(x.$('.ask-tag'), { autoAlpha: 1, duration: .4 }, .5);
        }
        return tl;
      }),
      x => {
        const tl = gsap.timeline();
        x.$$('.history-art').forEach((img, i) => tl.to(img, { x: slots[i], y: trust ? 350 : 340, scale: trust ? .56 : .7, rotation: 0, autoAlpha: 1, duration: .7, ease: 'power3.inOut' }, 0));
        if (trust) {
          x.$$('.history-quote').forEach(q => q.classList.remove('is-speaking'));
          x.$$('.history-quote').forEach((q, i) => tl.to(q, { x: 140 + i * 410, y: 835, width: 380, fontSize: 32, padding: 12, autoAlpha: 1, duration: .7, ease: 'power3.inOut' }, 0));
          tl.add(show([x.$('.history-conclusion')], { duration: .6 }), .5);
        } else tl.to(x.$('.ask-tag'), { autoAlpha: 0, duration: .2 }, 0);
        return tl;
      }
    ];
  },
  /* 기본: data-step 번호 순서대로 요소를 올린다. 0단계는 [data-in] 요소와 data-step="0" */
  reveal(c) {
    const max = Math.max(0, ...c.$$("[data-step]").map((e) => +e.dataset.step));
    return Array.from({ length: max + 1 }, (_, s) => (x) => {
      const els = s === 0 ? x.$$('[data-in], [data-step="0"]') : x.$$(`[data-step="${s}"]`);
      if (!els.length) return null;
      const tl = gsap.timeline();
      tl.add(show(els));
      return extras(x, els, tl);
    });
  },

  /* 표지: 제목이 커서와 함께 생성된다 */
  title() {
    return [
      (x) => {
        const tl = gsap.timeline();
        tl.from(x.$(".kicker"), { autoAlpha: 0, y: 20, duration: 0.6 });
        tl.add(x.typeIn(x.$(".display"), { speed: 0.075 }), 0.3);
        tl.from(x.$(".badge"), { scale: 0, duration: 0.9, ease: "back.out(1.6)" }, "-=0.4");
        tl.fromTo(x.$(".sub"), { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.8 }, "-=0.5");
        return tl;
      },
    ];
  },

  /* 막 전환: 화면 가득 한자. 막마다 움직임이 다르다 */
  chapter(c) {
    const kind = c.el.dataset.chapter;
    return [
      (x) => {
        const han = x.$(".ch-han");
        const tl = gsap.timeline();
        if (kind === "anger") {
          tl.from(han, { scale: 2.4, autoAlpha: 0, duration: 0.35, ease: "power4.in" });
          tl.to(han, { x: 14, duration: 0.04, repeat: 9, yoyo: true, ease: "none" });
          tl.set(han, { x: 0 });
        } else if (kind === "sorrow") {
          tl.from(han, { y: -120, autoAlpha: 0, filter: "blur(30px)", duration: 1.6, ease: "power2.out" });
        } else if (kind === "delight") {
          tl.from(han, { scale: 0.6, autoAlpha: 0, filter: "blur(40px)", duration: 1.8, ease: "expo.out" });
          tl.to(x.$(".ch-glow"), { autoAlpha: 1, scale: 1, duration: 1.4, ease: "power2.out" }, 0.2);
        } else {
          tl.from(han, { scale: 0.2, autoAlpha: 0, rotation: -12, duration: 0.9, ease: "back.out(2.2)" });
        }
        tl.from(x.$$(".ch-meta > *"), { autoAlpha: 0, y: 40, duration: 0.7, stagger: 0.12, ease: "power3.out" }, "-=0.2");
        return tl;
      },
    ];
  },

  /* 가상 석학의 영상 메시지 → 진짜일까요? → 존재하지 않는 사람 공개 */
  scholar(c) {
    let subs = [];
    fetch("data/scholar_subs.json").then((r) => r.json()).then((d) => { subs = d; }).catch(() => {});
    return [
      (x) => {
        const tl = gsap.timeline();
        tl.from(x.$(".sc-intro .kicker"), { autoAlpha: 0, duration: 0.5 });
        tl.add(x.typeIn(x.$(".sc-intro .headline"), { speed: 0.05 }), 0.2);
        return tl;
      },
      (x) => {
        const v = x.$(".sc-video");
        const sub = x.$(".sc-sub");
        const tl = gsap.timeline();
        tl.to(x.$(".sc-intro"), { autoAlpha: 0, duration: 0.4 });
        tl.fromTo(v, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.8 }, 0.2);
        tl.fromTo(x.$(".sc-bug"), { autoAlpha: 0, x: -30 }, { autoAlpha: 1, x: 0, duration: 0.5 }, 1.0);
        tl.fromTo(x.$(".sc-name"), { autoAlpha: 0, x: -80 }, { autoAlpha: 1, x: 0, duration: 0.7, ease: "power3.out" }, 1.4);
        if (!x.instant) {
          const onTime = () => {
            const t = v.currentTime;
            const s = subs.find((u) => t >= u.start && t <= u.end);
            sub.textContent = s ? s.text : "";
          };
          v.addEventListener("timeupdate", onTime);
          x.onLeave(() => v.removeEventListener("timeupdate", onTime));
          tl.call(() => x.play(v), null, 0.6);
        }
        return tl;
      },
      (x) => {
        const v = x.$(".sc-video");
        if (!x.instant) v.pause();
        const tl = gsap.timeline();
        tl.set(x.$(".sc-sub"), { autoAlpha: 0 });
        tl.set(x.$(".g-scan"), { autoAlpha: 1 });
        tl.to(v, { filter: "brightness(0.45) contrast(1.4) saturate(0.4) hue-rotate(-20deg)", duration: 0.25 });
        tl.to(v, { x: -18, duration: 0.05, repeat: 7, yoyo: true, ease: "none" }, 0);
        tl.fromTo(x.$(".g-q"), { autoAlpha: 0, scale: 1.3 }, { autoAlpha: 1, scale: 1, duration: 0.4, ease: "power4.out" }, 0.1);
        return tl;
      },
      (x) => {
        const name = x.$(".sc-name b");
        const tl = gsap.timeline();
        tl.to(x.$(".g-q"), { autoAlpha: 0, duration: 0.3 });
        tl.to(name, { x: 10, duration: 0.04, repeat: 7, yoyo: true, ease: "none" }, 0);
        tl.call(() => { name.textContent = "존재하지 않는 사람"; name.classList.add("is-fake"); }, null, 0.3);
        tl.to(x.$(".sc-name"), { autoAlpha: 0, duration: 0.3 }, 1.6);
        tl.set(x.$(".g-reveal"), { autoAlpha: 1 }, 1.8);
        tl.from(x.$(".g-reveal .stamp"), { scale: 3.2, autoAlpha: 0, rotation: -24, duration: 0.55, ease: "back.out(1.4)" }, 1.8);
        tl.from(x.$$(".g-reveal .title, .g-reveal li, .g-reveal .lead"), { autoAlpha: 0, y: 30, duration: 0.6, stagger: 0.18 }, "-=0.1");
        return tl;
      },
    ];
  },

  /* 喜怒哀樂: 바른 자형으로 한 글자씩 → 작년 AI가 틀린 '哀' */
  map(c) {
    const steps = [
      (x) => {
        const tl = gsap.timeline();
        tl.from(x.$(".kicker"), { autoAlpha: 0, y: 20, duration: 0.5 });
        x.$$(".m-col").forEach((col, i) => {
          const at = 0.3 + i * 0.35;
          tl.from(col.querySelector(".m-han"), { autoAlpha: 0, scale: 0.6, filter: "blur(24px)", duration: 0.9, ease: "expo.out" }, at);
          tl.from(col.querySelectorAll(".m-ko, .m-t, .m-s"), { autoAlpha: 0, y: 30, duration: 0.6, stagger: 0.08 }, at + 0.3);
        });
        return tl;
      },
      (x) => {
        const ae = x.$(".m-col.ae .m-han");
        const ring = x.$(".m-ring");
        if (!ae || !ring) return null;
        const r = ae.getBoundingClientRect();
        const base = x.el.getBoundingClientRect();
        const s = x.el.offsetWidth / base.width;
        gsap.set(ring, {
          left: (r.left - base.left) * s + (r.width * s) / 2 - 165,
          top: (r.top - base.top) * s + (r.height * s) / 2 - 165,
        });
        const tl = gsap.timeline();
        tl.fromTo(ring, { autoAlpha: 0, scale: 1.6 }, { autoAlpha: 1, scale: 1, duration: 0.5, ease: "back.out(2)" });
        tl.fromTo(x.$(".m-ae"), { autoAlpha: 0, y: 60 }, { autoAlpha: 1, y: 0, duration: 0.7, ease: "power3.out" }, 0.2);
        return tl;
      },
    ];
    // 작년 '哀' 카드가 없으면 두 번째 단계를 두지 않는다
    return c.$(".m-ae") ? steps : steps.slice(0, 1);
  },

  /* 사진 한 장 → 프롬프트 → 클릭 → 춤추는 영상 */
  dance() {
    return [
      (x) => {
        const tl = gsap.timeline();
        const pct = x.$(".d-pct");
        const counter = { v: 0 };
        // 커서 끝(화살표 꼭짓점, 64px 기준 8·4px)이 버튼 가운데에 닿도록 버튼의 장 안 위치를 잰다
        const btn = x.$(".d-btn");
        const at = (k) => { let v = 0; for (let e = btn; e && e !== x.el; e = e.offsetParent) v += e[k]; return v; };
        tl.from(x.$$(".kicker, .title"), { autoAlpha: 0, y: 30, duration: 0.6, stagger: 0.1 });
        tl.from(x.$(".d-photo"), { autoAlpha: 0, scale: 0.8, rotation: -4, duration: 0.7, ease: "back.out(1.5)" }, 0.3);
        tl.from(x.$$(".d-prompt, .d-btn, .d-progress, .d-pct"), { autoAlpha: 0, y: 20, duration: 0.5, stagger: 0.08 }, 0.5);
        tl.add(x.typeIn(x.$(".d-text"), { speed: 0.06 }), 1.0);
        tl.to(x.$(".d-cursor"), {
          left: () => at("offsetLeft") + btn.offsetWidth / 2 - 8,
          top: () => at("offsetTop") + btn.offsetHeight / 2 - 4,
          duration: 0.9, ease: "power2.inOut",
        });
        tl.to(x.$(".d-btn"), { scale: 0.9, duration: 0.1, yoyo: true, repeat: 1 });
        tl.to(x.$(".d-btn"), { backgroundColor: "#ffb800", color: "#111", duration: 0.2 }, "<");
        tl.to(x.$(".d-progress i"), { width: "100%", duration: 2.4, ease: "power1.inOut" });
        tl.to(counter, { v: 100, duration: 2.4, ease: "power1.inOut", onUpdate: () => { pct.textContent = `${Math.round(counter.v)}%`; } }, "<");
        tl.to(x.$(".d-cursor"), { autoAlpha: 0, duration: 0.3 }, "<");
        tl.fromTo(x.$(".d-phone"), { autoAlpha: 0, scale: 0.7, y: 40 }, { autoAlpha: 1, scale: 1, y: 0, duration: 0.8, ease: "back.out(1.4)" });
        tl.call(() => { if (!x.instant) x.$(".d-phone video").play().catch(() => {}); });
        tl.from(x.$(".d-cap"), { autoAlpha: 0, y: 20, duration: 0.5 }, "+=0.6");
        return tl;
      },
      (x) => show(x.$('.d-q[data-step="1"]'), { y: 0, duration: 0.5 }),
      (x) => {
        const tl = gsap.timeline();
        tl.to(x.$('.d-q[data-step="1"]'), { autoAlpha: 0, duration: 0.3 });
        tl.add(show(x.$('.d-q[data-step="2"]'), { y: 0, duration: 0.4 }));
        tl.from(x.$$('.d-q[data-step="2"] .title'), { autoAlpha: 0, y: 40, stagger: 0.6, duration: 0.7 }, "<");
        return tl;
      },
    ];
  },

  /* YouTube 구간 재생: 0단계 제목과 썸네일, 1단계 재생, 이후 data-step 요소 */
  ytclip(c) {
    const max = Math.max(1, ...c.$$("[data-step]").map((e) => +e.dataset.step));
    const steps = [
      (x) => {
        YT_SEGMENT.fallback(x.$(".yt"));
        return show(x.$$(".kicker, .y-h, .media-box, .media-caption"));
      },
      (x) => { x.yt(x.$(".yt")); return null; },
    ];
    for (let s = 2; s <= max; s++) {
      steps.push((x) => {
        const els = x.$$(`[data-step="${s}"]`);
        const tl = gsap.timeline();
        tl.add(show(els, { y: 0 }));
        return extras(x, els, tl);
      });
    }
    return steps;
  },

  /* 로컬 영상 구간 재생: <video class="clip" data-start data-end> */
  vidclip(c) {
    const max = Math.max(1, ...c.$$("[data-step]").map((e) => +e.dataset.step));
    const steps = [
      (x) => show(x.$$(".kicker, .y-h, .media-box, .media-caption")),
      (x) => { playSegment(x, x.$("video.clip")); return null; },
    ];
    for (let s = 2; s <= max; s++) steps.push((x) => show(x.$$(`[data-step="${s}"]`), { y: 0 }));
    return steps;
  },

  /* 가해 이유 단어들 → 하나로 수렴: 범죄 */
  wordcloud(c) {
    const words = c.$(".wc").dataset.words.split("|");
    const spots = [
      [50, 30, 150], [24, 52, 110], [74, 50, 120], [30, 78, 84], [70, 78, 92],
      [18, 26, 70], [82, 24, 76], [50, 66, 64], [42, 44, 58], [62, 36, 56],
    ];
    c.$(".wc").innerHTML = words.map((w, i) => {
      const [l, t, size] = spots[i % spots.length];
      return `<span class="${size < 80 ? "soft" : ""}" style="left:${l}%;top:${t}%;font-size:${size}px">${w}</span>`;
    }).join("");
    return [
      (x) => {
        const tl = gsap.timeline();
        tl.from(x.$(".kicker"), { autoAlpha: 0, duration: 0.4 });
        tl.from(x.$$(".wc span"), {
          autoAlpha: 0, scale: 0.3, duration: 0.6, ease: "back.out(1.8)",
          stagger: { each: 0.18, from: "random" },
        }, 0.2);
        return tl;
      },
      (x) => {
        const tl = gsap.timeline();
        tl.to(x.$$(".wc span"), { color: "#ff3b2f", duration: 0.25, stagger: 0.03 });
        tl.to(x.$$(".wc span"), { left: "50%", top: "50%", scale: 0.1, autoAlpha: 0, duration: 0.7, ease: "power3.in", stagger: 0.03 }, "+=0.2");
        tl.set(x.$(".wc-end"), { autoAlpha: 1 });
        tl.from(x.$(".wc-end .display"), { scale: 0.4, autoAlpha: 0, duration: 0.6, ease: "expo.out" });
        tl.from(x.$(".wc-end .lead"), { autoAlpha: 0, y: 30, duration: 0.6 }, "+=0.1");
        return tl;
      },
    ];
  },

  /* 음원 카드: 클릭하면 재생/정지, 한 번에 한 곡만 */
  songs(c) {
    const max = Math.max(0, ...c.$$("[data-step]").map((e) => +e.dataset.step));
    return [
      (x) => {
        const cards = x.$$(".song");
        const stopAll = () => cards.forEach((c) => { c.querySelector("audio").pause(); c.classList.remove("is-playing"); });
        cards.forEach((card) => {
          const audio = card.querySelector("audio");
          const fill = card.querySelector(".song-bar i");
          audio.addEventListener("timeupdate", () => {
            if (audio.duration) fill.style.width = `${(audio.currentTime / audio.duration) * 100}%`;
          });
          audio.addEventListener("ended", () => card.classList.remove("is-playing"));
          card.addEventListener("click", (e) => {
            e.stopPropagation();
            const playing = card.classList.contains("is-playing");
            stopAll();
            if (!playing) { audio.play().catch(() => {}); card.classList.add("is-playing"); }
          });
        });
        x.onLeave(stopAll);
        const tl = gsap.timeline();
        tl.from(x.$$(".kicker, .title, .lead"), { autoAlpha: 0, y: 30, duration: 0.6, stagger: 0.1 });
        tl.from(cards, { autoAlpha: 0, y: 80, rotation: (i) => (i - 1) * 4, duration: 0.8, ease: "back.out(1.4)", stagger: 0.15 }, 0.3);
        return tl;
      },
      ...Array.from({ length: max }, (_, i) => (x) => show(x.$$(`[data-step="${i + 1}"]`))),
    ];
  },
};
