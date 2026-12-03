"use strict";
const byId = id => document.getElementById(id);
const examples = [
  ["banho e tosa perto de mim", "Banho e tosa no bairro", "Conheça os serviços e consulte um horário para seu pet."],
  ["empresa de reforma residencial", "Reforma de apartamentos", "Veja projetos de reforma e peça um orçamento para sua obra."],
  ["bolo de aniversário sob encomenda", "Bolos para comemorar", "Explore os sabores e consulte a disponibilidade para sua festa."]
];
const currency = new Intl.NumberFormat("pt-BR", {style:"currency", currency:"BRL"});
const controls = ["budget", "cpc", "rate", "close"].map(byId);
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
  const proposal = new URL("../../../contact.html", document.baseURI);
  proposal.searchParams.set("service", "trafego");
  proposal.searchParams.set("project", "Tráfego pago para " + byId("sector").value.toLocaleLowerCase("pt-BR"));
  proposal.searchParams.set("plan", currency.format(budget) + " por mês em mídia");
  byId("scenario-proposal").href = proposal.href;
  byId("insight").textContent = leads ? "Neste cenário, cada contato custa " + currency.format(budget / leads) + " em mídia." : "Com essas hipóteses, o investimento ainda não gera um contato inteiro.";
}
function updateAd() {
  ["query", "headline", "ad"].forEach((id,i) => byId(id).textContent = examples[byId("sector").selectedIndex][i]);
}
controls.forEach(input => input.addEventListener("input", update));
byId("sector").addEventListener("change", () => { updateAd(); update(); });
byId("reset").addEventListener("click", () => {
  controls.forEach(input => input.value = input.defaultValue);
  byId("sector").selectedIndex = 0;
  updateAd();
  update();
});
updateAd();
update();
