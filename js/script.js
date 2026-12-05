document.addEventListener("DOMContentLoaded", () => {
  const navbar = document.getElementById("navbar");
  const navToggle = document.getElementById("navToggle");
  const navLinks = document.getElementById("navLinks");
  const links = navLinks.querySelectorAll("a");

  /* ---------- Mobile menu ---------- */
  const closeMenu = () => {
    navLinks.classList.remove("open");
    navToggle.classList.remove("open");
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.setAttribute("aria-label", "Open menu");
  };

  navToggle.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("open");
    navToggle.classList.toggle("open", isOpen);
    navToggle.setAttribute("aria-expanded", String(isOpen));
    navToggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
  });

  links.forEach((link) => link.addEventListener("click", closeMenu));
  document.addEventListener("keydown", (e) => e.key === "Escape" && closeMenu());

  /* ---------- Navbar shadow on scroll ---------- */
  const onScroll = () => navbar.classList.toggle("scrolled", window.scrollY > 10);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Active link highlighting ---------- */
  const sections = document.querySelectorAll("main section[id]");
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((l) =>
          l.classList.toggle("active", l.getAttribute("href") === `#${entry.target.id}`)
        );
      });
    },
    { rootMargin: "-45% 0px -50% 0px" }
  );
  sections.forEach((s) => sectionObserver.observe(s));

  /* ---------- Reveal on scroll ---------- */
  const revealObserver = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );
  document.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));

  /* ---------- Typing effect ---------- */
  const typed = document.getElementById("typed");
  const words = ["efficient", "scalable", "full stack", "reliable"];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (typed && !reduceMotion) {
    let wordIndex = 0;
    let charIndex = words[0].length;
    let deleting = true;

    const tick = () => {
      const word = words[wordIndex];
      charIndex += deleting ? -1 : 1;
      typed.textContent = word.slice(0, charIndex);

      let delay = deleting ? 60 : 110;
      if (!deleting && charIndex === word.length) {
        deleting = true;
        delay = 1800;
      } else if (deleting && charIndex === 0) {
        deleting = false;
        wordIndex = (wordIndex + 1) % words.length;
        delay = 300;
      }
      setTimeout(tick, delay);
    };
    setTimeout(tick, 2000);
  }

  /* ---------- Contact form validation ---------- */
  const form = document.getElementById("contactForm");
  const status = document.getElementById("formStatus");
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const setError = (input, message) => {
    const group = input.closest(".form-group");
    group.classList.toggle("invalid", Boolean(message));
    group.querySelector(".error").textContent = message;
  };

  const validate = (input) => {
    const value = input.value.trim();
    let message = "";

    if (input.required && !value) {
      message = "This field is required.";
    } else if (input.type === "email" && value && !emailPattern.test(value)) {
      message = "Please enter a valid email address.";
    } else if (input.id === "message" && value && value.length < 10) {
      message = "Message should be at least 10 characters.";
    }

    setError(input, message);
    return !message;
  };

  const fields = form.querySelectorAll("input, textarea");
  fields.forEach((field) =>
    field.addEventListener("input", () => {
      if (field.closest(".form-group").classList.contains("invalid")) validate(field);
    })
  );

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    status.textContent = "";

    const results = [...fields].map(validate);
    if (results.includes(false)) {
      form.querySelector(".invalid input, .invalid textarea")?.focus();
      return;
    }

    const button = form.querySelector("button[type='submit']");
    button.disabled = true;
    button.textContent = "Sending…";

    // Simulated send — replace with a real endpoint (e.g. Formspree, EmailJS, your API).
    setTimeout(() => {
      form.reset();
      button.disabled = false;
      button.textContent = "Send message";
      status.textContent = "Thanks! Your message has been sent.";
    }, 1000);
  });

  /* ---------- Footer year ---------- */
  document.getElementById("year").textContent = new Date().getFullYear();
});

/* ================= Dark mode toggle ================= */
(() => {
  const root = document.documentElement;
  const button = document.getElementById("themeToggle");
  if (!button) return;

  const sync = () => {
    const dark = root.dataset.theme === "dark";
    button.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
    button.setAttribute("aria-pressed", String(dark));
  };

  button.addEventListener("click", () => {
    root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
    try { localStorage.setItem("theme", root.dataset.theme); } catch (e) {}
    sync();
  });

  // Follow the OS setting until the visitor picks a theme themselves
  window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", (e) => {
    let saved = null;
    try { saved = localStorage.getItem("theme"); } catch (err) {}
    if (!saved) {
      root.dataset.theme = e.matches ? "dark" : "light";
      sync();
    }
  });

  sync();
})();

/* ================= Background tree =================
   A branching tree is generated once (seeded, so it looks the same on
   every visit), then each part is revealed according to scroll progress:
   trunk at the top of the page, branches through About and Projects,
   leaves around Contact and blossoms at the very bottom. */
(() => {
  const svg = document.getElementById("tree");
  if (!svg) return;

  const NS = "http://www.w3.org/2000/svg";
  const MAX_DEPTH = 7;

  // Small deterministic random generator
  let seed = 20261204;
  const rand = () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  const segments = [];
  const tips = [];

  const grow = (x, y, angle, length, width, depth) => {
    const x2 = x + Math.cos(angle) * length;
    const y2 = y + Math.sin(angle) * length;
    // Slight bend so branches aren't perfectly straight
    const bend = (rand() - 0.5) * length * 0.35;
    const cx = (x + x2) / 2 + Math.cos(angle + Math.PI / 2) * bend;
    const cy = (y + y2) / 2 + Math.sin(angle + Math.PI / 2) * bend;

    const start = 0.02 + depth * 0.095 + rand() * 0.03;
    segments.push({
      d: `M${x.toFixed(1)} ${y.toFixed(1)} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`,
      width,
      from: start,
      to: start + 0.11,
    });

    if (depth >= MAX_DEPTH - 2) tips.push({ x: x2, y: y2, angle, end: depth === MAX_DEPTH });
    if (depth === MAX_DEPTH) return;

    const children = depth === 0 ? 2 : rand() < 0.3 ? 3 : 2;
    const spread = 0.42 + rand() * 0.2;
    for (let i = 0; i < children; i++) {
      const offset = (i - (children - 1) / 2) * spread;
      grow(
        x2, y2,
        angle + offset + (rand() - 0.5) * 0.25,
        length * (0.72 + rand() * 0.1),
        Math.max(1.2, width * 0.68),
        depth + 1
      );
    }
  };

  grow(500, 1000, -Math.PI / 2, 205, 24, 0);

  // Build the SVG
  const make = (tag, attrs) => {
    const el = document.createElementNS(NS, tag);
    for (const k in attrs) el.setAttribute(k, attrs[k]);
    return el;
  };

  const segEls = segments.map((s) => {
    const el = make("path", { d: s.d, class: "seg", "stroke-width": s.width.toFixed(1), pathLength: 1 });
    svg.appendChild(el);
    return { el, from: s.from, to: s.to, last: -1 };
  });

  const leafEls = [];
  const blossomEls = [];
  tips.forEach((t, i) => {
    const count = t.end ? 3 : 1;
    for (let k = 0; k < count; k++) {
      const a = t.angle + (rand() - 0.5) * 2.2;
      const cx = t.x + Math.cos(a) * 10;
      const cy = t.y + Math.sin(a) * 10;
      const leaf = make("ellipse", {
        cx: cx.toFixed(1), cy: cy.toFixed(1), rx: 11, ry: 4.5,
        transform: `rotate(${((a * 180) / Math.PI).toFixed(0)} ${cx.toFixed(1)} ${cy.toFixed(1)})`,
        class: rand() < 0.35 ? "leaf alt" : "leaf",
      });
      svg.appendChild(leaf);
      leafEls.push({ el: leaf, at: 0.62 + rand() * 0.3, on: false });
    }
    if (t.end && i % 4 === 0) {
      const b = make("circle", { cx: t.x.toFixed(1), cy: t.y.toFixed(1), r: 6, class: "blossom" });
      b.style.transitionDelay = `${Math.round(rand() * 400)}ms`;
      svg.appendChild(b);
      blossomEls.push(b);
    }
  });

  // Desktop: tree sits on the right. Phones: centred and filling the height.
  const mq = window.matchMedia("(max-width: 720px)");
  const place = () => svg.setAttribute("preserveAspectRatio", mq.matches ? "xMidYMax slice" : "xMaxYMax meet");
  mq.addEventListener("change", place);
  place();

  const clamp = (v) => Math.min(1, Math.max(0, v));
  let bloomed = false;

  const render = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    // Start as a young sapling at the top of the page rather than nothing
    const p = 0.1 + 0.9 * (max > 0 ? clamp(window.scrollY / max) : 1);

    segEls.forEach((s) => {
      const v = clamp((p - s.from) / (s.to - s.from));
      if (v !== s.last) {
        s.el.style.strokeDashoffset = 1 - v;
        s.last = v;
      }
    });
    leafEls.forEach((l) => {
      const on = p >= l.at;
      if (on !== l.on) {
        l.el.classList.toggle("on", on);
        l.on = on;
      }
    });
    const bloom = p >= 0.985;
    if (bloom !== bloomed) {
      blossomEls.forEach((b) => b.classList.toggle("on", bloom));
      bloomed = bloom;
    }
  };

  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      render();
      ticking = false;
    });
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  render();
})();
