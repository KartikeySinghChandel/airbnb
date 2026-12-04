
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

/* ==========================================================================
   1. LENIS SMOOTH SCROLLING SETUP
   ========================================================================== */
const lenis = new Lenis({
  duration: 1.2,
  easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
  smoothWheel: true,
  touchMultiplier: 1.3,
});

function raf(time) {
  lenis.raf(time);
  requestAnimationFrame(raf);
}
requestAnimationFrame(raf);

lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((time) => lenis.raf(time * 1000));
gsap.ticker.lagSmoothing(0);

/* ==========================================================================
   CANVAS DRAW COVER HELPER
   ========================================================================== */
function drawCover(ctx, canvas, img) {
  if (!img || !img.complete || img.naturalWidth === 0) return;
  const cw = canvas.width;
  const ch = canvas.height;
  ctx.clearRect(0, 0, cw, ch);

  const hRatio = cw / img.naturalWidth;
  const vRatio = ch / img.naturalHeight;
  const ratio = Math.max(hRatio, vRatio);

  const shiftX = (cw - img.naturalWidth * ratio) / 2;
  const shiftY = (ch - img.naturalHeight * ratio) / 2;

  ctx.drawImage(
    img,
    0,
    0,
    img.naturalWidth,
    img.naturalHeight,
    shiftX,
    shiftY,
    img.naturalWidth * ratio,
    img.naturalHeight * ratio
  );
}

/* ==========================================================================
   2. SHOT 01: AERIAL CLIFTON DESCENT (300 FRAMES SCROLL ANIMATION)
   Pinned at top during scroll. Scrubs through all 300 frames.
   Only when Scene 1 finishes does Scene 2 underneath appear.
   ========================================================================== */
function initShot1() {
  const canvas = document.getElementById('shot1-canvas');
  const track = document.getElementById('shot1-section');
  if (!canvas || !track) return;

  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  const TOTAL_FRAMES = 300;
  const frames = new Array(TOTAL_FRAMES);

  function getFrameUrl(i) {
    const pad = String(i + 1).padStart(3, '0');
    return `/shot1/ezgif-frame-${pad}.jpg?v=clean4k-v2`;
  }

  // Preload frame 0 immediately
  const f0 = new Image();
  f0.src = getFrameUrl(0);
  f0.onload = () => drawCover(ctx, canvas, f0);
  frames[0] = f0;

  // Preload remaining frames
  for (let i = 1; i < TOTAL_FRAMES; i++) {
    const img = new Image();
    img.src = getFrameUrl(i);
    frames[i] = img;
  }

  function getLoadedImage(targetIdx) {
    if (frames[targetIdx] && frames[targetIdx].complete && frames[targetIdx].naturalWidth > 0) {
      return frames[targetIdx];
    }
    for (let i = targetIdx - 1; i >= 0; i--) {
      if (frames[i] && frames[i].complete && frames[i].naturalWidth > 0) return frames[i];
    }
    for (let i = targetIdx + 1; i < TOTAL_FRAMES; i++) {
      if (frames[i] && frames[i].complete && frames[i].naturalWidth > 0) return frames[i];
    }
    return frames[0];
  }

  const state = { targetFrame: 0, currentFrame: 0 };
  const overlay1 = document.getElementById('shot1-overlay-1');
  const overlay2 = document.getElementById('shot1-overlay-2');
  const overlay3 = document.getElementById('shot1-overlay-3');
  ScrollTrigger.create({
    trigger: track,
    start: 'top top',
    end: '+=3500',
    pin: true,
    pinSpacing: true,
    scrub: 0.5,
    anticipatePin: 1,
    onUpdate: (self) => {
      const p = self.progress;
      state.targetFrame = Math.min(TOTAL_FRAMES - 1, Math.floor(p * (TOTAL_FRAMES - 1)));

      // Overlays for Shot 1
      if (overlay1) {
        if (p < 0.28) {
          const op = 1 - p / 0.22;
          overlay1.style.opacity = Math.max(0, op);
          overlay1.style.transform = `translate(-50%, calc(-50% - ${p * 100}px))`;
          overlay1.style.pointerEvents = op > 0.3 ? 'auto' : 'none';
        } else {
          overlay1.style.opacity = 0;
          overlay1.style.pointerEvents = 'none';
        }
      }

      if (overlay2) {
        if (p >= 0.30 && p <= 0.65) {
          let op = 0;
          if (p < 0.44) {
            op = (p - 0.30) / 0.12;
          } else {
            op = 1 - (p - 0.52) / 0.13;
          }
          overlay2.style.opacity = Math.max(0, Math.min(1, op));
          overlay2.style.transform = `translateY(calc(-50% + ${(0.48 - p) * 50}px))`;
        } else {
          overlay2.style.opacity = 0;
        }
      }

      if (overlay3) {
        if (p >= 0.68) {
          let op = (p - 0.68) / 0.18;
          overlay3.style.opacity = Math.max(0, Math.min(1, op));
          overlay3.style.transform = `translateY(calc(-50% + ${(0.85 - p) * 50}px))`;
        } else {
          overlay3.style.opacity = 0;
        }
      }
    },
  });

  function renderLoop() {
    state.currentFrame += (state.targetFrame - state.currentFrame) * 0.2;
    const targetIdx = Math.min(TOTAL_FRAMES - 1, Math.max(0, Math.round(state.currentFrame)));
    const img = getLoadedImage(targetIdx);
    if (img) drawCover(ctx, canvas, img);
    requestAnimationFrame(renderLoop);
  }
  renderLoop();
}

/* ==========================================================================
   3. SHOT 02: SUITE ARRIVAL (300 FRAMES)
   Positioned directly below Shot 1. Pinned during scroll until completion.
   ========================================================================== */
function initShot2() {
  const canvas = document.getElementById('shot2-canvas');
  const track = document.getElementById('shot2-section');
  if (!canvas || !track) return;

  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  const TOTAL_FRAMES = 300;
  const frames = new Array(TOTAL_FRAMES);

  function getFrameUrl(i) {
    const pad = String(i + 1).padStart(3, '0');
    return `/shot2/ezgif-frame-${pad}.jpg?v=clean4k-v2`;
  }

  const f0 = new Image();
  f0.src = getFrameUrl(0);
  f0.onload = () => drawCover(ctx, canvas, f0);
  frames[0] = f0;

  for (let i = 1; i < TOTAL_FRAMES; i++) {
    const img = new Image();
    img.src = getFrameUrl(i);
    frames[i] = img;
  }

  function getLoadedImage(targetIdx) {
    if (frames[targetIdx] && frames[targetIdx].complete && frames[targetIdx].naturalWidth > 0) {
      return frames[targetIdx];
    }
    for (let i = targetIdx - 1; i >= 0; i--) {
      if (frames[i] && frames[i].complete && frames[i].naturalWidth > 0) return frames[i];
    }
    for (let i = targetIdx + 1; i < TOTAL_FRAMES; i++) {
      if (frames[i] && frames[i].complete && frames[i].naturalWidth > 0) return frames[i];
    }
    return frames[0];
  }

  const state = { targetFrame: 0, currentFrame: 0 };
  const overlay1 = document.getElementById('shot2-overlay-1');
  const overlay2 = document.getElementById('shot2-overlay-2');
  const overlay3 = document.getElementById('shot2-overlay-3');
  ScrollTrigger.create({
    trigger: track,
    start: 'top top',
    end: '+=3500',
    pin: true,
    pinSpacing: true,
    scrub: 0.5,
    anticipatePin: 1,
    onUpdate: (self) => {
      const p = self.progress;
      state.targetFrame = Math.min(TOTAL_FRAMES - 1, Math.floor(p * (TOTAL_FRAMES - 1)));

      // Overlays for Shot 2
      if (overlay1) {
        if (p < 0.28) {
          const op = 1 - p / 0.22;
          overlay1.style.opacity = Math.max(0, op);
          overlay1.style.transform = `translate(-50%, calc(-50% - ${p * 100}px))`;
          overlay1.style.pointerEvents = op > 0.3 ? 'auto' : 'none';
        } else {
          overlay1.style.opacity = 0;
          overlay1.style.pointerEvents = 'none';
        }
      }

      if (overlay2) {
        if (p >= 0.30 && p <= 0.65) {
          let op = 0;
          if (p < 0.44) {
            op = (p - 0.30) / 0.12;
          } else {
            op = 1 - (p - 0.52) / 0.13;
          }
          overlay2.style.opacity = Math.max(0, Math.min(1, op));
          overlay2.style.transform = `translateY(calc(-50% + ${(0.48 - p) * 50}px))`;
        } else {
          overlay2.style.opacity = 0;
        }
      }

      if (overlay3) {
        if (p >= 0.68) {
          let op = (p - 0.68) / 0.18;
          overlay3.style.opacity = Math.max(0, Math.min(1, op));
          overlay3.style.transform = `translateY(calc(-50% + ${(0.85 - p) * 50}px))`;
        } else {
          overlay3.style.opacity = 0;
        }
      }
    },
  });

  function renderLoop() {
    state.currentFrame += (state.targetFrame - state.currentFrame) * 0.2;
    const targetIdx = Math.min(TOTAL_FRAMES - 1, Math.max(0, Math.round(state.currentFrame)));
    const img = getLoadedImage(targetIdx);
    if (img) drawCover(ctx, canvas, img);
    requestAnimationFrame(renderLoop);
  }
  renderLoop();
}

/* ==========================================================================
   4. 3D FOCAL SHOWCASE & INTERACTIVE CAROUSEL: CURATED ESTATE SERVICES
   GSAP ScrollTrigger driven 3D focal carousel with balanced side card preview,
   zero vertical overlap, natural typography spacing, and smooth snap navigation.
   ========================================================================== */
function initOrbitalServicesWheel() {
  const section = document.getElementById('services');
  const viewport = document.getElementById('oiw-viewport');
  const stage = document.getElementById('oiw-stage');
  const carouselTrack = document.getElementById('oiw-carousel-track');
  const prevBtn = document.getElementById('oiw-prev-btn');
  const nextBtn = document.getElementById('oiw-next-btn');
  const titleViewport = document.getElementById('oiw-title-viewport');
  const titleTrack = document.getElementById('oiw-title-track');
  const startSpacer = document.getElementById('oiw-title-start-spacer');
  const endSpacer = document.getElementById('oiw-title-end-spacer');
  const activeBadgeEl = document.getElementById('oiw-active-badge');
  const activeCategoryEl = document.getElementById('oiw-active-category');
  const activeCounterEl = document.getElementById('oiw-active-counter');
  const motionSubtitleEl = document.getElementById('oiw-motion-subtitle');
  const featuresTagsEl = document.getElementById('oiw-feature-tags');

  if (!section || !viewport || !stage || !carouselTrack) return;

  const SERVICES = [
    {
      id: "chef",
      title: "Executive Chef & Cellar",
      category: "CULINARY EXCELLENCE",
      badge: "MICHELIN CALIBER",
      src: "/assets/estate-day.jpg",
      alt: "Private Chef & Fine Cellar",
      subtitle: "Indulge in tailored daily dining featuring fresh Pacific seafood, organic estate botanicals, and sommelier-curated sunset wine pairings on the cantilever terrace.",
      features: ["Customized Daily Tasting Menus", "Sunrise Clifftop Breakfast", "Rare Vintage Wine Cellar"]
    },
    {
      id: "spa",
      title: "Clifftop Sound & Mineral Spa",
      category: "WELLNESS & MINDFULNESS",
      badge: "RESTORATIVE",
      src: "/assets/suite-bath.jpg",
      alt: "Clifftop Wellness & Mineral Spa",
      subtitle: "Rejuvenate above crashing Pacific surf with private morning yoga sessions, Tibetan singing bowl sound baths, and restorative in-suite botanical therapies.",
      features: ["Cantilever Sunrise Yoga Sessions", "Submerged Mineral Soaks", "Botanical Herbal Bodywork"]
    },
    {
      id: "logistics",
      title: "Chauffeur & Helipad Access",
      category: "TRANSIT & LOGISTICS",
      badge: "AIR & ROAD",
      src: "/assets/aerial-estate.jpg",
      alt: "Private Aviation & Chauffeur",
      subtitle: "Enjoy effortless arrivals, personalized transportation, and seamless coordination with dedicated airport transfers, registered cliff-top landing facilities, and on-call chauffeur services.",
      features: ["Direct Helipad Landing Clearance", "Range Rover Autobiography On-Call", "VIP Tarmac Clearance & Escort"]
    },
    {
      id: "catamaran",
      title: "60ft Catamaran Day Charters",
      category: "OCEAN EXPEDITIONS",
      badge: "PRIVATE MARITIME",
      src: "/assets/infinity-dusk.jpg",
      alt: "60ft Catamaran Ocean Charters",
      subtitle: "Embark from a secluded coastal cove aboard a private luxury catamaran for guided sunset dolphin tracking, reef diving, and chef-curated offshore beach feasts.",
      features: ["Secluded Cove Anchorages", "Chef-Prepared Offshore Seafood", "Private Coastal Surf Guide"]
    },
    {
      id: "mixology",
      title: "Sunset Cantilever Mixology",
      category: "SUNSET LIBATIONS",
      badge: "MASTER MIXOLOGY",
      src: "/assets/sunset-loungers.jpg",
      alt: "Cantilever Sunset Lounge & Mixology",
      subtitle: "Savor handcrafted artisanal agave flights, smoky mezcal tastings, and signature botanical cocktails beside panoramic clifftop infinity fire pits.",
      features: ["Handcrafted Agave Cocktails", "Artisanal Mezcal Tasting Flights", "Sunset Fire Pit Lounge Service"]
    },
    {
      id: "games",
      title: "Entertainment & Games Salon",
      category: "PRIVATE LEISURE",
      badge: "ENTERTAINMENT",
      src: "/assets/games-lounge.jpg",
      alt: "Private Games & Entertainment Salon",
      subtitle: "Unwind in an exclusive private leisure lounge featuring tournament-grade slate billiards, high-fidelity acoustic theater, and a curated vintage humidor.",
      features: ["Custom Slate Billiards Table", "Acoustic Cinema Stage & Hi-Fi", "Climate-Controlled Cigar Humidor"]
    },
    {
      id: "suite",
      title: "Primary Ocean Sanctuary",
      category: "RESIDENCE SUITE",
      badge: "ULTRA LUXURY",
      src: "/assets/suite-bedroom.jpg",
      alt: "Primary Ocean Suite Sanctuary",
      subtitle: "Retreat to architectural glass pavilions with horizon views, private oceanfront cantilever terraces, and personalized twenty-four-hour butler service.",
      features: ["Unobstructed Ocean Vistas", "24/7 Dedicated Butler Service", "Italian Fine Linens & Pillow Menu"]
    },
    {
      id: "stargazing",
      title: "Twilight Constellation Terraces",
      category: "NIGHT SKY EXPERIENCES",
      badge: "CELESTIAL",
      src: "/assets/hero-twilight.jpg",
      alt: "Twilight Stargazing & Fire Terraces",
      subtitle: "Experience deep-sky astronomical telescope viewing of coastal southern constellations paired with sunken stone hearths and ambient evening soundscapes.",
      features: ["High-Powered Sky Telescopes", "Sunken Stone Fire Hearth Terraces", "Acoustic Night Soundscapes"]
    }
  ];

  const TOTAL_ITEMS = SERVICES.length;
  let activeIndex = 0;
  let previousActive = -1;
  let currentPos = 0;
  let targetPos = 0;
  let wheelScrollTrigger = null;
  let titleTrackQuickTo = null;

  // Render cards into carouselTrack
  carouselTrack.innerHTML = '';
  SERVICES.forEach((service, index) => {
    const card = document.createElement('figure');
    card.className = 'oiw-item';
    card.dataset.index = index;
    card.setAttribute('role', 'button');
    card.setAttribute('tabindex', '0');
    card.setAttribute('aria-label', `${service.title} - ${service.category}`);
    card.innerHTML = `
      <div class="oiw-card-bg" style="background-image: url('${service.src}');"></div>
      <div class="oiw-card-overlay"></div>
      <div class="oiw-card-badge">${service.badge}</div>
      <div class="oiw-card-body">
        <span class="oiw-card-cat">${service.category}</span>
        <h3 class="oiw-card-title">${service.title}</h3>
      </div>
    `;
    card.addEventListener('click', () => handleSelect(index));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleSelect(index);
      }
    });
    carouselTrack.appendChild(card);
  });

  // Render title pill buttons
  if (titleTrack) {
    const existingButtons = titleTrack.querySelectorAll('.oiw-title-item');
    existingButtons.forEach((b) => b.remove());

    SERVICES.forEach((service, index) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'oiw-title-item';
      btn.dataset.titleIndex = index;
      btn.textContent = service.title;
      btn.addEventListener('click', () => handleSelect(index));
      if (endSpacer) {
        titleTrack.insertBefore(btn, endSpacer);
      } else {
        titleTrack.appendChild(btn);
      }
    });

    titleTrackQuickTo = gsap.quickTo(titleTrack, 'x', {
      duration: 0.55,
      ease: 'power3.out',
      overwrite: true,
    });
  }

  const cards = Array.from(carouselTrack.querySelectorAll('.oiw-item'));
  const pills = titleTrack ? Array.from(titleTrack.querySelectorAll('.oiw-title-item')) : [];

  function clamp(val, min, max) {
    return Math.min(max, Math.max(min, val));
  }

  let cardSpacing = 310;

  function recalculateDimensions() {
    const vpWidth = viewport.clientWidth || window.innerWidth;
    const firstCard = cards[0];
    const cardWidth = firstCard ? firstCard.offsetWidth : 280;

    if (vpWidth < 600) {
      cardSpacing = Math.round(cardWidth * 1.05);
    } else if (vpWidth < 1024) {
      cardSpacing = Math.round(cardWidth * 1.08);
    } else {
      cardSpacing = Math.round(cardWidth * 1.12);
    }

    updatePillTrack(activeIndex);
  }

  function updateCaption(index) {
    const service = SERVICES[index];
    if (!service) return;

    if (activeBadgeEl) activeBadgeEl.textContent = service.badge;
    if (activeCategoryEl) activeCategoryEl.textContent = service.category;
    if (activeCounterEl) {
      const padCurrent = String(index + 1).padStart(2, '0');
      const padTotal = String(TOTAL_ITEMS).padStart(2, '0');
      activeCounterEl.textContent = `${padCurrent} / ${padTotal}`;
    }

    // Natural typography description with smooth fade-slide animation
    if (motionSubtitleEl) {
      motionSubtitleEl.textContent = service.subtitle;
      gsap.fromTo(
        motionSubtitleEl,
        { opacity: 0, y: 6 },
        { opacity: 1, y: 0, duration: 0.35, ease: 'power2.out', overwrite: true }
      );
    }

    // Clean feature highlights
    if (featuresTagsEl) {
      featuresTagsEl.innerHTML = '';
      service.features.forEach((feat) => {
        const chip = document.createElement('span');
        chip.className = 'oiw-chip';
        chip.textContent = feat;
        featuresTagsEl.appendChild(chip);
      });
    }
  }

  function updatePillTrack(idx) {
    if (!titleViewport || !titleTrack || pills.length === 0) return;

    const vpWidthPx = titleViewport.clientWidth;
    const firstTitle = pills[0];
    const lastTitle = pills[pills.length - 1];
    const activeTitle = pills[idx] || firstTitle;

    if (startSpacer && firstTitle) {
      const pad = Math.max(0, vpWidthPx / 2 - firstTitle.offsetWidth / 2);
      startSpacer.style.width = `${Math.round(pad)}px`;
    }
    if (endSpacer && lastTitle) {
      const pad = Math.max(0, vpWidthPx / 2 - lastTitle.offsetWidth / 2);
      endSpacer.style.width = `${Math.round(pad)}px`;
    }

    pills.forEach((pill, i) => {
      let diff = Math.abs(i - idx);
      if (diff > TOTAL_ITEMS / 2) diff = TOTAL_ITEMS - diff;
      const isCur = diff === 0;
      pill.style.opacity = isCur ? '1' : diff === 1 ? '0.62' : diff === 2 ? '0.34' : '0.16';
      pill.style.transform = isCur ? 'scale(1)' : 'scale(0.95)';
      if (isCur) {
        pill.classList.add('active');
        pill.setAttribute('aria-current', 'true');
      } else {
        pill.classList.remove('active');
        pill.removeAttribute('aria-current');
      }
    });

    cards.forEach((card, i) => {
      if (i === idx) {
        card.classList.add('active');
      } else {
        card.classList.remove('active');
      }
    });

    const activeCenter = activeTitle.offsetLeft + activeTitle.offsetWidth / 2;
    let targetX = Math.round(vpWidthPx / 2 - activeCenter);

    if (titleTrack.scrollWidth <= vpWidthPx) {
      targetX = Math.round((vpWidthPx - titleTrack.scrollWidth) / 2);
    } else {
      const minX = vpWidthPx - titleTrack.scrollWidth;
      targetX = Math.round(clamp(targetX, minX, 0));
    }

    if (titleTrackQuickTo) {
      titleTrackQuickTo(targetX);
    } else {
      titleTrack.style.transform = `translateX(${targetX}px)`;
    }
  }

  // Helper for shortest distance along circular track of total items
  function getCircularDistance(index, pos, total) {
    let diff = (index - pos) % total;
    if (diff <= -total / 2) diff += total;
    if (diff > total / 2) diff -= total;
    return diff;
  }

  // 3D Positioning with seamless infinite circular wrap-around, balanced side previews, and no vertical overlap
  function applyState(continuousPos) {
    const focusedIndex = ((Math.round(continuousPos) % TOTAL_ITEMS) + TOTAL_ITEMS) % TOTAL_ITEMS;

    cards.forEach((card, index) => {
      const k = getCircularDistance(index, continuousPos, TOTAL_ITEMS);
      const absK = Math.abs(k);

      let x = 0;
      let z = 0;
      let scale = 1;
      let rotateY = 0;
      let blur = 0;
      let brightness = 115;
      let saturate = 100;
      let opacity = 1;
      let zIndex = 30;

      if (absK <= 1) {
        // Smooth transition between active center card and adjacent preview card
        x = k * cardSpacing;
        z = -absK * 90;
        scale = 1 - absK * 0.12;
        rotateY = -Math.sign(k) * absK * 14;
        blur = absK * 1.5;
        brightness = 115 - absK * 45;
        saturate = 100 - absK * 28;
        opacity = 1 - absK * 0.15;
        zIndex = Math.round(30 - absK * 10);
      } else {
        // Cards beyond the immediate left/right preview
        const extra = absK - 1;
        x = Math.sign(k) * (cardSpacing + extra * (cardSpacing * 0.82));
        z = -90 - extra * 110;
        scale = Math.max(0.68, 0.88 - extra * 0.12);
        rotateY = -Math.sign(k) * 16;
        blur = Math.min(5, 1.5 + extra * 1.8);
        brightness = Math.max(30, 70 - extra * 25);
        saturate = Math.max(45, 72 - extra * 15);
        opacity = Math.max(0, 0.85 - extra * 0.5);
        zIndex = Math.max(1, Math.round(20 - extra * 6));
      }

      const isHidden = opacity <= 0.01;

      gsap.set(card, {
        x,
        y: 0,
        xPercent: -50,
        yPercent: -50,
        z,
        rotateY,
        scale,
        filter: `blur(${blur.toFixed(1)}px) brightness(${brightness.toFixed(0)}%) saturate(${saturate.toFixed(0)}%)`,
        opacity,
        zIndex,
        visibility: isHidden ? 'hidden' : 'visible',
        pointerEvents: absK <= 1.2 ? 'auto' : 'none',
      });
    });

    if (focusedIndex !== previousActive) {
      previousActive = focusedIndex;
      activeIndex = focusedIndex;
      updateCaption(focusedIndex);
      updatePillTrack(focusedIndex);
    }
  }

  // Smooth card motion lerp on GSAP ticker
  function updateCardMotion() {
    const diff = targetPos - currentPos;
    if (Math.abs(diff) > 0.0005) {
      currentPos += diff * 0.12;
      applyState(currentPos);
    } else {
      if (currentPos !== targetPos) {
        currentPos = targetPos;
        applyState(currentPos);
      }
      // Re-normalize idle position seamlessly into [0, TOTAL_ITEMS) range
      const wrapped = ((currentPos % TOTAL_ITEMS) + TOTAL_ITEMS) % TOTAL_ITEMS;
      if (Math.abs(wrapped - currentPos) > 0.001) {
        currentPos = wrapped;
        targetPos = wrapped;
      }
    }
  }
  gsap.ticker.add(updateCardMotion);

  function handleSelect(index) {
    const curWrapped = ((Math.round(targetPos) % TOTAL_ITEMS) + TOTAL_ITEMS) % TOTAL_ITEMS;
    let diff = index - curWrapped;
    if (diff > TOTAL_ITEMS / 2) diff -= TOTAL_ITEMS;
    if (diff < -TOTAL_ITEMS / 2) diff += TOTAL_ITEMS;
    targetPos += diff;
  }

  // Interaction active across the entire highlighted Services section
  function isSectionInView() {
    const rect = section.getBoundingClientRect();
    const vh = window.innerHeight;
    return rect.top <= vh * 0.75 && rect.bottom >= vh * 0.25;
  }

  let isWheelCooldown = false;
  let wheelTimer = null;
  let snapTimer = null;

  function onWheel(e) {
    if (!isSectionInView()) return;

    // Detect if user intent is horizontal swipe or hovering directly on a card
    const isHorizontal = Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey;
    const isOverCard = Boolean(e.target.closest('.oiw-item'));

    // If scrolling vertically and not directly spinning on a card, allow page to scroll down naturally
    if (!isHorizontal && !isOverCard) {
      return;
    }

    const delta = isHorizontal ? (e.deltaX || e.deltaY) : e.deltaY;
    if (Math.abs(delta) < 1) return;

    e.preventDefault();
    e.stopPropagation();

    // Discrete mouse notches vs smooth touchpad
    const isDiscreteNotch = e.deltaMode !== 0 || Math.abs(delta) >= 45;

    if (isDiscreteNotch) {
      const dir = delta > 0 ? 1 : -1;
      if (!isWheelCooldown) {
        targetPos = Math.round(targetPos) + dir;
        isWheelCooldown = true;
        clearTimeout(wheelTimer);
        wheelTimer = setTimeout(() => {
          isWheelCooldown = false;
        }, 130);
      }
    } else {
      // Touchpad continuous motion
      targetPos += delta / 240;

      clearTimeout(snapTimer);
      snapTimer = setTimeout(() => {
        targetPos = Math.round(targetPos);
      }, 150);
    }
  }

  // Wheel listener attached strictly to the carousel stage
  stage.addEventListener('wheel', onWheel, { passive: false });

  // Touch Swipe & Pointer Drag Interaction on stage
  let isPointerDown = false;
  let startX = 0;
  let startY = 0;
  let startTargetPos = 0;
  let isHorizontalDrag = false;

  stage.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if (e.target.closest('button, a, .oiw-nav-arrow')) return;
    isPointerDown = true;
    startX = e.clientX;
    startY = e.clientY;
    startTargetPos = targetPos;
    isHorizontalDrag = false;
  });

  window.addEventListener('pointermove', (e) => {
    if (!isPointerDown) return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;

    if (!isHorizontalDrag) {
      if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) {
        isHorizontalDrag = true;
      } else if (Math.abs(dy) > 10) {
        isPointerDown = false;
        return;
      }
    }

    if (isHorizontalDrag) {
      if (e.cancelable) e.preventDefault();
      const dragAmount = dx / (cardSpacing * 1.15);
      // Continuous infinite drag without clamping
      targetPos = startTargetPos - dragAmount;
    }
  }, { passive: false });

  window.addEventListener('pointerup', () => {
    if (isPointerDown && isHorizontalDrag) {
      targetPos = Math.round(targetPos);
    }
    isPointerDown = false;
    isHorizontalDrag = false;
  });

  window.addEventListener('pointercancel', () => {
    isPointerDown = false;
    isHorizontalDrag = false;
  });

  // Prev / Next Button Listeners (Infinite wrap)
  prevBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    targetPos = Math.round(targetPos) - 1;
  });

  nextBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    targetPos = Math.round(targetPos) + 1;
  });

  // Keyboard Arrow Navigation
  window.addEventListener('keydown', (e) => {
    if (!isSectionInView()) return;
    if (e.key === 'ArrowRight') {
      targetPos = Math.round(targetPos) + 1;
    } else if (e.key === 'ArrowLeft') {
      targetPos = Math.round(targetPos) - 1;
    }
  });

  recalculateDimensions();
  applyState(0);
  updateCaption(0);
  updatePillTrack(0);

  const ro = new ResizeObserver(() => {
    recalculateDimensions();
    applyState(currentPos);
  });
  ro.observe(viewport);
}

/* ==========================================================================
   5. RESERVATION COST CALCULATOR & CONFIRMATION MODAL
   ========================================================================== */
function initReservationEngine() {
  const checkin = document.getElementById('checkin');
  const checkout = document.getElementById('checkout');
  const chefSelect = document.getElementById('chef-service');
  const nightsLabel = document.getElementById('calc-nights-label');
  const stayTotalEl = document.getElementById('calc-stay-total');
  const grandTotalEl = document.getElementById('calc-grand-total');

  const BASE_RATE = 1850;
  const DEPOSIT = 1000;

  function calculate() {
    if (!checkin || !checkout) return;
    const d1 = new Date(checkin.value);
    const d2 = new Date(checkout.value);

    const diff = Math.max(1000 * 60 * 60 * 24, d2 - d1);
    const nights = Math.max(1, Math.round(diff / (1000 * 60 * 60 * 24)));

    let chefCostPerDay = 0;
    if (chefSelect?.value === 'breakfast') chefCostPerDay = 150;
    if (chefSelect?.value === 'full') chefCostPerDay = 450;

    const accommodationTotal = BASE_RATE * nights;
    const chefTotal = chefCostPerDay * nights;
    const grandTotal = accommodationTotal + chefTotal + DEPOSIT;

    if (nightsLabel) nightsLabel.innerText = `${nights} Night${nights > 1 ? 's' : ''} × $${BASE_RATE.toLocaleString()}`;
    if (stayTotalEl) stayTotalEl.innerText = `$${accommodationTotal.toLocaleString()}`;
    if (grandTotalEl) grandTotalEl.innerText = `$${grandTotal.toLocaleString()} USD`;

    return { nights, grandTotal, d1, d2 };
  }

  checkin?.addEventListener('change', calculate);
  checkout?.addEventListener('change', calculate);
  chefSelect?.addEventListener('change', calculate);
  calculate();

  const form = document.getElementById('reservation-form');
  const modal = document.getElementById('confirm-modal');
  const modalCloseX = document.getElementById('modal-close-x');
  const modalDoneBtn = document.getElementById('modal-done-btn');

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = calculate();
    const guestName = document.getElementById('guest-name')?.value || 'Guest';

    document.getElementById('conf-name').innerText = guestName;
    document.getElementById('conf-nights').innerText = `${data.nights} Nights`;
    document.getElementById('conf-total').innerText = `$${data.grandTotal.toLocaleString()} USD`;

    const opt = { month: 'short', day: 'numeric', year: 'numeric' };
    document.getElementById('conf-dates').innerText = `${data.d1.toLocaleDateString('en-US', opt)} – ${data.d2.toLocaleDateString('en-US', opt)}`;

    modal?.classList.add('open');
  });

  modalCloseX?.addEventListener('click', () => modal?.classList.remove('open'));
  modalDoneBtn?.addEventListener('click', () => {
    modal?.classList.remove('open');
    form?.reset();
    calculate();
  });
}

/* ==========================================================================
   5. NAVIGATION & MOBILE DRAWER
   ========================================================================== */
function initNavigation() {
  const header = document.getElementById('header');
  const toggle = document.getElementById('menu-toggle');
  const drawer = document.getElementById('mobile-drawer');
  const closeBtn = document.getElementById('drawer-close');
  const drawerLinks = document.querySelectorAll('.drawer-link');

  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      header?.classList.add('scrolled');
    } else {
      header?.classList.remove('scrolled');
    }
  });

  function openDrawer() {
    drawer?.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeDrawer() {
    drawer?.classList.remove('open');
    document.body.style.overflow = '';
  }

  toggle?.addEventListener('click', openDrawer);
  closeBtn?.addEventListener('click', closeDrawer);

  drawerLinks.forEach((link) => {
    link.addEventListener('click', closeDrawer);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && drawer?.classList.contains('open')) {
      closeDrawer();
    }
  });

  // ── Motion Navigation Menu Controller (Framer Motion / Spring-Inspired) ──
  const navRoot = document.getElementById('motion-nav-root');
  const navList = document.getElementById('motion-nav-list');
  const highlightPill = document.getElementById('motion-nav-highlight');
  const viewportWrapper = document.getElementById('motion-nav-viewport-wrapper');
  const viewport = document.getElementById('motion-nav-viewport');
  const indicator = document.getElementById('motion-nav-indicator');
  const navItems = document.querySelectorAll('.motion-nav-item');
  const navTriggers = document.querySelectorAll('.motion-nav-trigger');
  const navContents = document.querySelectorAll('.motion-nav-content');

  let activeValue = '';
  let lastActiveValue = '';
  let exitTimeout = null;

  function updateHighlight(targetEl) {
    if (!targetEl || !highlightPill || !navList) return;
    const listRect = navList.getBoundingClientRect();
    const targetRect = targetEl.getBoundingClientRect();

    const left = targetRect.left - listRect.left;
    const top = targetRect.top - listRect.top;
    const width = targetRect.width;
    const height = targetRect.height;

    gsap.to(highlightPill, {
      x: left,
      y: top,
      width: width,
      height: height,
      opacity: 1,
      duration: 0.28,
      ease: 'power2.out',
    });
  }

  function clearHighlight() {
    if (!highlightPill) return;
    gsap.to(highlightPill, {
      opacity: 0,
      duration: 0.22,
      ease: 'power2.in',
    });
  }

  function openDropdown(val, triggerEl) {
    if (exitTimeout) clearTimeout(exitTimeout);
    if (!viewportWrapper || !viewport || !triggerEl) return;

    const contentEl = document.querySelector(`.motion-nav-content[data-content="${val}"]`);
    if (!contentEl) {
      closeDropdown();
      return;
    }

    const itemValues = Array.from(navTriggers).map((t) => t.dataset.value);
    const prevIdx = itemValues.indexOf(lastActiveValue);
    const nextIdx = itemValues.indexOf(val);
    const direction = prevIdx !== -1 && nextIdx !== -1 ? (nextIdx > prevIdx ? 1 : -1) : 0;
    lastActiveValue = val;
    activeValue = val;

    // Update triggers
    navTriggers.forEach((t) => {
      if (t.dataset.value === val) {
        t.classList.add('open');
        t.setAttribute('data-state', 'open');
        t.setAttribute('aria-expanded', 'true');
      } else {
        t.classList.remove('open');
        t.setAttribute('data-state', 'closed');
        t.setAttribute('aria-expanded', 'false');
      }
    });

    // Switch active content with directional slide
    navContents.forEach((c) => {
      if (c === contentEl) {
        c.classList.add('active');
        gsap.fromTo(c,
          { x: direction * 35, opacity: 0 },
          { x: 0, opacity: 1, duration: 0.3, ease: 'power2.out', clearProps: 'transform' }
        );
      } else {
        c.classList.remove('active');
      }
    });

    // Compute dimensions
    const contentWidth = contentEl.scrollWidth || 540;
    const contentHeight = contentEl.scrollHeight || 130;

    // Position viewport horizontally centered beneath trigger
    const rootRect = navRoot.getBoundingClientRect();
    const triggerRect = triggerEl.getBoundingClientRect();
    const triggerCenter = triggerRect.left - rootRect.left + triggerRect.width / 2;
    const idealX = triggerCenter - contentWidth / 2;
    const clampedX = Math.max(-20, Math.min(rootRect.width - contentWidth + 20, idealX));

    // Position indicator arrow
    if (indicator) {
      indicator.style.left = `${triggerCenter - clampedX}px`;
    }

    viewportWrapper.style.left = `${clampedX}px`;
    viewportWrapper.classList.add('open');

    gsap.to(viewport, {
      width: contentWidth,
      height: contentHeight,
      duration: 0.32,
      ease: 'power3.out',
    });
  }

  function closeDropdown() {
    activeValue = '';
    lastActiveValue = '';
    navTriggers.forEach((t) => {
      t.classList.remove('open');
      t.setAttribute('data-state', 'closed');
      t.setAttribute('aria-expanded', 'false');
    });
    if (viewportWrapper) {
      viewportWrapper.classList.remove('open');
    }
  }

  // Hover listeners on items
  navItems.forEach((item) => {
    const link = item.querySelector('.motion-nav-link, .motion-nav-trigger');
    const trigger = item.querySelector('.motion-nav-trigger');

    item.addEventListener('mouseenter', () => {
      if (exitTimeout) clearTimeout(exitTimeout);
      updateHighlight(link);

      if (trigger) {
        openDropdown(trigger.dataset.value, trigger);
      } else {
        closeDropdown();
      }
    });

    // Handle clicks on triggers
    trigger?.addEventListener('click', (e) => {
      e.preventDefault();
      if (activeValue === trigger.dataset.value) {
        closeDropdown();
      } else {
        openDropdown(trigger.dataset.value, trigger);
      }
    });
  });

  // Keep dropdown open when mouse enters viewport wrapper
  viewportWrapper?.addEventListener('mouseenter', () => {
    if (exitTimeout) clearTimeout(exitTimeout);
  });

  // Close with delay on leave
  navRoot?.addEventListener('mouseleave', () => {
    exitTimeout = setTimeout(() => {
      clearHighlight();
      closeDropdown();
    }, 220);
  });

  viewportWrapper?.addEventListener('mouseleave', () => {
    exitTimeout = setTimeout(() => {
      clearHighlight();
      closeDropdown();
    }, 220);
  });

  // Pointerdown outside closes menu
  document.addEventListener('pointerdown', (e) => {
    if (navRoot && !navRoot.contains(e.target) && !viewportWrapper?.contains(e.target)) {
      clearHighlight();
      closeDropdown();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      clearHighlight();
      closeDropdown();
    }
  });

  // Anchor links smooth navigation (including inside dropdowns)
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (targetId && targetId !== '#') {
        const targetEl = document.querySelector(targetId);
        if (targetEl) {
          e.preventDefault();
          closeDropdown();
          clearHighlight();
          closeDrawer();
          lenis.scrollTo(targetEl, { offset: -85, duration: 1.2 });
        }
      }
    });
  });
}

/* ==========================================================================
   6. AWARD-WINNING SCROLL ANIMATIONS PER SECTION
   ========================================================================== */
function initScrollAnimations() {

  // ── Section Headers: Smooth Fade-Up ──
  gsap.utils.toArray('.section-head, .oiw-header, .specs-modern-header, .ifc-header').forEach((el) => {
    gsap.from(el, {
      scrollTrigger: {
        trigger: el,
        start: 'top 85%',
        toggleActions: 'play none none none',
      },
      y: 50,
      opacity: 0,
      duration: 0.9,
      ease: 'power3.out',
    });
  });

  // ── Spaces Section: Bulletproof Entrance & Interactive Modern Animation ──
  const spacesSec = document.getElementById('spaces');
  const spaceCards = gsap.utils.toArray('.space-item');
  
  if (spacesSec && spaceCards.length) {
    let revealed = false;

    const revealSpaces = () => {
      if (revealed) return;
      revealed = true;
      gsap.fromTo(spaceCards,
        { opacity: 0, y: 45, scale: 0.96 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.75,
          stagger: 0.09,
          ease: 'power3.out',
          clearProps: 'opacity,transform',
        }
      );
    };

    // 1. Primary: IntersectionObserver for instant, rock-solid visibility
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            revealSpaces();
            observer.disconnect();
          }
        });
      }, { rootMargin: '0px 0px -40px 0px', threshold: 0.08 });
      observer.observe(spacesSec);
    }

    // 2. Secondary: GSAP ScrollTrigger trigger
    ScrollTrigger.create({
      trigger: spacesSec,
      start: 'top 88%',
      once: true,
      onEnter: revealSpaces,
    });

    // 3. Absolute safety fallback: guarantees cards are NEVER stuck at opacity:0
    setTimeout(revealSpaces, 1200);

    // 4. Interactive Category Filter System
    const filterBtns = document.querySelectorAll('.spaces-filter-btn');
    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        filterBtns.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        const filter = btn.dataset.filter;

        spaceCards.forEach((card) => {
          const cat = card.dataset.category;
          const match = filter === 'all' || cat === filter;
          
          if (match) {
            card.style.display = 'flex';
            gsap.fromTo(card, 
              { opacity: 0, scale: 0.94, y: 20 },
              { opacity: 1, scale: 1, y: 0, duration: 0.45, ease: 'power2.out', clearProps: 'opacity,transform' }
            );
          } else {
            gsap.to(card, {
              opacity: 0,
              scale: 0.92,
              duration: 0.25,
              ease: 'power2.in',
              onComplete: () => {
                card.style.display = 'none';
              }
            });
          }
        });
      });
    });

    // 5. Award-winning 3D Tilt / Parallax Micro-Interaction
    spaceCards.forEach((card) => {
      const img = card.querySelector('.space-image-wrapper img');
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        gsap.to(card, {
          rotationY: x * 6,
          rotationX: -y * 6,
          transformPerspective: 1000,
          duration: 0.35,
          ease: 'power1.out',
        });
        if (img) {
          gsap.to(img, {
            x: x * 8,
            y: y * 8,
            scale: 1.08,
            duration: 0.4,
            ease: 'power1.out',
          });
        }
      });

      card.addEventListener('mouseleave', () => {
        gsap.to(card, {
          rotationY: 0,
          rotationX: 0,
          duration: 0.6,
          ease: 'power2.out',
          clearProps: 'transform',
        });
        if (img) {
          gsap.to(img, {
            x: 0,
            y: 0,
            scale: 1,
            duration: 0.6,
            ease: 'power2.out',
          });
        }
      });
    });
  }

  // ── Specs Section: Bulletproof Entrance, Animated Counters & 3D Cards ──
  const specsSec = document.getElementById('specs');
  const metricCards = gsap.utils.toArray('.sm-card');
  const pillarCards = gsap.utils.toArray('.pillar-card');

  if (specsSec && (metricCards.length || pillarCards.length)) {
    let specsRevealed = false;

    const animateNumber = (el, target, isDecimal) => {
      const obj = { val: 0 };
      gsap.to(obj, {
        val: target,
        duration: 1.5,
        ease: 'power2.out',
        onUpdate: () => {
          if (isDecimal) {
            el.textContent = obj.val.toFixed(1);
          } else {
            el.textContent = Math.round(obj.val).toLocaleString();
          }
        },
      });
    };

    const revealSpecs = () => {
      if (specsRevealed) return;
      specsRevealed = true;

      // 1. Metric Cards Staggered Reveal
      if (metricCards.length) {
        gsap.fromTo(metricCards,
          { opacity: 0, y: 35, scale: 0.96 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.7,
            stagger: 0.08,
            ease: 'power3.out',
            clearProps: 'opacity,transform',
          }
        );

        // Run number counter animations
        metricCards.forEach((card) => {
          const counterEl = card.querySelector('.sm-counter');
          const targetVal = parseFloat(card.dataset.val);
          const isDecimal = card.dataset.decimal === 'true';
          if (counterEl && !isNaN(targetVal)) {
            animateNumber(counterEl, targetVal, isDecimal);
          }

          // Indicator bar fill animation
          const bar = card.querySelector('.sm-indicator-fill');
          if (bar) {
            const targetWidth = bar.style.width || '85%';
            bar.style.width = '0%';
            gsap.to(bar, {
              width: targetWidth,
              duration: 1.2,
              delay: 0.3,
              ease: 'power2.out',
            });
          }
        });
      }

      // 2. Pillars Grid Staggered Reveal
      if (pillarCards.length) {
        gsap.fromTo(pillarCards,
          { opacity: 0, y: 45, scale: 0.97 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.75,
            stagger: 0.1,
            delay: 0.15,
            ease: 'power3.out',
            clearProps: 'opacity,transform',
          }
        );
      }
    };

    // Primary: IntersectionObserver for instant, reliable detection
    if ('IntersectionObserver' in window) {
      const specsObs = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            revealSpecs();
            specsObs.disconnect();
          }
        });
      }, { rootMargin: '0px 0px -40px 0px', threshold: 0.08 });
      specsObs.observe(specsSec);
    }

    // Secondary: ScrollTrigger backup
    ScrollTrigger.create({
      trigger: specsSec,
      start: 'top 88%',
      once: true,
      onEnter: revealSpecs,
    });

    // Safety timeout: guarantees no stuck opacity
    setTimeout(revealSpecs, 1200);

    // 3D Tilt Micro-Interaction for Pillar & Metric Cards
    [...pillarCards, ...metricCards].forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        gsap.to(card, {
          rotationY: x * 5,
          rotationX: -y * 5,
          transformPerspective: 1000,
          duration: 0.35,
          ease: 'power1.out',
        });
      });

      card.addEventListener('mouseleave', () => {
        gsap.to(card, {
          rotationY: 0,
          rotationX: 0,
          duration: 0.5,
          ease: 'power2.out',
          clearProps: 'transform',
        });
      });
    });
  }

  // ── Gallery: Bulletproof Entrance & Hover Stagger (Fix for Empty Space) ──
  const gallerySec = document.getElementById('gallery');
  const galleryItems = gsap.utils.toArray('.g-item');

  if (gallerySec && galleryItems.length) {
    let galleryRevealed = false;

    const revealGallery = () => {
      if (galleryRevealed) return;
      galleryRevealed = true;
      gsap.fromTo(galleryItems,
        { opacity: 0, scale: 0.92, y: 30 },
        {
          opacity: 1,
          scale: 1,
          y: 0,
          duration: 0.7,
          stagger: 0.06,
          ease: 'power3.out',
          clearProps: 'opacity,transform',
        }
      );
    };

    if ('IntersectionObserver' in window) {
      const galleryObs = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            revealGallery();
            galleryObs.disconnect();
          }
        });
      }, { rootMargin: '0px 0px -40px 0px', threshold: 0.08 });
      galleryObs.observe(gallerySec);
    }

    ScrollTrigger.create({
      trigger: gallerySec,
      start: 'top 88%',
      once: true,
      onEnter: revealGallery,
    });

    // Safety timeout: guarantees no stuck opacity
    setTimeout(revealGallery, 1200);
  }

  // ── Inquiry Section: Bulletproof Entrance ──
  const inquireSec = document.getElementById('inquire');
  const inquireInfo = document.querySelector('.inquire-info');
  const inquireForm = document.querySelector('.inquire-form-card');
  const inquireExtras = gsap.utils.toArray('.rate-tiers-card, .inclusions-card, .direct-contact-block');

  if (inquireSec) {
    let inquireRevealed = false;

    const revealInquire = () => {
      if (inquireRevealed) return;
      inquireRevealed = true;

      if (inquireInfo) {
        gsap.fromTo(inquireInfo,
          { opacity: 0, x: -40 },
          { opacity: 1, x: 0, duration: 0.8, ease: 'power3.out', clearProps: 'opacity,transform' }
        );
      }

      if (inquireForm) {
        gsap.fromTo(inquireForm,
          { opacity: 0, x: 40 },
          { opacity: 1, x: 0, duration: 0.8, delay: 0.1, ease: 'power3.out', clearProps: 'opacity,transform' }
        );
      }

      if (inquireExtras.length) {
        gsap.fromTo(inquireExtras,
          { opacity: 0, y: 25 },
          { opacity: 1, y: 0, duration: 0.6, stagger: 0.08, delay: 0.15, ease: 'power2.out', clearProps: 'opacity,transform' }
        );
      }
    };

    if ('IntersectionObserver' in window) {
      const inquireObs = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            revealInquire();
            inquireObs.disconnect();
          }
        });
      }, { rootMargin: '0px 0px -40px 0px', threshold: 0.08 });
      inquireObs.observe(inquireSec);
    }

    ScrollTrigger.create({
      trigger: inquireSec,
      start: 'top 88%',
      once: true,
      onEnter: revealInquire,
    });

    setTimeout(revealInquire, 1200);
  }

  // ── Footer: Gentle Fade-Up ──
  const footerInner = document.querySelector('.footer-inner');
  if (footerInner) {
    gsap.from(footerInner, {
      scrollTrigger: {
        trigger: '.site-footer',
        start: 'top 92%',
        toggleActions: 'play none none none',
      },
      y: 30,
      opacity: 0,
      duration: 0.8,
      ease: 'power2.out',
    });
  }
}

/* ==========================================================================
   INITIALIZATION
   ========================================================================== */
window.lenis = lenis;

window.addEventListener('DOMContentLoaded', () => {
  initShot1();
  initShot2();
  initOrbitalServicesWheel();
  initReservationEngine();
  initNavigation();
  initScrollAnimations();
  ScrollTrigger.refresh();
});

let lastWidth = window.innerWidth;
window.addEventListener('resize', () => {
  if (window.innerWidth !== lastWidth) {
    lastWidth = window.innerWidth;
    ScrollTrigger.refresh();
  }
});
