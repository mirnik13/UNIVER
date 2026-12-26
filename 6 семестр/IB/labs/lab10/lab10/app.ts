import express, { Request, Response } from "express";
import path from "path";
import { performance } from "perf_hooks";
import { CryptoService } from "./cryptoService";
import { runVolumeBenchmark } from "./volumeBenchmark";
import type { VolumeSample } from "./volumeBenchmark";

type RsaViewModel = {
  originalText: string;
  publicKey: string;
  privateKey: string;
  encryptedData: string;
  decryptedData: string;
  encryptionTime: string;
  decryptionTime: string;
  error?: string;
};

type ElGamalViewModel = {
  originalText: string;
  p: number;
  g: number;
  x: number;
  encryptedData: string;
  decryptedData: string;
  encryptionTime: string;
  decryptionTime: string;
  error?: string;
};

type CompareViewModel = {
  message: string;
  p: number;
  g: number;
  x: number;
  samples: VolumeSample[];
  error?: string;
};

const app = express();
const PORT = 3000;

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.urlencoded({ extended: true }));

const defaultMessage = "Miron Nikita Vitalevich";
const defaultP = 257;
const defaultG = 3;
const defaultX = 9;

const buildRsaModel = (text: string): RsaViewModel => {
  const { publicKey, privateKey } = CryptoService.generateRsaKeyPair();

  const startEncrypt = performance.now();
  const encryptedData = CryptoService.rsaEncrypt(text, publicKey);
  const encryptionTime = (performance.now() - startEncrypt).toFixed(3);

  const startDecrypt = performance.now();
  const decryptedData = CryptoService.rsaDecrypt(encryptedData, privateKey);
  const decryptionTime = (performance.now() - startDecrypt).toFixed(3);

  return {
    originalText: text,
    publicKey,
    privateKey,
    encryptedData,
    decryptedData,
    encryptionTime,
    decryptionTime,
    error: undefined,
  };
};

const buildElGamalModel = (
  text: string,
  p: number,
  g: number,
  x: number
): ElGamalViewModel => {
  const startEncrypt = performance.now();
  const encryptedData = CryptoService.encryptElGamal(p, g, x, text);
  const encryptionTime = (performance.now() - startEncrypt).toFixed(3);

  const startDecrypt = performance.now();
  const decryptedData = CryptoService.decryptElGamal(p, x, encryptedData);
  const decryptionTime = (performance.now() - startDecrypt).toFixed(3);

  return {
    originalText: text,
    p,
    g,
    x,
    encryptedData,
    decryptedData,
    encryptionTime,
    decryptionTime,
    error: undefined,
  };
};

app.get("/", (_req: Request, res: Response) => {
  res.redirect("/rsa");
});

app.get("/rsa", (_req: Request, res: Response) => {
  const model = buildRsaModel(defaultMessage);
  res.render("rsa", model);
});

app.post("/rsa", (req: Request, res: Response) => {
  const text =
    typeof req.body.message === "string" && req.body.message.trim().length > 0
      ? req.body.message
      : defaultMessage;

  try {
    const model = buildRsaModel(text);
    res.render("rsa", model);
  } catch (error: unknown) {
    const model = buildRsaModel(defaultMessage);
    model.error = error instanceof Error ? error.message : "RSA processing failed";
    model.originalText = text;
    res.render("rsa", model);
  }
});

const renderCompare = (
  res: Response,
  message: string,
  p: number,
  g: number,
  x: number,
  error?: string
) => {
  let samples: VolumeSample[] = [];
  try {
    samples = runVolumeBenchmark(message, p, g, x);
  } catch (benchmarkError: unknown) {
    const model: CompareViewModel = {
      message,
      p,
      g,
      x,
      samples: [],
      error:
        benchmarkError instanceof Error
          ? benchmarkError.message
          : "Volume benchmark failed",
    };
    res.render("compare", model);
    return;
  }

  const model: CompareViewModel = {
    message,
    p,
    g,
    x,
    samples,
    error,
  };
  res.render("compare", model);
};

app.get("/compare", (_req: Request, res: Response) => {
  renderCompare(res, defaultMessage, defaultP, defaultG, defaultX);
});

app.post("/compare", (req: Request, res: Response) => {
  const message =
    typeof req.body.message === "string" && req.body.message.trim().length > 0
      ? req.body.message
      : defaultMessage;
  const p = Number(req.body.p ?? defaultP);
  const g = Number(req.body.g ?? defaultG);
  const x = Number(req.body.x ?? defaultX);

  if (!Number.isInteger(p) || !Number.isInteger(g) || !Number.isInteger(x)) {
    renderCompare(
      res,
      message,
      p,
      g,
      x,
      "Parameters p, g, x must be integers"
    );
    return;
  }
  if (p <= 2 || g <= 1 || x <= 0 || x >= p - 1) {
    renderCompare(
      res,
      message,
      p,
      g,
      x,
      "Use valid parameters: p > 2, 1 < g < p, 0 < x < p-1"
    );
    return;
  }

  renderCompare(res, message, p, g, x);
});

app.get("/el-gamal", (_req: Request, res: Response) => {
  const model = buildElGamalModel(defaultMessage, defaultP, defaultG, defaultX);
  res.render("el-gamal", model);
});

app.post("/el-gamal", (req: Request, res: Response) => {
  const text =
    typeof req.body.message === "string" && req.body.message.trim().length > 0
      ? req.body.message
      : defaultMessage;
  const p = Number(req.body.p ?? defaultP);
  const g = Number(req.body.g ?? defaultG);
  const x = Number(req.body.x ?? defaultX);

  try {
    if (!Number.isInteger(p) || !Number.isInteger(g) || !Number.isInteger(x)) {
      throw new Error("Parameters p, g, x must be integers");
    }
    if (p <= 2 || g <= 1 || x <= 0 || x >= p - 1) {
      throw new Error("Use valid parameters: p > 2, 1 < g < p, 0 < x < p-1");
    }

    const model = buildElGamalModel(text, p, g, x);
    res.render("el-gamal", model);
  } catch (error: unknown) {
    const model: ElGamalViewModel = {
      originalText: text,
      p,
      g,
      x,
      encryptedData: "",
      decryptedData: "",
      encryptionTime: "0.000",
      decryptionTime: "0.000",
      error:
        error instanceof Error ? error.message : "El-Gamal processing failed",
    };
    res.render("el-gamal", model);
  }
});

app.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}`);
});
