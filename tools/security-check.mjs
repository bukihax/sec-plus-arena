// Security regression check for SEC+ Arena.
// Run: node tools/security-check.mjs
// Fails (exit code 1) if a hardening control is missing or question content contains markup.
import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const problems = [];
const check = (ok, msg) => { console.log((ok ? 'PASS ' : 'FAIL ') + msg); if (!ok) problems.push(msg); };

// 1. Content Security Policy is present and blocks network access.
const csp = (html.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/) || [])[1] || '';
check(csp.includes("default-src 'none'"), "CSP present with default-src 'none'");
check(csp.includes("connect-src 'none'"), "CSP blocks outbound connections (connect-src 'none')");
check(!/https?:\/\//.test(csp), 'CSP allows no external origins');

// 2. No debug interfaces in the production build.
check(!/window\.(RKAPI|SPAPI)\s*=/.test(html), 'No debug interfaces (RKAPI/SPAPI) exposed');

// 3. Saved data is validated before use.
check(html.includes('function loadState(') && !/JSON\.parse\(localStorage\.getItem\(KEY\)[^)]*\)\)\}catch/.test(html.replace(/clean\(JSON\.parse/g, '')),
  'Saved progress goes through loadState() validation');

// 4. Question data contains no markup, script URLs or event handlers.
const start = html.indexOf('/* ============ DATA');
const end = html.indexOf('/* ============ STATE');
const data = html.slice(start, end);
check(start > 0 && end > start, 'Found question data section');
const tag = data.match(/<\s*[a-zA-Z!\/?]/);
check(!tag, 'No HTML tags in question data' + (tag ? ` (found near: ${data.slice(tag.index, tag.index + 40)})` : ''));
check(!/javascript:/i.test(data), 'No javascript: URLs in question data');
check(!/\bon[a-z]+\s*=/i.test(data), 'No inline event handlers in question data');

// 5. The script parses.
const script = (html.match(/<script>([\s\S]*)<\/script>/) || [])[1] || '';
const dir = mkdtempSync(join(tmpdir(), 'arena-'));
writeFileSync(join(dir, 'app.js'), script);
let parses = true;
try { execFileSync(process.execPath, ['--check', join(dir, 'app.js')], { stdio: 'pipe' }); } catch { parses = false; }
check(parses, 'JavaScript has no syntax errors');

console.log(problems.length ? `\n${problems.length} check(s) failed.` : '\nAll security checks passed.');
process.exit(problems.length ? 1 : 0);
