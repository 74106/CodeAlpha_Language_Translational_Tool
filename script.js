const languages = [
  { code: "en", name: "English" },
  { code: "as", name: "Assamese" },
  { code: "bn", name: "Bengali" },
  { code: "gu", name: "Gujarati" },
  { code: "hi", name: "Hindi" },
  { code: "kn", name: "Kannada" },
  { code: "ml", name: "Malayalam" },
  { code: "mr", name: "Marathi" },
  { code: "ne", name: "Nepali" },
  { code: "or", name: "Odia" },
  { code: "pa", name: "Punjabi" },
  { code: "sa", name: "Sanskrit" },
  { code: "sd", name: "Sindhi" },
  { code: "ta", name: "Tamil" },
  { code: "te", name: "Telugu" },
  { code: "ur", name: "Urdu" }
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
let speechVoices = [];
const speechSupported = "speechSynthesis" in window;

const speechLanguageMap = {
  en: "en-US",
  as: "as-IN",
  bn: "bn-IN",
  gu: "gu-IN",
  hi: "hi-IN",
  kn: "kn-IN",
  ml: "ml-IN",
  mr: "mr-IN",
  ne: "ne-NP",
  or: "or-IN",
  pa: "pa-IN",
  sa: "sa-IN",
  sd: "sd-PK",
  ta: "ta-IN",
  te: "te-IN",
  ur: "ur-PK"
};

function loadSpeechVoices() {
  if (!speechSupported) {
    speakText.disabled = true;
    speakText.title = "Speech synthesis is not supported in this browser.";
    return;
  }

  function refreshVoices() {
    speechVoices = window.speechSynthesis.getVoices() || [];
    updateSpeakButtonState();
  }

  refreshVoices();
  if (!speechVoices.length) {
    window.speechSynthesis.addEventListener("voiceschanged", refreshVoices);
  }
}

function updateSpeakButtonState() {
  speakText.disabled = !speechSupported || !lastTranslation;
  if (!speechSupported) {
    speakText.title = "Speech synthesis is not supported in this browser.";
  } else if (!lastTranslation) {
    speakText.title = "Translate text first to enable speech.";
  } else {
    speakText.title = "Speak the translated text.";
  }
}

function findVoiceForLanguage(languageCode) {
  const locale = speechLanguageMap[languageCode] || languageCode;
  const normalizedLocale = locale.toLowerCase();
  const normalizedLang = languageCode.toLowerCase();

  const exactMatch = speechVoices.find((voice) =>
    voice.lang.toLowerCase() === normalizedLocale
  );
  if (exactMatch) return exactMatch;

  const prefixMatch = speechVoices.find((voice) =>
    voice.lang.toLowerCase().startsWith(normalizedLang)
  );
  if (prefixMatch) return prefixMatch;

  const containsMatch = speechVoices.find((voice) =>
    voice.lang.toLowerCase().includes(normalizedLang)
  );
  if (containsMatch) return containsMatch;

  return speechVoices.find((voice) => voice.lang.toLowerCase().startsWith("en")) || null;
}

function fillLanguageSelects() {
  const options = languages
    .map((language) => `<option value="${language.code}">${language.name}</option>`)
    .join("");

  sourceLanguage.innerHTML = options;
  targetLanguage.innerHTML = options;
  sourceLanguage.value = "hi";
  targetLanguage.value = "en";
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
  updateSpeakButtonState();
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

function speakTranslation() {
  if (!lastTranslation || !speechSupported) return;

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(lastTranslation);
  const languageCode = targetLanguage.value;
  const locale = speechLanguageMap[languageCode] || languageCode;

  utterance.lang = locale;
  const voice = findVoiceForLanguage(languageCode);
  if (voice) {
    utterance.voice = voice;
    setStatus("Speaking");
  } else {
    setStatus("Selected language voice unavailable; using fallback voice.");
  }

  window.speechSynthesis.speak(utterance);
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
loadSpeechVoices();
updateCharacterCount();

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
