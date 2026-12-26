/**
 * Nexus AI Widget — универсальный AI-агент для любого сайта.
 *
 * Подключение:
 * <script
 *   src="http://localhost:8000/widget/nexus-widget.js"
 *   data-project-id="1"
 *   data-api-url="http://localhost:8000"
 *   data-title="Помощник"
 *   data-button-text="Спросить AI"
 *   data-color="#4f46e5"
 *   data-placeholder="Задайте любой вопрос..."
 * ></script>
 */
(function () {
  "use strict";

  const script = document.currentScript;
  if (!script) return;

  const projectId = script.dataset.projectId;
  const apiUrl = (script.dataset.apiUrl || "http://localhost:8000").replace(/\/$/, "");
  const title = script.dataset.title || "AI Помощник";
  const buttonText = script.dataset.buttonText || "Спросить AI";
  const color = script.dataset.color || "#4f46e5";
  const placeholder = script.dataset.placeholder || "Задайте любой вопрос...";

  if (!projectId) {
    console.error("[Nexus AI] Укажите data-project-id");
    return;
  }

  const widgetId = "nexus-ai-widget";
  if (document.getElementById(widgetId)) return;

  const container = document.createElement("div");
  container.id = widgetId;
  container.innerHTML = `
    <style>
      #${widgetId} * { box-sizing: border-box; }
      #${widgetId} .nexus-btn {
        position: fixed; bottom: 24px; right: 24px; z-index: 99999;
        padding: 14px 22px; border-radius: 999px; border: none;
        background: ${color}; color: #fff; cursor: pointer;
        font-family: system-ui, sans-serif; font-size: 15px;
        box-shadow: 0 4px 16px rgba(0,0,0,.18);
      }
      #${widgetId} .nexus-panel {
        display: none; position: fixed; bottom: 84px; right: 24px;
        z-index: 99999; width: 360px; max-height: 480px;
        background: #fff; border: 1px solid #e5e7eb; border-radius: 16px;
        box-shadow: 0 8px 32px rgba(0,0,0,.15);
        font-family: system-ui, sans-serif; overflow: hidden;
        flex-direction: column;
      }
      #${widgetId} .nexus-panel.open { display: flex; }
      #${widgetId} .nexus-header {
        padding: 14px 16px; background: ${color}; color: #fff;
        font-weight: 600; font-size: 15px;
      }
      #${widgetId} .nexus-messages {
        flex: 1; overflow-y: auto; padding: 12px 16px;
        min-height: 200px; max-height: 320px;
      }
      #${widgetId} .nexus-msg {
        margin-bottom: 10px; font-size: 14px; line-height: 1.5;
        padding: 8px 12px; border-radius: 10px; word-break: break-word;
      }
      #${widgetId} .nexus-msg.user {
        background: #f3f4f6; color: #111827; margin-left: 24px;
      }
      #${widgetId} .nexus-msg.bot {
        background: #eef2ff; color: #1e1b4b; margin-right: 24px;
      }
      #${widgetId} .nexus-input-row {
        display: flex; gap: 8px; padding: 12px 16px;
        border-top: 1px solid #e5e7eb;
      }
      #${widgetId} .nexus-input {
        flex: 1; padding: 10px 12px; border: 1px solid #d1d5db;
        border-radius: 10px; font-size: 14px; outline: none;
      }
      #${widgetId} .nexus-send {
        padding: 10px 16px; border: none; border-radius: 10px;
        background: ${color}; color: #fff; cursor: pointer; font-size: 14px;
      }
    </style>
    <button class="nexus-btn" id="nexus-toggle">${buttonText}</button>
    <div class="nexus-panel" id="nexus-panel">
      <div class="nexus-header">${title}</div>
      <div class="nexus-messages" id="nexus-messages">
        <div class="nexus-msg bot">Привет! Задайте любой вопрос — я постараюсь помочь.</div>
      </div>
      <div class="nexus-input-row">
        <input class="nexus-input" id="nexus-input" type="text" placeholder="${placeholder}" />
        <button class="nexus-send" id="nexus-send">→</button>
      </div>
    </div>
  `;
  document.body.appendChild(container);

  const toggle = document.getElementById("nexus-toggle");
  const panel = document.getElementById("nexus-panel");
  const messages = document.getElementById("nexus-messages");
  const input = document.getElementById("nexus-input");
  const sendBtn = document.getElementById("nexus-send");

  function addMessage(text, role) {
    const div = document.createElement("div");
    div.className = `nexus-msg ${role}`;
    div.textContent = text;
    messages.appendChild(div);
    messages.scrollTop = messages.scrollHeight;
  }

  async function sendQuestion() {
    const question = input.value.trim();
    if (!question) return;

    input.value = "";
    addMessage(question, "user");
    addMessage("Думаю...", "bot");
    const thinking = messages.lastChild;

    try {
      const res = await fetch(`${apiUrl}/api/projects/${projectId}/query`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ project_id: Number(projectId), question }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        thinking.textContent = err.detail || "Ошибка сервера";
        return;
      }

      const data = await res.json();
      thinking.textContent = data.answer || "Ответ не получен";
    } catch {
      thinking.textContent = "Не удалось связаться с сервером";
    }
  }

  toggle?.addEventListener("click", () => panel.classList.toggle("open"));
  sendBtn?.addEventListener("click", sendQuestion);
  input?.addEventListener("keydown", (e) => {
    if (e.key === "Enter") sendQuestion();
  });
})();
