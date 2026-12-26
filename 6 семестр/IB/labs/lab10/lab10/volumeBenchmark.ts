import { CryptoService } from "./cryptoService";
import {
  buildCipherVolumeMetrics,
  elGamalCiphertextByteLength,
  plaintextByteLength,
  rsaCiphertextByteLength,
} from "./volumeMetrics";

export type VolumeSample = {
  label: string;
  message: string;
  rsa: ReturnType<typeof buildCipherVolumeMetrics>;
  elGamal: ReturnType<typeof buildCipherVolumeMetrics>;
};

const buildPrefixes = (text: string): { label: string; message: string }[] => {
  const lengths = [1, 5, 10, 15, 20, text.length].filter(
    (len, index, arr) => len <= text.length && arr.indexOf(len) === index
  );

  return lengths.map((len) => ({
    label: `${len} симв.`,
    message: text.slice(0, len),
  }));
};

export const runVolumeBenchmark = (
  baseMessage: string,
  p: number,
  g: number,
  x: number
): VolumeSample[] => {
  const { publicKey } = CryptoService.generateRsaKeyPair();

  return buildPrefixes(baseMessage).map(({ label, message }) => {
    const plainBytes = plaintextByteLength(message);
    const rsaCipher = CryptoService.rsaEncrypt(message, publicKey);
    const elGamalCipher = CryptoService.encryptElGamal(p, g, x, message);

    return {
      label,
      message,
      rsa: buildCipherVolumeMetrics(
        "RSA",
        plainBytes,
        rsaCiphertextByteLength(rsaCipher)
      ),
      elGamal: buildCipherVolumeMetrics(
        "El-Gamal",
        plainBytes,
        elGamalCiphertextByteLength(elGamalCipher)
      ),
    };
  });
};
