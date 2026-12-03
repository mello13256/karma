/**
 * Configuração Web do Firebase (projeto karma-e9989).
 * Não é segredo: o Firebase foi feito para ela ir no JavaScript do site.
 * Quem protege os dados são as regras em firestore.rules.
 * Para usar outro projeto em desenvolvimento, define as variáveis VITE_FIREBASE_* no .env.
 */
const env = import.meta.env

export const firebaseConfig = {
  apiKey: env.VITE_FIREBASE_API_KEY || 'AIzaSyDBnbgTerCCTM__3ipwRRo3Mh9lq6G2prY',
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN || 'karma-e9989.firebaseapp.com',
  projectId: env.VITE_FIREBASE_PROJECT_ID || 'karma-e9989',
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET || 'karma-e9989.firebasestorage.app',
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID || '274459617900',
  appId: env.VITE_FIREBASE_APP_ID || '1:274459617900:web:d20956b17c4434afb60649',
}
