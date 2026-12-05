// App-wide constants — dipindah dari src/App.jsx (tidak ada perubahan nilai).
export const APP_VERSION = "1.0.5";
export const UPDATE_JSON_URL = "https://gist.githubusercontent.com/Syahrrulll/a8ef3449ce95472e6bb3a5300bee66f4/raw/my-story-book.json";
export const CONTACT_EMAIL = "syahrulmubarak3225@gmail.com";

// --- DB & Storage constants (IndexedDB musik) ---
export const DB_NAME = 'MyStoryBookMusic';
export const DB_VERSION = 1;
export const STORE_NAME = 'songs';
export const ORDER_KEY = 'playlist_order';

// Nama modul Capacitor untuk dynamic import (dipakai di App.jsx).
export const CAP_APP = '@capacitor/app';
export const CAP_NOTIF = '@capacitor/local-notifications';
