(() => {
  "use strict";

  const API_URL = "http://localhost:8000";

  const projectsGrid = document.getElementById("projects-grid");
  const modal = document.getElementById("modal");
  const createForm = document.getElementById("create-form");
  const fileInput = document.getElementById("file-input");
  let uploadTargetId = null;

  function toast(message, type = "success") {
    const el = document.createElement("div");
    const colors =
      type === "error"
        ? "bg-red-600"
        : type === "info"
          ? "bg-slate-800"
          : "bg-emerald-600";
    el.className = `${colors} text-white px-4 py-3 rounded-xl shadow-lg text-sm max-w-sm`;
    el.textContent = message;
    document.getElementById("toasts").appendChild(el);
    setTimeout(() => el.remove(), 3500);
  }

  function openModal() {
    modal.classList.remove("hidden");
    modal.classList.add("flex");
  }

  function closeModal() {
    modal.classList.add("hidden");
    modal.classList.remove("flex");
  }

  function escapeHtml(text) {
    return String(text ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
  }

  function renderProjects(projects) {
    document.getElementById("stat-projects").textContent = String(projects.length);

    if (!projects.length) {
      projectsGrid.innerHTML =
        '<p class="text-slate-500 col-span-full">Пока нет проектов. Создайте первый.</p>';
      return;
    }

    projectsGrid.innerHTML = projects
      .map(
        (p) => `
      <article class="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 flex flex-col gap-3">
        <div class="flex items-start justify-between gap-2">
          <div>
            <h3 class="font-bold text-lg">${escapeHtml(p.name)}</h3>
            <p class="text-xs text-slate-500 mt-1">ID: ${p.id}</p>
          </div>
          <span class="text-[10px] uppercase tracking-wide bg-brand-50 text-brand-700 px-2 py-1 rounded-full">
            active
          </span>
        </div>
        <p class="text-sm text-slate-600 line-clamp-2">${escapeHtml(p.system_prompt || "Без системного промпта")}</p>
        <p class="text-xs text-slate-500 break-all"><span class="font-medium">Модель:</span> ${escapeHtml(p.model_id)}</p>
        <div class="mt-auto flex flex-wrap gap-2 pt-2">
          <button data-upload="${p.id}" class="text-sm bg-slate-900 text-white px-3 py-2 rounded-xl hover:bg-slate-700">
            Загрузить базу знаний
          </button>
          <button data-delete="${p.id}" class="text-sm border border-red-200 text-red-600 px-3 py-2 rounded-xl hover:bg-red-50">
            Удалить
          </button>
        </div>
      </article>`
      )
      .join("");
  }

  async function fetchProjects() {
    try {
      const res = await fetch(`${API_URL}/projects`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const projects = await res.json();
      renderProjects(projects);
    } catch (err) {
      projectsGrid.innerHTML =
        '<p class="text-red-600 col-span-full">Не удалось загрузить проекты. Запущен ли backend?</p>';
      toast("Ошибка загрузки проектов", "error");
      console.error(err);
    }
  }

  async function fetchMonitoring() {
    try {
      const res = await fetch(`${API_URL}/monitoring`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();

      document.getElementById("sidebar-version").textContent = `v${data.version}`;
      document.getElementById("mon-version").textContent = data.version;
      document.getElementById("stat-chroma").textContent = data.chromadb_status;
      document.getElementById("mon-chroma").textContent = data.chromadb_status;
      document.getElementById("mon-status").textContent =
        data.chromadb_status === "online" ? "OK" : "Attention";
      document.getElementById("mon-status").className =
        data.chromadb_status === "online"
          ? "text-lg font-semibold mt-1 text-emerald-600"
          : "text-lg font-semibold mt-1 text-amber-600";

      const list = document.getElementById("mon-questions");
      if (!data.recent_questions?.length) {
        list.innerHTML = '<li class="text-slate-400">Пока нет запросов к чату</li>';
      } else {
        list.innerHTML = data.recent_questions
          .map(
            (q) =>
              `<li class="bg-slate-50 rounded-xl px-3 py-2 border border-slate-100">
                <span class="text-xs text-slate-400">#${q.project_id}</span>
                ${escapeHtml(q.question)}
              </li>`
          )
          .join("");
      }
    } catch (err) {
      toast("Мониторинг недоступен", "error");
      console.error(err);
    }
  }

  async function createProject(event) {
    event.preventDefault();
    const formData = new FormData(createForm);
    const payload = {
      name: formData.get("name"),
      api_key: formData.get("api_key"),
      model_id: formData.get("model_id"),
      system_prompt: formData.get("system_prompt") || undefined,
    };

    try {
      const res = await fetch(`${API_URL}/projects`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(typeof data.detail === "string" ? data.detail : "Ошибка создания");
      }
      toast(`Проект «${data.name}» создан (ID ${data.id})`);
      closeModal();
      createForm.reset();
      await fetchProjects();
      await fetchMonitoring();
    } catch (err) {
      toast(err.message || "Ошибка создания проекта", "error");
    }
  }

  async function uploadFile(projectId, file) {
    const body = new FormData();
    body.append("file", file);

    try {
      toast("Загрузка файла...", "info");
      const res = await fetch(`${API_URL}/projects/${projectId}/upload`, {
        method: "POST",
        body,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(typeof data.detail === "string" ? data.detail : `Ошибка ${res.status}`);
      }
      toast(`Загружено: ${data.filename} (${data.chunks_indexed} чанков)`);
    } catch (err) {
      toast(err.message || "Ошибка загрузки", "error");
    }
  }

  async function deleteProject(projectId) {
    if (!confirm(`Удалить проект #${projectId}?`)) return;
    try {
      const res = await fetch(`${API_URL}/projects/${projectId}`, { method: "DELETE" });
      if (!res.ok && res.status !== 204) {
        const data = await res.json().catch(() => ({}));
        throw new Error(typeof data.detail === "string" ? data.detail : `Ошибка ${res.status}`);
      }
      toast(`Проект #${projectId} удалён`);
      await fetchProjects();
      await fetchMonitoring();
    } catch (err) {
      toast(err.message || "Ошибка удаления", "error");
    }
  }

  document.getElementById("btn-open-create").addEventListener("click", openModal);
  document.getElementById("btn-close-modal").addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });
  createForm.addEventListener("submit", createProject);

  projectsGrid.addEventListener("click", (e) => {
    const uploadBtn = e.target.closest("[data-upload]");
    const deleteBtn = e.target.closest("[data-delete]");
    if (uploadBtn) {
      uploadTargetId = Number(uploadBtn.dataset.upload);
      fileInput.click();
    }
    if (deleteBtn) {
      deleteProject(Number(deleteBtn.dataset.delete));
    }
  });

  fileInput.addEventListener("change", async () => {
    const file = fileInput.files?.[0];
    if (file && uploadTargetId) {
      await uploadFile(uploadTargetId, file);
    }
    fileInput.value = "";
    uploadTargetId = null;
  });

  fetchProjects();
  fetchMonitoring();
  setInterval(fetchMonitoring, 15000);
})();
