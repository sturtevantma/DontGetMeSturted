// Serves Python's core files from this site. Some browsers (such as Safari)
// refuse to load them from another site on pages that support input().
import { cpSync, mkdirSync } from 'node:fs';

mkdirSync('public/pyodide', { recursive: true });
for (const file of [
	'pyodide.mjs',
	'pyodide.asm.mjs',
	'pyodide.asm.wasm',
	'python_stdlib.zip',
	'pyodide-lock.json',
]) {
	cpSync(`node_modules/pyodide/${file}`, `public/pyodide/${file}`);
}
