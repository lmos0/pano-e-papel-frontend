import { spawn } from 'node:child_process';
import { join } from 'node:path';

// The store and the admin panel are separate builds (RNF-17), so development runs both dev
// servers together. Each redirects the other's pages: http://localhost:5173/admin/ opens the panel.
const BIN_DIRECTORY = join(import.meta.dirname, '..', 'node_modules', '.bin');
const SERVERS = [
  { label: 'da loja', command: 'react-router', args: ['dev'] },
  { label: 'do painel', command: 'vite', args: ['--config', 'vite.admin.config.ts'] },
];

const children = SERVERS.map(({ label, command, args }) => {
  const child = spawn(join(BIN_DIRECTORY, command), args, { stdio: 'inherit' });
  child.on('error', (error) => {
    console.error(`Não foi possível iniciar o servidor ${label}: ${error.message}`);
    stopAll(1);
  });
  child.on('exit', (code) => {
    stopAll(code ?? 0);
  });
  return child;
});

let isStopping = false;

// When one server stops (Ctrl+C, a busy port), the other stops too, so no server is left behind.
function stopAll(exitCode) {
  if (isStopping) return;
  isStopping = true;
  process.exitCode = exitCode;
  for (const child of children) {
    if (child.exitCode === null) child.kill('SIGTERM');
  }
}

process.on('SIGINT', () => {
  stopAll(0);
});
process.on('SIGTERM', () => {
  stopAll(0);
});
