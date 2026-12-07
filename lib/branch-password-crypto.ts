import crypto from "crypto";

function getEncryptionKey(): Buffer {
  const secret =
    process.env.AUTH_SECRET ||
    process.env.MONGODB_URI ||
    "cripcccode-fallback-dev-secret";
  return crypto.createHash("sha256").update(`branch-pwd:${secret}`).digest();
}

/**
 * Encrypts a Branch Admin's original password with AES-256-GCM so Super Admin
 * can reveal it later while storing ciphertext at rest.
 */
export function encryptBranchPassword(plainText: string): string {
  if (!plainText) return "";
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", getEncryptionKey(), iv);
  const encrypted = Buffer.concat([
    cipher.update(plainText, "utf8"),
    cipher.final(),
  ]);
  const authTag = cipher.getAuthTag();
  return `${iv.toString("base64url")}.${authTag.toString("base64url")}.${encrypted.toString("base64url")}`;
}

/** Decrypts a stored AES-256-GCM Branch Admin password back to plaintext. */
export function decryptBranchPassword(payload: string): string {
  if (!payload) return "";
  const parts = payload.split(".");
  if (parts.length !== 3) return "";

  try {
    const [ivB64, tagB64, dataB64] = parts;
    const decipher = crypto.createDecipheriv(
      "aes-256-gcm",
      getEncryptionKey(),
      Buffer.from(ivB64, "base64url")
    );
    decipher.setAuthTag(Buffer.from(tagB64, "base64url"));
    const decrypted = Buffer.concat([
      decipher.update(Buffer.from(dataB64, "base64url")),
      decipher.final(),
    ]);
    return decrypted.toString("utf8");
  } catch {
    return "";
  }
}
