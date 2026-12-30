const scoreboard = document.getElementById("scoreboard");
const itemList = document.getElementById("itemList");
const categoryFilter = document.getElementById("categoryFilter");
const riskFilter = document.getElementById("riskFilter");
const statusFilter = document.getElementById("statusFilter");
const newCategory = document.getElementById("newCategory");
const addForm = document.getElementById("addForm");
const formStatus = document.getElementById("formStatus");
const resetBtn = document.getElementById("resetBtn");

let state = null;

async function api(path, options) {
  const response = await fetch(path, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || "Request failed");
  }
  return data;
}

function fillCategories(categories) {
  const currentFilter = categoryFilter.value || "all";
  categoryFilter.innerHTML = `<option value="all">All categories</option>` +
    categories.map((name) => `<option value="${name}">${name}</option>`).join("");
  categoryFilter.value = categories.includes(currentFilter) || currentFilter === "all" ? currentFilter : "all";
  newCategory.innerHTML = categories.map((name) => `<option value="${name}">${name}</option>`).join("");
}

function renderScore() {
  const { student, score } = state;
  scoreboard.innerHTML = `
    <article class="stat stat-hero">
      <div class="score-ring" style="--p: ${score.percent}" aria-hidden="true">
        <span>${score.percent}%</span>
      </div>
      <div>
        <p class="student-name">${student.name} · ${student.year}</p>
        <strong class="score-value">${score.percent}% privacy score</strong>
        <p class="student-note">${student.campus}. ${student.note}</p>
      </div>
    </article>
    <article class="stat"><span class="stat-label muted">Open items</span><strong>${score.open}</strong></article>
    <article class="stat"><span class="stat-label muted">Open high risk</span><strong>${score.openHigh}</strong></article>
    <article class="stat"><span class="stat-label muted">Completed</span><strong>${score.done}/${score.total}</strong></article>
  `;
}

function visibleItems() {
  return state.items.filter((item) => {
    if (categoryFilter.value !== "all" && item.category !== categoryFilter.value) return false;
    if (riskFilter.value !== "all" && item.risk !== riskFilter.value) return false;
    if (statusFilter.value === "open" && item.done) return false;
    if (statusFilter.value === "done" && !item.done) return false;
    return true;
  });
}

function renderItems() {
  const items = visibleItems();
  if (!items.length) {
    itemList.innerHTML = `<p class="muted empty-state">No items match these filters.</p>`;
    return;
  }
  itemList.innerHTML = items.map((item) => `
    <article class="item ${item.done ? "done" : ""} risk-${item.risk}" data-id="${item.id}">
      <div class="item-top">
        <div class="item-title">
          <span class="check-dot" aria-hidden="true"></span>
          <div>
            <strong>${item.title}</strong>
            <div class="meta">${item.category}${item.custom ? " · personal item" : ""}</div>
          </div>
        </div>
        <span class="badge ${item.risk}">${item.risk}</span>
      </div>
      <p>${item.why}</p>
      <p class="muted how-line">${item.how}</p>
      ${item.note ? `<p class="meta">Note: ${item.note}</p>` : ""}
      <div class="actions">
        <button type="button" data-toggle="${item.id}">${item.done ? "Reopen" : "Mark done"}</button>
      </div>
    </article>
  `).join("");
}

function render() {
  fillCategories(state.categories);
  renderScore();
  renderItems();
}

async function refresh() {
  state = await api("/api/state");
  render();
}

itemList.addEventListener("click", async (event) => {
  const id = event.target.getAttribute("data-toggle");
  if (!id) return;
  state = await api(`/api/items/${id}/toggle`, { method: "POST", body: "{}" });
  render();
});

[categoryFilter, riskFilter, statusFilter].forEach((el) => {
  el.addEventListener("change", renderItems);
});

addForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  formStatus.textContent = "";
  try {
    state = await api("/api/items", {
      method: "POST",
      body: JSON.stringify({
        title: document.getElementById("newTitle").value,
        category: newCategory.value,
        risk: document.getElementById("newRisk").value,
        why: document.getElementById("newWhy").value,
      }),
    });
    addForm.reset();
    formStatus.textContent = "Personal item added to the local checklist.";
    render();
  } catch (error) {
    formStatus.textContent = error.message;
  }
});

resetBtn.addEventListener("click", async () => {
  state = await api("/api/reset", { method: "POST", body: "{}" });
  formStatus.textContent = "Demo data restored.";
  render();
});

refresh().catch((error) => {
  scoreboard.innerHTML = `<article class="stat"><strong>Could not load demo data</strong><span>${error.message}</span></article>`;
});
