import crypto from "crypto";

export type ElGamalCipherPair = { a: number; b: number };

export class CryptoService {
  static generateRsaKeyPair(): { publicKey: string; privateKey: string } {
    const { publicKey, privateKey } = crypto.generateKeyPairSync("rsa", {
      modulusLength: 2048,
      publicKeyEncoding: { type: "spki", format: "pem" },
      privateKeyEncoding: { type: "pkcs8", format: "pem" },
    });

    return { publicKey, privateKey };
  }

  static rsaEncrypt(data: string, publicKey: string): string {
    const buffer = Buffer.from(data, "utf8");
    const encryptedData = crypto.publicEncrypt(
      {
        key: publicKey,
        padding: crypto.constants.RSA_PKCS1_OAEP_PADDING,
      },
      buffer
    );
    return encryptedData.toString("base64");
  }

  static rsaDecrypt(data: string, privateKey: string): string {
    const buffer = Buffer.from(data, "base64");
    const decryptedData = crypto.privateDecrypt(
      {
        key: privateKey,
        padding: crypto.constants.RSA_PKCS1_OAEP_PADDING,
      },
      buffer
    );
    return decryptedData.toString("utf8");
  }

  private static modPow(base: number, exponent: number, mod: number): number {
    let result = 1;
    let b = base % mod;
    let e = exponent;

    while (e > 0) {
      if (e % 2 === 1) {
        result = (result * b) % mod;
      }
      b = (b * b) % mod;
      e = Math.floor(e / 2);
    }

    return result;
  }

  static encryptElGamal(
    p: number,
    g: number,
    x: number,
    originalString: string
  ): string {
    const y = this.modPow(g, x, p);
    const cipher: ElGamalCipherPair[] = [];

    for (const char of originalString) {
      const m = char.charCodeAt(0);
      if (m >= p) {
        throw new Error(`Symbol code ${m} is greater than p=${p}`);
      }

      const k = Math.floor(Math.random() * (p - 2)) + 1;
      const a = this.modPow(g, k, p);
      const b = (this.modPow(y, k, p) * m) % p;
      cipher.push({ a, b });
    }

    return cipher.map((pair) => `${pair.a} ${pair.b}`).join(" ");
  }

  static decryptElGamal(p: number, x: number, encryptedText: string): string {
    const parts = encryptedText
      .trim()
      .split(/\s+/)
      .map((value) => Number(value));

    if (parts.length === 0) {
      return "";
    }

    if (parts.length % 2 !== 0 || parts.some((value) => Number.isNaN(value))) {
      throw new Error("Invalid El-Gamal cipher format");
    }

    let result = "";

    for (let i = 0; i < parts.length; i += 2) {
      const a = parts[i];
      const b = parts[i + 1];
      const ax = this.modPow(a, x, p);
      const inverse = this.modPow(ax, p - 2, p);
      const m = (b * inverse) % p;
      result += String.fromCharCode(m);
    }

    return result;
  }
}
