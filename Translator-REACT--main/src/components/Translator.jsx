import { useEffect, useState } from "react";
import { languages } from "../data/languages";
import LanguageSelector from "./LanguageSelector";
import "./Translator.css";

const Translator = () => {
  const [fromLang, setFromLang] = useState("en-GB");
  const [toLang, setToLang] = useState("hi-IN");
  const [inputText, setInputText] = useState("");
  const [outputText, setOutputText] = useState("Translation will appear here...");
  const [voices, setVoices] = useState([]);

  useEffect(() => {
    const loadVoices = () => {
      const availableVoices = speechSynthesis.getVoices();
      if (availableVoices.length > 0) {
        setVoices(availableVoices);
      }
    };
    loadVoices();
    speechSynthesis.addEventListener("voiceschanged", loadVoices);
    return () => {
      speechSynthesis.removeEventListener("voiceschanged", loadVoices);
    };
  }, []);

  const translateText = async () => {
    if (!inputText.trim()) {
      setOutputText("Please enter some text.");
      return;
    }
    setOutputText("Translating...");
    const from = fromLang.split("-")[0];
    const to = toLang.split("-")[0];
    try {
      const res = await fetch(
        `https://api.mymemory.translated.net/get?q=${encodeURIComponent(
          inputText
        )}&langpair=${from}|${to}`
      );
      const data = await res.json();
      if (data.responseData?.translatedText) {
        setOutputText(data.responseData.translatedText);
      } else {
        throw new Error("No translation found");
      }
    } catch {
      try {
        const res = await fetch("https://libretranslate.com/translate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ q: inputText, source: from, target: to }),
        });
        const data = await res.json();
        setOutputText(data.translatedText || "Translation failed.");
      } catch {
        setOutputText("API error! Please check your connection.");
      }
    }
  };

  const speakText = (type) => {
    const text = type === "input" ? inputText : outputText;
    const lang = type === "input" ? fromLang : toLang;
    if (!text || text === "Translating..." || text === "Please enter some text.") return;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    const voice =
      voices.find((v) => v.lang === lang) ||
      voices.find((v) => v.lang.startsWith(lang.split("-")[0])) ||
      voices[0];
    if (voice) {
      utterance.voice = voice;
    }
    speechSynthesis.cancel();
    speechSynthesis.speak(utterance);
  };

  const swapLanguages = () => {
    setFromLang(toLang);
    setToLang(fromLang);
  };

  return (
    <div className="app-container">
      <header className="app-header">
        <div className="logo">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 2L2 7L12 12L22 7L12 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M2 17L12 22L22 17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M2 12L12 17L22 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          <span className="logo-text">Translify</span>
        </div>
      </header>

      <main className="translator-card">
        <h1 className="title">Text Translator</h1>

        <div className="language-bar">
          <LanguageSelector
            id="fromLang"
            value={fromLang}
            onChange={(e) => setFromLang(e.target.value)}
            options={languages}
          />
          <button className="swap-button" onClick={swapLanguages} aria-label="Swap languages">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M7 15L12 10L17 15" />
              <path d="M17 9L12 14L7 9" />
            </svg>
          </button>
          <LanguageSelector
            id="toLang"
            value={toLang}
            onChange={(e) => setToLang(e.target.value)}
            options={languages}
          />
        </div>

        <div className="text-panels">
          <div className="text-panel">
            <textarea
              placeholder="Enter text here..."
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              aria-label="Input text"
            />
            <button
              className="speak-button"
              onClick={() => speakText("input")}
              aria-label="Speak input text"
              disabled={!inputText.trim()}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 1v14m-6-6l6 6 6-6" />
                <path d="M3 15h18" />
              </svg>
            </button>
          </div>

          <div className="text-panel">
            <textarea
              readOnly
              value={outputText}
              aria-label="Translated text"
            />
            <button
              className="speak-button"
              onClick={() => speakText("output")}
              aria-label="Speak translated text"
              disabled={!outputText || outputText.includes("Translating") || outputText.includes("error")}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 1v14m-6-6l6 6 6-6" />
                <path d="M3 15h18" />
              </svg>
            </button>
          </div>
        </div>

        <button
          className="translate-button"
          onClick={translateText}
          aria-label="Translate text"
          disabled={!inputText.trim()}
        >
          Translate
        </button>
      </main>
    </div>
  );
};

export default Translator;