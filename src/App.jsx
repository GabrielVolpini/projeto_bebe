import React, { useState, useEffect, useMemo } from "react";
import { Plus, Trash2, Check, Circle, Edit3, X, ExternalLink, Baby, CalendarDays, ChevronLeft, ChevronRight, Clock, MapPin, Stethoscope } from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";

const CATEGORIES = [
  { id: "enxoval", name: "Enxoval", color: "#d4a5a5" },
  { id: "quarto", name: "Quarto", color: "#a5b8a5" },
  { id: "higiene", name: "Higiene", color: "#c9b896" },
  { id: "alimentacao", name: "Alimentação", color: "#b5a5c8" },
  { id: "passeio", name: "Passeio", color: "#a5b5c8" },
  { id: "saude", name: "Saúde", color: "#c8a5a5" },
  { id: "brinquedos", name: "Brinquedos", color: "#d4c2a5" },
  { id: "outros", name: "Outros", color: "#b0b0b0" },
];

const SEED_ITEMS = [
  { id: "1", name: "Berço", category: "quarto", estimated: 800, actual: null, status: "pendente", link: "", notes: "" },
  { id: "2", name: "Carrinho", category: "passeio", estimated: 1500, actual: null, status: "pendente", link: "", notes: "" },
  { id: "3", name: "Pacote de fraldas RN", category: "higiene", estimated: 60, actual: null, status: "pendente", link: "", notes: "" },
  { id: "4", name: "Bodies manga curta", category: "enxoval", estimated: 120, actual: null, status: "pendente", link: "", notes: "10 unidades" },
];

const STORAGE_KEY = "baby-tracker:v1";

export default function App() {
  const [items, setItems] = useState([]);
  const [budget, setBudget] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [filterCat, setFilterCat] = useState("todas");
  const [filterStatus, setFilterStatus] = useState("todos");
  const [tab, setTab] = useState("enxoval");

  // Carregar dados do navegador (localStorage)
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const data = JSON.parse(raw);
        setItems(data.items || SEED_ITEMS);
        setBudget(data.budget || 0);
      } else {
        setItems(SEED_ITEMS);
      }
    } catch {
      setItems(SEED_ITEMS);
    }
    setLoaded(true);
  }, []);

  // Salvar dados no navegador (localStorage)
  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ items, budget }));
    } catch {
      /* ignora erros de gravação */
    }
  }, [items, budget, loaded]);

  const filtered = useMemo(() => items.filter(i =>
    (filterCat === "todas" || i.category === filterCat) &&
    (filterStatus === "todos" || i.status === filterStatus)
  ), [items, filterCat, filterStatus]);

  const stats = useMemo(() => {
    const estimated = items.reduce((s, i) => s + (Number(i.estimated) || 0), 0);
    const spent = items.filter(i => i.status === "comprado").reduce((s, i) => s + (Number(i.actual) || Number(i.estimated) || 0), 0);
    const pending = items.filter(i => i.status === "pendente").reduce((s, i) => s + (Number(i.estimated) || 0), 0);
    const byCat = CATEGORIES.map(c => ({
      name: c.name,
      value: items.filter(i => i.category === c.id).reduce((s, i) => s + (Number(i.estimated) || 0), 0),
      color: c.color,
    })).filter(c => c.value > 0);
    return { estimated, spent, pending, byCat, count: items.length, bought: items.filter(i => i.status === "comprado").length };
  }, [items]);

  const fmt = v => new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(v || 0);

  const saveItem = (data) => {
    if (editing) {
      setItems(items.map(i => i.id === editing.id ? { ...editing, ...data } : i));
    } else {
      setItems([...items, { ...data, id: Date.now().toString(), status: "pendente" }]);
    }
    setShowForm(false);
    setEditing(null);
  };

  const toggleStatus = (id) => {
    setItems(items.map(i => i.id === id ? { ...i, status: i.status === "comprado" ? "pendente" : "comprado" } : i));
  };

  const remaining = budget - stats.spent;
  const pctSpent = budget > 0 ? Math.min(100, (stats.spent / budget) * 100) : 0;

  return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(135deg, #faf6f1 0%, #f5ede3 100%)", fontFamily: "'Inter', -apple-system, sans-serif", color: "#3a342e" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,wght@0,400;0,600;1,400&family=Inter:wght@400;500;600&display=swap');
        * { box-sizing: border-box; }
        .display { font-family: 'Fraunces', serif; font-weight: 600; letter-spacing: -0.02em; }
        .card { background: white; border-radius: 16px; padding: 20px; box-shadow: 0 1px 3px rgba(58,52,46,0.06), 0 4px 20px rgba(58,52,46,0.04); border: 1px solid rgba(212,165,165,0.15); }
        .btn { border: none; cursor: pointer; font-family: inherit; transition: all 0.2s; display: inline-flex; align-items: center; gap: 6px; }
        .btn-primary { background: #3a342e; color: #faf6f1; padding: 10px 18px; border-radius: 999px; font-weight: 500; font-size: 14px; }
        .btn-primary:hover { background: #5a4e42; }
        .btn-ghost { background: transparent; color: #6b6259; padding: 6px 10px; border-radius: 8px; font-size: 13px; }
        .btn-ghost:hover { background: rgba(58,52,46,0.06); }
        .chip { padding: 6px 12px; border-radius: 999px; font-size: 12px; font-weight: 500; cursor: pointer; border: 1px solid transparent; background: white; color: #6b6259; transition: all 0.15s; }
        .chip:hover { border-color: rgba(58,52,46,0.2); }
        .chip.active { background: #3a342e; color: #faf6f1; }
        input, select, textarea { font-family: inherit; font-size: 14px; padding: 10px 12px; border: 1px solid rgba(58,52,46,0.15); border-radius: 10px; background: #faf6f1; color: #3a342e; width: 100%; outline: none; transition: border 0.15s; }
        input:focus, select:focus, textarea:focus { border-color: #3a342e; }
        label { font-size: 12px; font-weight: 500; color: #6b6259; display: block; margin-bottom: 6px; text-transform: uppercase; letter-spacing: 0.05em; }
        .tab { background: transparent; border: none; cursor: pointer; font-family: inherit; font-size: 15px; font-weight: 500; color: #8a7f72; padding: 12px 6px; display: inline-flex; align-items: center; gap: 8px; border-bottom: 2px solid transparent; margin-bottom: -1px; transition: all 0.15s; }
        .tab:hover { color: #3a342e; }
        .tab.active { color: #3a342e; border-bottom-color: #d4a5a5; }
        .day-cell { aspect-ratio: 1; border: none; background: transparent; cursor: pointer; border-radius: 12px; font-family: inherit; font-size: 14px; color: #3a342e; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 3px; position: relative; transition: background 0.15s; }
        .day-cell:hover { background: rgba(58,52,46,0.05); }
        .day-cell.has-appt { background: #f3e3e3; font-weight: 600; }
        .day-cell.has-appt:hover { background: #ecd4d4; }
        .day-cell.today { box-shadow: inset 0 0 0 1.5px #d4a5a5; }
        .day-cell.empty { cursor: default; }
        .day-dot { width: 5px; height: 5px; border-radius: 50%; background: #c8857a; }
      `}</style>

      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "40px 24px 80px" }}>
        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 32, flexWrap: "wrap", gap: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div style={{ width: 48, height: 48, borderRadius: "50%", background: "#d4a5a5", display: "flex", alignItems: "center", justifyContent: "center", color: "white" }}>
              <Baby size={24} />
            </div>
            <div>
              <h1 className="display" style={{ margin: 0, fontSize: 32, lineHeight: 1 }}>Enxoval do Bebê</h1>
              <p style={{ margin: "4px 0 0", fontSize: 13, color: "#8a7f72", fontStyle: "italic" }}>uma lista feita com carinho</p>
            </div>
          </div>
          {tab === "enxoval" && (
            <button className="btn btn-primary" onClick={() => { setEditing(null); setShowForm(true); }}>
              <Plus size={16} /> Adicionar item
            </button>
          )}
        </div>

        {/* Abas */}
        <div style={{ display: "flex", gap: 8, marginBottom: 28, borderBottom: "1px solid rgba(58,52,46,0.1)" }}>
          <button className={`tab ${tab === "enxoval" ? "active" : ""}`} onClick={() => setTab("enxoval")}>
            <Baby size={16} /> Enxoval
          </button>
          <button className={`tab ${tab === "consultas" ? "active" : ""}`} onClick={() => setTab("consultas")}>
            <CalendarDays size={16} /> Consultas
          </button>
        </div>

        {tab === "consultas" && <ConsultasView />}

        {tab === "enxoval" && (<>
        {/* Stats Grid */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14, marginBottom: 28 }}>
          <div className="card">
            <div style={{ fontSize: 11, color: "#8a7f72", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 8 }}>Orçamento</div>
            <input
              type="number"
              value={budget || ""}
              onChange={(e) => setBudget(Number(e.target.value) || 0)}
              placeholder="Defina seu orçamento"
              style={{ background: "transparent", border: "none", padding: 0, fontSize: 24, fontWeight: 600, fontFamily: "'Fraunces', serif" }}
            />
            {budget > 0 && (
              <>
                <div style={{ height: 6, background: "#f0e8dd", borderRadius: 999, marginTop: 12, overflow: "hidden" }}>
                  <div style={{ height: "100%", width: `${pctSpent}%`, background: pctSpent > 90 ? "#c8857a" : "#a5b8a5", transition: "width 0.4s" }} />
                </div>
                <div style={{ fontSize: 11, color: "#8a7f72", marginTop: 6 }}>{pctSpent.toFixed(0)}% utilizado</div>
              </>
            )}
          </div>
          <div className="card">
            <div style={{ fontSize: 11, color: "#8a7f72", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 8 }}>Já gasto</div>
            <div className="display" style={{ fontSize: 24, color: "#7a8a6a" }}>{fmt(stats.spent)}</div>
            <div style={{ fontSize: 12, color: "#8a7f72", marginTop: 4 }}>{stats.bought} de {stats.count} itens</div>
          </div>
          <div className="card">
            <div style={{ fontSize: 11, color: "#8a7f72", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 8 }}>Pendente</div>
            <div className="display" style={{ fontSize: 24, color: "#a88a72" }}>{fmt(stats.pending)}</div>
            <div style={{ fontSize: 12, color: "#8a7f72", marginTop: 4 }}>estimativa a comprar</div>
          </div>
          <div className="card">
            <div style={{ fontSize: 11, color: "#8a7f72", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 8 }}>{budget > 0 ? "Saldo" : "Total estimado"}</div>
            <div className="display" style={{ fontSize: 24, color: budget > 0 && remaining < 0 ? "#c8857a" : "#3a342e" }}>
              {fmt(budget > 0 ? remaining : stats.estimated)}
            </div>
            <div style={{ fontSize: 12, color: "#8a7f72", marginTop: 4 }}>{budget > 0 ? (remaining >= 0 ? "disponível" : "acima do orçamento") : "soma de todos os itens"}</div>
          </div>
        </div>

        {/* Chart + Filters */}
        <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr) minmax(0,2fr)", gap: 14, marginBottom: 28 }}>
          {stats.byCat.length > 0 ? (
            <div className="card">
              <div style={{ fontSize: 11, color: "#8a7f72", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 8 }}>Por categoria</div>
              <div style={{ height: 200 }}>
                <ResponsiveContainer>
                  <PieChart>
                    <Pie data={stats.byCat} dataKey="value" nameKey="name" innerRadius={45} outerRadius={75} paddingAngle={2}>
                      {stats.byCat.map((e, i) => <Cell key={i} fill={e.color} />)}
                    </Pie>
                    <Tooltip formatter={(v) => fmt(v)} contentStyle={{ background: "white", border: "1px solid rgba(58,52,46,0.1)", borderRadius: 10, fontSize: 12 }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          ) : (
            <div className="card" style={{ display: "flex", alignItems: "center", justifyContent: "center", color: "#8a7f72", fontSize: 13, fontStyle: "italic" }}>
              Adicione itens para ver o gráfico
            </div>
          )}
          <div className="card">
            <div style={{ fontSize: 11, color: "#8a7f72", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 10 }}>Filtrar</div>
            <div style={{ marginBottom: 12 }}>
              <div style={{ fontSize: 12, color: "#6b6259", marginBottom: 6 }}>Categoria</div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                <button className={`chip ${filterCat === "todas" ? "active" : ""}`} onClick={() => setFilterCat("todas")}>Todas</button>
                {CATEGORIES.map(c => (
                  <button key={c.id} className={`chip ${filterCat === c.id ? "active" : ""}`} onClick={() => setFilterCat(c.id)}>
                    <span style={{ display: "inline-block", width: 8, height: 8, borderRadius: "50%", background: c.color, marginRight: 6 }} />
                    {c.name}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <div style={{ fontSize: 12, color: "#6b6259", marginBottom: 6 }}>Status</div>
              <div style={{ display: "flex", gap: 6 }}>
                <button className={`chip ${filterStatus === "todos" ? "active" : ""}`} onClick={() => setFilterStatus("todos")}>Todos</button>
                <button className={`chip ${filterStatus === "pendente" ? "active" : ""}`} onClick={() => setFilterStatus("pendente")}>Pendentes</button>
                <button className={`chip ${filterStatus === "comprado" ? "active" : ""}`} onClick={() => setFilterStatus("comprado")}>Comprados</button>
              </div>
            </div>
          </div>
        </div>

        {/* Items List */}
        <div className="card" style={{ padding: 0, overflow: "hidden" }}>
          <div style={{ padding: "16px 20px", borderBottom: "1px solid rgba(58,52,46,0.08)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div className="display" style={{ fontSize: 18 }}>Lista de itens</div>
            <div style={{ fontSize: 12, color: "#8a7f72" }}>{filtered.length} {filtered.length === 1 ? "item" : "itens"}</div>
          </div>
          {filtered.length === 0 ? (
            <div style={{ padding: 60, textAlign: "center", color: "#8a7f72", fontStyle: "italic" }}>
              Nenhum item por aqui ainda. Que tal adicionar o primeiro?
            </div>
          ) : (
            <div>
              {filtered.map((item, idx) => {
                const cat = CATEGORIES.find(c => c.id === item.category) || CATEGORIES[CATEGORIES.length - 1];
                const isBought = item.status === "comprado";
                const value = isBought ? (item.actual || item.estimated) : item.estimated;
                return (
                  <div key={item.id} style={{
                    padding: "16px 20px",
                    borderBottom: idx < filtered.length - 1 ? "1px solid rgba(58,52,46,0.06)" : "none",
                    display: "flex", alignItems: "center", gap: 14,
                    opacity: isBought ? 0.65 : 1,
                    transition: "opacity 0.2s",
                  }}>
                    <button onClick={() => toggleStatus(item.id)} style={{ background: "transparent", border: "none", cursor: "pointer", padding: 4, color: isBought ? "#7a8a6a" : "#c5b8a8" }}>
                      {isBought ? <Check size={20} /> : <Circle size={20} />}
                    </button>
                    <div style={{ width: 4, height: 36, background: cat.color, borderRadius: 2 }} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 500, textDecoration: isBought ? "line-through" : "none", fontSize: 15 }}>
                        {item.name}
                      </div>
                      <div style={{ fontSize: 12, color: "#8a7f72", marginTop: 2, display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
                        <span>{cat.name}</span>
                        {item.notes && <span style={{ fontStyle: "italic" }}>· {item.notes}</span>}
                        {item.link && (
                          <a href={item.link} target="_blank" rel="noopener noreferrer" style={{ color: "#7a8a6a", display: "inline-flex", alignItems: "center", gap: 3, textDecoration: "none" }}>
                            <ExternalLink size={11} /> link
                          </a>
                        )}
                      </div>
                    </div>
                    <div style={{ textAlign: "right", minWidth: 90 }}>
                      <div className="display" style={{ fontSize: 16 }}>{fmt(value)}</div>
                      {isBought && item.actual && item.actual !== item.estimated && (
                        <div style={{ fontSize: 11, color: "#8a7f72", textDecoration: "line-through" }}>{fmt(item.estimated)}</div>
                      )}
                    </div>
                    <div style={{ display: "flex", gap: 2 }}>
                      <button className="btn btn-ghost" onClick={() => { setEditing(item); setShowForm(true); }}><Edit3 size={14} /></button>
                      <button className="btn btn-ghost" onClick={() => setItems(items.filter(i => i.id !== item.id))} style={{ color: "#c8857a" }}><Trash2 size={14} /></button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
        </>)}
      </div>

      {showForm && <ItemForm initial={editing} onSave={saveItem} onClose={() => { setShowForm(false); setEditing(null); }} />}
    </div>
  );
}

function ItemForm({ initial, onSave, onClose }) {
  const [form, setForm] = useState({
    name: initial?.name || "",
    category: initial?.category || "enxoval",
    estimated: initial?.estimated || "",
    actual: initial?.actual || "",
    link: initial?.link || "",
    notes: initial?.notes || "",
  });

  const submit = () => {
    if (!form.name.trim()) return;
    onSave({
      ...form,
      estimated: Number(form.estimated) || 0,
      actual: form.actual === "" ? null : Number(form.actual),
    });
  };

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(58,52,46,0.4)", display: "flex", alignItems: "center", justifyContent: "center", padding: 20, zIndex: 100, backdropFilter: "blur(4px)" }} onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} style={{ background: "#faf6f1", borderRadius: 20, padding: 28, maxWidth: 480, width: "100%", maxHeight: "90vh", overflow: "auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <h2 className="display" style={{ margin: 0, fontSize: 22 }}>{initial ? "Editar item" : "Novo item"}</h2>
          <button onClick={onClose} style={{ background: "transparent", border: "none", cursor: "pointer", color: "#8a7f72", padding: 4 }}><X size={20} /></button>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div>
            <label>Nome do item</label>
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Ex: Mamadeira anticólica" autoFocus />
          </div>
          <div>
            <label>Categoria</label>
            <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              {CATEGORIES.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <div>
              <label>Valor estimado (R$)</label>
              <input type="number" step="0.01" value={form.estimated} onChange={(e) => setForm({ ...form, estimated: e.target.value })} placeholder="0,00" />
            </div>
            <div>
              <label>Valor pago (R$)</label>
              <input type="number" step="0.01" value={form.actual} onChange={(e) => setForm({ ...form, actual: e.target.value })} placeholder="opcional" />
            </div>
          </div>
          <div>
            <label>Link (opcional)</label>
            <input value={form.link} onChange={(e) => setForm({ ...form, link: e.target.value })} placeholder="https://..." />
          </div>
          <div>
            <label>Observações</label>
            <textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} rows={2} placeholder="Marca preferida, quantidade, etc." />
          </div>
          <div style={{ display: "flex", gap: 10, marginTop: 6 }}>
            <button className="btn btn-ghost" onClick={onClose} style={{ flex: 1, justifyContent: "center", padding: "12px" }}>Cancelar</button>
            <button className="btn btn-primary" onClick={submit} style={{ flex: 1, justifyContent: "center" }}>{initial ? "Salvar" : "Adicionar"}</button>
          </div>
        </div>
      </div>
    </div>
  );
}

const CONSULTAS_KEY = "baby-tracker:consultas:v1";
const WEEKDAYS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const MONTHS = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];

// Monta uma data local a partir de "YYYY-MM-DD" (evita o deslocamento de fuso do new Date(string))
const parseDate = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
const toKey = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

function ConsultasView() {
  const [appts, setAppts] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [cursor, setCursor] = useState(() => { const n = new Date(); return new Date(n.getFullYear(), n.getMonth(), 1); });
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [formDate, setFormDate] = useState(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(CONSULTAS_KEY);
      if (raw) setAppts(JSON.parse(raw) || []);
    } catch { /* ignora */ }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try { localStorage.setItem(CONSULTAS_KEY, JSON.stringify(appts)); } catch { /* ignora */ }
  }, [appts, loaded]);

  const byDate = useMemo(() => {
    const map = {};
    for (const a of appts) (map[a.date] = map[a.date] || []).push(a);
    return map;
  }, [appts]);

  const todayKey = toKey(new Date());

  const upcoming = useMemo(() =>
    [...appts]
      .filter(a => a.date >= todayKey)
      .sort((a, b) => (a.date + (a.time || "")).localeCompare(b.date + (b.time || "")))
  , [appts, todayKey]);

  const saveAppt = (data) => {
    if (editing) {
      setAppts(appts.map(a => a.id === editing.id ? { ...editing, ...data } : a));
    } else {
      setAppts([...appts, { ...data, id: Date.now().toString() }]);
    }
    setShowForm(false);
    setEditing(null);
    setFormDate(null);
  };

  const removeAppt = (id) => setAppts(appts.filter(a => a.id !== id));

  const openNew = (dateKey) => { setEditing(null); setFormDate(dateKey); setShowForm(true); };
  const openEdit = (appt) => { setEditing(appt); setFormDate(appt.date); setShowForm(true); };

  // Monta a grade do mês (com células vazias antes do dia 1)
  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const firstWeekday = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells = [];
  for (let i = 0; i < firstWeekday; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  const fmtLong = (key) => {
    const d = parseDate(key);
    return `${WEEKDAYS[d.getDay()]}, ${d.getDate()} de ${MONTHS[d.getMonth()].toLowerCase()}`;
  };

  return (
    <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1.4fr) minmax(0,1fr)", gap: 14, alignItems: "start" }}>
      {/* Calendário */}
      <div className="card">
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
          <div className="display" style={{ fontSize: 20 }}>{MONTHS[month]} {year}</div>
          <div style={{ display: "flex", gap: 6 }}>
            <button className="btn btn-ghost" onClick={() => setCursor(new Date(year, month - 1, 1))}><ChevronLeft size={18} /></button>
            <button className="btn btn-ghost" onClick={() => { const n = new Date(); setCursor(new Date(n.getFullYear(), n.getMonth(), 1)); }} style={{ fontSize: 13 }}>Hoje</button>
            <button className="btn btn-ghost" onClick={() => setCursor(new Date(year, month + 1, 1))}><ChevronRight size={18} /></button>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 4, marginBottom: 6 }}>
          {WEEKDAYS.map(w => (
            <div key={w} style={{ textAlign: "center", fontSize: 11, color: "#8a7f72", fontWeight: 500, padding: "4px 0" }}>{w}</div>
          ))}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 4 }}>
          {cells.map((d, i) => {
            if (d === null) return <div key={`e${i}`} className="day-cell empty" />;
            const key = toKey(new Date(year, month, d));
            const has = !!byDate[key];
            const isToday = key === todayKey;
            return (
              <button
                key={key}
                className={`day-cell${has ? " has-appt" : ""}${isToday ? " today" : ""}`}
                onClick={() => openNew(key)}
                title={has ? `${byDate[key].length} consulta(s)` : "Agendar consulta"}
              >
                <span>{d}</span>
                {has && <span className="day-dot" />}
              </button>
            );
          })}
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 16, fontSize: 12, color: "#8a7f72" }}>
          <span className="day-dot" /> dia com consulta · clique em um dia para agendar
        </div>
      </div>

      {/* Próximas consultas */}
      <div className="card" style={{ padding: 0, overflow: "hidden" }}>
        <div style={{ padding: "16px 20px", borderBottom: "1px solid rgba(58,52,46,0.08)" }}>
          <div className="display" style={{ fontSize: 18 }}>Próximas consultas</div>
        </div>
        {upcoming.length === 0 ? (
          <div style={{ padding: 40, textAlign: "center", color: "#8a7f72", fontStyle: "italic", fontSize: 14 }}>
            Nenhuma consulta agendada. Clique em um dia no calendário para começar. 💛
          </div>
        ) : (
          <div>
            {upcoming.map((a, idx) => (
              <div key={a.id} style={{
                padding: "14px 20px",
                borderBottom: idx < upcoming.length - 1 ? "1px solid rgba(58,52,46,0.06)" : "none",
                display: "flex", gap: 12, alignItems: "flex-start",
              }}>
                <div style={{ textAlign: "center", minWidth: 44 }}>
                  <div className="display" style={{ fontSize: 20, lineHeight: 1, color: "#c8857a" }}>{parseDate(a.date).getDate()}</div>
                  <div style={{ fontSize: 10, color: "#8a7f72", textTransform: "uppercase" }}>{MONTHS[parseDate(a.date).getMonth()].slice(0, 3)}</div>
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 500, fontSize: 15 }}>{a.title || "Consulta"}</div>
                  <div style={{ fontSize: 12, color: "#8a7f72", marginTop: 3, display: "flex", gap: 12, flexWrap: "wrap" }}>
                    {a.time && <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}><Clock size={11} /> {a.time}</span>}
                    {a.doctor && <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}><Stethoscope size={11} /> {a.doctor}</span>}
                    {a.location && <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}><MapPin size={11} /> {a.location}</span>}
                  </div>
                  {a.notes && <div style={{ fontSize: 12, color: "#8a7f72", marginTop: 4, fontStyle: "italic" }}>{a.notes}</div>}
                </div>
                <div style={{ display: "flex", gap: 2 }}>
                  <button className="btn btn-ghost" onClick={() => openEdit(a)}><Edit3 size={14} /></button>
                  <button className="btn btn-ghost" onClick={() => removeAppt(a.id)} style={{ color: "#c8857a" }}><Trash2 size={14} /></button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showForm && (
        <ConsultaForm
          initial={editing}
          defaultDate={formDate}
          dayLabel={formDate ? fmtLong(formDate) : ""}
          onSave={saveAppt}
          onClose={() => { setShowForm(false); setEditing(null); setFormDate(null); }}
        />
      )}
    </div>
  );
}

function ConsultaForm({ initial, defaultDate, dayLabel, onSave, onClose }) {
  const [form, setForm] = useState({
    title: initial?.title || "",
    date: initial?.date || defaultDate || "",
    time: initial?.time || "",
    doctor: initial?.doctor || "",
    location: initial?.location || "",
    notes: initial?.notes || "",
  });

  const submit = () => {
    if (!form.date) return;
    onSave({ ...form, title: form.title.trim() || "Consulta" });
  };

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(58,52,46,0.4)", display: "flex", alignItems: "center", justifyContent: "center", padding: 20, zIndex: 100, backdropFilter: "blur(4px)" }} onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} style={{ background: "#faf6f1", borderRadius: 20, padding: 28, maxWidth: 480, width: "100%", maxHeight: "90vh", overflow: "auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
          <h2 className="display" style={{ margin: 0, fontSize: 22 }}>{initial ? "Editar consulta" : "Nova consulta"}</h2>
          <button onClick={onClose} style={{ background: "transparent", border: "none", cursor: "pointer", color: "#8a7f72", padding: 4 }}><X size={20} /></button>
        </div>
        {dayLabel && <p style={{ margin: "0 0 18px", fontSize: 13, color: "#8a7f72", textTransform: "capitalize" }}>{dayLabel}</p>}
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div>
            <label>Tipo / Título</label>
            <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Ex: Ultrassom morfológico" autoFocus />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <div>
              <label>Data</label>
              <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
            </div>
            <div>
              <label>Horário</label>
              <input type="time" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} />
            </div>
          </div>
          <div>
            <label>Médico(a)</label>
            <input value={form.doctor} onChange={(e) => setForm({ ...form, doctor: e.target.value })} placeholder="Ex: Dra. Ana (obstetra)" />
          </div>
          <div>
            <label>Local</label>
            <input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="Ex: Clínica / Hospital" />
          </div>
          <div>
            <label>Observações</label>
            <textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} rows={2} placeholder="Levar exames, jejum, etc." />
          </div>
          <div style={{ display: "flex", gap: 10, marginTop: 6 }}>
            <button className="btn btn-ghost" onClick={onClose} style={{ flex: 1, justifyContent: "center", padding: "12px" }}>Cancelar</button>
            <button className="btn btn-primary" onClick={submit} style={{ flex: 1, justifyContent: "center" }}>{initial ? "Salvar" : "Agendar"}</button>
          </div>
        </div>
      </div>
    </div>
  );
}
