import { createPublicKey, verify } from "node:crypto";

const SPKI_PREFIX = "302a300506032b6570032100";

/** Verifica a assinatura Ed25519 de uma interação do Discord. */
export function verifyDiscordSignature(opts: {
  publicKeyHex: string;
  signatureHex: string | null;
  timestamp: string | null;
  body: string;
}): boolean {
  const { publicKeyHex, signatureHex, timestamp, body } = opts;
  if (!signatureHex || !timestamp) return false;
  if (!/^[0-9a-fA-F]{64}$/.test(publicKeyHex)) return false;
  if (!/^[0-9a-fA-F]{128}$/.test(signatureHex)) return false;
  try {
    const key = createPublicKey({
      key: Buffer.from(SPKI_PREFIX + publicKeyHex, "hex"),
      format: "der",
      type: "spki",
    });
    return verify(
      null,
      Buffer.from(timestamp + body),
      key,
      Buffer.from(signatureHex, "hex"),
    );
  } catch {
    return false;
  }
}
