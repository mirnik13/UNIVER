export type CipherVolumeMetrics = {
  algorithm: "RSA" | "El-Gamal";
  plaintextBytes: number;
  /** Бинарный объём криптотекста (RSA: шифроблоки; El-Gamal: UTF-8 представление пары (a,b) на символ) */
  ciphertextBytes: number;
  /** Относительное изменение объёма, %: (C − P) / P × 100 */
  relativeChangePercent: number;
  /** Коэффициент расширения C / P */
  expansionRatio: number;
};

export const plaintextByteLength = (text: string): number =>
  Buffer.byteLength(text, "utf8");

export const rsaCiphertextByteLength = (base64Cipher: string): number =>
  Buffer.from(base64Cipher, "base64").length;

export const elGamalCiphertextByteLength = (cipherText: string): number =>
  Buffer.byteLength(cipherText, "utf8");

export const relativeVolumeChangePercent = (
  plaintextBytes: number,
  ciphertextBytes: number
): number => {
  if (plaintextBytes === 0) {
    return 0;
  }
  return ((ciphertextBytes - plaintextBytes) / plaintextBytes) * 100;
};

export const expansionRatio = (
  plaintextBytes: number,
  ciphertextBytes: number
): number => {
  if (plaintextBytes === 0) {
    return 0;
  }
  return ciphertextBytes / plaintextBytes;
};

export const buildCipherVolumeMetrics = (
  algorithm: "RSA" | "El-Gamal",
  plaintextBytes: number,
  ciphertextBytes: number
): CipherVolumeMetrics => ({
  algorithm,
  plaintextBytes,
  ciphertextBytes,
  relativeChangePercent: relativeVolumeChangePercent(
    plaintextBytes,
    ciphertextBytes
  ),
  expansionRatio: expansionRatio(plaintextBytes, ciphertextBytes),
});
