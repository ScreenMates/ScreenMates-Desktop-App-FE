import CryptoJS from 'crypto-js';

// A "Secret" key derived from machine-specific info if possible, 
// but for MVP we use a hardcoded salt + app ID.
const SECRET_SALT = 'letswatch_v1_premium_salt';

export const secureStorage = {
  setItem: (key, value) => {
    try {
      const encrypted = CryptoJS.AES.encrypt(JSON.stringify(value), SECRET_SALT).toString();
      localStorage.setItem(`s_${key}`, encrypted);
    } catch (e) {
      console.error('SecureStorage save error:', e);
    }
  },

  getItem: (key) => {
    try {
      const encrypted = localStorage.getItem(`s_${key}`);
      if (!encrypted) return null;
      const bytes = CryptoJS.AES.decrypt(encrypted, SECRET_SALT);
      const decryptedData = JSON.parse(bytes.toString(CryptoJS.enc.Utf8));
      return decryptedData;
    } catch (e) {
      console.error('SecureStorage read error:', e);
      return null;
    }
  },

  removeItem: (key) => {
    localStorage.removeItem(`s_${key}`);
  }
};
