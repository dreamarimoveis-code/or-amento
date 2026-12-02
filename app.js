/* Orça mais — orçamento de obra fácil, grátis e sem login */
(() => {
  "use strict";

  /* ================= Utilitários ================= */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const KEY = { prices: "orcamais.prices.v1", company: "orcamais.company.v1", history: "orcamais.history.v1", draft: "orcamais.draft.v1", counter: "orcamais.counter.v1", welcomed: "orcamais.welcomed.v1" };
  const uid = () => Math.random().toString(36).slice(2, 10);
  const num = (v) => { const n = parseFloat(String(v ?? "").replace(",", ".")); return isFinite(n) ? n : 0; };
  const r2 = (n) => Math.round(n * 100) / 100;
  const money = (v) => "R$ " + r2(v).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const fmtQty = (v) => num(v).toLocaleString("pt-BR", { maximumFractionDigits: 3 });
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const load = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch { return d; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { toast("Não foi possível salvar (sem espaço no aparelho)"); return false; } };
  const today = () => { const d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
  const brDate = (iso) => { if (!iso) return ""; const [y, m, d] = iso.split("-"); return `${d}/${m}/${y}`; };
  const TIER_NAME = { min: "Mais barato", med: "Normal", max: "Mais caro" };

  function toast(msg) {
    const t = $("#toast"); t.textContent = msg; t.classList.add("show");
    clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("show"), 2800);
  }

  /* ================= Estado ================= */
  const defaultPrices = () => PRECOS_PADRAO.map((p) => ({ id: uid(), ...p }));
  let prices = load(KEY.prices, null) || defaultPrices();
  let company = load(KEY.company, { name: "", doc: "", phone: "", email: "", addr: "", foot: "", logo: "" });
  let history = load(KEY.history, []);
  const nextNumber = () => String(load(KEY.counter, 0) + 1).padStart(4, "0");
  const blankQuote = () => ({
    id: uid(), num: nextNumber(), date: today(), validity: 15, prazo: "",
    client: { name: "", doc: "", phone: "", email: "" }, obra: { addr: "", desc: "" },
    items: [], bdi: 0, disc: 0, discType: "pct", entrada: 0, parcelas: 1,
    pagto: "PIX, dinheiro ou transferência", garantia: "", obs: "",
  });
  let quote = Object.assign(blankQuote(), load(KEY.draft, {}));
  quote.client = Object.assign({ name: "", doc: "", phone: "", email: "" }, quote.client);
  quote.obra = Object.assign({ addr: "", desc: "" }, quote.obra);
  let step = 1;

  const persistDraft = () => save(KEY.draft, quote);
  const persistPrices = () => save(KEY.prices, prices);
  const findPrice = (k) => prices.find((p) => p.k === k);

  /* ================= Cálculo ================= */
  function calc(q) {
    const sums = { mo: 0, mat: 0, out: 0 };
    q.items.forEach((it) => { sums[it.cat] = (sums[it.cat] || 0) + num(it.qty) * num(it.price); });
    const sub = sums.mo + sums.mat + sums.out;
    const bdi = sub * (num(q.bdi) / 100);
    const base = sub + bdi;
    let disc = q.discType === "pct" ? base * (num(q.disc) / 100) : num(q.disc);
    disc = Math.min(Math.max(disc, 0), base);
    const total = base - disc;
    const entrada = total * (Math.min(Math.max(num(q.entrada), 0), 100) / 100);
    const resto = total - entrada;
    const parc = Math.max(1, Math.round(num(q.parcelas)) || 1);
    return { sums, sub, bdi, disc, total, entrada, resto, parc, valorParcela: resto / parc };
  }

  /* Monta os itens de um serviço (mão de obra + material estimado com 10% de perda) */
  function planService(svc, qty, buyMat, tier) {
    const out = [];
    const lab = findPrice(svc.k);
    if (!lab) return out;
    out.push({ cat: "mo", nome: svc.nome + " (mão de obra)", un: lab.un, qty, price: lab[tier], ref: tier, min: lab.min, med: lab.med, max: lab.max, svc: svc.id });
    if (buyMat) {
      svc.mats.forEach((m) => {
        const p = findPrice(m.k); if (!p) return;
        const div = m.div || 1;
        let q = qty * m.per * 1.1;
        q = (m.un === "un" || p.un !== "m³") ? Math.ceil(q - 1e-9) : Math.ceil(q * 100 - 1e-9) / 100;
        if (q <= 0) q = 1;
        out.push({ cat: "mat", nome: p.nome, un: m.un || p.un, qty: q, price: r2(p[tier] / div), ref: tier, min: r2(p.min / div), med: r2(p.med / div), max: r2(p.max / div), svc: svc.id });
      });
    }
    return out;
  }

  function addItems(list) {
    list.forEach((n) => {
      const same = n.cat === "mat" && quote.items.find((i) => i.cat === "mat" && i.nome === n.nome && i.un === n.un && num(i.price) === num(n.price));
      if (same) same.qty = r2(num(same.qty) + num(n.qty));
      else quote.items.push({ id: uid(), ...n });
    });
    persistDraft(); renderItems(); renderServices(); renderTotals();
  }

  /* ================= Navegação ================= */
  function goView(v) {
    $$(".view").forEach((s) => s.classList.toggle("active", s.id === "view-" + v));
    $$(".mbtn[data-go]").forEach((b) => b.classList.toggle("active", b.dataset.go === v));
    $("#bottombar").classList.toggle("hide", v !== "novo");
    if (v === "historico") renderHistory();
    if (v === "precos") renderPrices();
    if (v === "empresa") fillCompany();
    window.scrollTo({ top: 0 });
  }
  document.addEventListener("click", (e) => {
    const g = e.target.closest("[data-go]");
    if (g) { e.preventDefault(); goView(g.dataset.go); }
  });

  function goStep(n) {
    if (n > 2 && !quote.items.length) {
      toast("👆 Escolha pelo menos 1 serviço para continuar");
      if (step !== 2) goStep(2);
      const g = $("#svc-grid"); g.classList.remove("shake"); void g.offsetWidth; g.classList.add("shake");
      g.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    stopSpeak();
    step = Math.min(4, Math.max(1, n));
    $$(".step").forEach((s) => s.classList.toggle("active", s.id === "step-" + step));
    $$("#stepper li").forEach((li, i) => { li.classList.toggle("cur", i + 1 === step); li.classList.toggle("done", i + 1 < step); });
    $("#btn-back").style.visibility = step === 1 ? "hidden" : "visible";
    $("#btn-next").textContent = step === 3 ? "Ver orçamento pronto →" : step === 4 ? "📄 Baixar PDF" : "Continuar →";
    if (step === 1) $("#company-banner").hidden = !!(company.name || company.phone);
    if (step === 3) syncStep3();
    if (step === 4) {
      renderPaper();
      if (quote.items.some((i) => num(i.price) <= 0)) toast("⚠️ Tem item com preço R$ 0,00");
    }
    renderTotals();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  $("#stepper").addEventListener("click", (e) => { const b = e.target.closest("[data-step]"); if (b) goStep(+b.dataset.step); });
  $("#btn-back").addEventListener("click", () => goStep(step - 1));
  $("#btn-next").addEventListener("click", () => { if (step === 4) generatePDF(quote); else goStep(step + 1); });

  /* ================= Campos ligados ao orçamento ================= */
  const bind = [
    ["#q-num", "num"], ["#q-date", "date"], ["#q-validity", "validity"], ["#q-prazo", "prazo"],
    ["#c-name", "client.name"], ["#c-doc", "client.doc"], ["#c-phone", "client.phone"], ["#c-email", "client.email"],
    ["#o-addr", "obra.addr"], ["#o-desc", "obra.desc"],
    ["#q-bdi", "bdi"], ["#q-disc", "disc"], ["#q-disc-type", "discType"], ["#q-entrada", "entrada"], ["#q-parcelas", "parcelas"],
    ["#q-pagto", "pagto"], ["#q-garantia", "garantia"], ["#q-obs", "obs"],
  ];
  const getPath = (o, p) => p.split(".").reduce((a, k) => a[k], o);
  const setPath = (o, p, v) => { const ks = p.split("."); const last = ks.pop(); ks.reduce((a, k) => a[k], o)[last] = v; };
  function fillForm() { bind.forEach(([s, p]) => ($(s).value = getPath(quote, p) ?? "")); renderItems(); renderServices(); renderTotals(); renderObsChips(); }
  bind.forEach(([s, p]) => $(s).addEventListener("input", (e) => {
    setPath(quote, p, e.target.value); persistDraft(); renderTotals();
    if (["#q-entrada", "#q-parcelas"].includes(s)) markPresets();
    if (["#q-obs"].includes(s)) renderObsChips();
    if (["#q-prazo", "#q-garantia"].includes(s)) markChips();
  }));

  function renderTotals() { $("#bb-total").textContent = money(calc(quote).total); }

  /* ================= Passo 2: serviços ================= */
  function renderServices() {
    $("#svc-grid").innerHTML = SERVICOS.map((s) => {
      const n = quote.items.filter((i) => i.svc === s.id && i.cat === "mo").length;
      return `<button type="button" class="svc" data-svc="${s.id}">${n ? `<span class="badge">✔ ${n > 1 ? n + "x" : ""}</span>` : ""}<span class="ic">${s.icone}</span><b>${esc(s.nome)}</b><small>${esc(s.dica)}</small></button>`;
    }).join("");
  }
  $("#svc-grid").addEventListener("click", (e) => { const b = e.target.closest("[data-svc]"); if (b) openService(b.dataset.svc); });

  function openService(id) {
    const svc = SERVICOS.find((s) => s.id === id); if (!svc) return;
    const dlg = $("#dlg-service");
    const st = { qty: "", buy: true, tier: "med", calc: false, w: "", h: "" };
    const isDia = svc.un === "dia";
    const hasMats = svc.mats.length > 0;

    function previewHtml() {
      const qty = num(st.qty);
      if (qty <= 0) return `<div class="preview">Escreva ${isDia ? "quantos dias" : "quantos m²"} acima para ver o valor.</div>`;
      const items = planService(svc, qty, st.buy && hasMats, st.tier);
      const labT = items.filter((i) => i.cat === "mo").reduce((a, i) => a + i.qty * i.price, 0);
      const matT = items.filter((i) => i.cat === "mat").reduce((a, i) => a + i.qty * i.price, 0);
      let h = `<div class="preview"><div class="sec">👷 Seu trabalho</div>`;
      items.filter((i) => i.cat === "mo").forEach((i) => (h += `<div class="pl"><span>${fmtQty(i.qty)} ${esc(i.un)} × ${money(i.price)}</span><b>${money(i.qty * i.price)}</b></div>`));
      if (matT > 0) {
        h += `<div class="sec">🧱 Material que precisa comprar</div>`;
        items.filter((i) => i.cat === "mat").forEach((i) => (h += `<div class="pl"><span>${fmtQty(i.qty)} ${esc(i.un)} de ${esc(i.nome.split(" (")[0])}</span><b>${money(i.qty * i.price)}</b></div>`));
      }
      return h + `<div class="pl t"><span>Total</span><span>${money(labT + matT)}</span></div></div>`;
    }

    function draw() {
      dlg.innerHTML = `
        <form method="dialog" class="dlg-head"><h3>${svc.icone} ${esc(svc.nome)}</h3><button class="x" aria-label="Fechar">✕</button></form>
        <div class="dlg-body">
          <div class="q-block"><span class="qt">${isDia ? "1. Quantos dias de trabalho?" : "1. Quantos m² (metros quadrados)?"}</span>
            <div class="bigqty"><button type="button" data-q="-1" aria-label="Menos">−</button>
              <input type="number" id="sv-qty" inputmode="decimal" min="0" step="any" value="${esc(st.qty)}" placeholder="0">
              <button type="button" data-q="1" aria-label="Mais">+</button><span class="un">${esc(svc.un)}</span></div>
            ${isDia ? "" : `<button type="button" class="chip" id="sv-calc-toggle" style="margin-top:10px">📏 Não sei os m² — calcular</button>
            <div class="calc-box" id="sv-calc" ${st.calc ? "" : "hidden"}>
              <small>Meça e escreva em metros. Ex.: parede de 5 m de largura e 2,5 m de altura.</small>
              <div class="fields two" style="margin-top:8px">
                <label class="f"><span>Largura (m)</span><input type="number" id="sv-w" inputmode="decimal" step="any" value="${esc(st.w)}"></label>
                <label class="f"><span>Altura / comprimento (m)</span><input type="number" id="sv-h" inputmode="decimal" step="any" value="${esc(st.h)}"></label>
              </div>
              <div class="calc-res" id="sv-res"></div>
              <button type="button" class="btn dark sm" id="sv-use" style="margin-top:8px">Usar este valor</button>
            </div>`}
          </div>
          ${hasMats ? `<div class="q-block"><span class="qt">2. Quem vai comprar o material?</span>
            <div class="opt-grid two"><button type="button" class="opt ${st.buy ? "on" : ""}" data-buy="1"><b>Eu compro</b><small>Entra no orçamento</small></button>
            <button type="button" class="opt ${st.buy ? "" : "on"}" data-buy="0"><b>O cliente compra</b><small>Só cobro meu trabalho</small></button></div></div>` : ""}
          <div class="q-block"><span class="qt">${hasMats ? "3" : "2"}. Qual preço usar?</span>
            <div class="chips">${["min", "med", "max"].map((t) => `<button type="button" class="chip ${st.tier === t ? "on" : ""}" data-tier="${t}">${TIER_NAME[t]}</button>`).join("")}</div>
            <small>“Normal” é o preço médio. Você pode mudar depois.</small></div>
          <div id="sv-prev">${previewHtml()}</div>
          <div class="dlg-foot"><button type="button" class="btn primary mega" id="sv-add" ${num(st.qty) > 0 ? "" : "disabled"}>✔ Adicionar ao orçamento</button>
            <button type="button" class="btn ghost" id="sv-cancel">Cancelar</button></div>
        </div>`;
      updateCalcRes();
    }
    function updateCalcRes() {
      const r = $("#sv-res"); if (!r) return;
      const a = num(st.w) * num(st.h);
      r.textContent = a > 0 ? `${fmtQty(st.w)} × ${fmtQty(st.h)} = ${fmtQty(r2(a))} m²` : "";
      const u = $("#sv-use"); if (u) u.disabled = !(a > 0);
    }
    function refresh() {
      $("#sv-prev").innerHTML = previewHtml();
      $("#sv-add").disabled = !(num(st.qty) > 0);
    }

    dlg.onclick = (e) => {
      const t = e.target;
      const q = t.closest("[data-q]");
      if (q) { st.qty = String(Math.max(0, num(st.qty) + +q.dataset.q)); $("#sv-qty").value = st.qty; refresh(); return; }
      if (t.closest("#sv-calc-toggle")) { st.calc = !st.calc; $("#sv-calc").hidden = !st.calc; return; }
      if (t.closest("#sv-use")) { st.qty = String(r2(num(st.w) * num(st.h))); $("#sv-qty").value = st.qty; st.calc = false; $("#sv-calc").hidden = true; refresh(); toast("Metragem colocada: " + fmtQty(st.qty) + " m²"); return; }
      const b = t.closest("[data-buy]");
      if (b) { st.buy = b.dataset.buy === "1"; $$("[data-buy]", dlg).forEach((x) => x.classList.toggle("on", (x.dataset.buy === "1") === st.buy)); refresh(); return; }
      const tr = t.closest("[data-tier]");
      if (tr) { st.tier = tr.dataset.tier; $$("[data-tier]", dlg).forEach((x) => x.classList.toggle("on", x.dataset.tier === st.tier)); refresh(); return; }
      if (t.closest("#sv-cancel")) { dlg.close(); return; }
      if (t.closest("#sv-add")) {
        const list = planService(svc, num(st.qty), st.buy && hasMats, st.tier);
        if (!list.length) { toast("Esse serviço não está na tabela de preços."); return; }
        addItems(list); dlg.close(); toast("✔ Adicionado: " + svc.nome);
        $("#items-box").scrollIntoView({ behavior: "smooth", block: "start" });
      }
    };
    dlg.oninput = (e) => {
      if (e.target.id === "sv-qty") { st.qty = e.target.value; refresh(); }
      if (e.target.id === "sv-w") { st.w = e.target.value; updateCalcRes(); }
      if (e.target.id === "sv-h") { st.h = e.target.value; updateCalcRes(); }
    };
    draw(); dlg.showModal();
  }

  /* ----- Lista completa ----- */
  const pkSearch = $("#pk-search");
  function renderPicker() {
    const q = pkSearch.value.trim().toLowerCase();
    let html = "", any = false;
    Object.keys(CATEGORIAS).forEach((cat) => {
      const list = prices.filter((p) => p.cat === cat && (!q || p.nome.toLowerCase().includes(q)));
      if (!list.length) return; any = true;
      html += `<div class="pk-group">${CATEGORIAS[cat]}</div>` + list.map((p) => `<div class="pk-item" data-pid="${p.id}"><span><b>${esc(p.nome)}</b></span><span class="pr">${money(p.med)} / ${esc(p.un)}</span></div>`).join("");
    });
    $("#pk-list").innerHTML = any ? html : `<div class="empty"><b>Nada encontrado</b>Use “Item que não está na lista”.</div>`;
  }
  $("#btn-catalog").addEventListener("click", () => { pkSearch.value = ""; renderPicker(); $("#dlg-catalog").showModal(); });
  pkSearch.addEventListener("input", renderPicker);
  $("#pk-list").addEventListener("click", (e) => {
    const el = e.target.closest(".pk-item"); if (!el) return;
    const p = prices.find((x) => x.id === el.dataset.pid); if (!p) return;
    addItems([{ cat: p.cat, nome: p.nome, un: p.un, qty: 1, price: p.med, ref: "med", min: p.min, med: p.med, max: p.max }]);
    $("#dlg-catalog").close(); toast("✔ Adicionado: " + p.nome); $("#items-box").scrollIntoView({ behavior: "smooth" });
  });

  /* ----- Item personalizado ----- */
  let cuCat = "mo";
  $("#btn-custom").addEventListener("click", () => {
    $("#cu-nome").value = ""; $("#cu-qty").value = "1"; $("#cu-un").value = "un"; $("#cu-price").value = ""; cuCat = "mo";
    $$("#dlg-custom [data-cat]").forEach((b) => b.classList.toggle("on", b.dataset.cat === "mo"));
    $("#dlg-custom").showModal(); $("#cu-nome").focus();
  });
  $("#dlg-custom").addEventListener("click", (e) => {
    const c = e.target.closest("[data-cat]");
    if (c) { cuCat = c.dataset.cat; $$("#dlg-custom [data-cat]").forEach((b) => b.classList.toggle("on", b === c)); }
  });
  $("#cu-add").addEventListener("click", () => {
    const nome = $("#cu-nome").value.trim();
    if (!nome) { toast("Escreva o nome do item"); $("#cu-nome").focus(); return; }
    addItems([{ cat: cuCat, nome, un: $("#cu-un").value.trim() || "un", qty: num($("#cu-qty").value) || 1, price: num($("#cu-price").value), ref: "custom" }]);
    $("#dlg-custom").close(); toast("✔ Item adicionado");
  });

  /* ----- Lista de itens ----- */
  function renderItems() {
    const n = quote.items.length;
    $("#items-count").textContent = n ? `${n} ${n === 1 ? "item" : "itens"}` : "";
    const box = $("#items-box");
    if (!n) { box.innerHTML = `<div class="empty"><b>Ainda não tem nenhum item</b>Toque num serviço lá em cima 👆</div>`; return; }
    const c = calc(quote);
    let html = "";
    Object.keys(CATEGORIAS).forEach((cat) => {
      const list = quote.items.filter((i) => i.cat === cat); if (!list.length) return;
      html += `<div class="grp-title"><span>${CATEGORIAS[cat]}</span><span>${money(c.sums[cat])}</span></div>`;
      list.forEach((it) => {
        html += `<div class="it" data-id="${it.id}">
          <div class="it-name"><input type="text" data-f="nome" value="${esc(it.nome)}" aria-label="Nome do item" placeholder="Nome do item"></div>
          <button class="icon-btn it-del" data-del title="Tirar este item" aria-label="Tirar este item">🗑️</button>
          <div class="row2">
            <div><span class="lbl">Quantidade</span><div class="qty"><button type="button" data-q="-1" aria-label="Menos">−</button><input type="number" data-f="qty" inputmode="decimal" min="0" step="any" value="${esc(it.qty)}"><button type="button" data-q="1" aria-label="Mais">+</button><span class="un">${esc(it.un)}</span></div></div>
            <div class="price"><span class="lbl">Preço de cada (R$)</span><input type="number" data-f="price" inputmode="decimal" min="0" step="0.01" value="${esc(it.price)}"></div>
            ${it.min != null ? `<div><span class="lbl">Preço</span><div class="tiers">${["min", "med", "max"].map((t) => `<button type="button" data-tier="${t}" class="${it.ref === t ? "on" : ""}">${TIER_NAME[t]}</button>`).join("")}</div></div>` : ""}
            <div class="it-total"><span class="lbl">Total</span><b data-tot>${money(num(it.qty) * num(it.price))}</b></div>
          </div></div>`;
      });
    });
    html += `<div class="tot-line"><span>Total dos itens</span><b id="items-sum">${money(c.sub)}</b></div>`;
    box.innerHTML = html;
  }
  const itemOf = (el) => { const r = el.closest(".it"); return r ? quote.items.find((i) => i.id === r.dataset.id) : null; };
  $("#items-box").addEventListener("input", (e) => {
    const it = itemOf(e.target); if (!it) return; const f = e.target.dataset.f; if (!f) return;
    it[f] = e.target.value;
    if (f === "price" && it.min != null) {
      it.ref = ["min", "med", "max"].find((k) => num(it[k]) === num(it.price)) || "custom";
      $$("[data-tier]", e.target.closest(".it")).forEach((b) => b.classList.toggle("on", b.dataset.tier === it.ref));
    }
    e.target.closest(".it").querySelector("[data-tot]").textContent = money(num(it.qty) * num(it.price));
    persistDraft(); renderTotals(); refreshSums();
  });
  function refreshSums() {
    const c = calc(quote); const s = $("#items-sum"); if (s) s.textContent = money(c.sub);
    $$("#items-box .grp-title").forEach((g, i) => { const cat = Object.keys(CATEGORIAS).filter((k) => quote.items.some((x) => x.cat === k))[i]; if (cat) g.lastElementChild.textContent = money(c.sums[cat]); });
  }
  $("#items-box").addEventListener("click", (e) => {
    const it = itemOf(e.target); if (!it) return;
    const q = e.target.closest("[data-q]"), t = e.target.closest("[data-tier]");
    if (e.target.closest("[data-del]")) {
      if (!confirm(`Tirar "${it.nome || "este item"}" do orçamento?`)) return;
      quote.items = quote.items.filter((i) => i !== it);
    } else if (q) {
      const step = it.un === "m³" ? 0.5 : 1;
      it.qty = String(Math.max(0, r2(num(it.qty) + step * +q.dataset.q)));
    } else if (t) { it.ref = t.dataset.tier; it.price = it[it.ref]; }
    else return;
    persistDraft(); renderItems(); renderServices(); renderTotals();
  });

  /* ================= Passo 3 ================= */
  const PRESETS = [[0, 1], [50, 1], [30, 3]];
  function markPresets() {
    const e = num(quote.entrada), p = Math.round(num(quote.parcelas)) || 1;
    const idx = PRESETS.findIndex(([a, b]) => a === e && b === p);
    $$("#pay-presets .opt").forEach((b, i) => b.classList.toggle("on", idx === -1 ? i === 3 : i === idx));
  }
  $("#pay-presets").addEventListener("click", (e) => {
    const b = e.target.closest(".opt"); if (!b) return;
    if (b.dataset.e === "custom") { $("#q-entrada").focus(); return; }
    quote.entrada = +b.dataset.e; quote.parcelas = +b.dataset.p;
    $("#q-entrada").value = quote.entrada; $("#q-parcelas").value = quote.parcelas;
    persistDraft(); markPresets();
  });
  function markChips() {
    $$(".chips[data-target]").forEach((g) => { const v = $("#" + g.dataset.target).value.trim().toLowerCase(); $$(".chip", g).forEach((c) => c.classList.toggle("on", c.textContent.toLowerCase() === v)); });
  }
  $$(".chips[data-target]").forEach((g) => g.addEventListener("click", (e) => {
    const c = e.target.closest(".chip"); if (!c) return;
    const inp = $("#" + g.dataset.target); inp.value = c.textContent; inp.dispatchEvent(new Event("input", { bubbles: true }));
  }));
  function renderObsChips() {
    const cur = quote.obs || "";
    $("#obs-chips").innerHTML = FRASES_OBS.map((f) => `<button type="button" class="chip ${cur.includes(f) ? "on" : ""}">${esc(f)}</button>`).join("");
  }
  $("#obs-chips").addEventListener("click", (e) => {
    const c = e.target.closest(".chip"); if (!c) return;
    const f = c.textContent; let lines = (quote.obs || "").split(/\r?\n/).filter(Boolean);
    lines = lines.includes(f) ? lines.filter((l) => l !== f) : [...lines, f];
    quote.obs = lines.join("\n"); $("#q-obs").value = quote.obs; persistDraft(); renderObsChips();
  });
  function syncStep3() { $("#q-entrada").value = quote.entrada; $("#q-parcelas").value = quote.parcelas; markPresets(); markChips(); renderObsChips(); }

  /* ================= Passo 4 ================= */
  function validUntil(q) { const v = num(q.validity); if (!v) return ""; const d = new Date(q.date + "T12:00:00"); d.setDate(d.getDate() + v); return brDate(d.toISOString().slice(0, 10)); }
  function renderPaper() {
    const q = quote, c = calc(q);
    let rows = "", n = 0;
    Object.keys(CATEGORIAS).forEach((cat) => {
      const list = q.items.filter((i) => i.cat === cat); if (!list.length) return;
      rows += `<tr class="g"><td colspan="4">${CATEGORIAS[cat]}</td></tr>`;
      list.forEach((i) => { n++; rows += `<tr><td>${esc(i.nome || "—")}</td><td class="r">${fmtQty(i.qty)} ${esc(i.un)}</td><td class="r">${money(num(i.price))}</td><td class="r"><b>${money(num(i.qty) * num(i.price))}</b></td></tr>`; });
    });
    const pay = [];
    if (c.entrada > 0) pay.push(`Entrada de ${money(c.entrada)} (${fmtQty(q.entrada)}%)`);
    if (c.resto > 0) pay.push(c.parc > 1 ? `Restante em ${c.parc}x de ${money(c.valorParcela)}` : `${c.entrada > 0 ? "Restante" : "Pagamento"}: ${money(c.resto)} ${c.entrada > 0 ? "no fim da obra" : "à vista"}`);
    $("#paper").innerHTML = `
      <div class="ph"><div><b>${esc(company.name || "Seu nome / empresa")}</b><small>${esc([company.phone, company.email].filter(Boolean).join(" · "))}</small></div>
        <div class="r"><b>ORÇAMENTO Nº ${esc(q.num)}</b><small>${brDate(q.date)}${validUntil(q) ? " · válido até " + validUntil(q) : ""}</small></div></div>
      <div class="pb">
        <div class="two"><div><span class="k">Cliente</span><div><b>${esc(q.client.name || "—")}</b></div><div>${esc(q.client.phone)}</div></div>
          <div><span class="k">Local da obra</span><div>${esc(q.obra.addr || "—")}</div></div></div>
        ${q.obra.desc ? `<p>${esc(q.obra.desc)}</p>` : ""}
        <div class="table-wrap"><table><thead><tr><th>Descrição</th><th class="r">Qtd.</th><th class="r">Unitário</th><th class="r">Total</th></tr></thead><tbody>${rows}</tbody></table></div>
        ${c.bdi ? `<div class="sline"><span>Subtotal</span><b>${money(c.sub)}</b></div><div class="sline"><span>Lucro e despesas (${fmtQty(q.bdi)}%)</span><b>${money(c.bdi)}</b></div>` : ""}
        ${c.disc ? `<div class="sline"><span>Desconto</span><b>- ${money(c.disc)}</b></div>` : ""}
        <div class="totb"><span>TOTAL</span><b>${money(c.total)}</b></div>
        ${pay.length ? `<div class="note"><b>Pagamento:</b> ${pay.map(esc).join(" · ")}${q.pagto ? "<br>Aceito: " + esc(q.pagto) : ""}</div>` : ""}
        ${q.prazo || q.garantia ? `<div class="note">${q.prazo ? "<b>Prazo:</b> " + esc(q.prazo) : ""}${q.prazo && q.garantia ? " · " : ""}${q.garantia ? "<b>Garantia:</b> " + esc(q.garantia) : ""}</div>` : ""}
        ${q.obs ? `<div class="note">${esc(q.obs).replace(/\n/g, "<br>")}</div>` : ""}
      </div>`;
  }

  function whatsappText(q) {
    const c = calc(q); const L = [];
    L.push(`*ORÇAMENTO Nº ${q.num}*${company.name ? " — " + company.name : ""}`);
    if (q.client.name) L.push(`Cliente: ${q.client.name}`);
    if (q.obra.addr) L.push(`Obra: ${q.obra.addr}`);
    L.push("");
    q.items.forEach((i) => L.push(`• ${i.nome} — ${fmtQty(i.qty)} ${i.un} × ${money(num(i.price))} = ${money(num(i.qty) * num(i.price))}`));
    L.push("");
    if (c.bdi) L.push(`Lucro e despesas: ${money(c.bdi)}`);
    if (c.disc) L.push(`Desconto: - ${money(c.disc)}`);
    L.push(`*TOTAL: ${money(c.total)}*`);
    if (c.entrada > 0) L.push(`Entrada: ${money(c.entrada)}`);
    if (c.resto > 0 && c.parc > 1) L.push(`Restante: ${c.parc}x de ${money(c.valorParcela)}`);
    if (q.prazo) L.push(`Prazo: ${q.prazo}`);
    if (q.garantia) L.push(`Garantia: ${q.garantia}`);
    if (validUntil(q)) L.push(`Válido até ${validUntil(q)}`);
    if (company.phone) L.push("", `${company.name || ""} ${company.phone}`.trim());
    return L.join("\n");
  }
  $("#btn-wa").addEventListener("click", () => {
    let d = (quote.client.phone || "").replace(/\D/g, "");
    if (d.length >= 10 && d.length <= 11) d = "55" + d;
    const url = (d.length >= 12 ? `https://wa.me/${d}` : "https://wa.me/") + "?text=" + encodeURIComponent(whatsappText(quote));
    saveToHistory(true); window.open(url, "_blank", "noopener");
  });
  $("#btn-pdf").addEventListener("click", () => generatePDF(quote));

  function saveToHistory(silent) {
    const copy = JSON.parse(JSON.stringify(quote)); copy.savedAt = Date.now(); copy.total = calc(quote).total;
    const i = history.findIndex((h) => h.id === copy.id);
    if (i >= 0) history[i] = copy; else history.unshift(copy);
    save(KEY.history, history);
    const used = parseInt(quote.num, 10); if (isFinite(used) && used > load(KEY.counter, 0)) save(KEY.counter, used);
    if (!silent) toast("✔ Salvo em “Meus orçamentos”");
  }
  $("#btn-save").addEventListener("click", () => saveToHistory());
  function newQuote() {
    if (quote.items.length) saveToHistory(true);
    quote = blankQuote(); persistDraft(); fillForm(); goView("novo"); goStep(1);
  }
  $("#btn-new").addEventListener("click", () => { if (!quote.items.length || confirm("Fazer outro orçamento? Este fica salvo em “Meus orçamentos”.")) newQuote(); });

  /* ================= Meus orçamentos ================= */
  function renderHistory() {
    const box = $("#h-list");
    if (!history.length) { box.innerHTML = `<div class="empty"><b>Nenhum orçamento salvo ainda</b>Quando você fizer um, ele aparece aqui.</div>`; return; }
    box.innerHTML = history.map((h) => `<div class="h-item" data-id="${h.id}">
      <span class="num">Nº ${esc(h.num)}</span>
      <div class="info"><b>${esc(h.client?.name || "Cliente sem nome")}</b><small>${brDate(h.date)} · ${h.items.length} itens${h.obra?.addr ? " · " + esc(h.obra.addr) : ""}</small></div>
      <span class="val">${money(h.total || 0)}</span>
      <div class="acts"><button class="btn sm primary" data-act="open" type="button">Abrir</button><button class="btn sm ghost" data-act="pdf" type="button">📄 PDF</button>
      <button class="btn sm ghost" data-act="dup" type="button">Copiar</button><button class="btn sm danger" data-act="del" type="button">Apagar</button></div></div>`).join("");
  }
  $("#h-list").addEventListener("click", (e) => {
    const b = e.target.closest("[data-act]"); if (!b) return;
    const id = b.closest(".h-item").dataset.id; const h = history.find((x) => x.id === id); if (!h) return;
    const act = b.dataset.act;
    if (act === "open") { quote = JSON.parse(JSON.stringify(h)); delete quote.savedAt; delete quote.total; persistDraft(); fillForm(); goView("novo"); goStep(4); }
    else if (act === "pdf") generatePDF(h);
    else if (act === "dup") {
      const c = JSON.parse(JSON.stringify(h)); c.id = uid(); c.num = nextNumber(); c.date = today(); c.items.forEach((i) => (i.id = uid()));
      c.savedAt = Date.now(); c.total = calc(c).total; history.unshift(c); save(KEY.history, history);
      const used = parseInt(c.num, 10); if (isFinite(used)) save(KEY.counter, used); renderHistory(); toast("✔ Cópia criada");
    } else if (act === "del") { if (!confirm("Apagar este orçamento? Não dá para desfazer.")) return; history = history.filter((x) => x.id !== id); save(KEY.history, history); renderHistory(); }
  });
  $("#h-export").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify({ history, prices, company }, null, 2)], { type: "application/json" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "copia-orca-mais.json"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });
  $("#h-import").addEventListener("click", () => $("#h-file").click());
  $("#h-file").addEventListener("change", async (e) => {
    const f = e.target.files[0]; if (!f) return;
    try {
      const d = JSON.parse(await f.text());
      if (Array.isArray(d.history)) { history = d.history; save(KEY.history, history); }
      if (Array.isArray(d.prices)) { prices = d.prices; persistPrices(); }
      if (d.company) { company = d.company; save(KEY.company, company); }
      renderHistory(); toast("✔ Cópia recuperada");
    } catch { toast("Esse arquivo não é válido"); }
    e.target.value = "";
  });

  /* ================= Preços ================= */
  let prCat = "", prQ = "";
  function renderPrices() {
    const list = prices.filter((p) => (!prCat || p.cat === prCat) && (!prQ || p.nome.toLowerCase().includes(prQ)));
    $("#pr-count").textContent = `Mostrando ${list.length} de ${prices.length} itens.`;
    $("#pr-body").innerHTML = list.length ? list.map((p) => `<tr data-id="${p.id}">
      <td><select data-f="cat" style="width:150px">${Object.entries(CATEGORIAS).map(([k, v]) => `<option value="${k}"${p.cat === k ? " selected" : ""}>${v}</option>`).join("")}</select></td>
      <td><input type="text" data-f="nome" value="${esc(p.nome)}" style="min-width:230px"></td>
      <td><input type="text" data-f="un" value="${esc(p.un)}" class="w-un"></td>
      <td><input type="number" data-f="min" step="0.01" min="0" value="${p.min}" class="w-pr"></td>
      <td><input type="number" data-f="med" step="0.01" min="0" value="${p.med}" class="w-pr" style="font-weight:800"></td>
      <td><input type="number" data-f="max" step="0.01" min="0" value="${p.max}" class="w-pr"></td>
      <td><button class="icon-btn" data-del title="Apagar" type="button">🗑️</button></td></tr>`).join("")
      : `<tr><td colspan="7"><div class="empty"><b>Nada encontrado</b></div></td></tr>`;
  }
  $("#pr-body").addEventListener("input", (e) => {
    const tr = e.target.closest("tr[data-id]"); const p = prices.find((x) => x.id === tr?.dataset.id); if (!p) return;
    const f = e.target.dataset.f; p[f] = ["min", "med", "max"].includes(f) ? num(e.target.value) : e.target.value; persistPrices();
  });
  $("#pr-body").addEventListener("click", (e) => {
    if (!e.target.closest("[data-del]")) return;
    const id = e.target.closest("tr").dataset.id; if (!confirm("Apagar este item da tabela de preços?")) return;
    prices = prices.filter((p) => p.id !== id); persistPrices(); renderPrices();
  });
  $("#pr-search").addEventListener("input", (e) => { prQ = e.target.value.trim().toLowerCase(); renderPrices(); });
  $("#pr-chips").addEventListener("click", (e) => {
    const b = e.target.closest(".chip"); if (!b) return; prCat = b.dataset.cat; $$("#pr-chips .chip").forEach((c) => c.classList.toggle("active", c === b)); renderPrices();
  });
  $("#pr-add").addEventListener("click", () => {
    prices.unshift({ id: uid(), cat: prCat || "mo", nome: "Novo item", un: "un", min: 0, med: 0, max: 0 }); persistPrices(); prQ = ""; $("#pr-search").value = ""; renderPrices(); $('#pr-body [data-f="nome"]')?.select();
  });
  $("#pr-reset").addEventListener("click", () => { if (!confirm("Voltar aos preços do aplicativo? O que você mudou será perdido.")) return; prices = defaultPrices(); persistPrices(); renderPrices(); toast("✔ Preços restaurados"); });

  /* ================= Meus dados ================= */
  const cbind = [["#e-name", "name"], ["#e-doc", "doc"], ["#e-phone", "phone"], ["#e-email", "email"], ["#e-addr", "addr"], ["#e-foot", "foot"]];
  function fillCompany() { cbind.forEach(([s, k]) => ($(s).value = company[k] || "")); $("#logo-prev").innerHTML = company.logo ? `<img src="${company.logo}" alt="Logo">` : "Sem logo"; }
  cbind.forEach(([s, k]) => $(s).addEventListener("input", (e) => { company[k] = e.target.value; save(KEY.company, company); }));
  $("#e-logo").addEventListener("change", (e) => {
    const f = e.target.files[0]; if (!f) return;
    const img = new Image(), url = URL.createObjectURL(f);
    img.onload = () => {
      const r = Math.min(1, 400 / Math.max(img.width, img.height));
      const cv = document.createElement("canvas"); cv.width = Math.round(img.width * r); cv.height = Math.round(img.height * r);
      cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height);
      company.logo = cv.toDataURL("image/png"); save(KEY.company, company); fillCompany(); URL.revokeObjectURL(url); toast("✔ Logo salva");
    };
    img.onerror = () => toast("Não consegui abrir essa imagem");
    img.src = url; e.target.value = "";
  });
  $("#e-logo-rm").addEventListener("click", () => { company.logo = ""; save(KEY.company, company); fillCompany(); });

  /* ================= Ouvir instruções (voz) ================= */
  const canSpeak = "speechSynthesis" in window;
  function stopSpeak() { if (canSpeak) speechSynthesis.cancel(); $$(".speak").forEach((b) => { b.classList.remove("on"); b.textContent = "🔊 Ouvir"; }); }
  function speak(btn) {
    if (btn.classList.contains("on")) { stopSpeak(); return; }
    stopSpeak();
    const u = new SpeechSynthesisUtterance(btn.closest(".step").dataset.speak); u.lang = "pt-BR"; u.rate = 0.92;
    const v = speechSynthesis.getVoices().find((x) => /pt[-_]BR/i.test(x.lang)) || speechSynthesis.getVoices().find((x) => /^pt/i.test(x.lang)); if (v) u.voice = v;
    u.onend = u.onerror = stopSpeak; btn.classList.add("on"); btn.textContent = "⏹ Parar"; speechSynthesis.speak(u);
  }
  if (!canSpeak) $$(".speak").forEach((b) => (b.hidden = true));
  $$("[data-speak-btn]").forEach((b) => b.addEventListener("click", () => speak(b)));

  /* ================= Dicas (?) ================= */
  const pop = $("#tip-pop");
  document.addEventListener("click", (e) => {
    const q = e.target.closest(".qm");
    if (!q) { pop.hidden = true; return; }
    e.preventDefault(); pop.textContent = q.dataset.tip; pop.hidden = false;
    const r = q.getBoundingClientRect();
    pop.style.left = Math.max(10, Math.min(innerWidth - pop.offsetWidth - 10, r.left - 20)) + "px";
    pop.style.top = (r.bottom + 8 + pop.offsetHeight > innerHeight ? r.top - pop.offsetHeight - 8 : r.bottom + 8) + "px";
  });

  /* ================= Boas-vindas e exemplo ================= */
  $("#btn-help").addEventListener("click", () => $("#dlg-welcome").showModal());
  $("#w-start").addEventListener("click", () => { save(KEY.welcomed, 1); $("#dlg-welcome").close(); goView("novo"); });
  $("#w-example").addEventListener("click", () => {
    save(KEY.welcomed, 1);
    quote = blankQuote();
    Object.assign(quote.client, { name: "Maria da Silva", phone: "(11) 91234-5678" });
    quote.obra.addr = "Rua das Flores, 120 — Jardim Primavera"; quote.obra.desc = "Levantar a parede da área de serviço, rebocar e assentar o piso.";
    const get = (id) => SERVICOS.find((s) => s.id === id);
    [["alv", 20], ["reboco", 40], ["piso", 25]].forEach(([id, q]) => quote.items.push(...planService(get(id), q, true, "med").map((i) => ({ id: uid(), ...i }))));
    quote.entrada = 50; quote.parcelas = 1; quote.prazo = "15 dias"; quote.garantia = "90 dias"; quote.bdi = 10;
    quote.obs = FRASES_OBS[1];
    persistDraft(); fillForm(); $("#dlg-welcome").close(); goView("novo"); goStep(4); toast("Este é um exemplo. Toque em “Fazer outro orçamento” para começar o seu.");
  });

  /* ================= PDF ================= */
  const YEL = [255, 196, 0], BLK = [17, 17, 17], G7 = [58, 58, 58], G5 = [107, 107, 107], G1 = [244, 244, 244];

  function generatePDF(q = quote) {
    if (!window.jspdf) { toast("O PDF precisa de internet para a 1ª vez. Conecte e tente de novo."); return; }
    if (!q.items.length) { toast("Escolha pelo menos 1 serviço primeiro"); return; }
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ unit: "mm", format: "a4" });
    const W = 210, H = 297, M = 14, CW = W - M * 2;
    const c = calc(q);

    doc.setFillColor(...BLK); doc.rect(0, 0, W, 36, "F");
    doc.setFillColor(...YEL); doc.rect(0, 36, W, 3, "F");
    doc.setFillColor(...BLK);
    for (let x = -4; x < W; x += 9) { doc.triangle(x, 39, x + 4.5, 39, x, 36, "F"); doc.triangle(x + 4.5, 36, x + 9, 36, x + 4.5, 39, "F"); }

    let tx = M;
    if (company.logo) {
      try {
        const pr = doc.getImageProperties(company.logo); let h = 24, w = (pr.width / pr.height) * h;
        if (w > 36) { w = 36; h = (pr.height / pr.width) * w; }
        doc.setFillColor(255, 255, 255); doc.roundedRect(M, 6, w + 4, h + 4, 2, 2, "F");
        doc.addImage(company.logo, "PNG", M + 2, 8, w, h); tx = M + w + 10;
      } catch (e) { /* logo inválida: ignora */ }
    }
    doc.setTextColor(255, 255, 255); doc.setFont("helvetica", "bold"); doc.setFontSize(15);
    const nameLines = doc.splitTextToSize(company.name || "Seu nome / empresa", 88); doc.text(nameLines.slice(0, 2), tx, 14);
    doc.setFont("helvetica", "normal"); doc.setFontSize(8.5); doc.setTextColor(200, 200, 200);
    const info = [company.doc && "CPF/CNPJ: " + company.doc, [company.phone, company.email].filter(Boolean).join("  |  "), company.addr].filter(Boolean);
    let iy = 14 + (Math.min(nameLines.length, 2) - 1) * 6 + 6;
    info.forEach((l) => { doc.text(doc.splitTextToSize(l, 92)[0], tx, iy); iy += 4.2; });

    doc.setFont("helvetica", "bold"); doc.setTextColor(...YEL); doc.setFontSize(24); doc.text("ORÇAMENTO", W - M, 17, { align: "right" });
    doc.setTextColor(255, 255, 255); doc.setFontSize(11); doc.text("Nº " + (q.num || "—"), W - M, 24, { align: "right" });
    doc.setFont("helvetica", "normal"); doc.setFontSize(9); doc.setTextColor(200, 200, 200);
    doc.text("Data: " + brDate(q.date), W - M, 29.5, { align: "right" });
    if (validUntil(q)) doc.text("Válido até: " + validUntil(q), W - M, 34, { align: "right" });

    let y = 47; const boxW = (CW - 6) / 2;
    const box = (x, title, lines) => {
      doc.setFillColor(...BLK); doc.rect(x, y, boxW, 6.5, "F");
      doc.setTextColor(...YEL); doc.setFont("helvetica", "bold"); doc.setFontSize(8.5); doc.text(title, x + 3, y + 4.5);
      doc.setFillColor(...G1); doc.rect(x, y + 6.5, boxW, 25, "F");
      let ly = y + 12;
      lines.forEach(([lab, val]) => {
        if (!val) return;
        doc.setFont("helvetica", "bold"); doc.setFontSize(8); doc.setTextColor(...G5); doc.text(lab.toUpperCase(), x + 3, ly);
        doc.setFont("helvetica", "normal"); doc.setFontSize(9.5); doc.setTextColor(...BLK); doc.text(doc.splitTextToSize(String(val), boxW - 6)[0], x + 3, ly + 4); ly += 9;
      });
    };
    box(M, "CLIENTE", [["Nome", q.client.name || "—"], ["Telefone", q.client.phone], ["CPF/CNPJ · E-mail", [q.client.doc, q.client.email].filter(Boolean).join("  ·  ")]]);
    box(M + boxW + 6, "LOCAL DA OBRA", [["Endereço", q.obra.addr || "—"], ["Prazo de execução", q.prazo], ["Garantia", q.garantia]]);
    y += 37.5;

    if (q.obra.desc) {
      doc.setFont("helvetica", "bold"); doc.setFontSize(8.5); doc.setTextColor(...G7); doc.text("DESCRIÇÃO DO SERVIÇO", M, y);
      doc.setFont("helvetica", "normal"); doc.setFontSize(9.5); doc.setTextColor(...BLK);
      const dl = doc.splitTextToSize(q.obra.desc, CW); doc.text(dl, M, y + 5); y += 5 + dl.length * 4.4 + 4;
    }

    const body = []; let n = 0;
    Object.keys(CATEGORIAS).forEach((cat) => {
      const list = q.items.filter((i) => i.cat === cat); if (!list.length) return;
      body.push([{ content: CATEGORIAS[cat].toUpperCase() + "   —   subtotal " + money(c.sums[cat]), colSpan: 6, styles: { fillColor: YEL, textColor: BLK, fontStyle: "bold", fontSize: 8.5 } }]);
      list.forEach((it) => { n++; body.push([n, it.nome || "—", it.un, fmtQty(it.qty), money(num(it.price)), money(num(it.qty) * num(it.price))]); });
    });
    doc.autoTable({
      startY: y, margin: { left: M, right: M, top: 20, bottom: 20 }, head: [["#", "Descrição", "Un.", "Qtd.", "Valor unit.", "Total"]], body,
      theme: "grid", styles: { font: "helvetica", fontSize: 9, cellPadding: 2.4, lineColor: [210, 210, 210], lineWidth: 0.2, textColor: BLK, valign: "middle" },
      headStyles: { fillColor: BLK, textColor: YEL, fontStyle: "bold" }, alternateRowStyles: { fillColor: [250, 250, 250] },
      columnStyles: { 0: { cellWidth: 9, halign: "center" }, 2: { cellWidth: 14, halign: "center" }, 3: { cellWidth: 20, halign: "right" }, 4: { cellWidth: 28, halign: "right" }, 5: { cellWidth: 30, halign: "right", fontStyle: "bold" } },
      didParseCell: (d) => { if (d.section === "head") d.cell.styles.halign = [3, 4, 5].includes(d.column.index) ? "right" : [0, 2].includes(d.column.index) ? "center" : "left"; },
      rowPageBreak: "avoid",
    });
    y = doc.lastAutoTable.finalY + 8;

    const lines = [["Mão de obra", c.sums.mo], ["Materiais", c.sums.mat], ["Equipamentos e outros", c.sums.out]].filter((l) => l[1] > 0);
    lines.push(["Subtotal", c.sub]);
    if (c.bdi) lines.push([`Lucro e despesas (${fmtQty(q.bdi)}%)`, c.bdi]);
    if (c.disc) lines.push([`Desconto${q.discType === "pct" ? " (" + fmtQty(q.disc) + "%)" : ""}`, -c.disc]);
    const payLines = [];
    if (c.entrada > 0) payLines.push(`Entrada (${fmtQty(q.entrada)}%): ${money(c.entrada)}`);
    if (c.resto > 0) payLines.push(c.parc > 1 ? `Restante: ${c.parc}x de ${money(c.valorParcela)}` : `${c.entrada > 0 ? "Restante" : "Pagamento"}: ${money(c.resto)} ${c.entrada > 0 ? "na conclusão da obra" : "à vista"}`);
    if (q.pagto) payLines.push("Formas aceitas: " + q.pagto);
    if (y + lines.length * 6 + 18 > H - 22) { doc.addPage(); y = 24; }
    const sx = W - M - 82; let sy = y; doc.setFontSize(9.5);
    lines.forEach(([lab, val]) => {
      const bold = lab === "Subtotal"; doc.setFont("helvetica", bold ? "bold" : "normal"); doc.setTextColor(...(bold ? BLK : G7));
      doc.text(lab, sx, sy + 4); doc.text((val < 0 ? "- " : "") + money(Math.abs(val)), W - M, sy + 4, { align: "right" });
      doc.setDrawColor(210, 210, 210); doc.line(sx, sy + 6, W - M, sy + 6); sy += 6;
    });
    sy += 3; doc.setFillColor(...BLK); doc.rect(sx, sy, 82, 11, "F");
    doc.setFont("helvetica", "bold"); doc.setFontSize(10); doc.setTextColor(255, 255, 255); doc.text("TOTAL", sx + 3, sy + 7.2);
    doc.setFontSize(13); doc.setTextColor(...YEL); doc.text(money(c.total), W - M - 3, sy + 7.5, { align: "right" });
    let ly = y;
    if (payLines.length) {
      doc.setFont("helvetica", "bold"); doc.setFontSize(8.5); doc.setTextColor(...G7); doc.text("CONDIÇÕES DE PAGAMENTO", M, ly + 3);
      doc.setFillColor(...YEL); doc.rect(M, ly + 5, 20, 1, "F");
      doc.setFont("helvetica", "normal"); doc.setFontSize(9.5); doc.setTextColor(...BLK); let py = ly + 11;
      payLines.forEach((t) => { const wl = doc.splitTextToSize(t, sx - M - 8); doc.text(wl, M, py); py += wl.length * 4.6; }); ly = py;
    }
    y = Math.max(sy + 11, ly) + 9;

    const notes = []; if (q.obs) notes.push(...String(q.obs).split(/\r?\n/).filter(Boolean));
    notes.push("Valores sujeitos a alteração caso haja mudança no escopo dos serviços.");
    if (num(q.validity)) notes.push(`Este orçamento é válido por ${num(q.validity)} dias a partir da data de emissão.`);
    const nl = notes.flatMap((t) => doc.splitTextToSize("• " + t, CW - 8)); const nh = nl.length * 4.4 + 12;
    if (y + nh + 38 > H - 18) { doc.addPage(); y = 24; }
    doc.setFillColor(...G1); doc.rect(M, y, CW, nh, "F"); doc.setFillColor(...YEL); doc.rect(M, y, 1.8, nh, "F");
    doc.setFont("helvetica", "bold"); doc.setFontSize(8.5); doc.setTextColor(...G7); doc.text("OBSERVAÇÕES", M + 5, y + 5.5);
    doc.setFont("helvetica", "normal"); doc.setFontSize(9); doc.setTextColor(...BLK); doc.text(nl, M + 5, y + 10.5); y += nh + 22;

    if (y + 22 > H - 18) { doc.addPage(); y = 40; }
    doc.setDrawColor(...BLK); doc.setLineWidth(0.3); const sw = (CW - 20) / 2;
    doc.line(M, y, M + sw, y); doc.line(M + sw + 20, y, W - M, y);
    doc.setFont("helvetica", "bold"); doc.setFontSize(9); doc.setTextColor(...BLK);
    doc.text(company.name || "Prestador do serviço", M + sw / 2, y + 5, { align: "center", maxWidth: sw });
    doc.text(q.client.name || "Cliente", M + sw + 20 + sw / 2, y + 5, { align: "center", maxWidth: sw });
    doc.setFont("helvetica", "normal"); doc.setFontSize(8); doc.setTextColor(...G5);
    doc.text("Prestador do serviço", M + sw / 2, y + 9.5, { align: "center" }); doc.text("De acordo — Cliente", M + sw + 20 + sw / 2, y + 9.5, { align: "center" });

    const pages = doc.getNumberOfPages();
    for (let p = 1; p <= pages; p++) {
      doc.setPage(p);
      if (p > 1) {
        doc.setFillColor(...BLK); doc.rect(0, 0, W, 12, "F"); doc.setFillColor(...YEL); doc.rect(0, 12, W, 1.6, "F");
        doc.setFont("helvetica", "bold"); doc.setFontSize(10); doc.setTextColor(...YEL); doc.text("ORÇAMENTO Nº " + (q.num || "—"), M, 8);
        doc.setFont("helvetica", "normal"); doc.setFontSize(8.5); doc.setTextColor(210, 210, 210);
        doc.text((q.client.name ? q.client.name + "  ·  " : "") + brDate(q.date), W - M, 8, { align: "right" });
      }
      doc.setDrawColor(...YEL); doc.setLineWidth(0.8); doc.line(M, H - 14, W - M, H - 14);
      doc.setFont("helvetica", "normal"); doc.setFontSize(8); doc.setTextColor(...G5);
      doc.text(company.foot || [company.name, company.phone].filter(Boolean).join("  ·  ") || "Orçamento feito com Orça mais", M, H - 9);
      doc.text(`Página ${p} de ${pages}`, W - M, H - 9, { align: "right" });
    }
    const slug = (q.client.name || "cliente").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-zA-Z0-9]+/g, "-").replace(/^-|-$/g, "").toLowerCase();
    doc.save(`orcamento-${q.num || "0000"}-${slug}.pdf`);
    toast("✔ PDF pronto! Veja na pasta de downloads.");
    if (q === quote) saveToHistory(true);
  }

  /* ================= Início ================= */
  fillForm(); fillCompany(); goStep(1);
  if (!load(KEY.welcomed, 0)) setTimeout(() => $("#dlg-welcome").showModal(), 300);
})();
