import crypto from "crypto";

function getEncryptionKey() {
  const envKey = process.env.ENCRYPTION_KEY?.trim();
  if (envKey && /^[0-9a-fA-F]{64}$/.test(envKey)) {
    return Buffer.from(envKey, "hex");
  }
  if (envKey && envKey.length >= 16) {
    return crypto.createHash("sha256").update(envKey).digest();
  }
  const jwtFallback = process.env.JWT_SECRET?.trim();
  if (jwtFallback) {
    return crypto.createHash("sha256").update(`vault:${jwtFallback}`).digest();
  }
  throw new Error("ENCRYPTION_KEY (64 hex chars) must be set in server/.env.");
}

export function encryptSecret(plainText) {
  if (!plainText) return "";
  const key = getEncryptionKey();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([cipher.update(String(plainText), "utf8"), cipher.final()]);
  const authTag = cipher.getAuthTag();
  return `${iv.toString("hex")}:${authTag.toString("hex")}:${encrypted.toString("hex")}`;
}

export function decryptSecret(cipherText) {
  if (!cipherText) return "";
  const parts = String(cipherText).split(":");
  if (parts.length !== 3) return cipherText;
  try {
    const key = getEncryptionKey();
    const [ivHex, tagHex, dataHex] = parts;
    const decipher = crypto.createDecipheriv(
      "aes-256-gcm",
      key,
      Buffer.from(ivHex, "hex")
    );
    decipher.setAuthTag(Buffer.from(tagHex, "hex"));
    const decrypted = Buffer.concat([
      decipher.update(Buffer.from(dataHex, "hex")),
      decipher.final(),
    ]);
    return decrypted.toString("utf8");
  } catch {
    return "";
  }
}
