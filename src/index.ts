#!/usr/bin/env node
/**
 * skylily-format v1.0.0
 * Unified formatter - auto-detects project type
 */

import { spawnSync } from 'child_process';
import { existsSync } from 'fs';
import { join } from 'path';

const c = { reset: '\x1b[0m', bright: '\x1b[1m', dim: '\x1b[2m', green: '\x1b[32m', cyan: '\x1b[36m', magenta: '\x1b[35m', yellow: '\x1b[33m' };

function hasFile(dir: string, file: string): boolean {
  return existsSync(join(dir, file));
}

function detectProject(dir: string): string {
  if (hasFile(dir, '.prettierrc') || hasFile(dir, 'prettier.config.js')) return 'prettier';
  if (hasFile(dir, 'biome.json')) return 'biome';
  if (hasFile(dir, 'deno.json')) return 'deno';
  if (hasFile(dir, 'package.json')) return 'prettier';
  if (hasFile(dir, 'Cargo.toml')) return 'rustfmt';
  if (hasFile(dir, 'go.mod')) return 'gofmt';
  if (hasFile(dir, 'pyproject.toml')) return 'black';
  return 'unknown';
}

function format(dir: string, check: boolean): void {
  const type = detectProject(dir);
  console.log(`\n${c.bright}${c.magenta}✨ sky-format${c.reset}`);
  console.log(`${c.dim}Detected: ${type}${c.reset}\n`);
  
  const cmds: Record<string, string> = {
    prettier: check ? 'npx prettier --check .' : 'npx prettier --write .',
    biome: check ? 'npx biome format .' : 'npx biome format --write .',
    deno: 'deno fmt' + (check ? ' --check' : ''),
    rustfmt: 'cargo fmt' + (check ? ' --check' : ''),
    gofmt: check ? 'gofmt -l .' : 'gofmt -w .',
    black: check ? 'black --check .' : 'black .',
  };
  
  const cmd = cmds[type];
  if (!cmd) { console.log(`${c.yellow}No formatter detected${c.reset}\n`); return; }
  
  console.log(`${c.cyan}Running:${c.reset} ${cmd}\n`);
  const result = spawnSync('sh', ['-c', cmd], { cwd: dir, stdio: 'inherit' });
  console.log(result.status === 0 ? `\n${c.green}✓ Format complete${c.reset}\n` : '');
}

const args = process.argv.slice(2);
if (args.includes('--version')) { console.log('sky-format v1.0.0'); process.exit(0); }
if (args.includes('--help') || args.length === 0) {
  console.log(`\n${c.magenta}✨ sky-format${c.reset} - Unified formatter\n\nUsage: sky-format [dir] [--check]\n`);
  process.exit(0);
}
format(args.find(a => !a.startsWith('-')) || '.', args.includes('--check'));
