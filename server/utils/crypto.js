import crypto from "crypto";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DEV_KEY_PATH = path.resolve(__dirname, "../data/.dev_key");

function getEncryptionKey() {
  const envKey = process.env.ENCRYPTION_KEY?.trim();
  if (envKey && /^[0-9a-fA-F]{64}$/.test(envKey)) {
    return Buffer.from(envKey, "hex");
  }
  if (envKey && envKey.length >= 16) {
    return crypto.createHash("sha256").update(envKey).digest();
  }
  // Auto-generate and persist a local development key so restarts preserve decryption
  fs.mkdirSync(path.dirname(DEV_KEY_PATH), { recursive: true });
  if (fs.existsSync(DEV_KEY_PATH)) {
    const saved = fs.readFileSync(DEV_KEY_PATH, "utf8").trim();
    if (/^[0-9a-fA-F]{64}$/.test(saved)) {
      return Buffer.from(saved, "hex");
    }
  }
  const generated = crypto.randomBytes(32);
  fs.writeFileSync(DEV_KEY_PATH, generated.toString("hex"), "utf8");
  return generated;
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
