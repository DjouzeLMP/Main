/* AS Expertise | interactions du site */
(() => {
  "use strict";
  document.documentElement.classList.add("js");

  /* ------------------------------------------------------------------
     Grille tarifaire du simulateur (€ HT par mois).
     Valeurs indicatives à faire valider par le cabinet.
     ------------------------------------------------------------------ */
  const TARIFS = {
    formes: {
      micro: { label: "Micro-entreprise", base: 49 },
      ei: { label: "Entreprise individuelle au réel", base: 109 },
      sasu: { label: "SASU ou EURL", base: 149 },
      sas: { label: "SAS ou SARL", base: 189 },
      sci: { label: "SCI", base: 59 },
    },
    // supplément selon la tranche de chiffre d'affaires (la dernière = sur devis)
    ca: [0, 40, 95, null],
    caLabels: ["Moins de 100 000 €", "100 000 à 300 000 €", "300 000 à 750 000 €", "Plus de 750 000 €"],
    piecesIncluses: 50,
    parPieceSupp: 0.3,
    parSalarie: 28,
    tvaMensuelle: 25,
    juridique: 18,
    octroi: 30,
  };

  const euro = (n) => new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 }).format(Math.round(n));

  /* ---------- en-tête et menu mobile ---------- */
  const header = document.querySelector("[data-header]");
  const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 8);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  const toggle = document.querySelector("[data-menu-toggle]");
  const nav = document.getElementById("nav");
  const setMenu = (open) => {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.querySelector(".sr-only").textContent = open ? "Fermer le menu" : "Ouvrir le menu";
    nav.classList.toggle("is-open", open);
  };
  toggle.addEventListener("click", () => setMenu(toggle.getAttribute("aria-expanded") !== "true"));
  nav.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && nav.classList.contains("is-open")) { setMenu(false); toggle.focus(); }
  });

  /* ---------- l'île-registre : réglures générées ---------- */
  const rules = document.querySelector("[data-rules]");
  if (rules) {
    const NS = "http://www.w3.org/2000/svg";
    let i = 0;
    for (let y = 34; y <= 438; y += 11) {
      const line = document.createElementNS(NS, "line");
      line.setAttribute("x1", "20");
      line.setAttribute("x2", "490");
      line.setAttribute("y1", y);
      line.setAttribute("y2", y);
      line.style.setProperty("--i", i++);
      rules.appendChild(line);
    }
  }

  /* ---------- onglets des offres ---------- */
  const tabs = [...document.querySelectorAll('.offer-tabs [role="tab"]')];
  const selectTab = (tab, focus) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
    });
    if (focus) tab.focus();
  };
  tabs.forEach((tab, idx) => {
    tab.addEventListener("click", () => selectTab(tab));
    tab.addEventListener("keydown", (e) => {
      const keys = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
      if (e.key in keys) {
        e.preventDefault();
        selectTab(tabs[(idx + keys[e.key] + tabs.length) % tabs.length], true);
      } else if (e.key === "Home") { e.preventDefault(); selectTab(tabs[0], true); }
      else if (e.key === "End") { e.preventDefault(); selectTab(tabs[tabs.length - 1], true); }
    });
  });

  /* ---------- simulateur ---------- */
  const form = document.querySelector("[data-sim]");
  const result = document.querySelector("[data-sim-result]");
  const priceEl = result.querySelector("[data-price]");
  const quoteEl = result.querySelector("[data-quote]");
  const tbody = result.querySelector("[data-breakdown] tbody");
  const unitEl = result.querySelector(".sim-unit");
  const range = form.querySelector("#pieces");
  const rangeOut = form.querySelector("#pieces-out");
  const salaries = form.querySelector("#salaries");
  let lastEstimate = "";

  const compute = () => {
    const d = new FormData(form);
    const forme = TARIFS.formes[d.get("forme")];
    const caIdx = Number(d.get("ca"));
    const pieces = Number(range.value);
    const nbSal = Math.max(0, Math.min(50, Number(salaries.value) || 0));

    const lines = [[`Forfait ${forme.label}`, forme.base]];
    let total = forme.base;
    const caSupp = TARIFS.ca[caIdx];

    if (caSupp === null) {
      priceEl.textContent = "Sur devis";
      unitEl.hidden = true;
      quoteEl.hidden = false;
      tbody.innerHTML = "";
      lastEstimate = `Estimation simulateur : sur devis (${forme.label}, CA ${TARIFS.caLabels[caIdx]}).`;
      return;
    }
    if (caSupp) { lines.push([`Chiffre d'affaires ${TARIFS.caLabels[caIdx].toLowerCase()}`, caSupp]); total += caSupp; }

    const extra = Math.max(0, pieces - TARIFS.piecesIncluses);
    if (extra) {
      const v = extra * TARIFS.parPieceSupp;
      lines.push([`${extra} pièces au-delà de ${TARIFS.piecesIncluses}`, v]);
      total += v;
    }
    if (nbSal) {
      const v = nbSal * TARIFS.parSalarie;
      lines.push([`Paie, ${nbSal} salarié${nbSal > 1 ? "s" : ""}`, v]);
      total += v;
    }
    if (d.get("tva_mensuelle")) { lines.push(["TVA mensuelle", TARIFS.tvaMensuelle]); total += TARIFS.tvaMensuelle; }
    if (d.get("juridique")) { lines.push(["Secrétariat juridique", TARIFS.juridique]); total += TARIFS.juridique; }
    if (d.get("octroi")) { lines.push(["Suivi de l'octroi de mer", TARIFS.octroi]); total += TARIFS.octroi; }

    priceEl.textContent = euro(total);
    unitEl.hidden = false;
    quoteEl.hidden = true;
    tbody.innerHTML = lines
      .map(([label, v]) => `<tr><td>${label}</td><td>${euro(v)} €</td></tr>`)
      .join("");
    lastEstimate = `Estimation simulateur : ${euro(total)} € HT / mois (${lines.map((l) => l[0]).join(", ")}).`;

    result.classList.remove("is-updated");
    void result.offsetWidth;
    result.classList.add("is-updated");
  };

  const syncRange = () => {
    rangeOut.textContent = range.value;
    range.style.setProperty("--p", `${(range.value / range.max) * 100}%`);
  };

  form.addEventListener("input", () => { syncRange(); compute(); });
  form.addEventListener("change", compute);
  form.querySelectorAll("[data-step]").forEach((b) =>
    b.addEventListener("click", () => {
      salaries.value = Math.max(0, Math.min(50, (Number(salaries.value) || 0) + Number(b.dataset.step)));
      compute();
    })
  );

  // boutons des offres : préremplissent la forme juridique
  document.querySelectorAll("[data-prefill]").forEach((a) =>
    a.addEventListener("click", () => {
      const input = form.querySelector(`input[name="forme"][value="${a.dataset.prefill}"]`);
      if (input) { input.checked = true; compute(); }
    })
  );

  syncRange();
  compute();

  // le devis détaillé reprend l'estimation dans le formulaire de contact
  const estimateBox = document.querySelector("[data-estimate]");
  document.querySelector("[data-sim-cta]").addEventListener("click", () => {
    estimateBox.textContent = lastEstimate;
    estimateBox.hidden = false;
  });

  /* ---------- formulaire de contact ---------- */
  const contact = document.querySelector("[data-contact]");
  const status = contact.querySelector("[data-status]");
  const CABINET_EMAIL = "contact@as-expertise.re"; // à remplacer par l'adresse réelle

  const setError = (input, errId, msg) => {
    const err = document.getElementById(errId);
    err.textContent = msg;
    if (msg) { input.setAttribute("aria-invalid", "true"); input.setAttribute("aria-describedby", errId); }
    else { input.removeAttribute("aria-invalid"); input.removeAttribute("aria-describedby"); }
    return !msg;
  };

  contact.addEventListener("submit", (e) => {
    e.preventDefault();
    const nom = contact.elements.nom;
    const email = contact.elements.email;
    const consent = contact.elements.consent;

    const ok = [
      setError(nom, "c-nom-err", nom.value.trim() ? "" : "Indiquez votre nom pour que l'expert sache qui rappeler."),
      setError(email, "c-email-err", /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim()) ? "" : "Saisissez une adresse e-mail valide, par exemple nom@domaine.re."),
      setError(consent, "c-consent-err", consent.checked ? "" : "Cochez la case pour autoriser le cabinet à vous recontacter."),
    ];
    if (ok.includes(false)) {
      contact.querySelector('[aria-invalid="true"]').focus();
      status.textContent = "";
      return;
    }

    const f = contact.elements;
    const body = [
      `Nom : ${f.nom.value.trim()}`,
      f.entreprise.value.trim() ? `Entreprise : ${f.entreprise.value.trim()}` : null,
      `E-mail : ${f.email.value.trim()}`,
      f.tel.value.trim() ? `Téléphone : ${f.tel.value.trim()}` : null,
      `Besoin : ${f.besoin.value}`,
      estimateBox.hidden ? null : estimateBox.textContent,
      "",
      f.message.value.trim(),
    ].filter((l) => l !== null).join("\n");

    const subject = `Demande de contact : ${f.besoin.value}`;
    window.location.href = `mailto:${CABINET_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    status.textContent = "Votre messagerie s'ouvre avec la demande prête à envoyer. Si rien ne s'ouvre, écrivez-nous à " + CABINET_EMAIL + ".";
  });

  /* ---------- divers ---------- */
  const year = document.querySelector("[data-year]");
  if (year) year.textContent = new Date().getFullYear();
})();
