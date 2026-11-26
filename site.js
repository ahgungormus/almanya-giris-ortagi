const form = document.getElementById("brief");
const draft = document.getElementById("draft-output");
const emailLink = document.getElementById("mail-open");
const status = document.getElementById("form-status");
const languageButtons = document.querySelectorAll("[data-lang]");
const preferenceKey = "almanya-giris-ortagi-language";
let language = "tr";

function startingLanguage() {
  const requested = new URLSearchParams(window.location.search).get("lang");
  if (Object.hasOwn(translations, requested)) return requested;

  try {
    const saved = localStorage.getItem(preferenceKey);
    if (Object.hasOwn(translations, saved)) return saved;
  } catch {
    // The site can still use the browser language when storage is restricted.
  }

  const browserLanguage = navigator.language?.split("-")[0].toLowerCase();
  return Object.hasOwn(translations, browserLanguage) ? browserLanguage : "tr";
}

function updateDraft() {
  const text = translations[language];
  const data = new FormData(form);
  const name = data.get("name").trim() || "[…]";
  const company = data.get("company").trim() || "[…]";
  const sector = data.get("sector");
  const industry = sector ? text["o_" + sector] : "[…]";
  const goal = data.get("goal").trim() || "[…]";
  draft.value = [
    text.greeting,
    "",
    text.request,
    "",
    text.f_name + ": " + name,
    text.f_company + ": " + company,
    text.f_sector + ": " + industry,
    text.f_goal_message + ": " + goal,
    "",
    text.close,
    "",
    text.signoff,
    name
  ].join("\n");
  emailLink.href = "mailto:?subject=" + encodeURIComponent(text.subject) +
    "&body=" + encodeURIComponent(draft.value.replaceAll("\n", "\r\n"));
}

function applyLanguage(nextLanguage) {
  language = nextLanguage;
  const text = translations[language];
  document.documentElement.lang = language;
  document.title = text.brand;
  document.querySelector('meta[name="description"]').content = text.description;

  document.querySelectorAll("[data-i18n]").forEach((element) => {
    element.textContent = text[element.dataset.i18n];
  });
  document.querySelectorAll("[data-i18n-label]").forEach((element) => {
    element.setAttribute("aria-label", text[element.dataset.i18nLabel]);
  });
  document.querySelector("[data-i18n-alt]").alt = text.hero_alt;
  languageButtons.forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.lang === language));
  });
  status.textContent = "";
  updateDraft();
}

languageButtons.forEach((button) => {
  button.addEventListener("click", () => {
    applyLanguage(button.dataset.lang);
    try {
      localStorage.setItem(preferenceKey, language);
    } catch {
      // The current language is still applied.
    }
    if (window.location.protocol === "http:" || window.location.protocol === "https:") {
      const url = new URL(window.location.href);
      url.searchParams.set("lang", language);
      history.replaceState(null, "", url);
    }
  });
});

form.addEventListener("submit", (event) => event.preventDefault());
form.addEventListener("input", () => {
  status.textContent = "";
  updateDraft();
});

document.getElementById("copy-message").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(draft.value);
    status.textContent = translations[language].st_copied;
  } catch {
    draft.focus();
    draft.select();
    status.textContent = translations[language].st_selected;
  }
});

applyLanguage(startingLanguage());
form.hidden = false;
document.querySelector(".languages").hidden = false;
