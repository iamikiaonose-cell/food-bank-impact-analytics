"use strict";

const SITES = [{name:"Site A", demand:120}, {name:"Site B", demand:80}, {name:"Site C", demand:60}];

function allocate(packs, volunteers) {
  if (![packs, volunteers].every(n => Number.isSafeInteger(n) && n >= 0)) {
    throw new RangeError("Enter whole, non-negative numbers.");
  }
  const demand = SITES.reduce((sum, site) => sum + site.demand, 0);
  const capacity = Math.min(packs, volunteers * 20, demand);
  const rows = SITES.map(site => {
    const quota = capacity * site.demand;
    return {...site, served:Math.floor(quota / demand), remainder:quota % demand};
  });
  const unassigned = capacity - rows.reduce((sum, site) => sum + site.served, 0);
  [...rows].sort((a,b) => b.remainder - a.remainder).slice(0,unassigned)
    .forEach(site => site.served++);
  return rows.map(({name,demand,served}) => ({name,demand,served,shortfall:demand-served}));
}

if (typeof module !== "undefined") module.exports = {allocate};

if (typeof document !== "undefined") {
  const byId = id => document.getElementById(id);
  const format = new Intl.NumberFormat("en", {maximumFractionDigits:2});
  function updateImpact() {
    const rows = (window.impactData || []).filter(row => row.year === Number(byId("year").value));
    byId("impact-status").textContent = rows.length === 0 ? "Impact data could not be loaded." :
      rows.some(row => row.value === null) ?
        "The 2025 report is listed. These values are pending source verification and are excluded from comparisons." :
        "Organization-wide totals from the annual report. Each card links to its source.";
    byId("cards").replaceChildren(...rows.map(row => {
      const card = document.createElement("article");
      const title = document.createElement("h3");
      const number = document.createElement("strong");
      const source = document.createElement("a");
      title.textContent = row.label;
      number.textContent = row.value === null ? "Pending" : format.format(row.value) + (row.unit === "kg" ? " kg" : "");
      source.href = row.source;
      source.textContent = "View report source";
      card.append(title, number, source);
      return card;
    }));
  }
  function renderComparison() {
    const data = window.impactData || [];
    const body = byId("comparison");
    for (const first of data.filter(row => row.year === 2024)) {
      const line = body.insertRow();
      const label = document.createElement("th");
      label.scope = "row";
      label.textContent = first.label + (first.unit === "kg" ? " (kg)" : "");
      line.append(label);
      for (const year of [2024, 2025]) {
        const match = data.find(row => row.metric === first.metric && row.year === year);
        line.insertCell().textContent = match?.value == null ? "Pending" : format.format(match.value);
      }
    }
  }
  function updatePlan() {
    const inputs = ["packs","volunteers"].map(byId);
    const body = byId("sites");
    body.replaceChildren();
    if (inputs.some(input => !input.value || !input.validity.valid)) {
      byId("summary").textContent = "Enter 0–10,000 packs and 0–500 volunteers as whole numbers.";
      return;
    }
    const rows = allocate(...inputs.map(input => input.valueAsNumber));
    let served = 0;
    let shortfall = 0;
    for (const row of rows) {
      served += row.served;
      shortfall += row.shortfall;
      const line = body.insertRow();
      for (const value of Object.values(row)) line.insertCell().textContent = value;
    }
    byId("summary").textContent = served + " households served · " + shortfall + " households remaining";
  }
  byId("year").addEventListener("change", updateImpact);
  ["packs","volunteers"].forEach(id => byId(id).addEventListener("input", updatePlan));
  updateImpact();
  renderComparison();
  updatePlan();
}
