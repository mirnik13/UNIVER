(() => {
  "use strict";

  // >>> Укажите ID проекта из ответа POST /projects <<<
  const PROJECT_ID = 11;
  const API_URL = "http://localhost:8000";

  const widget = document.getElementById("nexus-widget");
  const toggle = document.getElementById("nexus-toggle");
  const panel = document.getElementById("nexus-panel");
  const form = document.getElementById("nexus-form");
  const input = document.getElementById("nexus-input");
  const sendBtn = document.getElementById("nexus-send");
  const messages = document.getElementById("nexus-messages");

  function scrollToBottom() {
    messages.scrollTop = messages.scrollHeight;
  }

  function addMessage(text, type) {
    const el = document.createElement("div");
    el.className = `msg ${type}`;
    el.textContent = text;
    messages.appendChild(el);
    scrollToBottom();
    return el;
  }

  function toggleChat() {
    const isOpen = widget.classList.toggle("is-open");
    panel.hidden = !isOpen;
    if (isOpen) {
      input.focus();
      scrollToBottom();
    }
  }

  async function sendMessage(event) {
    event.preventDefault();

    const question = input.value.trim();
    if (!question) return;

    addMessage(question, "user");
    input.value = "";
    sendBtn.disabled = true;

    const typing = addMessage("Печатает...", "bot typing");

    try {
      const response = await fetch(`${API_URL}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          project_id: PROJECT_ID,
          question,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        const detail =
          typeof data.detail === "string"
            ? data.detail
            : `Ошибка ${response.status}`;
        typing.className = "msg error";
        typing.textContent = detail;
        return;
      }

      typing.className = "msg bot";
      typing.textContent = data.answer || "Пустой ответ";
      scrollToBottom();
    } catch (error) {
      typing.className = "msg error";
      typing.textContent =
        "Не удалось связаться с сервером. Запустите backend: python main.py";
      console.error(error);
    } finally {
      sendBtn.disabled = false;
      input.focus();
    }
  }

  toggle.addEventListener("click", toggleChat);
  form.addEventListener("submit", sendMessage);
})();
