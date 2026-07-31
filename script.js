const SITE = {
  whatsapp: "91950036205",
  // Put her real Instagram username here (no @)
  instagram: {
    handle: "yas_makeover_henna",
    // Paste public reel/post URLs to embed live videos on the site:
    // e.g. "https://www.instagram.com/reel/XXXXXXXXXXX/"
    reels: [],
    // After she creates an Instagram Highlight named "Offers", paste its link here:
    // Profile → Highlights → Offers → Share link
    offersHighlightUrl: "",
  },
  // Update these when she posts a Story offer (emojis allowed in tag/title/detail)
  offers: [
    {
      active: true,
      title: "Bridal soft glam weekend slots",
      detail: "Limited bridal makeup slots open this month. Confirm the date on WhatsApp.",
      tag: "Story offer",
      emoji: "✨",
    },
    {
      active: true,
      title: "Mehndi + makeup package",
      detail: "Complete bridal package with one artist — ask for this month’s offer rate.",
      tag: "Popular",
      emoji: "💄",
    },
  ],
};

const DUMMY_ENQUIRIES = [
  {
    name: "Fatima S.",
    service: "Bridal Mehndi + Makeup",
    city: "Chennai · ITC Grand Chola",
    date: "2026-08-14",
    status: "confirmed",
  },
  {
    name: "Nur Aisyah",
    service: "Bridal Mehndi (travel booking)",
    city: "Kuala Lumpur, Malaysia",
    date: "2026-08-28",
    status: "confirmed",
  },
  {
    name: "Siti Rahimah",
    service: "Mehndi + Makeup package",
    city: "Singapore · Home service",
    date: "2026-09-05",
    status: "pending",
  },
  {
    name: "Amina R.",
    service: "Guest Mehndi party (18 guests)",
    city: "Madurai",
    date: "2026-09-12",
    status: "confirmed",
  },
];

const STORAGE_KEY = "yasmeen-enquiries";
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function formatDate(iso) {
  if (!iso) return "Date TBD";
  const d = new Date(`${iso}T00:00:00`);
  return d.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function loadEnquiries() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return [...saved, ...DUMMY_ENQUIRIES];
  } catch {
    return [...DUMMY_ENQUIRIES];
  }
}

function renderEnquiries() {
  const list = document.getElementById("enquiry-list");
  if (!list) return;

  const items = loadEnquiries();
  list.innerHTML = items
    .map(
      (item, index) => `
      <li class="enquiry-item" style="animation-delay:${index * 0.08}s">
        <div class="enquiry-top">
          <span class="enquiry-name">${escapeHtml(item.name)}</span>
          <span class="enquiry-status ${item.status === "pending" ? "pending" : ""}">
            ${item.status === "confirmed" ? "Confirmed" : "Pending"}
          </span>
        </div>
        <div class="enquiry-meta">${escapeHtml(item.service)}</div>
        <div class="enquiry-meta">${escapeHtml(item.city)} · ${formatDate(item.date)}</div>
      </li>`
    )
    .join("");
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function serviceLabel(value) {
  const map = {
    "bridal-mehndi": "Bridal Mehndi (full hands & feet)",
    "arabic-mehndi": "Arabic / Indo-Arabic Mehndi",
    "guest-mehndi": "Guest Mehndi party",
    "bridal-makeup": "Bridal Makeup / Soft Glam",
    "mehndi-makeup": "Mehndi + Makeup package",
    "travel-booking": "Destination / travel booking",
  };
  return map[value] || value;
}

function waLink(text) {
  return `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(text)}`;
}

function instagramProfileUrl() {
  return `https://www.instagram.com/${SITE.instagram.handle}/`;
}

function instagramOffersUrl() {
  return SITE.instagram.offersHighlightUrl || instagramProfileUrl();
}

function initOffers() {
  const list = document.getElementById("offers-list");
  const igBtn = document.getElementById("offers-ig");
  const waBtn = document.getElementById("offers-wa");
  const note = document.getElementById("offers-note");
  const offers = (SITE.offers || []).filter((item) => item && item.active !== false);

  if (igBtn) {
    const label = SITE.instagram.offersHighlightUrl
      ? "View Offers highlight"
      : "View offers on Instagram";
    igBtn.href = instagramOffersUrl();
    igBtn.innerHTML = `<span>${label}</span>`;
  }

  if (waBtn) {
    waBtn.href = waLink(
      "Hi Yasmin Rizwana, I saw an offer on Instagram / your website. Please share today’s available offers."
    );
  }

  if (note) {
    note.hidden = Boolean(SITE.instagram.offersHighlightUrl);
  }

  if (!list) return;

  if (!offers.length) {
    list.innerHTML = `
      <article class="offer-card offer-card--empty">
        <p class="offer-tag">Stories</p>
        <h3 class="offer-title">No website offer listed right now</h3>
        <p class="offer-detail">Check Yasmin’s Instagram Stories for the latest bridal deals, or message her on WhatsApp.</p>
      </article>`;
    return;
  }

  list.innerHTML = offers
    .map(
      (item) => `
      <article class="offer-card">
        <p class="offer-tag">
          <span class="offer-emoji" aria-hidden="true">${escapeHtml(item.emoji || "🎉")}</span>
          ${escapeHtml(item.tag || "Story offer")}
        </p>
        <h3 class="offer-title">${escapeHtml(item.title || "Special offer")}</h3>
        <p class="offer-detail">${escapeHtml(item.detail || "")}</p>
      </article>`
    )
    .join("");
}

function clearFieldErrors(form) {
  form.querySelectorAll(".field.is-invalid").forEach((field) => field.classList.remove("is-invalid"));
  form.querySelectorAll(".field-error").forEach((el) => {
    el.hidden = true;
  });
}

function showFieldError(form, name) {
  const input = form.elements.namedItem(name);
  const field = input?.closest?.(".field");
  const error = form.querySelector(`[data-error-for="${name}"]`);
  if (field) field.classList.add("is-invalid");
  if (error) error.hidden = false;
}

function digitsOnly(value) {
  return String(value || "").replace(/\D/g, "");
}

function validateBookingForm(form) {
  clearFieldErrors(form);
  const data = Object.fromEntries(new FormData(form).entries());
  const name = String(data.name || "").trim();
  const phone = String(data.phone || "").trim();
  const phoneDigits = digitsOnly(phone);
  const eventDate = String(data.eventDate || "").trim();
  const city = String(data.city || "").trim();
  const service = String(data.service || "").trim();
  let firstInvalid = null;

  if (name.length < 2) {
    showFieldError(form, "name");
    firstInvalid ??= "name";
  }
  if (phoneDigits.length < 10) {
    showFieldError(form, "phone");
    firstInvalid ??= "phone";
  }
  if (!eventDate) {
    showFieldError(form, "eventDate");
    firstInvalid ??= "eventDate";
  }
  if (city.length < 2) {
    showFieldError(form, "city");
    firstInvalid ??= "city";
  }
  if (!service) {
    showFieldError(form, "service");
    firstInvalid ??= "service";
  }

  if (firstInvalid) {
    const input = form.elements.namedItem(firstInvalid);
    input?.focus?.();
    return null;
  }

  return {
    name,
    phone,
    eventDate,
    city,
    service,
    message: String(data.message || "").trim(),
  };
}

function handleSubmit(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const status = document.getElementById("form-status");
  const data = validateBookingForm(form);

  if (!data) {
    status.textContent = "Please complete all required fields marked with *.";
    return;
  }

  const record = {
    name: data.name,
    service: serviceLabel(data.service),
    city: data.city,
    date: data.eventDate,
    status: "pending",
  };

  try {
    const existing = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    existing.unshift(record);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(existing.slice(0, 8)));
  } catch {
    /* ignore storage errors in preview */
  }

  const message = [
    `Hi Yasmin Rizwana, I would like to book.`,
    `Name: ${record.name}`,
    `Phone: ${data.phone}`,
    `Service: ${record.service}`,
    `Date: ${formatDate(record.date)}`,
    `City/Venue: ${record.city}`,
    data.message ? `Notes: ${data.message}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  status.textContent = "Opening WhatsApp to send the enquiry to Yasmin…";
  renderEnquiries();
  window.open(waLink(message), "_blank", "noopener");
  form.reset();
  clearFieldErrors(form);
  selectService("bridal-mehndi");
}

function initBookingValidation() {
  const form = document.getElementById("booking-form");
  if (!form) return;

  form.addEventListener("input", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement) || !target.name) return;
    const field = target.closest(".field");
    const error = form.querySelector(`[data-error-for="${target.name}"]`);
    field?.classList.remove("is-invalid");
    if (error) error.hidden = true;
    const status = document.getElementById("form-status");
    if (status && status.textContent.includes("required")) status.textContent = "";
  });

  form.addEventListener("change", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement) || !target.name) return;
    const field = target.closest(".field");
    const error = form.querySelector(`[data-error-for="${target.name}"]`);
    field?.classList.remove("is-invalid");
    if (error) error.hidden = true;
  });
}

function selectService(value) {
  const select = document.getElementById("service-select");
  if (select) select.value = value;

  document.querySelectorAll(".service-card").forEach((card) => {
    card.classList.toggle("is-selected", card.dataset.service === value);
  });

  const waBtn = document.getElementById("wa-book-btn");
  if (waBtn) {
    waBtn.href = waLink(`Hi Yasmin Rizwana, I would like to book: ${serviceLabel(value)}`);
  }
}

function initServicePicker() {
  const grid = document.getElementById("service-grid");
  const select = document.getElementById("service-select");
  if (!grid || !select) return;

  grid.addEventListener("click", (event) => {
    const card = event.target.closest(".service-card");
    if (!card) return;
    selectService(card.dataset.service);
    document.getElementById("contact")?.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  select.addEventListener("change", () => selectService(select.value));
  selectService(select.value || "bridal-mehndi");
}

function initShopOrders() {
  const shop = document.getElementById("shop");
  if (!shop) return;

  shop.addEventListener("click", (event) => {
    const btn = event.target.closest(".product-order");
    if (!btn) return;

    const card = btn.closest(".product-card");
    if (!card) return;

    const name = card.dataset.product || "product";
    const price = card.dataset.price ? `Rs.${card.dataset.price}` : "";
    const message = [
      `Hi Yasmin Rizwana, I would like to order a product.`,
      `Product: ${name}`,
      price ? `Price shown: ${price}` : "",
      `Please confirm stock, shade (if makeup), and delivery.`,
    ]
      .filter(Boolean)
      .join("\n");

    window.open(waLink(message), "_blank", "noopener");
  });
}

function initMobileNav() {
  const toggle = document.getElementById("nav-toggle");
  const nav = document.getElementById("primary-nav");
  if (!toggle || !nav) return;

  const setOpen = (open) => {
    document.body.classList.toggle("nav-open", open);
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  };

  toggle.addEventListener("click", () => {
    setOpen(!document.body.classList.contains("nav-open"));
  });

  nav.addEventListener("click", (event) => {
    if (event.target.closest("a")) setOpen(false);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setOpen(false);
  });

  window.addEventListener("resize", () => {
    if (window.matchMedia("(min-width: 780px)").matches) setOpen(false);
  });
}

function loadInstagramEmbedScript() {
  if (document.getElementById("instagram-embed-js")) {
    window.instgrm?.Embeds?.process?.();
    return;
  }
  const script = document.createElement("script");
  script.id = "instagram-embed-js";
  script.async = true;
  script.src = "https://www.instagram.com/embed.js";
  script.onload = () => window.instgrm?.Embeds?.process?.();
  document.body.appendChild(script);
}

function initInstagram() {
  const handleEl = document.getElementById("ig-handle");
  const follow = document.getElementById("ig-follow");
  const footerIg = document.getElementById("footer-ig");
  const row = document.getElementById("ig-reel-row");
  const handle = SITE.instagram.handle;
  const profile = instagramProfileUrl();
  const reels = SITE.instagram.reels.filter(Boolean);

  if (handleEl) handleEl.textContent = `@${handle}`;
  if (follow) follow.href = profile;
  if (footerIg) {
    footerIg.href = profile;
    footerIg.textContent = `@${handle}`;
  }
  if (!row) return;

  if (reels.length) {
    row.innerHTML = reels
      .map(
        (url) => `
      <div class="ig-embed-card">
        <blockquote
          class="instagram-media"
          data-instgrm-permalink="${escapeHtml(url)}"
          data-instgrm-version="14"
          style="background:#FFF; border:0; margin:0; max-width:100%; width:100%;">
          <a href="${escapeHtml(url)}" target="_blank" rel="noopener">View on Instagram</a>
        </blockquote>
      </div>`
      )
      .join("");
    loadInstagramEmbedScript();
    return;
  }

  const teasers = [
    { title: "Bridal soft glam", sub: "Watch makeup reels" },
    { title: "Mehndi process", sub: "Designs in motion" },
    { title: "Destination brides", sub: "Travel bookings" },
  ];

  row.innerHTML = teasers
    .map(
      (item) => `
    <a class="ig-reel-card" href="${profile}" target="_blank" rel="noopener">
      <span class="ig-play" aria-hidden="true">▶</span>
      <p class="ig-reel-title">${item.title}</p>
      <p class="ig-reel-sub">${item.sub} · @${escapeHtml(handle)}</p>
    </a>`
    )
    .join("");
}

function initReveals() {
  const nodes = document.querySelectorAll(".reveal");
  if (!nodes.length) return;

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    nodes.forEach((node) => node.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
  );

  nodes.forEach((node) => observer.observe(node));
}

function splitLetters(root) {
  const text = root.getAttribute("data-anim-letters") || root.textContent.trim();
  root.textContent = "";
  [...text].forEach((char, index) => {
    const span = document.createElement("span");
    span.className = "char";
    span.textContent = char === " " ? "\u00A0" : char;
    span.style.animationDelay = `${index * 0.07}s`;
    root.appendChild(span);
  });
}

function splitWords(root) {
  const text = root.getAttribute("data-anim-words") || root.textContent.trim();
  root.textContent = "";
  text.split(/\s+/).forEach((word, index) => {
    const span = document.createElement("span");
    span.className = "word";
    span.textContent = word;
    span.style.animationDelay = `${index * 0.1}s`;
    root.appendChild(span);
  });
}

function initSectionReveal() {
  const panels = document.querySelectorAll(".glass-panel");
  if (!panels.length) return;
  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    panels.forEach((panel) => panel.classList.add("is-inview"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-inview");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
  );

  panels.forEach((panel) => observer.observe(panel));
}

function initTextAnimations() {
  document.querySelectorAll("[data-anim-letters]").forEach(splitLetters);
  document.querySelectorAll("[data-anim-words]").forEach(splitWords);

  const targets = document.querySelectorAll(".anim-letters, .anim-words");
  if (!targets.length) return;

  const show = (node) => node.classList.add("is-animated");

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    targets.forEach(show);
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          show(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.05, rootMargin: "40px 0px" }
  );

  targets.forEach((node) => observer.observe(node));

  // Failsafe: never leave titles invisible
  window.setTimeout(() => {
    targets.forEach(show);
  }, 900);
}

function animateYearsCounter(el) {
  const end = Number(el.dataset.count || "6");
  if (prefersReducedMotion) {
    el.textContent = String(end);
    return;
  }

  const duration = 1100;
  const start = performance.now();

  function tick(now) {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = String(Math.round(end * eased));
    if (progress < 1) requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);
}

function initYearsCounter() {
  const el = document.getElementById("years-count");
  if (!el) return;

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    animateYearsCounter(el);
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateYearsCounter(el);
          observer.unobserve(el);
        }
      });
    },
    { threshold: 0.5 }
  );

  observer.observe(el);
}

function createPetals() {
  /* petals removed for cleaner website layout */
}

function initCertificateCarousel() {
  const track = document.getElementById("cert-track");
  const dotsWrap = document.getElementById("cert-dots");
  const prev = document.querySelector(".cert-prev");
  const next = document.querySelector(".cert-next");
  if (!track || !dotsWrap) return;

  const slides = [...track.querySelectorAll(".cert-slide")];
  if (!slides.length) return;

  dotsWrap.innerHTML = slides
    .map(
      (_, index) =>
        `<button type="button" class="cert-dot${index === 0 ? " is-active" : ""}" aria-label="Show certificate ${index + 1}" data-index="${index}"></button>`
    )
    .join("");

  const dots = [...dotsWrap.querySelectorAll(".cert-dot")];

  function currentIndex() {
    const width = track.clientWidth || 1;
    return Math.round(track.scrollLeft / width);
  }

  function goTo(index) {
    const clamped = Math.max(0, Math.min(slides.length - 1, index));
    track.scrollTo({ left: clamped * track.clientWidth, behavior: "smooth" });
  }

  function syncDots() {
    const active = currentIndex();
    dots.forEach((dot, index) => {
      dot.classList.toggle("is-active", index === active);
    });
  }

  prev?.addEventListener("click", () => goTo(currentIndex() - 1));
  next?.addEventListener("click", () => goTo(currentIndex() + 1));
  dots.forEach((dot) => {
    dot.addEventListener("click", () => goTo(Number(dot.dataset.index)));
  });

  track.addEventListener("scroll", () => {
    window.requestAnimationFrame(syncDots);
  });

  track.addEventListener("keydown", (event) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      goTo(currentIndex() + 1);
    }
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      goTo(currentIndex() - 1);
    }
  });
}

const MEHNDI_IMAGES = [
  "Mehadi/WhatsApp Image 2026-07-30 at 7.02.56 PM.jpeg",
  "Mehadi/WhatsApp Image 2026-07-30 at 7.02.57 PM.jpeg",
  "Mehadi/WhatsApp Image 2026-07-30 at 7.02.57 PM (1).jpeg",
  "Mehadi/WhatsApp Image 2026-07-30 at 7.02.58 PM.jpeg",
  "Mehadi/WhatsApp Image 2026-07-30 at 7.02.59 PM.jpeg",
  "Mehadi/WhatsApp Image 2026-07-30 at 7.03.02 PM.jpeg",
  "Mehadi/WhatsApp Image 2026-07-30 at 7.03.03 PM.jpeg",
  "Mehadi/WhatsApp Image 2026-07-30 at 7.03.07 PM.jpeg",
  "Mehadi/WhatsApp Image 2026-07-30 at 7.03.07 PM (1).jpeg",
  "Mehadi/WhatsApp Image 2026-07-30 at 7.03.08 PM.jpeg",
];

const MAKEUP_IMAGES = [
  "Makup/WhatsApp Image 2026-07-30 at 7.02.57 PM.jpeg",
  "Makup/WhatsApp Image 2026-07-30 at 7.02.58 PM.jpeg",
  "Makup/WhatsApp Image 2026-07-30 at 7.02.58 PM (1).jpeg",
  "Makup/WhatsApp Image 2026-07-30 at 7.03.04 PM.jpeg",
  "Makup/WhatsApp Image 2026-07-30 at 7.03.05 PM.jpeg",
  "Makup/WhatsApp Image 2026-07-30 at 7.03.05 PM (1).jpeg",
];

function initCoverflowGallery({ images, stageId, viewportId, altPrefix }) {
  const stage = document.getElementById(stageId);
  const viewport = document.getElementById(viewportId);
  if (!stage || !viewport || !images.length) return;

  const count = images.length;
  const AUTO_MS = 3500;
  let index = 0;
  let dragStartX = 0;
  let dragOffset = 0;
  let dragging = false;
  let autoTimer = null;

  images.forEach((src, i) => {
    const slide = document.createElement("figure");
    slide.className = "gallery-slide";
    slide.dataset.index = String(i);

    const img = document.createElement("img");
    img.src = encodeURI(src);
    img.alt = `${altPrefix} ${i + 1}`;
    img.loading = i < 2 ? "eager" : "lazy";
    img.decoding = "async";
    slide.appendChild(img);
    stage.appendChild(slide);
  });

  const slides = [...stage.querySelectorAll(".gallery-slide")];

  function shortestOffset(i, current) {
    let offset = i - current;
    if (offset > count / 2) offset -= count;
    if (offset < -count / 2) offset += count;
    return offset;
  }

  function render(extra = 0) {
    const current = ((index % count) + count) % count;
    slides.forEach((slide, i) => {
      const offset = shortestOffset(i, current) + extra;
      const abs = Math.abs(offset);
      const x = offset * 62;
      const rot = offset * -28;
      const scale = abs === 0 ? 1 : Math.max(0.72, 1 - abs * 0.12);
      const opacity = abs > 2 ? 0 : abs === 0 ? 1 : Math.max(0.35, 1 - abs * 0.28);

      slide.classList.toggle("is-active", abs < 0.01);
      slide.classList.toggle("is-hidden", abs > 2);
      slide.style.zIndex = String(Math.round(40 - abs * 10));
      slide.style.opacity = String(opacity);
      slide.style.transform = `translate(-50%, -50%) translateX(${x}%) rotateY(${rot}deg) scale(${scale})`;
    });
  }

  function go(delta) {
    index = ((index + delta) % count + count) % count;
    render(0);
  }

  function stopAuto() {
    if (autoTimer) {
      clearInterval(autoTimer);
      autoTimer = null;
    }
  }

  function startAuto() {
    stopAuto();
    autoTimer = setInterval(() => go(1), AUTO_MS);
  }

  function onPointerDown(event) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    dragging = true;
    dragStartX = event.clientX;
    dragOffset = 0;
    stopAuto();
    stage.classList.add("is-dragging");
    viewport.setPointerCapture?.(event.pointerId);
  }

  function onPointerMove(event) {
    if (!dragging) return;
    const dx = event.clientX - dragStartX;
    dragOffset = dx / Math.max(viewport.clientWidth * 0.55, 1);
    render(dragOffset);
  }

  function onPointerUp() {
    if (!dragging) return;
    dragging = false;
    stage.classList.remove("is-dragging");
    if (dragOffset < -0.28) go(1);
    else if (dragOffset > 0.28) go(-1);
    else render(0);
    dragOffset = 0;
    startAuto();
  }

  render(0);
  startAuto();

  viewport.addEventListener("pointerdown", onPointerDown);
  viewport.addEventListener("pointermove", onPointerMove);
  viewport.addEventListener("pointerup", onPointerUp);
  viewport.addEventListener("pointercancel", onPointerUp);
  viewport.addEventListener("pointerleave", () => {
    if (dragging) onPointerUp();
  });

  viewport.addEventListener(
    "touchmove",
    (event) => {
      if (dragging) event.preventDefault();
    },
    { passive: false }
  );

  viewport.addEventListener("keydown", (event) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      stopAuto();
      go(1);
      startAuto();
    }
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      stopAuto();
      go(-1);
      startAuto();
    }
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stopAuto();
    else startAuto();
  });
}

function initMehndiOrbit() {
  initCoverflowGallery({
    images: MEHNDI_IMAGES,
    stageId: "gallery-stage",
    viewportId: "gallery-viewport",
    altPrefix: "Bridal mehndi design",
  });
}

function initMakeupOrbit() {
  initCoverflowGallery({
    images: MAKEUP_IMAGES,
    stageId: "makeup-stage",
    viewportId: "makeup-viewport",
    altPrefix: "Bridal makeup look",
  });
}

document.getElementById("booking-form")?.addEventListener("submit", handleSubmit);
initBookingValidation();
initTextAnimations();
initSectionReveal();
initYearsCounter();
initCertificateCarousel();
initMehndiOrbit();
initMakeupOrbit();
initServicePicker();
initShopOrders();
initMobileNav();
initInstagram();
initOffers();
