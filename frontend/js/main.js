const API_BASE_URL = (window.FOODRESCUE_CONFIG && window.FOODRESCUE_CONFIG.API_BASE_URL)
  ? window.FOODRESCUE_CONFIG.API_BASE_URL
  : "http://localhost:5000/api";

const STEP_MODAL_DATA = {
  step1: {
    title: "Step 01 · List Your Extra Food (For Donors)",
    intro: "Restaurants, bakeries, caterers, hostels, and households can post surplus edible food in under two minutes from the Donor Dashboard.",
    bullets: [
      "Enter food name, category (Prepared Meals, Bakery, Fresh Produce, Packaged Food, Dairy), and exact quantity & unit.",
      "Specify storage instructions (Room Temp, Keep Hot, Refrigerated, Frozen) and allergen information so NGOs handle food safely.",
      "Set a safe pickup deadline in IST — our server automatically expires listings once the deadline passes."
    ],
    ctaLabel: "Register as Food Donor",
    ctaHref: "auth.html?mode=register&role=donor"
  },
  step2: {
    title: "Step 02 · Connect With a Cause (For NGOs & Partners)",
    intro: "Verified NGOs and community kitchens browse live surplus listings and submit pickup requests for the exact quantity they can distribute.",
    bullets: [
      "View real-time available donations with preparation time, storage needs, and city location.",
      "Request either the full quantity or a partial portion based on your shelter capacity and transport.",
      "Donors review incoming NGO requests on their dashboard and approve or decline with one click."
    ],
    ctaLabel: "Register as NGO Partner",
    ctaHref: "auth.html?mode=register&role=ngo"
  },
  step3: {
    title: "Step 03 · Rescue, Handover & Track Impact",
    intro: "Once a donor approves an NGO request, a scheduled pickup is created so both sides can track collection cleanly.",
    bullets: [
      "NGOs click 'Start Pickup' when heading out and confirm 'Collect' once food is handed over safely.",
      "Status updates flow automatically across both Donor and NGO dashboards (Scheduled → Ready → Collected).",
      "Completed rescues contribute directly to FoodRescue's live impact metrics."
    ],
    ctaLabel: "Log In to Dashboard",
    ctaHref: "auth.html"
  }
};

const CATEGORY_DISH_CATALOG = [
  {
    name: "Prepared Meals",
    subtitle: "Freshly cooked hot & ready-to-serve dishes accepted for donation",
    fallbackImage: "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=500&q=80",
    storage: "Keep Hot / Insulated",
    allergens: "Check donor notes for dairy, nuts, or gluten",
    dishes: [
      {
        name: "Vegetable Meal Boxes",
        image: "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=500&q=80",
        note: "Balanced rice, curry & greens"
      },
      {
        name: "Vegetable Biryani",
        image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=500&q=80",
        note: "Spiced rice & mixed vegetables"
      },
      {
        name: "Indian Thali & Dal Curry",
        image: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=500&q=80",
        note: "Dal, sabzi, rice & flatbreads"
      },
      {
        name: "Veg Fried Rice & Stir-Fry",
        image: "https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=500&q=80",
        note: "Tossed rice & seasonal veggies"
      },
      {
        name: "Wholesome Grain Bowls",
        image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=500&q=80",
        note: "High-protein cooked meal bowls"
      },
      {
        name: "Baked Flatbreads & Pizza",
        image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=500&q=80",
        note: "Fresh slices & savoury bakes"
      }
    ]
  },
  {
    name: "Bakery",
    subtitle: "Fresh breads, buns, pastries, and baked goods packed hygienically",
    fallbackImage: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=500&q=80",
    storage: "Cool & Dry Place",
    allergens: "Contains wheat/gluten; may contain dairy, eggs, or nuts",
    dishes: [
      {
        name: "Artisan Sourdough & Loaves",
        image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=500&q=80",
        note: "Whole-wheat & multigrain loaves"
      },
      {
        name: "Butter Croissants & Puffs",
        image: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=500&q=80",
        note: "Flaky bakery pastries"
      },
      {
        name: "Assorted Fresh Cookies",
        image: "https://images.unsplash.com/photo-1558961363-fa8fdf82db35?auto=format&fit=crop&w=500&q=80",
        note: "Sealed packs for easy sharing"
      },
      {
        name: "Muffins & Tea Cakes",
        image: "https://images.unsplash.com/photo-1607958996333-41aef7caefaa?auto=format&fit=crop&w=500&q=80",
        note: "Soft baked single portions"
      },
      {
        name: "Pastry & Celebration Cakes",
        image: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=500&q=80",
        note: "Refrigerated bakery slices"
      },
      {
        name: "Sandwich Bread & Dinner Rolls",
        image: "https://images.unsplash.com/photo-1586444248902-2f64eddc13df?auto=format&fit=crop&w=500&q=80",
        note: "Soft buns & sliced loaves"
      }
    ]
  },
  {
    name: "Fresh Produce",
    subtitle: "Uncooked fruits, vegetables, and salad greens ready for community kitchens",
    fallbackImage: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=500&q=80",
    storage: "Refrigerated (4°C)",
    allergens: "Natural whole fruits & vegetables",
    dishes: [
      {
        name: "Mixed Salad Greens & Bowls",
        image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=500&q=80",
        note: "Washed lettuce, chickpeas & veg"
      },
      {
        name: "Leafy Greens & Fresh Herbs",
        image: "https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=500&q=80",
        note: "Spinach, coriander & salad leaves"
      },
      {
        name: "Tomatoes, Peppers & Roots",
        image: "https://images.unsplash.com/photo-1557844352-761f2565b576?auto=format&fit=crop&w=500&q=80",
        note: "Daily cooking vegetables"
      },
      {
        name: "Seasonal Fresh Fruits",
        image: "https://images.unsplash.com/photo-1610832958506-aa56368176cf?auto=format&fit=crop&w=500&q=80",
        note: "Apples, bananas, citrus & berries"
      },
      {
        name: "Farm-Fresh Vegetable Crates",
        image: "https://images.unsplash.com/photo-1518843875459-f738682238a6?auto=format&fit=crop&w=500&q=80",
        note: "Sorted bulk kitchen produce"
      },
      {
        name: "Mixed Harvest Produce Basket",
        image: "https://images.unsplash.com/photo-1590779033100-9f60a05a013d?auto=format&fit=crop&w=500&q=80",
        note: "Assorted market vegetables"
      }
    ]
  }
];

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatStorageLabel(method) {
  const labels = {
    ROOM_TEMPERATURE: "Room Temp",
    KEEP_HOT: "Keep Hot",
    REFRIGERATED: "Refrigerated",
    FROZEN: "Frozen",
    COOL_DRY_PLACE: "Cool & Dry"
  };
  return labels[method] || "Standard Storage";
}

function formatDeadline(isoString) {
  if (!isoString) return "Check dashboard";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "Check dashboard";
  return date.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit"
  });
}

function formatFeedbackDate(isoString) {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "Recently";
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
}

function renderStarsMarkup(rating) {
  const safeRating = Math.min(5, Math.max(1, Number(rating) || 5));
  let html = "";
  for (let i = 1; i <= 5; i++) {
    html += i <= safeRating
      ? '<i class="bi bi-star-fill"></i>'
      : '<i class="bi bi-star"></i>';
  }
  return html;
}

document.addEventListener("DOMContentLoaded", () => {
  const year = document.getElementById("currentYear");
  if (year) year.textContent = new Date().getFullYear();

  const nav = document.getElementById("siteNav");
  const topButton = document.getElementById("backToTop");
  const navLinks = Array.from(document.querySelectorAll('#mainNav .nav-link[href^="#"]'));
  const sections = navLinks
    .map(link => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  const updateScrollUI = () => {
    const scrolled = window.scrollY > 20;
    nav?.classList.toggle("scrolled", scrolled);
    topButton?.classList.toggle("visible", window.scrollY > 450);

    const scrollPosition = window.scrollY + 130;
    let activeId = sections[0]?.id || "home";
    for (const section of sections) {
      if (section.offsetTop <= scrollPosition) {
        activeId = section.id;
      }
    }
    navLinks.forEach(link => {
      const targetId = link.getAttribute("href").slice(1);
      link.classList.toggle("active", targetId === activeId);
    });
  };

  window.addEventListener("scroll", updateScrollUI, { passive: true });
  updateScrollUI();

  topButton?.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

  navLinks.forEach(link => {
    link.addEventListener("click", () => {
      const menu = document.getElementById("mainNav");
      if (menu?.classList.contains("show") && window.bootstrap) {
        bootstrap.Collapse.getOrCreateInstance(menu).hide();
      }
    });
  });

  // Preserve heart bookmark toggle on food cards without triggering card modal
  document.querySelectorAll(".save-button").forEach(button => {
    button.addEventListener("click", event => {
      event.stopPropagation();
      const saved = button.classList.toggle("saved");
      button.innerHTML = saved ? '<i class="bi bi-heart-fill"></i>' : '<i class="bi bi-heart"></i>';
      button.setAttribute("aria-pressed", String(saved));
    });
  });

  initInteractiveModals();
  initImpactStats();
  initFeedbackSystem();
});

// ======================================================
// 1. INTERACTIVE MODALS (STEPS, FOOD CARDS, IMPACT, ABOUT, LIVE DB FOOD)
// ======================================================
let latestImpactStats = null;

function openInfoModal({ title, bodyHtml, footerHtml }) {
  const modalEl = document.getElementById("frInfoModal");
  const titleEl = document.getElementById("frInfoModalLabel");
  const bodyEl = document.getElementById("frInfoModalBody");
  const footerEl = document.getElementById("frInfoModalFooter");

  if (!modalEl || !window.bootstrap) return;
  if (titleEl) titleEl.textContent = title;
  if (bodyEl) bodyEl.innerHTML = bodyHtml;
  if (footerEl) {
    footerEl.innerHTML = footerHtml || '<button type="button" class="btn btn-outline-custom btn-sm" data-bs-dismiss="modal">Close</button>';
  }

  bootstrap.Modal.getOrCreateInstance(modalEl).show();
}

function initInteractiveModals() {
  // Clickable How It Works step cards
  document.querySelectorAll("[data-step-modal]").forEach(card => {
    const openStep = () => {
      const key = card.getAttribute("data-step-modal");
      const data = STEP_MODAL_DATA[key];
      if (!data) return;

      openInfoModal({
        title: data.title,
        bodyHtml: `
          <p>${escapeHtml(data.intro)}</p>
          <ul class="fr-modal-list">
            ${data.bullets.map(b => `<li><i class="bi bi-check-circle-fill"></i><span>${escapeHtml(b)}</span></li>`).join("")}
          </ul>
        `,
        footerHtml: `
          <button type="button" class="btn btn-outline-custom btn-sm" data-bs-dismiss="modal">Close</button>
          <a href="${data.ctaHref}" class="btn btn-primary-custom btn-sm">${escapeHtml(data.ctaLabel)} <i class="bi bi-arrow-up-right ms-1"></i></a>
        `
      });
    };

    card.addEventListener("click", openStep);
    card.addEventListener("keydown", e => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openStep();
      }
    });
  });

  // Clickable food cards (lists all dishes under that category with photo & dish name + any live DB listings)
  document.querySelectorAll("[data-food-preview]").forEach(card => {
    const openFoodCategoryCatalog = async event => {
      if (event.target.closest(".save-button")) return;
      if (event.target.closest("a")) event.preventDefault();
      const idx = Number(card.getAttribute("data-food-preview"));
      const cat = CATEGORY_DISH_CATALOG[idx];
      if (!cat) return;

      const dishCardsHtml = cat.dishes.map(dish => `
        <div class="dish-catalog-card">
          <div class="dish-catalog-img">
            <img src="${dish.image}" alt="${escapeHtml(dish.name)}" onerror="this.onerror=null;this.src='${cat.fallbackImage}';">
          </div>
          <div class="dish-catalog-body">
            <h6>${escapeHtml(dish.name)}</h6>
            <span class="dish-catalog-meta"><i class="bi bi-check-circle-fill"></i> ${escapeHtml(dish.note)}</span>
          </div>
        </div>
      `).join("");

      openInfoModal({
        title: `${cat.name} — Dishes & Food Types`,
        bodyHtml: `
          <p class="mb-2">${escapeHtml(cat.subtitle)}</p>
          <div class="d-flex flex-wrap gap-2 mb-3">
            <span class="live-pill"><i class="bi bi-thermometer-half"></i> ${escapeHtml(cat.storage)}</span>
            <span class="live-pill offline"><i class="bi bi-exclamation-circle"></i> ${escapeHtml(cat.allergens)}</span>
          </div>
          <div id="categoryLiveMatches"></div>
          <div class="dish-catalog-grid">
            ${dishCardsHtml}
          </div>
        `,
        footerHtml: `
          <button type="button" class="btn btn-outline-custom btn-sm" data-bs-dismiss="modal">Close</button>
          <a href="auth.html?mode=register&role=donor" class="btn btn-outline-custom btn-sm">Donate ${escapeHtml(cat.name)}</a>
          <a href="auth.html" class="btn btn-primary-custom btn-sm">Log In as NGO to Request <i class="bi bi-arrow-up-right ms-1"></i></a>
        `
      });

      // Also check if live database donations exist for this category
      const liveContainer = document.getElementById("categoryLiveMatches");
      if (liveContainer) {
        try {
          const response = await fetch(`${API_BASE_URL}/public/donations`);
          if (response.ok) {
            const data = await response.json();
            const matches = (data.donations || []).filter(
              d => String(d.category_name || "").toLowerCase() === cat.name.toLowerCase()
            );
            if (matches.length > 0) {
              liveContainer.innerHTML = `
                <div class="mb-3">
                  <div class="small fw-bold text-success mb-2"><i class="bi bi-broadcast me-1"></i> Live Available Donations in ${escapeHtml(cat.name)} (${matches.length})</div>
                  <div class="live-listing-row">
                    ${matches.map(d => `
                      <div class="live-listing-item">
                        <div>
                          <h5>${escapeHtml(d.food_name)} · <span class="text-success">${escapeHtml(d.quantity)} ${escapeHtml(String(d.quantity_unit || "").toLowerCase())}</span></h5>
                          <p>${escapeHtml(d.pickup_city || "Local")} · ${escapeHtml(formatStorageLabel(d.storage_method))} · Until ${escapeHtml(formatDeadline(d.safe_pickup_until))}</p>
                        </div>
                        <a href="auth.html" class="btn btn-primary-custom btn-sm">Request</a>
                      </div>
                    `).join("")}
                  </div>
                </div>
              `;
            }
          }
        } catch {
          // Silently keep dish catalog visible if backend isn't active
        }
      }
    };

    card.addEventListener("click", openFoodCategoryCatalog);
    card.addEventListener("keydown", e => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openFoodCategoryCatalog(e);
      }
    });
  });

  // Impact Breakdown Modal button
  document.getElementById("openImpactDetailsBtn")?.addEventListener("click", () => {
    const s = latestImpactStats;
    const statsSummary = s
      ? `Currently tracking <strong>${s.totalDonations}</strong> total donation listing(s), <strong>${s.availableDonations}</strong> open for pickup, <strong>${s.activeDonors}</strong> active donor(s), and <strong>${s.ngoPartners}</strong> NGO partner(s).`
      : `Live database counters sync directly from MySQL once the backend API on port 5000 is running.`;

    openInfoModal({
      title: "Our Impact & Food Safety Standards",
      bodyHtml: `
        <p>${statsSummary}</p>
        <div class="fr-feature-grid">
          <div class="fr-feature-box">
            <h5><i class="bi bi-clock-history"></i> Timely Surplus Recovery</h5>
            <p>Each listing sets a safe pickup deadline in IST. Expired listings automatically close so NGOs only see fresh, collectable food.</p>
          </div>
          <div class="fr-feature-box">
            <h5><i class="bi bi-shield-check"></i> Safety &amp; Allergen Clarity</h5>
            <p>Donors declare storage methods (hot, refrigerated, frozen, room temp) and allergen warnings before collection.</p>
          </div>
          <div class="fr-feature-box">
            <h5><i class="bi bi-truck"></i> Verified Handover Trail</h5>
            <p>Every rescue tracks Available → Requested → Approved → Ready for Pickup → Collected across Donor and NGO portals.</p>
          </div>
          <div class="fr-feature-box">
            <h5><i class="bi bi-people-fill"></i> Zero-Cost Coordination</h5>
            <p>Built to remove manual phone tag so surplus meals reach shelters faster with full accountability.</p>
          </div>
        </div>
      `,
      footerHtml: `
        <button type="button" class="btn btn-outline-custom btn-sm" data-bs-dismiss="modal">Close</button>
        <a href="auth.html?mode=register" class="btn btn-primary-custom btn-sm">Join FoodRescue <i class="bi bi-arrow-up-right ms-1"></i></a>
      `
    });
  });

  // About Our Website Modal button
  document.getElementById("openAboutWebsiteBtn")?.addEventListener("click", () => {
    openInfoModal({
      title: "About FoodRescue — How It Helps Customers & Society",
      bodyHtml: `
        <p><strong>FoodRescue</strong> turns everyday surplus food into real nourishment for people in need—making food sharing effortless for donors, reliable for NGOs, and impactful for society.</p>
        <div class="fr-feature-grid">
          <div class="fr-feature-box">
            <h5><i class="bi bi-shop"></i> Useful for Customers &amp; Donors</h5>
            <p>Restaurants, caterers, bakeries, and everyday customers can donate extra food in minutes instead of throwing away safe, freshly prepared meals.</p>
          </div>
          <div class="fr-feature-box">
            <h5><i class="bi bi-people-fill"></i> Helpful for NGOs &amp; Shelters</h5>
            <p>Charities and community kitchens find nearby surplus food with exact quantities, storage details, and pickup windows—saving hours of manual coordination.</p>
          </div>
          <div class="fr-feature-box">
            <h5><i class="bi bi-globe"></i> Better for Society &amp; Hunger Relief</h5>
            <p>Bridging surplus and scarcity directly puts nutritious meals on tables for vulnerable families, students, and shelter residents across the community.</p>
          </div>
          <div class="fr-feature-box">
            <h5><i class="bi bi-recycle"></i> Cleaner Environment</h5>
            <p>Keeping edible food out of landfills reduces waste disposal burden, cuts methane emissions, and preserves the water and energy used to grow food.</p>
          </div>
        </div>
        <ul class="fr-modal-list">
          <li><i class="bi bi-shield-check"></i><span><strong>Built-in Food Safety:</strong> Every offer highlights preparation time, storage instructions, allergen warnings, and a safe pickup deadline.</span></li>
          <li><i class="bi bi-heart-fill"></i><span><strong>Community Trust:</strong> Verified NGOs coordinate pickups transparently so donors always know their food reached a real local cause.</span></li>
        </ul>
      `,
      footerHtml: `
        <button type="button" class="btn btn-outline-custom btn-sm" data-bs-dismiss="modal">Close</button>
        <a href="#feedback" class="btn btn-outline-custom btn-sm" data-bs-dismiss="modal" onclick="document.getElementById('feedback')?.scrollIntoView({behavior:'smooth'})">Give Feedback</a>
        <a href="auth.html?mode=register" class="btn btn-primary-custom btn-sm">Join FoodRescue <i class="bi bi-arrow-up-right ms-1"></i></a>
      `
    });
  });

  // Live Database Food Explorer Modal button
  document.getElementById("openLiveFoodModalBtn")?.addEventListener("click", async () => {
    openInfoModal({
      title: "Live Available Food Donations",
      bodyHtml: `
        <div class="explore-toolbar">
          <div class="filter-pills" id="modalCategoryFilters">
            <button type="button" class="filter-pill active" data-category="ALL">All</button>
            <button type="button" class="filter-pill" data-category="Prepared Meals">Prepared Meals</button>
            <button type="button" class="filter-pill" data-category="Bakery">Bakery</button>
            <button type="button" class="filter-pill" data-category="Fresh Produce">Fresh Produce</button>
            <button type="button" class="filter-pill" data-category="Packaged Food">Packaged</button>
            <button type="button" class="filter-pill" data-category="Dairy">Dairy</button>
          </div>
          <div class="explore-search">
            <i class="bi bi-search"></i>
            <input type="search" id="modalFoodSearch" placeholder="Search food or city...">
          </div>
        </div>
        <div class="mb-2"><span class="live-pill" id="modalLivePill">Loading live listings...</span></div>
        <div class="live-listing-row" id="modalLiveList"></div>
      `,
      footerHtml: `
        <button type="button" class="btn btn-outline-custom btn-sm" data-bs-dismiss="modal">Close</button>
        <a href="auth.html?mode=register&role=donor" class="btn btn-outline-custom btn-sm">Post a Donation</a>
        <a href="auth.html" class="btn btn-primary-custom btn-sm">Log In as NGO to Request <i class="bi bi-arrow-up-right ms-1"></i></a>
      `
    });

    const listEl = document.getElementById("modalLiveList");
    const pillEl = document.getElementById("modalLivePill");
    const searchEl = document.getElementById("modalFoodSearch");
    const filterBtns = Array.from(document.querySelectorAll("#modalCategoryFilters .filter-pill"));

    let liveDonations = [];
    let activeCategory = "ALL";
    let query = "";

    const renderModalListings = () => {
      if (!listEl) return;
      const filtered = liveDonations.filter(d => {
        const matchCat = activeCategory === "ALL" ||
          String(d.category_name || "").toLowerCase() === activeCategory.toLowerCase();
        const text = `${d.food_name} ${d.category_name} ${d.pickup_city} ${d.description || ""}`.toLowerCase();
        return matchCat && (!query || text.includes(query));
      });

      if (filtered.length === 0) {
        listEl.innerHTML = `<div class="live-listing-item"><div><h5>No active live donations match right now</h5><p>Log in as a Donor to post surplus food, or check back soon for new community donations.</p></div><a href="auth.html?mode=register&role=donor" class="btn btn-primary-custom btn-sm">Donate Food</a></div>`;
        return;
      }

      listEl.innerHTML = filtered.map(d => `
        <div class="live-listing-item">
          <div>
            <h5>${escapeHtml(d.food_name)} · <span class="text-success">${escapeHtml(d.quantity)} ${escapeHtml(String(d.quantity_unit || "").toLowerCase())}</span></h5>
            <p>${escapeHtml(d.category_name)} · ${escapeHtml(d.pickup_city || "Local")}${d.pickup_state ? `, ${escapeHtml(d.pickup_state)}` : ""} · ${escapeHtml(formatStorageLabel(d.storage_method))} · Until ${escapeHtml(formatDeadline(d.safe_pickup_until))}</p>
          </div>
          <a href="auth.html" class="btn btn-outline-custom btn-sm">Request</a>
        </div>
      `).join("");
    };

    filterBtns.forEach(btn => {
      btn.addEventListener("click", () => {
        filterBtns.forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        activeCategory = btn.dataset.category || "ALL";
        renderModalListings();
      });
    });

    searchEl?.addEventListener("input", e => {
      query = String(e.target.value || "").trim().toLowerCase();
      renderModalListings();
    });

    try {
      const response = await fetch(`${API_BASE_URL}/public/donations`);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      liveDonations = Array.isArray(data.donations) ? data.donations : [];
      if (pillEl) {
        pillEl.className = "live-pill";
        pillEl.textContent = `${liveDonations.length} active donation(s) in MySQL`;
      }
    } catch {
      liveDonations = [];
      if (pillEl) {
        pillEl.className = "live-pill offline";
        pillEl.textContent = "Backend /api/public/donations not active yet — restart backend server on port 5000";
      }
    }

    renderModalListings();
  });
}

// ======================================================
// 2. LIVE IMPACT STATS
// ======================================================
async function initImpactStats() {
  const noteEl = document.getElementById("impactStatusNote");
  const rescuedEl = document.getElementById("statRescuedUnits");
  const donorsEl = document.getElementById("statActiveDonors");
  const ngosEl = document.getElementById("statNgoPartners");
  const completedEl = document.getElementById("statCompletedRescues");

  try {
    const response = await fetch(`${API_BASE_URL}/public/stats`);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const data = await response.json();
    if (!data.success || !data.stats) throw new Error("Invalid stats payload");

    latestImpactStats = data.stats;

    animateNumber(rescuedEl, Math.round(data.stats.totalListedQuantity || 0));
    animateNumber(donorsEl, data.stats.activeDonors || 0);
    animateNumber(ngosEl, data.stats.ngoPartners || 0);
    animateNumber(completedEl, data.stats.completedRescues || 0);

    if (noteEl) {
      noteEl.innerHTML = `<i class="bi bi-check-circle me-1"></i> Live database metrics · ${data.stats.availableDonations || 0} donation(s) currently open for NGO pickup.`;
    }
  } catch {
    if (noteEl) {
      noteEl.innerHTML = `<i class="bi bi-info-circle me-1"></i> Live metrics sync automatically once the updated backend server (port 5000) and MySQL are active.`;
    }
  }
}

function animateNumber(element, targetValue) {
  if (!element) return;
  const target = Math.max(0, Number(targetValue) || 0);
  element.dataset.target = String(target);

  if (target === 0) {
    element.textContent = "0";
    return;
  }

  const duration = 700;
  const startTime = performance.now();

  function step(now) {
    const progress = Math.min(1, (now - startTime) / duration);
    const current = Math.round(target * progress);
    element.textContent = current.toLocaleString("en-IN");
    if (progress < 1) {
      requestAnimationFrame(step);
    }
  }

  requestAnimationFrame(step);
}

// ======================================================
// 3. LIVE COMMUNITY FEEDBACK SYSTEM
// ======================================================
async function initFeedbackSystem() {
  try {
    localStorage.removeItem("foodrescue_local_feedback_v1");
  } catch {
    // Ignore storage access errors
  }

  const form = document.getElementById("feedbackForm");
  const starButtons = Array.from(document.querySelectorAll("#feedbackStars .star-btn"));
  const ratingInput = document.getElementById("feedbackRatingValue");
  const alertEl = document.getElementById("feedbackAlert");
  const submitBtn = document.getElementById("feedbackSubmitBtn");
  const listEl = document.getElementById("feedbackList");
  const avgEl = document.getElementById("avgFeedbackRating");
  const avgStarsEl = document.getElementById("avgFeedbackStars");
  const countLabelEl = document.getElementById("feedbackCountLabel");
  const syncBadge = document.getElementById("feedbackSyncBadge");

  if (!form || !listEl) return;

  let feedbackItems = [];
  let backendAvailable = true;

  const updateStarSelection = selectedRating => {
    const numeric = Math.min(5, Math.max(1, Number(selectedRating) || 5));
    if (ratingInput) ratingInput.value = String(numeric);
    starButtons.forEach(btn => {
      const value = Number(btn.dataset.rating);
      btn.classList.toggle("active", value <= numeric);
      btn.setAttribute("aria-checked", String(value === numeric));
    });
  };

  starButtons.forEach(btn => {
    btn.addEventListener("click", () => {
      updateStarSelection(btn.dataset.rating);
    });
  });

  const renderFeedbackBoard = () => {
    const total = feedbackItems.length;
    const sum = feedbackItems.reduce((acc, item) => acc + (Number(item.rating) || 0), 0);
    const avg = total > 0 ? (sum / total).toFixed(1) : "0.0";

    if (avgEl) avgEl.textContent = total > 0 ? avg : "—";
    if (avgStarsEl) {
      if (total > 0) {
        avgStarsEl.innerHTML = renderStarsMarkup(Math.round(Number(avg)));
      } else {
        avgStarsEl.innerHTML = '<i class="bi bi-star"></i><i class="bi bi-star"></i><i class="bi bi-star"></i><i class="bi bi-star"></i><i class="bi bi-star"></i>';
      }
    }
    if (countLabelEl) {
      countLabelEl.textContent = total > 0
        ? `Based on ${total} live feedback submission${total === 1 ? "" : "s"}`
        : "No live feedback recorded yet";
    }

    if (total === 0) {
      listEl.innerHTML = `
        <article class="feedback-item text-center py-4">
          <div class="feedback-item-title mb-1">${backendAvailable ? "No feedback submitted yet" : "Live feedback database offline"}</div>
          <p class="feedback-item-msg">${
            backendAvailable
              ? "Be the first to share your real experience using the form."
              : "Restart the FoodRescue backend server on port 5000 to record and load live feedback from MySQL."
          }</p>
        </article>
      `;
      return;
    }

    listEl.innerHTML = feedbackItems.map(item => `
      <article class="feedback-item">
        <div class="feedback-item-top">
          <div>
            <span class="feedback-author">${escapeHtml(item.name)}</span>
            <span class="feedback-role-tag">${escapeHtml(item.role || "Community")}</span>
          </div>
          <div class="rating-stars-display" aria-label="${escapeHtml(item.rating)} out of 5 stars">
            ${renderStarsMarkup(item.rating)}
          </div>
        </div>
        <div class="feedback-item-title">${escapeHtml(item.title || "Platform Feedback")}</div>
        <p class="feedback-item-msg">${escapeHtml(item.message)}</p>
        <span class="feedback-item-date">${escapeHtml(formatFeedbackDate(item.createdAt))}</span>
      </article>
    `).join("");
  };

  try {
    const response = await fetch(`${API_BASE_URL}/public/feedback`);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();

    feedbackItems = data.success && Array.isArray(data.feedback) ? data.feedback : [];
    backendAvailable = true;

    if (syncBadge) {
      syncBadge.className = "live-pill";
      syncBadge.innerHTML = `<i class="bi bi-check-circle"></i> Live MySQL Board`;
    }
  } catch {
    feedbackItems = [];
    backendAvailable = false;
    if (syncBadge) {
      syncBadge.className = "live-pill offline";
      syncBadge.innerHTML = `<i class="bi bi-exclamation-circle"></i> Backend restart needed`;
    }
  }

  renderFeedbackBoard();

  form.addEventListener("submit", async event => {
    event.preventDefault();

    const senderName = document.getElementById("feedbackName").value.trim();
    const senderEmail = document.getElementById("feedbackEmail").value.trim();
    const role = document.getElementById("feedbackRole").value;
    const rating = Number(ratingInput?.value || 5);
    const subject = document.getElementById("feedbackSubject").value.trim();
    const message = document.getElementById("feedbackMessage").value.trim();

    const showAlert = (text, isError = false) => {
      if (!alertEl) return;
      alertEl.textContent = text;
      alertEl.className = isError
        ? "mt-3 small fw-semibold text-center text-danger"
        : "mt-3 small fw-semibold text-center text-success";
    };

    if (senderName.length < 2) {
      showAlert("Please enter your name (at least 2 characters).", true);
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(senderEmail)) {
      showAlert("Please enter a valid email address.", true);
      return;
    }

    if (!subject) {
      showAlert("Please enter a short topic or subject.", true);
      return;
    }

    if (message.length < 8) {
      showAlert("Please write at least 8 characters of feedback.", true);
      return;
    }

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = "Submitting...";
    }

    try {
      const response = await fetch(`${API_BASE_URL}/public/feedback`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          senderName,
          senderEmail,
          role,
          rating,
          subject,
          message
        })
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok || !data.success || !data.item) {
        throw new Error(data.message || `HTTP ${response.status}`);
      }

      backendAvailable = true;
      feedbackItems = [data.item, ...feedbackItems];
      if (syncBadge) {
        syncBadge.className = "live-pill";
        syncBadge.innerHTML = `<i class="bi bi-check-circle"></i> Live MySQL Board`;
      }
      renderFeedbackBoard();
      form.reset();
      updateStarSelection(5);
      showAlert("Thank you! Your live feedback has been saved to MySQL.");
    } catch (error) {
      showAlert(
        `Could not save live feedback (${error.message}). Please restart the backend server on port 5000 and try again.`,
        true
      );
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = 'Submit Feedback <i class="bi bi-send ms-1"></i>';
      }
    }
  });
}
