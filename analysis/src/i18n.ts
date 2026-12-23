import type { LanguageDetectorModule } from 'i18next';

import { useLanguages } from '@vantage/core-hooks';
import i18n from 'i18next';
import Backend from 'i18next-chained-backend';
import HttpApi from 'i18next-http-backend';
import LocalStorageBackend from 'i18next-localstorage-backend'; // primary use cache
import { initReactI18next } from 'react-i18next';

import { version } from '../package.json';

export const initI18n = (locale: string) => {
  const languageDetector: LanguageDetectorModule = {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    detect: () => useLanguages(locale),
    type: 'languageDetector',
  };
  return i18n
    .use(languageDetector)
    .use(Backend)
    .use(initReactI18next)
    .init({
      backend: {
        backendOptions: [
          {
            defaultVersion: version,
            prefix: 'i18n',
          },
          {
            loadPath: './static/i18n/{{lng}}.json',
            requestOptions: {
              cache: 'no-store',
            },
          },
        ],
        backends: [LocalStorageBackend, HttpApi],
      },
      debug: import.meta.env.PUBLIC_DEBUG === 'true',
      fallbackLng: 'en',
      interpolation: {
        escapeValue: false,
      },
      load: 'currentOnly',
      react: {
        transKeepBasicHtmlNodesFor: ['wbr', 'br', 'strong', 'i', 'p'],
      },
    });
};

export const initSnapI18n = () => {
  return i18n.use(initReactI18next).init({
    lng: 'en',
    resources: {
      en: {
        translation: {
          'error.desc': 'Something went wrong while displaying Lenovo Vantage.',
          'error.title': 'Aw, Snap!',
        },
      },
    },
  });
};
