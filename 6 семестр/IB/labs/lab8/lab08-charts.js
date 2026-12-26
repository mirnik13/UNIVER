/**
 * Замер времени шифрования/расшифрования RC4 и потокового шифрования
 * на гамме RSA-ПСП (как в lab08-RSA.js) в зависимости от длины сообщения (байт).
 * Запуск: node lab08-charts.js
 * Откроется lab08-charts.html в браузере.
 */

const fs = require('fs');
const path = require('path');
const { performance } = require('perf_hooks');
const { exec } = require('child_process');
const forge = require('node-forge');

// --- RC4 (как в lab08-RC4.js) ---
function rc4(key, data) {
  const S = [];
  const K = [];
  const n = 6;

  for (let i = 0; i < n; i++) {
    S[i] = i;
    K[i] = key[i % key.length];
  }
  let j = 0;
  for (let i = 0; i < n; i++) {
    j = (j + S[i] + K[i]) % n;
    [S[i], S[j]] = [S[j], S[i]];
  }
  let i = 0;
  j = 0;
  const result = [];
  for (let x = 0; x < data.length; x++) {
    i = (i + 1) % n;
    j = (j + S[i]) % n;
    [S[i], S[j]] = [S[j], S[i]];
    const Kbyte = S[(S[i] + S[j]) % n];
    result.push(data[x] ^ Kbyte);
  }
  return Buffer.from(result);
}

const rc4Key = [10, 11, 12, 13, 14, 15];

// --- RSA-ПСП (логика из lab08-RSA.js), гамма для потокового XOR ---

function findE(phi) {
  const e = new forge.jsbn.BigInteger('65537');
  if (phi.gcd(e).compareTo(forge.jsbn.BigInteger.ONE) === 0) return e;
  throw new Error('e не взаимно просто с φ(n)');
}

function rsaStep(xPrev, e, n) {
  return xPrev.modPow(e, n);
}

function getLeastSignificantBit(bigInt) {
  return bigInt.testBit(0) ? 1 : 0;
}

function generateLargePrimes(bits = 256) {
  return new Promise((resolve, reject) => {
    forge.prime.generateProbablePrime(bits, (err, p) => {
      if (err) return reject(err);
      forge.prime.generateProbablePrime(bits, (err, q) => {
        if (err) return reject(err);
        resolve({
          p: new forge.jsbn.BigInteger(p.toString()),
          q: new forge.jsbn.BigInteger(q.toString()),
        });
      });
    });
  });
}

/** Одноразовая подготовка модуля RSA-ПСП */
async function createRsaPrngState(bits = 256) {
  const { p, q } = await generateLargePrimes(bits);
  const n = p.multiply(q);
  const phi = p.subtract(forge.jsbn.BigInteger.ONE).multiply(q.subtract(forge.jsbn.BigInteger.ONE));
  const e = findE(phi);
  const randomBytes = forge.random.getBytesSync(64);
  let x = new forge.jsbn.BigInteger(forge.util.bytesToHex(randomBytes), 16).mod(n);
  return { e, n, x0: x, x };
}

/** Следующий байт гаммы: 8 итераций x = x^e mod n, биты — младшие разряды */
function nextKeystreamByte(state) {
  let b = 0;
  for (let bit = 0; bit < 8; bit++) {
    state.x = rsaStep(state.x, state.e, state.n);
    b = (b << 1) | getLeastSignificantBit(state.x);
  }
  return b;
}

/** Потоковое шифрование/расшифрование XOR с гаммой RSA (состояние x продолжается) */
function rsaStreamTransform(state, data) {
  const out = Buffer.alloc(data.length);
  for (let i = 0; i < data.length; i++) {
    out[i] = data[i] ^ nextKeystreamByte(state);
  }
  return out;
}

function mean(arr) {
  return arr.reduce((a, b) => a + b, 0) / arr.length;
}

function bench(fn, repeats = 5) {
  const times = [];
  for (let r = 0; r < repeats; r++) {
    const t0 = performance.now();
    fn();
    times.push(performance.now() - t0);
  }
  return mean(times);
}

function makePayload(len) {
  const buf = Buffer.alloc(len);
  for (let i = 0; i < len; i++) buf[i] = (i * 37 + 11) & 0xff;
  return buf;
}

async function main() {
  console.log('Генерация ключей RSA (256 бит на простое) — один раз, подождите...');
  const rsaBase = await createRsaPrngState(256);
  console.log('Ключи RSA готовы.\n');

  // Длины для RC4 (байты = «символы» для произвольного текста)
  const lengthsRc4 = [200, 1000, 5000, 10000, 25000, 50000, 100000, 200000];
  // RSA modPow дорогой — меньшие длины
  const lengthsRsa = [1, 2, 5, 10, 20, 40, 80, 120];

  const rc4Enc = [];
  const rc4Dec = [];
  const rsaEnc = [];
  const rsaDec = [];

  for (const len of lengthsRc4) {
    const plain = makePayload(len);
    const encMs = bench(() => {
      rc4(rc4Key, plain);
    });
    const cipher = rc4(rc4Key, plain);
    const decMs = bench(() => {
      rc4(rc4Key, cipher);
    });
    rc4Enc.push({ len, ms: encMs });
    rc4Dec.push({ len, ms: decMs });
    process.stdout.write(`RC4  ${len} байт — шифр: ${encMs.toFixed(3)} мс, расшифр: ${decMs.toFixed(3)} мс\n`);
  }

  console.log('');
  for (const len of lengthsRsa) {
    const plain = makePayload(len);
    const encMs = bench(
      () => {
        const st = { e: rsaBase.e, n: rsaBase.n, x: new forge.jsbn.BigInteger(rsaBase.x0.toString()) };
        rsaStreamTransform(st, plain);
      },
      3
    );
    const stEnc = { e: rsaBase.e, n: rsaBase.n, x: new forge.jsbn.BigInteger(rsaBase.x0.toString()) };
    const cipher = rsaStreamTransform(stEnc, plain);
    const decMs = bench(
      () => {
        const st = { e: rsaBase.e, n: rsaBase.n, x: new forge.jsbn.BigInteger(rsaBase.x0.toString()) };
        rsaStreamTransform(st, cipher);
      },
      3
    );
    rsaEnc.push({ len, ms: encMs });
    rsaDec.push({ len, ms: decMs });
    process.stdout.write(`RSA  ${len} байт — шифр: ${encMs.toFixed(3)} мс, расшифр: ${decMs.toFixed(3)} мс\n`);
  }

  const htmlPath = path.join(__dirname, 'lab08-charts.html');
  const html = `<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <title>Лаб. 8 — время шифрования / расшифрования</title>
  <script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.1/dist/chart.umd.min.js"></script>
  <style>
    body { font-family: system-ui, sans-serif; margin: 24px; background: #f6f7f9; }
    h1 { font-size: 1.25rem; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; max-width: 1200px; }
    @media (max-width: 900px) { .grid { grid-template-columns: 1fr; } }
    .card { background: #fff; border-radius: 12px; padding: 16px; box-shadow: 0 1px 8px rgba(0,0,0,.08); }
    canvas { max-height: 360px; }
    p.note { color: #555; font-size: 0.9rem; max-width: 900px; }
  </style>
</head>
<body>
  <h1>Время шифрования и расшифрования от длины сообщения (байт)</h1>
  <p class="note">RC4 — отдельный график (длинные сообщения). RSA-ПСП как потоковая гамма (8×modPow на байт) — отдельный график с меньшими длинами. Расшифрование для обоих потоковых схем — та же операция, кривые могут почти совпадать.</p>
  <div class="grid">
    <div class="card"><canvas id="chartRc4"></canvas></div>
    <div class="card"><canvas id="chartRsa"></canvas></div>
  </div>
  <script>
    const rc4Enc = ${JSON.stringify(rc4Enc)};
    const rc4Dec = ${JSON.stringify(rc4Dec)};
    const rsaEnc = ${JSON.stringify(rsaEnc)};
    const rsaDec = ${JSON.stringify(rsaDec)};

    const commonOpts = {
      responsive: true,
      maintainAspectRatio: true,
      scales: {
        x: { title: { display: true, text: 'Длина сообщения, байт' } },
        y: { title: { display: true, text: 'Время, мс' } }
      }
    };

    new Chart(document.getElementById('chartRc4'), {
      type: 'line',
      data: {
        labels: rc4Enc.map(d => d.len),
        datasets: [
          { label: 'RC4 шифрование', data: rc4Enc.map(d => d.ms), borderColor: '#2563eb', tension: 0.15 },
          { label: 'RC4 расшифрование', data: rc4Dec.map(d => d.ms), borderColor: '#16a34a', tension: 0.15 }
        ]
      },
      options: { ...commonOpts, plugins: { title: { display: true, text: 'RC4' } } }
    });

    new Chart(document.getElementById('chartRsa'), {
      type: 'line',
      data: {
        labels: rsaEnc.map(d => d.len),
        datasets: [
          { label: 'RSA-ПСП (гамма) шифрование', data: rsaEnc.map(d => d.ms), borderColor: '#c026d3', tension: 0.15 },
          { label: 'RSA-ПСП (гамма) расшифрование', data: rsaDec.map(d => d.ms), borderColor: '#ea580c', tension: 0.15 }
        ]
      },
      options: { ...commonOpts, plugins: { title: { display: true, text: 'Поток на основе RSA-ПСП' } } }
    });
  </script>
</body>
</html>`;

  fs.writeFileSync(htmlPath, html, 'utf8');
  console.log(`\nФайл графиков: ${htmlPath}`);

  const url = 'file:///' + htmlPath.replace(/\\/g, '/');
  if (process.platform === 'win32') {
    exec(`start "" "${htmlPath}"`, (err) => {
      if (err) console.log('Откройте вручную:', url);
    });
  } else if (process.platform === 'darwin') {
    exec(`open "${htmlPath}"`);
  } else {
    exec(`xdg-open "${htmlPath}"`);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
