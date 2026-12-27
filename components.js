/* ============================================================
   LUCKY SHOTS PADEL: shared components and behaviour
   Loaded by every page (<script defer src="components.js"></script>)

   Everything you are likely to edit lives in the four blocks below:
   SITE, FOUNDING, PROGRESS and NAV.
   ============================================================ */

/* contact, social and stage (edit here, applies everywhere) */
const SITE = {
  email:     "padel@luckyshots.co.uk",
  instagram: "https://instagram.com/luckyshotspadel",
  igHandle:  "@luckyshotspadel",
  facebook:  "https://www.facebook.com/people/Lucky-Shots-Padel/61590631137982/",
  opening:   "early 2027",
  town:      "Colwyn Bay",

  // Stage: "teaser" (before planning), "approved" (planning granted, now) or
  // "live" (open). "approved" shows the address and Get directions.
  stage:     "approved",

  address:   "Mochdre Commerce Parc, Colwyn Bay, Conwy",
  mapsQuery: "Lucky Shots Padel, Unit 1A, Mochdre Commerce Parc, Mochdre, Colwyn Bay LL28 5HX",
  // full postal address, shown in the footer once the stage is "approved"
  postal:    "Unit 1A, Mochdre Commerce Parc, Colwyn Bay LL28 5HX"
};

/* founding membership offer: shown in every sign-up block and on the members page.
   On sale from 14 Dec 2026 through a Stripe payment link capped at 50 payments.
   buyUrl: the Stripe link. Empty it (for example once all 50 have gone) and the
   offer card on every page falls back to the teaser. The home hero, the members
   page and the founders page have their own wording and buttons: change those too. */
const FOUNDING = {
  spots: 50,
  price: "£250, one payment. A full year of the Daytime Club, worth £360.",
  perks: [
    "Your 12 months start the day we open",
    "50% off your share of the court, weekdays 10:00 to 16:00",
    "10% off your share at all other times, and at the bar, shop and events",
    "A numbered founders' t-shirt and your name on the founders' board",
    "An invite to the founders' opening night"
  ],
  buyUrl: "https://buy.stripe.com/28EaEXd0X7SKdLu38U2Ji00"
};

/* build progress shown on the home and about pages.
   status: "done", "now" or "next". Keep notes free of location detail. */
const PROGRESS = [
  { title: "The venue",  status: "done", note: "Found, measured and agreed." },
  { title: "Planning",   status: "done", note: "Approved." },
  { title: "The courts", status: "done", note: "Ordered." },
  { title: "The build",  status: "now",  note: "Underway: courts, bar and clubhouse fit-out." },
  { title: "Opening",    status: "next", note: "Early 2027." }
];

/* nav definition: order shown in header and footer.
   Clean URLs: the host serves /play from play.html and redirects play.html to /play,
   so linking straight to /play saves a redirect and matches the canonical tags. */
const NAV = [
  { label: "Padel",   href: "/play"    },
  { label: "Social",  href: "/social"  },
  { label: "Academy", href: "/academy" },
  { label: "Events",  href: "/events"  },
  { label: "Members", href: "/members" },
  { label: "About",   href: "/about"   },
];

const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]));

// current page as a clean path ("/", "/play"), whether reached as /play or /play.html
function currentFile(){
  const p = location.pathname.split("/").pop().replace(/\.html$/, "");
  return (!p || p === "index") ? "/" : "/" + p;
}

/* ------------------------------------------------------------
   <site-header>
   ------------------------------------------------------------ */
class SiteHeader extends HTMLElement {
  connectedCallback(){
    const here = currentFile();
    // pages without a sign-up block (founders, unsubscribe) send people to the home page one
    const joinHref = document.querySelector("site-join") ? "#join" : "/#join";
    const links = NAV.map(n => {
      const active = n.href === here ? ' aria-current="page"' : '';
      return `<a href="${n.href}"${active}>${n.label}</a>`;
    }).join("");

    this.innerHTML = `
      <header class="hdr">
        <div class="wrap hdr-row">
          <a class="hdr-logo" href="/" aria-label="Lucky Shots Padel home"></a>
          <button class="hdr-burger" aria-label="Menu" aria-expanded="false" aria-controls="primary-nav">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
              <line x1="3" y1="7" x2="21" y2="7"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="17" x2="21" y2="17"/>
            </svg>
          </button>
          <nav class="hdr-nav" id="primary-nav" aria-label="Primary">
            ${links}
            <a class="hdr-cta" href="${joinHref}">Join the list</a>
          </nav>
        </div>
      </header>`;

    const burger = this.querySelector(".hdr-burger");
    const nav = this.querySelector(".hdr-nav");
    burger.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      burger.setAttribute("aria-expanded", open ? "true" : "false");
    });
    nav.querySelectorAll("a").forEach(a => a.addEventListener("click", () => {
      nav.classList.remove("open"); burger.setAttribute("aria-expanded", "false");
    }));

    // header floats over video heroes, then turns solid once scrolled
    const hdr = this.querySelector(".hdr");
    const update = () => hdr.classList.toggle("scrolled", window.scrollY > 40 || nav.classList.contains("open"));
    update();
    window.addEventListener("scroll", update, { passive: true });
    burger.addEventListener("click", update);
  }
}
customElements.define("site-header", SiteHeader);

/* ------------------------------------------------------------
   <site-join>  founding offer + sign-up, used on every page
   Optional attributes: heading, script, text
   ------------------------------------------------------------ */
const INTERESTS = [
  { value: "playing",    label: "Playing" },
  { value: "coaching",   label: "Coaching" },
  { value: "juniors",    label: "Juniors" },
  { value: "events",     label: "Events and team days" },
  { value: "membership", label: "Membership" }
];

function offerHTML(withLink){
  const perks = FOUNDING.perks.map((p, i) =>
    `<li><span class="count">0${i + 1}</span><span>${esc(p)}</span></li>`).join("");
  const onSale = Boolean(FOUNDING.buyUrl && FOUNDING.perks.length);
  const price = onSale && FOUNDING.price ? `<p class="offer-price">${esc(FOUNDING.price)}</p>` : "";
  const buy = onSale
    ? `<div class="offer-buy"><a class="btn btn-yellow" href="${esc(FOUNDING.buyUrl)}">Become a founder</a></div>` : "";
  const link = withLink && currentFile() !== "/members"
    ? `<a class="offer-more" href="/members#founding">${onSale ? "Full founding details" : "How founding membership works"}</a>` : "";
  return `
    <div class="offer">
      <span class="eyebrow">Founding membership</span>
      <span class="rule"></span>
      <p class="offer-title"><span class="script">Only</span>${FOUNDING.spots}.</p>
      ${price}
      ${onSale ? `<ul class="offer-perks">${perks}</ul>` : `<p class="offer-teaser">The founding offer goes to the list first. Join to hear it before anyone else.</p>`}
      ${buy}
      ${link}
    </div>`;
}

class SiteJoin extends HTMLElement {
  connectedCallback(){
    const script  = this.getAttribute("script")  || "Be first";
    const heading = this.getAttribute("heading") || "through the doors.";
    const text    = this.getAttribute("text")    || `Join the list for build updates, opening news and first access to booking. No spam, just the milestones that matter.`;
    const uid = "join-" + Math.random().toString(36).slice(2, 7);
    const pills = INTERESTS.map(i =>
      `<label class="pill"><input type="checkbox" name="interests" value="${i.value}" /><span>${i.label}</span></label>`).join("");

    this.innerHTML = `
      <section class="band band-mist" id="join">
        <div class="wrap join reveal">
          ${offerHTML(true)}
          <div>
            <span class="eyebrow">The founding members list</span>
            <span class="rule"></span>
            <h2 class="headline"><span class="script">${script}</span>${heading}</h2>
            <p class="lead">${text}</p>
            <form class="mc-form" novalidate>
              <div class="mc-fields">
                <div class="mc-row">
                  <label for="${uid}-name" class="sr-only">First name (optional)</label>
                  <input type="text" name="firstName" id="${uid}-name" placeholder="First name" autocomplete="given-name" maxlength="60" />
                  <label for="${uid}-email" class="sr-only">Email address</label>
                  <input type="email" name="email" id="${uid}-email" placeholder="you@email.com" autocomplete="email" required />
                </div>
                <fieldset class="mc-interests">
                  <legend>I'm interested in (optional)</legend>
                  <div class="pills">${pills}</div>
                </fieldset>
                <div class="mc-hp" aria-hidden="true">
                  <label for="${uid}-website">Website</label>
                  <input type="text" name="website" id="${uid}-website" tabindex="-1" autocomplete="off" />
                </div>
                <div class="mc-submit"><button type="submit" class="btn btn-ink">Join the list</button></div>
              </div>
              <p class="mc-note">We'll only email about Lucky Shots. Unsubscribe any time.</p>
              <p class="mc-success-msg" role="status">You're on the list. Check your inbox 🎾</p>
            </form>
          </div>
        </div>
      </section>`;

    const form = this.querySelector("form");
    form.addEventListener("submit", e => {
      e.preventDefault();
      const button = form.querySelector('button[type="submit"]');
      const emailInput = form.querySelector('input[type="email"]');
      const email = emailInput.value.trim();
      const firstName = form.querySelector('input[name="firstName"]').value.trim();
      const interests = [...form.querySelectorAll('input[name="interests"]:checked')].map(i => i.value);
      if (form.querySelector('input[name="website"]').value) return; // honeypot
      if (!email || !email.includes("@")) { emailInput.focus(); return; }
      button.disabled = true; button.textContent = "Joining…";
      fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, firstName, interests })
      })
      .then(res => { if (!res.ok) throw new Error("request failed"); })
      .then(() => form.classList.add("is-success"))
      .catch(() => {
        button.disabled = false; button.textContent = "Join the list";
        form.querySelector(".mc-note").textContent = `Something went wrong. Email ${SITE.email} instead and we'll add you.`;
      });
    });
  }
}
customElements.define("site-join", SiteJoin);

/* ------------------------------------------------------------
   <site-progress>  the build timeline (edit PROGRESS above)
   ------------------------------------------------------------ */
class SiteProgress extends HTMLElement {
  connectedCallback(){
    const label = { done: "Done", now: "In progress", next: "Next" };
    const steps = PROGRESS.map(s => `
      <li class="${s.status}">
        <span class="dot" aria-hidden="true"></span>
        <span class="step-status">${label[s.status] || ""}</span>
        <h3>${esc(s.title)}</h3>
        <p>${esc(s.note)}</p>
      </li>`).join("");
    this.innerHTML = `<ol class="progress" aria-label="Build progress">${steps}</ol>`;
  }
}
customElements.define("site-progress", SiteProgress);

/* ------------------------------------------------------------
   <site-footer>
   ------------------------------------------------------------ */
class SiteFooter extends HTMLElement {
  connectedCallback(){
    const navLinks = NAV.map(n => `<a href="${n.href}">${n.label}</a>`).join("");
    const year = new Date().getFullYear();
    const findUs = SITE.stage !== "teaser" && SITE.postal
      ? `<a href="https://maps.google.com/?q=${encodeURIComponent(SITE.mapsQuery || SITE.postal)}" target="_blank" rel="noopener">${esc(SITE.postal)}</a>` : "";
    this.innerHTML = `
      <footer class="ftr">
        <div class="wrap ftr-top">
          <div class="ftr-logo">
            <span class="ftr-logo-mark" role="img" aria-label="Lucky Shots Padel"></span>
            <p>North Wales' padel destination. Four indoor courts, a proper social space and one club for all in ${SITE.town}, Conwy, opening ${SITE.opening}.</p>
            <span class="ftr-croeso" lang="cy">Croeso.</span>
          </div>
          <div>
            <h4>Explore</h4>
            <nav class="ftr-links" aria-label="Footer">${navLinks}</nav>
          </div>
          <div>
            <h4>Stay in touch</h4>
            <nav class="ftr-links" aria-label="Contact">
              <a href="/#join">Join the founding members list</a>
              ${findUs}
              <a href="${SITE.instagram}" target="_blank" rel="noopener">Instagram ${SITE.igHandle}</a>
              <a href="${SITE.facebook}" target="_blank" rel="noopener">Facebook</a>
              <a href="mailto:${SITE.email}">${SITE.email}</a>
            </nav>
          </div>
        </div>
        <div class="wrap ftr-bottom">
          <span>&copy; ${year} Lucky Shots Padel</span>
          <div class="ftr-social">
          <a class="ig" href="${SITE.facebook}" target="_blank" rel="noopener" aria-label="Lucky Shots Padel on Facebook">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true">
              <path d="M17 2h-3a5 5 0 0 0-5 5v3H6v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>
            </svg>Facebook
          </a>
          <a class="ig" href="${SITE.instagram}" target="_blank" rel="noopener" aria-label="Instagram">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
              <rect x="3" y="3" width="18" height="18" rx="5"/>
              <circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/>
            </svg>${SITE.igHandle}
          </a>
          </div>
        </div>
      </footer>`;
  }
}
customElements.define("site-footer", SiteFooter);

/* ------------------------------------------------------------
   Hero videos: the poster frame shows straight away; the video
   only loads after the page has, and not at all for people on
   slow or data-saving connections or with reduced motion on.
   ------------------------------------------------------------ */
function loadHeroVideos(){
  const conn = navigator.connection || {};
  const slow = conn.saveData || /(^|-)2g|3g/.test(conn.effectiveType || "");
  if (slow || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  document.querySelectorAll("video.hero-video[data-src]").forEach(v => {
    const s = document.createElement("source");
    s.src = v.dataset.src; s.type = "video/mp4";
    v.appendChild(s); v.load(); v.play().catch(() => {});
  });
}

/* ------------------------------------------------------------
   Events page: build an enquiry email from the planner
   ------------------------------------------------------------ */
function initPlanner(){
  const form = document.querySelector(".planner-form");
  if (!form) return;
  const summary = document.querySelector(".planner-summary");
  const read = () => {
    const pick = n => [...form.querySelectorAll(`input[name="${n}"]:checked`)].map(i => i.value);
    return {
      type: pick("type")[0] || "",
      courts: pick("courts")[0] || "",
      format: pick("format")[0] || "",
      extras: pick("extras"),
      size: form.querySelector('input[name="size"]').value.trim(),
      when: form.querySelector('input[name="when"]').value.trim()
    };
  };
  const render = () => {
    const d = read();
    const bits = [];
    const low = t => t.charAt(0).toLowerCase() + t.slice(1);   // "Team day" -> "team day", keeps "Americano"
    if (d.type) bits.push(`A <b>${esc(low(d.type))}</b>`);
    if (d.size) bits.push(`for <b>${esc(d.size)}</b> people`);
    if (d.courts) bits.push(`on <b>${esc(low(d.courts))}</b>`);
    if (d.format) bits.push(d.format === "Not sure yet" ? `format <b>to be decided</b>` : `playing <b>${esc(low(d.format))}</b>`);
    if (d.extras.length) bits.push(`with <b>${esc(d.extras.map(low).join(" and "))}</b>`);
    if (d.when) bits.push(`around <b>${esc(d.when)}</b>`);
    summary.innerHTML = bits.length ? bits.join(" ") + "." : "Pick a few options and your enquiry builds itself here.";
  };
  form.addEventListener("input", render);
  form.addEventListener("submit", e => {
    e.preventDefault();
    const d = read();
    const lines = [
      "Hi Lucky Shots,", "",
      "We'd like to plan an event with you.", "",
      `Type: ${d.type || "not sure yet"}`,
      `Group size: ${d.size || "not sure yet"}`,
      `Courts: ${d.courts || "not sure yet"}`,
      `Format: ${d.format || "not sure yet"}`,
      `Extras: ${d.extras.length ? d.extras.join(", ") : "none yet"}`,
      `Date or timing: ${d.when || "flexible"}`, "",
      "Thanks"
    ];
    const subject = `Event enquiry${d.type ? ": " + d.type : ""}`;
    location.href = `mailto:${SITE.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join("\n"))}`;
  });
  render();
}

/* ------------------------------------------------------------
   Sticky button on phones: founding membership while it's on sale,
   otherwise "Join the list". Both scroll to the #join block.
   ------------------------------------------------------------ */
function initStickyCta(){
  const join = document.getElementById("join");
  if (!join) return;
  const bar = document.createElement("div");
  bar.className = "sticky-cta";
  const label = FOUNDING.buyUrl ? `Founding membership: only ${FOUNDING.spots}` : "Join the founding members list";
  bar.innerHTML = `<a class="btn btn-yellow" href="#join">${label}</a>`;
  document.body.appendChild(bar);
  let joinVisible = false;
  const update = () => bar.classList.toggle("show", window.scrollY > window.innerHeight * .6 && !joinVisible);
  if ("IntersectionObserver" in window){
    new IntersectionObserver(es => { joinVisible = es[0].isIntersecting; update(); }, { threshold: .05 }).observe(join);
  }
  window.addEventListener("scroll", update, { passive: true });
  update();
}

/* ------------------------------------------------------------
   Stage, address, email links and scroll reveal once the DOM is ready
   ------------------------------------------------------------ */
document.addEventListener("DOMContentLoaded", () => {
  // stage (teaser | approved | live) drives the .stage-* blocks
  document.body.dataset.stage = SITE.stage;

  // address and directions only exist once SITE.address is filled in
  if (SITE.stage !== "teaser" && SITE.address){
    document.querySelectorAll("[data-address]").forEach(el => el.textContent = SITE.address);
    document.querySelectorAll("[data-directions]").forEach(a => {
      a.href = "https://maps.google.com/?q=" + encodeURIComponent(SITE.mapsQuery || SITE.address);
      a.hidden = false;
    });
  }

  // any element with data-email becomes a mailto link to SITE.email
  document.querySelectorAll("[data-email]").forEach(a => {
    a.href = "mailto:" + SITE.email;
    if (!a.textContent.trim()) a.textContent = SITE.email;
  });

  initPlanner();
  initStickyCta();
  if (document.readyState === "complete") loadHeroVideos();
  else window.addEventListener("load", loadHeroVideos, { once: true });

  // reveal on scroll
  const els = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches){
    els.forEach(e => e.classList.add("in"));
    return;
  }
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting){ e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { threshold: .12, rootMargin: "0px 0px -6% 0px" });
  els.forEach(e => io.observe(e));
});
