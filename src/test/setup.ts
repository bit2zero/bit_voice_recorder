import 'core-js/actual/structured-clone';
import '@testing-library/jest-dom';
import 'fake-indexeddb/auto';

// i18nのモック
jest.mock('react-i18next', () => ({
  // this mock makes sure any components using the translate hook can use it without a warning being shown
  useTranslation: () => {
    return {
      t: (str: string) => str, // キーをそのまま返すシンプルなモック
      i18n: {
        changeLanguage: () => new Promise(() => {}),
      },
    };
  },
  initReactI18next: {
    type: '3rdParty',
    init: () => {},
  },
}));

// Mock global APIs that are not available in JSDOM

// MediaRecorder
global.MediaRecorder = jest.fn().mockImplementation(() => ({
  start: jest.fn(),
  stop: jest.fn(),
  pause: jest.fn(),
  resume: jest.fn(),
  addEventListener: jest.fn(),
  removeEventListener: jest.fn(),
  ondataavailable: null,
  onstop: null,
})) as any;

// MediaDevices
if (!navigator.mediaDevices) {
  Object.defineProperty(navigator, 'mediaDevices', {
    value: {
      getUserMedia: jest.fn().mockResolvedValue({
        getTracks: () => [{ stop: jest.fn() }],
      }),
    },
    writable: true,
  });
}

// AudioContext
global.AudioContext = jest.fn().mockImplementation(() => ({
  createMediaStreamSource: () => ({ connect: jest.fn() }),
  createAnalyser: () => ({
    fftSize: 2048,
    getByteFrequencyData: jest.fn(function(array) {
      // Fill the array with some dummy data
      for (let i = 0; i < array.length; i++) {
        array[i] = Math.random() * 255;
      }
    }),
    connect: jest.fn(),
  }),
  close: jest.fn(),
})) as any;

// URL.createObjectURL
global.URL.createObjectURL = jest.fn();
global.URL.revokeObjectURL = jest.fn();