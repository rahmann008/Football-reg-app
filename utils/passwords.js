const crypto = require('crypto');
const { promisify } = require('util');
const scrypt = promisify(crypto.scrypt);

const KEY_LENGTH = 64;

async function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derivedKey = await scrypt(password, salt, KEY_LENGTH);
  return `scrypt$${salt}$${derivedKey.toString('hex')}`;
}

async function verifyPassword(password, storedValue) {
  if (!storedValue) return { valid: false, needsRehash: false };

  if (storedValue.startsWith('scrypt$')) {
    const [, salt, encodedKey] = storedValue.split('$');
    if (!salt || !encodedKey) return { valid: false, needsRehash: false };
    const storedKey = Buffer.from(encodedKey, 'hex');
    const derivedKey = await scrypt(password, salt, storedKey.length);
    return {
      valid: storedKey.length === derivedKey.length && crypto.timingSafeEqual(storedKey, derivedKey),
      needsRehash: false
    };
  }

  // A one-time migration path for legacy plaintext records created by the original signup route.
  // Legacy bcrypt records must use the password-reset endpoint because this package has no native dependency.
  if (!storedValue.startsWith('$2')) {
    const supplied = Buffer.from(password);
    const stored = Buffer.from(storedValue);
    return {
      valid: supplied.length === stored.length && crypto.timingSafeEqual(supplied, stored),
      needsRehash: true
    };
  }

  return { valid: false, needsRehash: false, passwordResetRequired: true };
}

module.exports = { hashPassword, verifyPassword };
