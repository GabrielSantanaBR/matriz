"use strict";
const byId = id => document.getElementById(id);
const sector = byId("sector");
const example = new URLSearchParams(location.search).get("exemplo");
const startIndex = Math.max(0, [...sector.options].findIndex(option => option.dataset.example === example));
sector.selectedIndex = startIndex;
const daily = byId("daily-average");
daily.hidden = false;
const currency = new Intl.NumberFormat("pt-BR", {style:"currency", currency:"BRL"});
const controls = ["budget", "cpc", "rate", "close"].map(byId);
const proposal = new URL(byId("scenario-proposal").href);
function update() {
  const [budget, cpc, rate, close] = controls.map(input => input.valueAsNumber);
  const clicks = Math.floor(budget / cpc);
  const leads = Math.floor(clicks * rate / 100);
  const sales = Math.floor(leads * close / 100);
  [currency.format(budget), currency.format(cpc), rate + "%", close + "%"].forEach((value,i) => {
    byId(controls[i].id + "Out").textContent = value;
    controls[i].setAttribute("aria-valuetext", value);
  });
  for (const [id, value] of Object.entries({clicks, leads, sales})) byId(id).textContent = value.toLocaleString("pt-BR");
  daily.textContent = "Cerca de " + currency.format(budget / 30.4) + " por dia, em média. O gasto diário pode variar.";
  proposal.searchParams.set("project", "Tráfego pago para " + sector.value.toLocaleLowerCase("pt-BR"));
  proposal.searchParams.set("plan", currency.format(budget) + " por mês em mídia");
  byId("scenario-proposal").href = proposal.href;
  byId("insight").textContent = leads ? "Neste cenário, cada contato custa " + currency.format(budget / leads) + " em mídia." : "Com essas hipóteses, o investimento ainda não gera um contato inteiro.";
}
function updateAd() {
  const ad = sector.options[sector.selectedIndex].dataset;
  for (const id of ["query", "headline", "ad"]) byId(id).textContent = ad[id];
}
controls.forEach(input => input.addEventListener("input", update));
sector.addEventListener("change", () => { updateAd(); update(); });
byId("reset").addEventListener("click", () => {
  controls.forEach(input => input.value = input.defaultValue);
  sector.selectedIndex = startIndex;
  updateAd();
  update();
});
updateAd();
update();
