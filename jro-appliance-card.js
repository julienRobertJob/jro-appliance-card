/* jro-appliance-card - lave-linge, sèche-linge, lave-vaisselle. Aucune dépendance. */
const JRO_VERSION = "0.1.0";
const TYPES = {
  washer: { fr: "Lave-linge", en: "Washer", svg: '<circle cx="12" cy="14" r="5"/><path class="drum" d="M9 14q1.5-2 3 0t3 0"/>' },
  dryer: { fr: "Sèche-linge", en: "Dryer", svg: '<circle cx="12" cy="14" r="5"/><path class="drum" d="M12 14v-3M12 14l2.6 1.5M12 14l-2.6 1.5"/>' },
  dishwasher: { fr: "Lave-vaisselle", en: "Dishwasher", svg: '<path d="M4 9h16M8 18h8"/><path class="drum" d="M8 14h8M8 14v-1.5M16 14v1.5"/>' },
};
const TEXT = {
  fr: { na: "Indispo", cut: "Coupée", run: "En cours", off: "Arrêt", done: "Fini" },
  en: { na: "N/A", cut: "Off", run: "Running", off: "Idle", done: "Done" },
};
const CSS = `
 ha-card{--c:var(--disabled-text-color);position:relative;overflow:hidden;display:flex;align-items:center;height:100%;box-sizing:border-box;padding-right:8px;cursor:pointer}
 .main{display:flex;align-items:center;min-width:0;padding:10px 6px 10px 12px;gap:12px}
 .shape{flex:none;width:36px;height:36px;--s:22px;border-radius:50%;display:grid;place-items:center;background:var(--c);color:#fff}
 .shape svg{width:var(--s);height:var(--s);fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round}
 .drum{transform-origin:12px 14px}
 .info{min-width:0;white-space:nowrap;overflow:hidden}
 .state{font-size:1.05rem;font-weight:500;line-height:1.2;color:var(--primary-text-color)}
 .name{font-size:.75rem;line-height:1.2;color:var(--secondary-text-color);overflow:hidden;text-overflow:ellipsis}
 .graph{display:none;flex:1 1 0;min-width:40px;height:28px}
 .with-graph .graph{display:block}
 polyline{fill:none;stroke:var(--c);stroke-width:2;stroke-linejoin:round;vector-effect:non-scaling-stroke}
 .badges{display:flex;flex-direction:column;gap:4px;margin-left:auto}
 .badges b{font-weight:inherit}
 .badges span{display:flex;align-items:center;justify-content:center;gap:3px;box-sizing:border-box;min-width:54px;padding:1px 6px;border-radius:7px;font-size:10px;font-weight:600;color:var(--primary-text-color);background:color-mix(in srgb,var(--primary-text-color) 10%,transparent);--mdc-icon-size:12px}
 .badges span.hidden{display:none}
 .badges ha-icon{display:flex}
 .line{display:none;position:absolute;left:0;right:0;bottom:0;height:3px;background:var(--c)}
 .run .line{display:block}
 .run .drum{animation:spin 1.4s linear infinite}
 .run.halo .shape{animation:pulse 2.6s ease-in-out infinite}
 @keyframes spin{to{transform:rotate(360deg)}}
 @keyframes pulse{0%,100%{box-shadow:0 0 7px 2px color-mix(in srgb,var(--c) 50%,transparent)}50%{box-shadow:0 0 11px 4px color-mix(in srgb,var(--c) 72%,transparent)}}
 [data-size="narrow"],[data-size="tiny"]{padding-right:6px!important}
 [data-size="narrow"] .main{padding:8px 6px 8px 10px;gap:8px}
 [data-size="narrow"] .shape{width:32px;height:32px;--s:20px}
 [data-size="narrow"] .state{font-size:1rem}
 [data-size="narrow"] .name{font-size:.7rem}
 [data-size="narrow"] .badges,[data-size="tiny"] .badges{gap:3px}
 [data-size="tiny"] .main{padding:6px 4px 6px 8px;gap:6px}
 [data-size="tiny"] .shape{width:28px;height:28px;--s:18px}
 [data-size="tiny"] .state{font-size:.9rem}
 [data-size="tiny"] .name{font-size:.65rem}
 [data-size="tiny"] .badges span{min-width:0;font-size:9px;padding:1px 5px;--mdc-icon-size:10px}
 @media (prefers-reduced-motion:reduce){.drum,.shape{animation:none!important}}`;

class JroApplianceCard extends HTMLElement {
  static version = JRO_VERSION;
  static getStubConfig() { return { type: "custom:jro-appliance-card", appliance: "washer", power: "sensor.prise_cellier_power" }; }
  static getConfigForm() {
    const e = (name, domain) => ({ name, selector: { entity: { domain } } });
    return { schema: [{ name: "appliance", selector: { select: { options: Object.keys(TYPES) } } }, { name: "name", selector: { text: {} } }, { ...e("power", "sensor"), required: true },
      e("switch", "switch"), e("running", "input_boolean"), { name: "halo", selector: { boolean: {} } }, { name: "graph", selector: { boolean: {} } }] };
  }
  setConfig(c) {
    if (!c.power) throw new Error("`power` est obligatoire");
    this._c = { appliance: "washer", threshold: 1, graph_hours: 3, done_hours: 3, halo: true, graph: false, ...c };
    if (!TYPES[this._c.appliance]) throw new Error("`appliance` : washer, dryer ou dishwasher");
    this._pts = [];
    const r = this.shadowRoot || this.attachShadow({ mode: "open" });
    r.innerHTML = `<style>:host{display:block;height:100%}${CSS}</style><ha-card>
      <div class="main"><div class="shape"><svg viewBox="0 0 24 24"><rect x="4" y="2.5" width="16" height="19" rx="2.5"/><path d="M7.5 6h.01M10.5 6h.01"/>${TYPES[this._c.appliance].svg}</svg></div>
      <div class="info"><div class="name"></div><div class="state"></div></div></div>
      <svg class="graph" viewBox="0 0 100 28" preserveAspectRatio="none"><polyline/></svg>
      <div class="badges"><span class="hidden"><ha-icon></ha-icon><b></b></span><span class="hidden"><ha-icon></ha-icon><b></b></span></div><div class="line"></div></ha-card>`;
    r.querySelector("ha-card").onclick = () => this.dispatchEvent(new CustomEvent("hass-more-info",
      { detail: { entityId: this._c.power }, bubbles: true, composed: true }));
  }
  set hass(h) {
    const first = !this._hass;
    this._hass = h;
    this._render();
    if (first) this._history();
  }
  connectedCallback() {
    this._ro = new ResizeObserver(([e]) => {
      const w = e.contentRect.width, card = this.shadowRoot?.querySelector("ha-card");
      if (w && card) card.dataset.size = w <= 215 ? "tiny" : w <= 270 ? "narrow" : "normal";
    });
    this._ro.observe(this);
    this._t = setInterval(() => { this._history(); this._render(); }, 60000);
  }
  disconnectedCallback() { clearInterval(this._t); this._ro?.disconnect(); }
  getCardSize() { return 1; }
  getGridOptions() { return { columns: 6, rows: 1, min_columns: 3 }; }

  _render() {
    if (!this._hass || !this._c) return;
    const c = this._c, s = this._hass.states, $ = (q) => this.shadowRoot.querySelector(q);
    const p = parseFloat(s[c.power]?.state), flag = s[c.running], cut = s[c.switch]?.state === "off";
    const run = !cut && (flag ? flag.state === "on" : p > c.threshold);
    const since = flag ? Date.parse(flag.last_changed) : 0;
    // "Terminée" : cycle fini récemment ET vraie consommation juste avant (évite le faux positif au redémarrage de HA)
    const done = !run && !cut && flag && Date.now() - since < c.done_hours * 3600000 &&
      this._pts.some(([t, v]) => v > 10 && t < since && t > since - 5400000);
    const card = $("ha-card");
    const lang = this._hass.locale?.language?.startsWith("fr") ? "fr" : "en", T = TEXT[lang];
    $(".name").textContent = c.name || TYPES[c.appliance][lang];
    card.classList.toggle("run", run);
    card.classList.toggle("halo", c.halo);
    card.classList.toggle("with-graph", c.graph);
    card.style.setProperty("--c", run ? "#008cff" : done ? "#2e9e5b" : "var(--disabled-text-color)");
    const hm = new Date(since).toLocaleTimeString(lang, { hour: "2-digit", minute: "2-digit" });
    const mins = Math.floor((Date.now() - since) / 60000);
    const dur = mins < 60 ? `${mins} min` : `${Math.floor(mins / 60)} h ${String(mins % 60).padStart(2, "0")}`;
    // Comme jro-room-card : nom en petit, valeur en grand, un badge à droite
    $(".state").textContent = !Number.isFinite(p) ? T.na : cut ? T.cut
      : run ? (flag ? dur : T.run) : done ? hm : T.off;
    const [b1, b2] = this.shadowRoot.querySelectorAll(".badges span");
    const badge = (el, icon, text) => {
      el.classList.toggle("hidden", !text);
      el.firstChild.setAttribute("icon", icon);
      el.lastChild.textContent = text;
    };
    badge(b1, done ? "mdi:check" : "mdi:flash", run && Number.isFinite(p) ? `${Math.round(p)} W` : done ? T.done : "");
    badge(b2, "mdi:clock-outline", run && flag ? hm : "");
  }

  async _history() {
    if (!this._hass) return;
    const id = this._c.power, end = Date.now(), start = end - this._c.graph_hours * 3600000;
    try {
      const res = await this._hass.callWS({ type: "history/history_during_period",
        start_time: new Date(start).toISOString(), end_time: new Date(end).toISOString(),
        entity_ids: [id], minimal_response: true, no_attributes: true, significant_changes_only: false });
      this._pts = (res[id] || []).map((i) => [i.lu * 1000, parseFloat(i.s)]).filter((x) => Number.isFinite(x[1]));
    } catch { return; }
    const max = Math.max(10, ...this._pts.map((x) => x[1]));
    let last = 0, j = 0;
    const line = Array.from({ length: 100 }, (_, i) => {
      const lim = start + ((end - start) * (i + 1)) / 100;
      let peak = null; // pic par tranche : garde les à-coups de l'essorage
      while (j < this._pts.length && this._pts[j][0] <= lim) { last = this._pts[j++][1]; peak = Math.max(peak ?? 0, last); }
      return `${i},${(26 - ((peak ?? last) / max) * 24).toFixed(1)}`;
    });
    this.shadowRoot.querySelector("polyline").setAttribute("points", line.join(" "));
    this._render();
  }
}
customElements.define("jro-appliance-card", JroApplianceCard);
(window.customCards ||= []).push({ type: "jro-appliance-card", name: "JRO Appliance Card", description: "Cycle d’un lave-linge, sèche-linge ou lave-vaisselle.", preview: true });
