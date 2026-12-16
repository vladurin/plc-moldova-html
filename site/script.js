// 1. Мобильное меню. Класс open включает правило nav.open в CSS.
const menu = document.querySelector("#menu");
const nav = document.querySelector("#navigation");

function showMenu(open) {
  nav.classList.toggle("open", open);
  menu.setAttribute("aria-expanded", String(open));
  menu.textContent = open ? "×" : "☰";
}

menu.addEventListener("click", () => showMenu(!nav.classList.contains("open")));
nav.addEventListener("click", () => showMenu(false));
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && nav.classList.contains("open")) {
    showMenu(false);
    menu.focus();
  }
});

// 2. Ссылка на услугу подставляет тему только в пустое поле.
const form = document.querySelector("#request");
const task = form.elements.task;
const statusLine = document.querySelector("#status");
const submit = form.querySelector("button");

document.querySelectorAll("[data-service]").forEach(link => {
  link.addEventListener("click", () => {
    if (!task.value.trim()) task.value = link.dataset.service;
    statusLine.textContent = "";
  });
});

// 3. Только размещённая копия PLC Moldova отправляет данные.
const practice = location.origin !== "https://plc-moldova-html.early-badge-6163.chatgpt.site";
if (practice) {
  document.querySelector("#practice").hidden = false;
  submit.textContent = submit.dataset.check;
}

function validContact(contact) {
  const email = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
  const phone = /^\+?[\d ()-]+$/;
  const digits = contact.replace(/\D/g, "");
  return email.test(contact) || (phone.test(contact) && digits.length >= 6 && digits.length <= 15);
}

function message(key, error = false) {
  statusLine.classList.toggle("error", error);
  statusLine.textContent = statusLine.dataset[key];
}

form.addEventListener("input", () => { statusLine.textContent = ""; });

// 4. Браузер уже проверил required. Теперь убираем пробелы и проверяем контакт.
form.addEventListener("submit", async event => {
  event.preventDefault();
  if (submit.disabled) return;
  const fields = new FormData(form);
  const data = {
    name: fields.get("name").trim(),
    contact: fields.get("contact").trim(),
    task: fields.get("task").trim(),
    consent: fields.has("consent"),
    language: document.documentElement.lang,
    website: fields.get("website")
  };

  if (!data.name || !data.task || !validContact(data.contact) || !data.consent || data.website) {
    return message("invalid", true);
  }
  if (practice) return message("checked");

  // 5. Сервер должен подтвердить сохранение до очистки полей.
  submit.disabled = true;
  message("sending");
  try {
    const response = await fetch(form.action, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });
    const result = await response.json();
    if (!response.ok || result.ok !== true) throw new Error("Request failed");
    form.reset();
    message("success");
  } catch {
    message("error", true);
  } finally {
    submit.disabled = false;
  }
});
submit.disabled = false;
