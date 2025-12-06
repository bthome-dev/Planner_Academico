function keyUser() {
  try {
    const s = JSON.parse(localStorage.getItem("session") || "null");
    return s && s.email ? s.email : "anon";
  } catch (e) {
    return "anon";
  }
}
function getSession() {
  try {
    return JSON.parse(localStorage.getItem("session") || "null");
  } catch (e) {
    return null;
  }
}
function getTasks() {
  const userId = keyUser();
  try {
    return JSON.parse(localStorage.getItem("tasks_" + userId) || "[]");
  } catch (e) {
    return [];
  }
}
function setTasks(t) {
  const userId = keyUser();
  localStorage.setItem("tasks_" + userId, JSON.stringify(t));
}
function getNotes() {
  const userId = keyUser();
  try {
    return JSON.parse(localStorage.getItem("notes_" + userId) || "[]");
  } catch (e) {
    return [];
  }
}
function setNotes(n) {
  const userId = keyUser();
  localStorage.setItem("notes_" + userId, JSON.stringify(n));
}
function brDate(d) {
  if (!d) return "Sem data";
  const p = d.split("-");
  return p.length === 3 ? p[2] + "/" + p[1] + "/" + p[0] : d;
}

let weekOffset = 0;

function renderWeek() {
  const box = document.getElementById("weekGrid");
  if (!box) return;
  box.innerHTML = "";

  const hoje = new Date();
  const base = new Date(hoje);
  base.setDate(hoje.getDate() + weekOffset * 7);

  const start = new Date(base);
  start.setDate(base.getDate() - (base.getDay() || 0));

  const ts = getTasks();

  const weekLabelEl = document.getElementById("weekLabel");
  if (weekLabelEl) {
    const end = new Date(start);
    end.setDate(start.getDate() + 6);

    const inicioTxt = start.toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit"
    });
    const fimTxt = end.toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit"
    });

    weekLabelEl.textContent = `${inicioTxt} a ${fimTxt}`;
  }

  for (let i = 0; i < 7; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);

    const div = document.createElement("div");
    div.className = "week-day";

    const lab = document.createElement("div");
    lab.className = "week-label";
    lab.textContent = d.toLocaleDateString("pt-BR", { weekday: "short", day: "numeric" });

    const info = document.createElement("div");
    info.className = "week-info";

    const iso = d.toISOString().slice(0, 10);
    const day = ts.filter(t => t.due === iso);
    info.textContent = day.length ? day.length + " prova(s)/entrega(s)" : "Sem provas/entregas";

    div.appendChild(lab);
    div.appendChild(info);
    box.appendChild(div);
  }
}

function renderTasks() {
  const box = document.getElementById("tasksList");
  if (!box) return;
  const ts = getTasks();
  box.innerHTML = "";
  if (!ts.length) {
    const p = document.createElement("p");
    p.className = "notes-empty";
    p.textContent = "Nenhuma tarefa ainda. Use o formulário acima.";
    box.appendChild(p);
    return;
  }
  ts.sort((a, b) => {
    if (a.due && !b.due) return -1;
    if (!a.due && b.due) return 1;
    return (a.due || "") < (b.due || "") ? -1 : 1;
  });
  ts.forEach((t, i) => {
    const row = document.createElement("div");
    row.className = "task-item";
    const main = document.createElement("div");
    main.className = "task-main";
    const title = document.createElement("div");
    title.className = "task-title";
    title.textContent = t.title;
    const tag = document.createElement("span");
    tag.className = "tag " + (t.p === "a" ? "tag-a" : t.p === "b" ? "tag-b" : "tag-n");
    tag.textContent = t.p === "a" ? "Alta" : t.p === "b" ? "Baixa" : "Normal";
    title.appendChild(tag);
    const meta = document.createElement("div");
    meta.className = "task-meta";
    meta.textContent = brDate(t.due);
    main.appendChild(title);
    main.appendChild(meta);
    const act = document.createElement("div");
    act.className = "task-actions";
    const b1 = document.createElement("button");
    b1.className = "btn-mini btn-mini-o";
    b1.textContent = "Hoje";
    b1.onclick = function () {
      const d = new Date();
      ts[i].due = d.toISOString().slice(0, 10);
      setTasks(ts);
      renderWeek();
      renderTasks();
    };
    const b2 = document.createElement("button");
    b2.className = "btn-mini btn-mini-p";
    b2.textContent = "Concluir";
    b2.onclick = function () {
      ts.splice(i, 1);
      setTasks(ts);
      renderWeek();
      renderTasks();
    };
    act.appendChild(b1);
    act.appendChild(b2);
    row.appendChild(main);
    row.appendChild(act);
    box.appendChild(row);
  });
}

function renderNotes() {
  const box = document.getElementById("notesBox");
  if (!box) return;
  const ns = getNotes();
  box.innerHTML = "";
  if (!ns.length) {
    const p = document.createElement("p");
    p.className = "notes-empty";
    p.textContent = 'Nenhuma nota ainda. Use "Nova nota".';
    box.appendChild(p);
    return;
  }
  ns.forEach((n, i) => {
    const div = document.createElement("div");
    div.className = "note";
    const text = document.createElement("div");
    text.textContent = n.text;
    const act = document.createElement("div");
    act.className = "note-actions";
    const e = document.createElement("button");
    e.className = "btn-mini btn-mini-o";
    e.textContent = "Editar";
    e.onclick = function () {
      const novo = prompt("Editar nota:", n.text);
      if (novo !== null) {
        ns[i].text = novo.trim();
        setNotes(ns);
        renderNotes();
      }
    };
    const x = document.createElement("button");
    x.className = "btn-mini btn-mini-p";
    x.textContent = "Excluir";
    x.onclick = function () {
      ns.splice(i, 1);
      setNotes(ns);
      renderNotes();
    };
    act.appendChild(e);
    act.appendChild(x);
    div.appendChild(text);
    div.appendChild(act);
    box.appendChild(div);
  });
}

function loadTips() {
  const tipsList = document.getElementById("tipsList");
  const tipsError = document.getElementById("tipsError");
  if (!tipsList) return;
  
  fetch("API/tips.json")
    .then(r => r.json())
    .then(data => {
      tipsList.innerHTML = "";
      data.forEach(t => {
        const li = document.createElement("li");
        li.textContent = t.text;
        tipsList.appendChild(li);
      });
    })
    .catch(() => {
      if (tipsError) tipsError.textContent = "Não foi possível carregar as dicas da API.";
    });
}

document.addEventListener("DOMContentLoaded", function () {
  const session = getSession();
  const welcome = document.getElementById("welcomeUser");
  if (!session) {
    window.location.href = "index.html";
    return;
  }
  if (welcome) {
    welcome.textContent = "Olá, " + session.name;
  }

  const btnLogout = document.getElementById("btnLogout");
  if (btnLogout) {
    btnLogout.addEventListener("click", function () {
      localStorage.removeItem("session");
      window.location.href = "index.html";
    });
  }

  const btnNovaTarefa = document.getElementById("btnNovaTarefa");
  if (btnNovaTarefa) {
    btnNovaTarefa.addEventListener("click", function () {
      const sec = document.getElementById("tasksSection");
      if (sec) {
        sec.scrollIntoView({ behavior: "smooth" });
        const input = document.getElementById("taskTitle");
        if (input) input.focus();
      }
    });
  }

  const btnNovaNota = document.getElementById("btnNovaNota");
  if (btnNovaNota) {
    btnNovaNota.addEventListener("click", function () {
      const txt = prompt("Digite sua nova nota:");
      if (!txt) return;
      const ns = getNotes();
      ns.push({ text: txt.trim() });
      setNotes(ns);
      renderNotes();
    });
  }

  const prevWeekBtn = document.getElementById("prevWeek");
  const nextWeekBtn = document.getElementById("nextWeek");

  if (prevWeekBtn) {
    prevWeekBtn.addEventListener("click", function () {
      weekOffset -= 1;
      renderWeek();
    });
  }

  if (nextWeekBtn) {
    nextWeekBtn.addEventListener("click", function () {
      weekOffset += 1;
      renderWeek();
    });
  }

  const taskForm = document.getElementById("taskForm");
  if (taskForm) {
    taskForm.addEventListener("submit", function (e) {
      e.preventDefault();
      const title = document.getElementById("taskTitle").value.trim();
      const date = document.getElementById("taskDate").value;
      const p = document.getElementById("taskPriority").value;
      if (!title) return;
      const ts = getTasks();
      ts.push({ title: title, due: date || "", p: p });
      setTasks(ts);
      taskForm.reset();
      renderWeek();
      renderTasks();
    });
  }

  renderWeek();
  renderTasks();
  renderNotes();
  loadTips();
});