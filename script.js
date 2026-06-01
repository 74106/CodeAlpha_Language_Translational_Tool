const languages = [
  { code: "as", name: "Assamese", speech: "as-IN" },
  { code: "bn", name: "Bengali", speech: "bn-IN" },
  { code: "gu", name: "Gujarati", speech: "gu-IN" },
  { code: "hi", name: "Hindi", speech: "hi-IN" },
  { code: "kn", name: "Kannada", speech: "kn-IN" },
  { code: "ml", name: "Malayalam", speech: "ml-IN" },
  { code: "mr", name: "Marathi", speech: "mr-IN" },
  { code: "ne", name: "Nepali", speech: "ne-NP" },
  { code: "or", name: "Odia", speech: "or-IN" },
  { code: "pa", name: "Punjabi", speech: "pa-IN" },
  { code: "sa", name: "Sanskrit", speech: "sa-IN" },
  { code: "sd", name: "Sindhi", speech: "sd-IN" },
  { code: "ta", name: "Tamil", speech: "ta-IN" },
  { code: "te", name: "Telugu", speech: "te-IN" },
  { code: "ur", name: "Urdu", speech: "ur-IN" }
];

const sourceLanguage = document.querySelector("#sourceLanguage");
const targetLanguage = document.querySelector("#targetLanguage");
const sourceText = document.querySelector("#sourceText");
const translatedText = document.querySelector("#translatedText");
const characterCount = document.querySelector("#characterCount");
const statusText = document.querySelector("#statusText");
const translateButton = document.querySelector("#translateButton");
const clearText = document.querySelector("#clearText");
const copyText = document.querySelector("#copyText");
const speakText = document.querySelector("#speakText");
const swapLanguages = document.querySelector("#swapLanguages");
const themeToggle = document.querySelector("#themeToggle");

let lastTranslation = "";
let availableVoices = [];

function fillLanguageSelects() {
  const options = languages
    .map((language) => `<option value="${language.code}">${language.name}</option>`)
    .join("");

  sourceLanguage.innerHTML = options;
  targetLanguage.innerHTML = options;
  sourceLanguage.value = "hi";
  targetLanguage.value = "ta";
}

function setStatus(message, isError = false) {
  statusText.textContent = message;
  statusText.classList.toggle("is-error", isError);
}

function updateCharacterCount() {
  characterCount.textContent = `${sourceText.value.length} / ${sourceText.maxLength}`;
}

function updateOutput(text, placeholder = false) {
  translatedText.textContent = text;
  lastTranslation = placeholder ? "" : text;
  copyText.disabled = placeholder;
  speakText.disabled = placeholder;
}

async function translateText() {
  const text = sourceText.value.trim();
  const source = sourceLanguage.value;
  const target = targetLanguage.value;

  if (!text) {
    updateOutput("Please enter text to translate.", true);
    setStatus("Waiting for input", true);
    sourceText.focus();
    return;
  }

  if (source === target) {
    updateOutput("Please choose two different languages.", true);
    setStatus("Same language", true);
    return;
  }

  setStatus("Translating");
  translateButton.disabled = true;
  updateOutput("Translating your text...", true);

  try {
    const url = new URL("https://translate.googleapis.com/translate_a/single");
    url.searchParams.set("client", "gtx");
    url.searchParams.set("sl", source);
    url.searchParams.set("tl", target);
    url.searchParams.set("dt", "t");
    url.searchParams.set("q", text);

    const response = await fetch(url);

    if (!response.ok) {
      throw new Error("Translation service is not responding.");
    }

    const data = await response.json();
    const result = data?.[0]?.map((item) => item?.[0]).join("");

    if (!result) {
      throw new Error("No translation was returned.");
    }

    updateOutput(result);
    setStatus("Complete");
  } catch (error) {
    updateOutput("Unable to translate right now. Please check your internet connection and try again.", true);
    setStatus("API error", true);
  } finally {
    translateButton.disabled = false;
  }
}

async function copyTranslation() {
  if (!lastTranslation) return;

  try {
    await navigator.clipboard.writeText(lastTranslation);
    setStatus("Copied");
  } catch (error) {
    setStatus("Copy failed", true);
  }
}

function loadVoices() {
  if (!window.speechSynthesis) return;
  availableVoices = window.speechSynthesis.getVoices();
}

function getTargetSpeechLanguage() {
  const selectedLanguage = languages.find((language) => language.code === targetLanguage.value);
  return selectedLanguage ? selectedLanguage.speech : targetLanguage.value;
}

function getVoiceForLanguage(languageCode) {
  const shortCode = languageCode.split("-")[0];
  return availableVoices.find((voice) => voice.lang === languageCode)
    || availableVoices.find((voice) => voice.lang.toLowerCase().startsWith(`${shortCode}-`));
}

function speakTranslation() {
  if (!lastTranslation || !window.speechSynthesis) return;

  loadVoices();

  const speechLanguage = getTargetSpeechLanguage();
  const voice = getVoiceForLanguage(speechLanguage);

  if (!voice) {
    setStatus("Voice unavailable", true);
    return;
  }

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(lastTranslation);
  utterance.lang = speechLanguage;
  utterance.voice = voice;
  window.speechSynthesis.speak(utterance);
  setStatus("Speaking");
}

function swapSelectedLanguages() {
  const source = sourceLanguage.value;
  sourceLanguage.value = targetLanguage.value;
  targetLanguage.value = source;

  if (lastTranslation) {
    sourceText.value = lastTranslation;
    updateCharacterCount();
    updateOutput("Click Translate to convert the swapped text.", true);
    setStatus("Swapped");
  }
}

function clearInput() {
  sourceText.value = "";
  updateCharacterCount();
  updateOutput("Your translation will appear here.", true);
  setStatus("Ready");
  sourceText.focus();
}

function toggleTheme() {
  document.body.classList.toggle("dark");
  const isDark = document.body.classList.contains("dark");
  localStorage.setItem("translation-theme", isDark ? "dark" : "light");
}

function loadTheme() {
  if (localStorage.getItem("translation-theme") === "dark") {
    document.body.classList.add("dark");
  }
}

fillLanguageSelects();
loadTheme();
loadVoices();
updateCharacterCount();

if (window.speechSynthesis) {
  window.speechSynthesis.onvoiceschanged = loadVoices;
}

translateButton.addEventListener("click", translateText);
clearText.addEventListener("click", clearInput);
copyText.addEventListener("click", copyTranslation);
speakText.addEventListener("click", speakTranslation);
swapLanguages.addEventListener("click", swapSelectedLanguages);
themeToggle.addEventListener("click", toggleTheme);

sourceText.addEventListener("input", () => {
  updateCharacterCount();
  if (!sourceText.value.trim()) {
    updateOutput("Your translation will appear here.", true);
    setStatus("Ready");
  }
});

sourceText.addEventListener("keydown", (event) => {
  if (event.ctrlKey && event.key === "Enter") {
    translateText();
  }
});
