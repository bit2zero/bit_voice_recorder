import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

i18n
  // detect user language
  // learn more: https://github.com/i18next/i18next-browser-languagedetector
  .use(LanguageDetector)
  // pass the i18n instance to react-i18next.
  .use(initReactI18next)
  // init i18next
  // for all options read: https://www.i18next.com/overview/configuration-options
  .init({
    debug: true, // 開発中はtrue、本番ではfalse
    fallbackLng: 'en', // 検出された言語のリソースがない場合に使用する言語
    interpolation: {
      escapeValue: false, // react already safes from xss
    },
    resources: {
      en: {
        translation: require('../public/locales/en/translation.json'),
      },
      ja: {
        translation: require('../public/locales/ja/translation.json'),
      },
    },
    detection: {
      order: ['localStorage', 'navigator'], // 優先順位: ローカルストレージ -> ブラウザ言語
      caches: ['localStorage'], // 検出した言語をローカルストレージにキャッシュ
    },
  });

export default i18n;