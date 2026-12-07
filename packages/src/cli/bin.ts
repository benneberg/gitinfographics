import { runCLI } from './cli';

runCLI().catch((err) => {
  console.error('Fatal CLI Error:', err instanceof Error ? err.message : err);
  process.exit(1);
});
