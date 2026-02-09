import CryptoJS from 'crypto-js';
import * as SecureStore from 'expo-secure-store';
import '../polyfills';

const MASTER_KEY_STORAGE_KEY = 'secure_notes_master_key';

export const encryptionService = {
  /**
   * Derives a key from a password and salt using PBKDF2
   */
  async deriveKey(password: string, salt: string): Promise<string> {
    const key = CryptoJS.PBKDF2(password, salt, {
      keySize: 256 / 32,
      iterations: 10000,
    });
    return key.toString();
  },

  /**
   * Encrypts a string using a key
   */
  encrypt(text: string, key: string): string {
    return CryptoJS.AES.encrypt(text, key).toString();
  },

  /**
   * Decrypts a string using a key
   */
  decrypt(ciphertext: string, key: string): string {
    const bytes = CryptoJS.AES.decrypt(ciphertext, key);
    return bytes.toString(CryptoJS.enc.Utf8);
  },

  /**
   * Stores the derived key securely (optional, or store master password)
   */
  async setMasterKey(key: string) {
    await SecureStore.setItemAsync(MASTER_KEY_STORAGE_KEY, key);
  },

  /**
   * Retrieves the master key from secure storage
   */
  async getMasterKey(): Promise<string | null> {
    return await SecureStore.getItemAsync(MASTER_KEY_STORAGE_KEY);
  },

  /**
   * Removes the master key (logout)
   */
  async clearMasterKey() {
    await SecureStore.deleteItemAsync(MASTER_KEY_STORAGE_KEY);
  },

  /**
   * Generates a random salt
   */
  generateSalt(): string {
    return CryptoJS.lib.WordArray.random(128 / 8).toString();
  }
};
