/**
 * Polyfills pour React Native / Expo
 * Ce fichier DOIT être importé en premier dans TOUS les fichiers qui utilisent crypto
 */
import { Buffer } from 'buffer';
import * as Crypto from 'expo-crypto';

// Polyfill Buffer
if (typeof global.Buffer === 'undefined') {
  global.Buffer = Buffer;
}

// Polyfill crypto.getRandomValues
if (typeof global.crypto !== 'object') {
  global.crypto = {} as any;
}

// Force le polyfill même si crypto existe déjà
global.crypto.getRandomValues = (array: any) => {
  console.log('[Polyfill] getRandomValues called with array length:', array?.length);
  try {
    return Crypto.getRandomValues(array);
  } catch (error) {
    console.error('[Polyfill] Error in getRandomValues:', error);
    throw error;
  }
};

// Polyfill crypto.randomUUID si nécessaire
if (typeof global.crypto.randomUUID !== 'function') {
  global.crypto.randomUUID = () => {
    const bytes = new Uint8Array(16);
    Crypto.getRandomValues(bytes);
    
    // Set version (4) and variant bits
    bytes[6] = (bytes[6] & 0x0f) | 0x40;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;
    
    const hex = Array.from(bytes)
      .map(b => b.toString(16).padStart(2, '0'))
      .join('');
    
    return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
  };
}

console.log('[Polyfill] Crypto polyfills initialized successfully');
