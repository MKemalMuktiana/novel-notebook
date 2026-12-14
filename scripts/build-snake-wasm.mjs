import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const backendRoot = path.join(projectRoot, 'backend');
const outputDirectory = path.join(projectRoot, 'frontend', 'public', 'snake');
const goRoot = execFileSync('go', ['env', 'GOROOT'], { encoding: 'utf8' }).trim();
const wasmRuntime = path.join(goRoot, 'lib', 'wasm', 'wasm_exec.js');

if (!existsSync(wasmRuntime)) {
  throw new Error(`Go WebAssembly runtime was not found at ${wasmRuntime}`);
}

mkdirSync(outputDirectory, { recursive: true });
execFileSync('go', ['build', '-o', path.join(outputDirectory, 'snake.wasm'), './cmd/snake-wasm'], {
  cwd: backendRoot,
  env: { ...process.env, GOOS: 'js', GOARCH: 'wasm' },
  stdio: 'inherit',
});
copyFileSync(wasmRuntime, path.join(outputDirectory, 'wasm_exec.js'));
console.log('Built Snake Go/WASM assets in frontend/public/snake.');
