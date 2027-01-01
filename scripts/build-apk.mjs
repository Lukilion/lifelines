import { spawn, spawnSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const androidDir = path.join(rootDir, 'android');
const releaseDir = path.join(rootDir, 'release');
const isWindows = process.platform === 'win32';

const variantArg = (process.argv[2] || 'debug').toLowerCase();
if (variantArg !== 'debug' && variantArg !== 'release') {
  console.error(`Unsupported APK variant "${variantArg}". Use "debug" or "release".`);
  process.exit(1);
}

function runSyncChecked(command, args, cwd = rootDir, env = process.env) {
  const result = spawnSync(command, args, {
    cwd,
    env,
    stdio: 'inherit',
    shell: isWindows && (command.endsWith('.cmd') || command.endsWith('.bat')),
  });
  if (result.error) {
    throw result.error;
  }
  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

function runAsync(command, args, cwd = rootDir, env = process.env) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      cwd,
      env,
      stdio: 'inherit',
      shell: isWindows && (command.endsWith('.cmd') || command.endsWith('.bat')),
    });
    child.on('error', reject);
    child.on('close', (code) => resolve(code ?? 1));
  });
}

function resolveJavaHome() {
  if (process.env.JAVA_HOME && fs.existsSync(process.env.JAVA_HOME)) {
    return process.env.JAVA_HOME;
  }
  const candidates = isWindows
    ? [
        'C:\\Program Files\\Eclipse Adoptium\\jdk-21.0.6.7-hotspot',
        'C:\\Program Files\\Android\\Android Studio\\jbr',
      ]
    : [
        '/usr/lib/jvm/temurin-21-jdk-amd64',
        '/Library/Java/JavaVirtualMachines/temurin-21.jdk/Contents/Home',
      ];
  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }
  return '';
}

function resolveAndroidSdk() {
  if (process.env.ANDROID_HOME && fs.existsSync(process.env.ANDROID_HOME)) {
    return process.env.ANDROID_HOME;
  }
  if (process.env.ANDROID_SDK_ROOT && fs.existsSync(process.env.ANDROID_SDK_ROOT)) {
    return process.env.ANDROID_SDK_ROOT;
  }
  const candidates = isWindows
    ? [
        path.join(process.env.LOCALAPPDATA || '', 'Android', 'Sdk'),
        'C:\\Android\\Sdk',
        'D:\\Android\\Sdk',
      ]
    : [
        path.join(process.env.HOME || '', 'Android', 'Sdk'),
        path.join(process.env.HOME || '', 'Library', 'Android', 'sdk'),
      ];
  for (const candidate of candidates) {
    if (candidate && fs.existsSync(candidate)) {
      return candidate;
    }
  }
  return '';
}

function resolveLocalAapt2(sdkPath) {
  if (!sdkPath) return '';
  const btDir = path.join(sdkPath, 'build-tools');
  if (!fs.existsSync(btDir)) return '';
  const versions = fs.readdirSync(btDir).sort().reverse();
  const exeName = isWindows ? 'aapt2.exe' : 'aapt2';
  for (const ver of versions) {
    const candidate = path.join(btDir, ver, exeName);
    if (fs.existsSync(candidate)) return candidate;
  }
  return '';
}

function ensureLocalProperties(sdkPath) {
  if (!sdkPath) return;
  const localPropsPath = path.join(androidDir, 'local.properties');
  if (fs.existsSync(localPropsPath)) return;
  const escaped = sdkPath.replace(/\\/g, '\\\\');
  fs.writeFileSync(localPropsPath, `sdk.dir=${escaped}\n`, 'utf8');
}

function hasAndroidReleaseSigning(buildEnv) {
  const environmentKeys = [
    'KEYSTORE_FILE',
    'KEYSTORE_PASSWORD',
    'KEY_ALIAS',
    'KEY_PASSWORD',
  ];
  if (environmentKeys.every((key) => Boolean(buildEnv[key]))) return true;

  const propertiesPath = path.join(androidDir, 'keystore.properties');
  if (!fs.existsSync(propertiesPath)) return false;
  const contents = fs.readFileSync(propertiesPath, 'utf8');
  return ['storeFile', 'storePassword', 'keyAlias', 'keyPassword'].every((key) =>
    new RegExp(`^\\s*${key}\\s*=\\s*\\S+`, 'm').test(contents),
  );
}

function patchCapacitorAndroidGradle() {
  const capGradlePath = path.join(
    rootDir,
    'node_modules',
    '@capacitor',
    'android',
    'capacitor',
    'build.gradle',
  );
  if (!fs.existsSync(capGradlePath)) return;
  let content = fs.readFileSync(capGradlePath, 'utf8');
  let changed = false;

  if (content.includes("classpath 'com.android.tools.build:gradle:9.4.1'")) {
    content = content.replace(
      "classpath 'com.android.tools.build:gradle:9.4.1'",
      "classpath 'com.android.tools.build:gradle:8.13.0'",
    );
    changed = true;
  }
  if (content.includes('compileSdkVersion') && content.includes(' : 37')) {
    content = content.replace(' : 37', ' : 36');
    changed = true;
  }
  if (!content.includes('localMavenProxy')) {
    const proxySnippetIndented = [
      '        if (rootProject.hasProperty("localMavenProxy")) {',
      '            maven {',
      '                url uri(rootProject.property("localMavenProxy"))',
      '                allowInsecureProtocol = true',
      '            }',
      '        }',
      '        if (file("D:/DevCache/local-m2").exists()) {',
      '            maven { url uri("D:/DevCache/local-m2") }',
      '        }',
    ].join('\n');
    const proxySnippetRoot = [
      '    if (rootProject.hasProperty("localMavenProxy")) {',
      '        maven {',
      '            url uri(rootProject.property("localMavenProxy"))',
      '            allowInsecureProtocol = true',
      '        }',
      '    }',
      '    if (file("D:/DevCache/local-m2").exists()) {',
      '        maven { url uri("D:/DevCache/local-m2") }',
      '    }',
    ].join('\n');

    content = content.replace(
      /repositories \{\r?\n {8}google\(\)/g,
      `repositories {\n${proxySnippetIndented}\n        google()`,
    );
    content = content.replace(
      /repositories \{\r?\n {4}google\(\)/g,
      `repositories {\n${proxySnippetRoot}\n    google()`,
    );
    changed = true;
  }

  if (changed) {
    fs.writeFileSync(capGradlePath, content, 'utf8');
  }
}

function startLocalMavenProxy() {
  const cacheDir =
    isWindows && fs.existsSync('D:\\DevCache')
      ? 'D:\\DevCache\\local-m2'
      : path.join(os.tmpdir(), 'lifelines-m2');
  const upstreamRepos = [
    'https://dl.google.com/dl/android/maven2',
    'https://repo.maven.apache.org/maven2',
  ];
  const inFlight = new Map();

  async function fetchSmallText(url) {
    for (let i = 0; i < 6; i++) {
      try {
        const res = await fetch(url, {
          headers: { 'Accept-Encoding': 'identity' },
          signal: AbortSignal.timeout(8000),
        });
        if (res.status === 404) return { status: 404, text: null };
        if (res.ok) return { status: 200, text: await res.text() };
      } catch {}
    }
    return { status: 0, text: null };
  }

  async function fetchChunk(url, start, end) {
    for (let i = 0; i < 10; i++) {
      try {
        const res = await fetch(url, {
          headers: {
            Range: `bytes=${start}-${end}`,
            'Accept-Encoding': 'identity',
          },
          signal: AbortSignal.timeout(10000),
        });
        if (res.status === 404) return { status: 404, buf: null };
        if (res.status === 200 || res.status === 206) {
          return { status: res.status, buf: Buffer.from(await res.arrayBuffer()) };
        }
      } catch {}
    }
    throw new Error(`Failed chunk ${start}-${end} for ${url}`);
  }

  async function fetchWholeGet(url) {
    for (let i = 0; i < 8; i++) {
      try {
        const res = await fetch(url, {
          headers: { 'Accept-Encoding': 'identity' },
          signal: AbortSignal.timeout(10000),
        });
        if (res.status === 404) return { status: 404, buf: null };
        if (res.ok) return { status: 200, buf: Buffer.from(await res.arrayBuffer()) };
      } catch {}
    }
    return { status: 0, buf: null };
  }

  function writeAtomic(dest, data) {
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    const tmp = `${dest}.tmp.${process.pid}.${Date.now()}`;
    fs.writeFileSync(tmp, data);
    fs.renameSync(tmp, dest);
  }

  const gradleFilesCache =
    isWindows && fs.existsSync('D:\\DevCache\\.gradle\\caches\\modules-2\\files-2.1')
      ? 'D:\\DevCache\\.gradle\\caches\\modules-2\\files-2.1'
      : null;

  function findInGradleCache(relPath) {
    if (!gradleFilesCache) return null;
    const parts = relPath.split('/');
    if (parts.length < 4) return null;
    const filename = parts[parts.length - 1];
    const version = parts[parts.length - 2];
    const artifact = parts[parts.length - 3];
    const group = parts.slice(0, -3).join('.');
    const verDir = path.join(gradleFilesCache, group, artifact, version);
    if (!fs.existsSync(verDir)) return null;
    for (const hashDir of fs.readdirSync(verDir)) {
      const candidate = path.join(verDir, hashDir, filename);
      if (fs.existsSync(candidate) && fs.statSync(candidate).size > 0) {
        return candidate;
      }
    }
    return null;
  }

  async function probeUpstreamSize(relPath) {
    for (const repo of upstreamRepos) {
      const url = `${repo}/${relPath}`;
      for (let i = 0; i < 5; i++) {
        try {
          const head = await fetch(url, {
            method: 'HEAD',
            headers: { 'Accept-Encoding': 'identity' },
            signal: AbortSignal.timeout(8000),
          });
          if (head.status === 404) break;
          if (head.ok) {
            return Number(head.headers.get('content-length') || '0');
          }
        } catch {}
      }
    }
    return null;
  }

  async function downloadToCache(relPath) {
    const dest = path.join(cacheDir, ...relPath.split('/'));
    if (fs.existsSync(dest) && fs.statSync(dest).size > 0) {
      return dest;
    }
    const gradleCached = findInGradleCache(relPath);
    if (gradleCached) {
      return gradleCached;
    }

    const isChecksumOrSig =
      relPath.endsWith('.sha1') ||
      relPath.endsWith('.md5') ||
      relPath.endsWith('.sha256') ||
      relPath.endsWith('.sha512') ||
      relPath.endsWith('.asc');

    for (const repo of upstreamRepos) {
      const url = `${repo}/${relPath}`;
      if (isChecksumOrSig) {
        const res = await fetchSmallText(url);
        if (res.status === 404) continue;
        if (res.status === 200 && res.text !== null) {
          writeAtomic(dest, Buffer.from(res.text, 'utf8'));
          return dest;
        }
        continue;
      }

      let total = -1;
      let saw404 = false;
      for (let i = 0; i < 5; i++) {
        try {
          const head = await fetch(url, {
            method: 'HEAD',
            headers: { 'Accept-Encoding': 'identity' },
            signal: AbortSignal.timeout(8000),
          });
          if (head.status === 404) {
            saw404 = true;
            break;
          }
          if (head.ok) {
            total = Number(head.headers.get('content-length') || '0');
            break;
          }
        } catch {}
      }
      if (saw404) continue;

      let expectedSha1 = null;
      const shaRes = await fetchSmallText(`${url}.sha1`);
      if (shaRes.status === 200 && shaRes.text) {
        const token = shaRes.text.trim().split(/\s+/)[0];
        if (/^[0-9a-f]{40}$/i.test(token)) {
          expectedSha1 = token.toLowerCase();
        }
      }

      for (let attempt = 1; attempt <= 4; attempt++) {
        let full = null;
        const CHUNK = 24576;
        if (total <= CHUNK) {
          const whole = await fetchWholeGet(url);
          if (whole.status === 404) break;
          if (whole.status === 200) full = whole.buf;
        } else {
          const ranges = [];
          for (let start = 0; start < total; start += CHUNK) {
            ranges.push([start, Math.min(start + CHUNK - 1, total - 1)]);
          }
          const buffers = new Array(ranges.length);
          let nextIdx = 0;
          let got200Whole = null;

          async function worker() {
            while (nextIdx < ranges.length && !got200Whole) {
              const idx = nextIdx++;
              const [s, e] = ranges[idx];
              const chunk = await fetchChunk(url, s, e);
              if (chunk.status === 404) {
                throw new Error('NOT_FOUND');
              }
              if (chunk.status === 200 && s === 0) {
                got200Whole = chunk.buf;
                return;
              }
              buffers[idx] = chunk.buf;
            }
          }

          try {
            await Promise.all(
              Array.from({ length: Math.min(8, ranges.length) }, () => worker()),
            );
            full = got200Whole ?? Buffer.concat(buffers);
          } catch (err) {
            if (err && err.message === 'NOT_FOUND') break;
          }
        }

        if (!full) continue;
        if (expectedSha1) {
          const actualSha1 = crypto.createHash('sha1').update(full).digest('hex').toLowerCase();
          if (actualSha1 !== expectedSha1) {
            continue;
          }
        }
        writeAtomic(dest, full);
        return dest;
      }
    }
    return null;
  }

  function ensureCached(relPath) {
    if (inFlight.has(relPath)) return inFlight.get(relPath);
    const p = downloadToCache(relPath).finally(() => inFlight.delete(relPath));
    inFlight.set(relPath, p);
    return p;
  }

  const server = http.createServer(async (req, res) => {
    try {
      const cleanUrl = (req.url || '/').split('?')[0];
      const relPath = decodeURIComponent(cleanUrl).replace(/^\/+/, '');
      if (!relPath || relPath.includes('..')) {
        res.writeHead(400);
        res.end();
        return;
      }
      if (req.method === 'HEAD') {
        const localDest = path.join(cacheDir, ...relPath.split('/'));
        const existing =
          (fs.existsSync(localDest) && fs.statSync(localDest).size > 0 ? localDest : null) ||
          findInGradleCache(relPath);
        if (existing) {
          res.writeHead(200, { 'Content-Length': fs.statSync(existing).size });
          res.end();
          return;
        }
        const size = await probeUpstreamSize(relPath);
        if (size === null) {
          res.writeHead(404);
          res.end();
          return;
        }
        res.writeHead(200, size > 0 ? { 'Content-Length': size } : {});
        res.end();
        return;
      }
      const cached = await ensureCached(relPath);
      if (!cached) {
        res.writeHead(404);
        res.end();
        return;
      }
      const stat = fs.statSync(cached);
      res.writeHead(200, { 'Content-Length': stat.size });
      res.end(fs.readFileSync(cached));
    } catch (err) {
      console.error(`[localMavenProxy] Error handling ${req.url}:`, err);
      res.writeHead(502);
      res.end();
    }
  });

  return new Promise((resolve, reject) => {
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, port: addr.port });
    });
  });
}

function findBuiltApk(variant) {
  const variantDir = path.join(androidDir, 'app', 'build', 'outputs', 'apk', variant);
  if (!fs.existsSync(variantDir)) return null;
  const preferred =
    variant === 'debug'
      ? ['app-debug.apk']
      : ['app-release.apk', 'app-release-unsigned.apk'];
  for (const name of preferred) {
    const full = path.join(variantDir, name);
    if (fs.existsSync(full)) return full;
  }
  const anyApk = fs.readdirSync(variantDir).find((f) => f.endsWith('.apk'));
  return anyApk ? path.join(variantDir, anyApk) : null;
}

async function main() {
  const npmExecPath =
    process.env.npm_execpath && fs.existsSync(process.env.npm_execpath)
      ? process.env.npm_execpath
      : null;
  const npmCmd = npmExecPath ? process.execPath : isWindows ? 'npm.cmd' : 'npm';
  const npmArgs = (args) => (npmExecPath ? [npmExecPath, ...args] : args);
  const gradlewCmd = isWindows ? path.join(androidDir, 'gradlew.bat') : './gradlew';

  const buildEnv = { ...process.env };
  const javaHome = resolveJavaHome();
  if (javaHome) {
    buildEnv.JAVA_HOME = javaHome;
    buildEnv.PATH = `${path.join(javaHome, 'bin')}${path.delimiter}${buildEnv.PATH || ''}`;
  }
  const androidSdk = resolveAndroidSdk();
  if (androidSdk) {
    buildEnv.ANDROID_HOME = androidSdk;
    buildEnv.ANDROID_SDK_ROOT = androidSdk;
  }

  console.log('[Life Lines] Building web bundle...');
  runSyncChecked(npmCmd, npmArgs(['run', 'build']), rootDir, buildEnv);

  console.log('[Life Lines] Syncing Capacitor Android assets...');
  runSyncChecked(npmCmd, npmArgs(['exec', '--', 'cap', 'sync', 'android']), rootDir, buildEnv);

  ensureLocalProperties(androidSdk);
  patchCapacitorAndroidGradle();

  if (!isWindows) {
    const gradlewPath = path.join(androidDir, 'gradlew');
    if (fs.existsSync(gradlewPath)) {
      fs.chmodSync(gradlewPath, 0o755);
    }
  }

  if (variantArg === 'release' && !hasAndroidReleaseSigning(buildEnv)) {
    console.error(
      '[Life Lines] A signed release APK requires android/keystore.properties or KEYSTORE_FILE, KEYSTORE_PASSWORD, KEY_ALIAS, and KEY_PASSWORD environment variables.',
    );
    process.exit(1);
  }

  const gradleTask = variantArg === 'debug' ? 'assembleDebug' : 'assembleRelease';
  const gradleArgs = [gradleTask, '--no-daemon'];
  let proxyHandle = null;

  try {
    if (!process.env.CI) {
      proxyHandle = await startLocalMavenProxy();
      gradleArgs.push(
        `-PlocalMavenProxy=http://127.0.0.1:${proxyHandle.port}`,
        '-Dorg.gradle.internal.http.socketTimeout=300000',
        '-Dorg.gradle.internal.http.connectionTimeout=120000',
      );
      const localAapt2 = resolveLocalAapt2(androidSdk);
      if (localAapt2) {
        gradleArgs.push(`-Pandroid.aapt2FromMavenOverride=${localAapt2}`);
      }
      console.log(
        `[Life Lines] Running Gradle ${gradleTask} via chunked local Maven proxy (127.0.0.1:${proxyHandle.port})...`,
      );
    } else {
      console.log(`[Life Lines] Running Gradle ${gradleTask}...`);
    }

    const exitCode = await runAsync(gradlewCmd, gradleArgs, androidDir, buildEnv);
    if (exitCode !== 0) {
      process.exit(exitCode);
    }
  } finally {
    if (proxyHandle) {
      proxyHandle.server.close();
    }
  }

  const builtApk = findBuiltApk(variantArg);
  if (!builtApk) {
    console.error(
      `[Life Lines] Expected ${variantArg} APK was not found in android/app/build/outputs/apk/${variantArg}`,
    );
    process.exit(1);
  }

  fs.mkdirSync(releaseDir, { recursive: true });
  const outName = builtApk.endsWith('-unsigned.apk')
    ? 'LifeLines-release-unsigned.apk'
    : `LifeLines-${variantArg}.apk`;
  const outPath = path.join(releaseDir, outName);
  fs.copyFileSync(builtApk, outPath);

  const sizeMb = (fs.statSync(outPath).size / (1024 * 1024)).toFixed(2);
  console.log(`[Life Lines] APK ready: ${outPath} (${sizeMb} MB)`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
