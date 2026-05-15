import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import LanguageDetector from "i18next-browser-languagedetector";
import en from "../locales/en.json";
import zh from "../locales/zh.json";

const setHtmlLang = (lng) => {
  document.documentElement.lang = lng.startsWith("zh") ? "zh-CN" : "en";
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init(
    {
      resources: {
        en: { translation: en },
        zh: { translation: zh },
      },
      fallbackLng: "en",
      supportedLngs: ["en", "zh"],
      interpolation: { escapeValue: false },
      detection: {
        order: ["localStorage"],
        caches: ["localStorage"],
        lookupLocalStorage: "chat-app-lang",
      },
    },
    () => {
      setHtmlLang(i18n.language);
    }
  );

i18n.on("languageChanged", setHtmlLang);

export default i18n;
