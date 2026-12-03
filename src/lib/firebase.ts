import { initializeApp } from 'firebase/app'
import { connectAuthEmulator, getAuth } from 'firebase/auth'
import {
  connectFirestoreEmulator,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  type Firestore,
} from 'firebase/firestore'

import { firebaseConfig } from '@/config/firebase'

const env = import.meta.env

export const app = initializeApp(firebaseConfig)

export const auth = getAuth(app)
auth.languageCode = 'pt'

function createFirestore(): Firestore {
  try {
    // Cache em IndexedDB: a app abre offline e os registos sincronizam ao voltar a rede.
    return initializeFirestore(app, {
      localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
    })
  } catch {
    // Navegação privada ou IndexedDB indisponível: cai para cache em memória.
    return initializeFirestore(app, {})
  }
}

export const db = createFirestore()

if (env.VITE_USE_EMULATORS === 'true') {
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true })
  connectFirestoreEmulator(db, '127.0.0.1', 8080)
}
