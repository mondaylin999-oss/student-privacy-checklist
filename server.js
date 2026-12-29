const express = require("express");
const fs = require("fs");
const path = require("path");

const PORT = Number(process.env.PORT) || 3016;
const ROOT = __dirname;
const SEED_PATH = path.join(ROOT, "data", "seed.json");
const RUNTIME_PATH = path.join(ROOT, "data", "runtime.json");
const RISK_WEIGHT = { high: 3, medium: 2, low: 1 };

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

function writeRuntime(state) {
  fs.writeFileSync(RUNTIME_PATH, JSON.stringify(state, null, 2));
}

function loadState() {
  if (!fs.existsSync(RUNTIME_PATH)) {
    writeRuntime(readJson(SEED_PATH));
  }
  return readJson(RUNTIME_PATH);
}

function scoreState(state) {
  const totals = { high: 0, medium: 0, low: 0, done: 0, open: 0, weight: 0, earned: 0 };
  for (const item of state.items) {
    const weight = RISK_WEIGHT[item.risk] || 1;
    totals.weight += weight;
    totals[item.risk] = (totals[item.risk] || 0) + 1;
    if (item.done) {
      totals.done += 1;
      totals.earned += weight;
    } else {
      totals.open += 1;
    }
  }
  const percent = totals.weight === 0 ? 0 : Math.round((totals.earned / totals.weight) * 100);
  const openHigh = state.items.filter((item) => item.risk === "high" && !item.done).length;
  return { ...totals, percent, openHigh, total: state.items.length };
}

function publicState(state) {
  return { ...state, score: scoreState(state) };
}

const app = express();
app.use(express.json());
app.use(express.static(path.join(ROOT, "public")));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, app: "student-privacy-checklist", port: PORT });
});

app.get("/api/state", (_req, res) => {
  res.json(publicState(loadState()));
});

app.post("/api/items/:id/toggle", (req, res) => {
  const state = loadState();
  const item = state.items.find((entry) => entry.id === req.params.id);
  if (!item) {
    res.status(404).json({ error: "Item not found" });
    return;
  }
  item.done = !item.done;
  if (typeof req.body.note === "string") {
    item.note = req.body.note.trim();
  }
  writeRuntime(state);
  res.json(publicState(state));
});

app.post("/api/items/:id/note", (req, res) => {
  const state = loadState();
  const item = state.items.find((entry) => entry.id === req.params.id);
  if (!item) {
    res.status(404).json({ error: "Item not found" });
    return;
  }
  item.note = String(req.body.note || "").trim();
  writeRuntime(state);
  res.json(publicState(state));
});

app.post("/api/items", (req, res) => {
  const title = String(req.body.title || "").trim();
  const category = String(req.body.category || "").trim();
  const risk = String(req.body.risk || "medium").trim().toLowerCase();
  const why = String(req.body.why || "Added by the student during this local audit.").trim();
  const how = String(req.body.how || "Write the fix you will take, then mark the item done.").trim();

  if (!title) {
    res.status(400).json({ error: "Title is required" });
    return;
  }
  if (!RISK_WEIGHT[risk]) {
    res.status(400).json({ error: "Risk must be high, medium, or low" });
    return;
  }

  const state = loadState();
  if (category && !state.categories.includes(category)) {
    state.categories.push(category);
  }

  const item = {
    id: `custom-${Date.now()}`,
    category: category || "Accounts",
    title,
    risk,
    why,
    how,
    done: false,
    note: "",
    custom: true,
  };
  state.items.unshift(item);
  writeRuntime(state);
  res.status(201).json(publicState(state));
});

app.post("/api/reset", (_req, res) => {
  const seed = readJson(SEED_PATH);
  writeRuntime(seed);
  res.json(publicState(seed));
});

app.listen(PORT, "127.0.0.1", () => {
  console.log(`Student Privacy Checklist running at http://127.0.0.1:${PORT}`);
});
