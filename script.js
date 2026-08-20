/* =========================================================
   ZIN LABAN — script.js
   Sections:
   1. Loader
   2. Navigation
   3. Hero animation
   4. Scroll reveal
   5. Product cards
   6. Store locator
   7. Mobile behavior
   ========================================================= */

(function () {
  "use strict";

  // Mark JS as active. CSS only hides [data-reveal] content once this
  // class is present, so a slow/blocked script never leaves real copy
  // permanently invisible.
  document.documentElement.classList.add("js");

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const gsapReady = !!(window.gsap && window.ScrollTrigger);
  if (gsapReady) gsap.registerPlugin(ScrollTrigger);

  function safe(name, fn) {
    try {
      fn();
    } catch (err) {
      console.error(`[zinlaban] ${name} failed:`, err);
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    safe("year", initYear);
    safe("loader", initLoader);
    safe("navigation", initNavigation);
    safe("mobileMenu", initMobileMenu);
    safe("heroAnimation", initHeroAnimation);
    safe("revealAnimations", initRevealAnimations);
    safe("productCards", initProductCards);
    safe("locator", initLocator);
  });

  // Absolute fallback: force any still-hidden reveal content visible
  // after the page has had time to animate on its own.
  window.addEventListener("load", () => {
    setTimeout(() => {
      document.querySelectorAll("[data-reveal], [data-reveal-mascot]").forEach((el) => {
        if (parseFloat(window.getComputedStyle(el).opacity) < 1) {
          el.style.opacity = "1";
          el.style.transform = "none";
        }
      });
    }, 2500);
  });

  function initYear() {
    const el = document.getElementById("year");
    if (el) el.textContent = new Date().getFullYear();
  }

  /* ---------------------------------------------------------
     1. LOADER
  --------------------------------------------------------- */
  function initLoader() {
    const splash = document.getElementById("splash");
    if (!splash) return;

    const logo = splash.querySelector(".splash__logo");
    const title = splash.querySelector(".splash__title");
    const tagline = splash.querySelector(".splash__tagline");
    const bar = splash.querySelector(".splash__bar");
    const barFill = splash.querySelector(".splash__bar-fill");

    const finishLoader = () => {
      splash.classList.add("is-done");
      if (gsapReady) {
        gsap.to(splash, {
          opacity: 0,
          duration: reducedMotion ? 0.2 : 0.6,
          ease: "power2.inOut",
          onComplete: () => { splash.style.display = "none"; },
        });
      } else {
        splash.style.display = "none";
      }
      startHeroReveal();
    };

    if (reducedMotion || !gsapReady) {
      setTimeout(finishLoader, reducedMotion ? 150 : 1200);
      return;
    }

    const tl = gsap.timeline({ onComplete: finishLoader });
    tl.to(logo, { opacity: 1, scale: 1, duration: 0.4, ease: "back.out(1.6)" })
      .to(title, { opacity: 1, y: 0, duration: 0.4, ease: "power3.out" }, "-=0.2")
      .to(tagline, { opacity: 1, duration: 0.3 }, "-=0.15")
      .to(bar, { opacity: 1, duration: 0.15 }, "-=0.1")
      .to(barFill, { width: "100%", duration: 0.55, ease: "power1.inOut" }, "-=0.05");
  }

  /* ---------------------------------------------------------
     2. NAVIGATION
  --------------------------------------------------------- */
  function initNavigation() {
    const header = document.getElementById("siteHeader");
    if (!header) return;
    const setState = () => {
      if (window.scrollY > 40) header.classList.add("is-scrolled");
      else header.classList.remove("is-scrolled");
    };
    setState();
    window.addEventListener("scroll", setState, { passive: true });
  }

  /* ---------------------------------------------------------
     7. MOBILE BEHAVIOR
  --------------------------------------------------------- */
  function initMobileMenu() {
    const toggle = document.getElementById("navToggle");
    const menu = document.getElementById("mobileNav");
    const heroMenuBtn = document.getElementById("heroMenuBtn");
    if (!toggle || !menu) return;

    const links = menu.querySelectorAll("a");

    const open = () => {
      menu.classList.add("is-open");
      menu.setAttribute("aria-hidden", "false");
      toggle.setAttribute("aria-expanded", "true");
      document.body.style.overflow = "hidden";
      if (gsapReady && !reducedMotion) {
        gsap.fromTo(links, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.4, stagger: 0.06, delay: 0.15, ease: "power2.out" });
      } else {
        links.forEach((l) => (l.style.opacity = 1));
      }
    };
    const close = () => {
      menu.classList.remove("is-open");
      menu.setAttribute("aria-hidden", "true");
      toggle.setAttribute("aria-expanded", "false");
      document.body.style.overflow = "";
    };

    toggle.addEventListener("click", () => (menu.classList.contains("is-open") ? close() : open()));
    if (heroMenuBtn) heroMenuBtn.addEventListener("click", open);
    links.forEach((link) => link.addEventListener("click", close));
  }

  /* ---------------------------------------------------------
     3. HERO ANIMATION
  --------------------------------------------------------- */
  let heroRevealed = false;

  function initHeroAnimation() {
    if (!gsapReady) return;
    setTimeout(() => { if (!heroRevealed) startHeroReveal(); }, 1800);
  }

  function startHeroReveal() {
    if (heroRevealed) return;
    heroRevealed = true;
    const hero = document.getElementById("hero");
    if (!hero || !gsapReady) return;

    const items = hero.querySelectorAll("[data-reveal]");
    const mascot = hero.querySelector("[data-reveal-mascot]");

    const tl = gsap.timeline({ delay: reducedMotion ? 0 : 0.1 });
    tl.to(items, { opacity: 1, y: 0, duration: 0.7, ease: "power3.out", stagger: 0.08 });
    if (mascot) {
      tl.to(mascot, { opacity: 1, y: 0, scale: 1, duration: 0.8, ease: "power3.out" }, "-=0.5");
      if (!reducedMotion) {
        gsap.to(mascot, { y: "+=14", duration: 3.2, ease: "sine.inOut", repeat: -1, yoyo: true, delay: tl.duration() + 0.2 });
      }
    }
  }

  /* ---------------------------------------------------------
     4. SCROLL REVEAL
  --------------------------------------------------------- */
  function initRevealAnimations() {
    const items = document.querySelectorAll("main section:not(#hero) [data-reveal], main section:not(#hero) [data-reveal-mascot]");
    if (!items.length) return;

    if (!gsapReady || reducedMotion) {
      items.forEach((el) => { el.style.opacity = 1; el.style.transform = "none"; });
      return;
    }
    items.forEach((el) => {
      gsap.to(el, {
        opacity: 1, y: 0, scale: 1, duration: 0.8, ease: "power3.out",
        scrollTrigger: { trigger: el, start: "top 88%", once: true },
      });
    });
  }

  /* ---------------------------------------------------------
     5. PRODUCT CARDS
     Editable product data — replace image/flavors per real catalogue.
     Each product can list one or more flavor variants; the card's
     prev/next arrows only become interactive once more than one
     flavor is defined, so nothing pretends to do more than it does.
  --------------------------------------------------------- */
  const products = [
    {
      name: "[ PRODUCT NAME ]",
      image: "assets/products/product-01.jpg",
      flavors: ["[ Flavor name ]"],
    },
    {
      name: "[ PRODUCT NAME ]",
      image: "assets/products/product-02.jpg",
      flavors: ["[ Flavor name ]"],
    },
    {
      name: "[ PRODUCT NAME ]",
      image: "assets/products/product-03.jpg",
      flavors: ["[ Flavor name ]"],
    },
    {
      name: "[ PRODUCT NAME ]",
      image: "assets/products/product-04.jpg",
      flavors: ["[ Flavor name ]"],
    },
    {
      name: "[ PRODUCT NAME ]",
      image: "assets/products/product-05.jpg",
      flavors: ["[ Flavor name ]"],
    },
    {
      name: "[ PRODUCT NAME ]",
      image: "assets/products/product-06.jpg",
      flavors: ["[ Flavor name ]"],
    },
  ];

  function initProductCards() {
    const grid = document.getElementById("productsGrid");
    if (!grid) return;

    grid.innerHTML = products
      .map(
        (p, i) => `
      <article class="product-card" data-reveal>
        <div class="product-card__head">${escapeHtml(p.name)}</div>
        <div class="product-card__image">
          <div class="img-frame" data-placeholder="${p.image}">
            <span class="img-frame__label">${escapeHtml(p.name).toUpperCase()}<br>${p.image}</span>
          </div>
        </div>
        <div class="product-card__body">
          <p class="product-card__flavor" data-flavor-label>${escapeHtml(p.flavors[0])}</p>
          <div class="product-card__nav">
            <button class="product-card__arrow" data-dir="-1" aria-label="Previous flavour"${p.flavors.length < 2 ? " disabled" : ""}>&#8592;</button>
            <button class="product-card__arrow" data-dir="1" aria-label="Next flavour"${p.flavors.length < 2 ? " disabled" : ""}>&#8594;</button>
          </div>
        </div>
      </article>`
      )
      .join("");

    grid.querySelectorAll(".product-card").forEach((card, i) => {
      const product = products[i];
      let index = 0;
      const label = card.querySelector("[data-flavor-label]");
      card.querySelectorAll(".product-card__arrow").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (product.flavors.length < 2) return;
          const dir = parseInt(btn.dataset.dir, 10);
          index = (index + dir + product.flavors.length) % product.flavors.length;
          label.textContent = product.flavors[index];
        });
      });
    });
  }

  /* ---------------------------------------------------------
     6. STORE LOCATOR
     No real branch data has been supplied yet, so this renders
     an honest "coming soon" state rather than inventing
     addresses or phone numbers. Populate the `branches` array
     below (grouped by region) and the search/filter UI will
     work against real data automatically.
  --------------------------------------------------------- */
  const branches = [
    // Example shape — replace with real data:
    // { region: "Kerala", stores: [{ name: "Kochi", phone: "+91 00000 00000" }] },
  ];

  function initLocator() {
    const regionSelect = document.getElementById("locatorRegion");
    const keywordInput = document.getElementById("locatorKeyword");
    const form = document.getElementById("locatorSearch");
    const results = document.getElementById("locatorResults");
    if (!results) return;

    if (regionSelect) {
      branches.forEach((group) => {
        const opt = document.createElement("option");
        opt.value = group.region;
        opt.textContent = group.region;
        regionSelect.appendChild(opt);
      });
    }

    function render() {
      const region = regionSelect ? regionSelect.value : "";
      const keyword = keywordInput ? keywordInput.value.trim().toLowerCase() : "";

      if (!branches.length) {
        results.innerHTML = `<p class="locator__empty">Store locations are coming soon. Add entries to the <code>branches</code> array in script.js to populate this section.</p>`;
        return;
      }

      const filtered = branches
        .filter((group) => !region || group.region === region)
        .map((group) => ({
          region: group.region,
          stores: group.stores.filter(
            (s) => !keyword || s.name.toLowerCase().includes(keyword) || group.region.toLowerCase().includes(keyword)
          ),
        }))
        .filter((group) => group.stores.length);

      if (!filtered.length) {
        results.innerHTML = `<p class="locator__empty">No stores match your search.</p>`;
        return;
      }

      results.innerHTML = filtered
        .map(
          (group) => `
        <div class="locator__region">
          <p class="locator__region-title">Branches in ${escapeHtml(group.region)}</p>
          <div class="locator__branches">
            ${group.stores
              .map(
                (s) => `
              <div class="locator__branch">
                <p class="locator__branch-name">${escapeHtml(s.name)}</p>
                <p class="locator__branch-phone">${escapeHtml(s.phone || "")}</p>
              </div>`
              )
              .join("")}
          </div>
        </div>`
        )
        .join("");
    }

    if (form) form.addEventListener("submit", (e) => { e.preventDefault(); render(); });
    if (regionSelect) regionSelect.addEventListener("change", render);

    render();
  }

  function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }
})();
