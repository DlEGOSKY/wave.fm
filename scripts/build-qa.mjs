// Browser-verification build only. Vercel continues to run the ordinary build command.
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
const result = spawnSync(process.execPath, [fileURLToPath(new URL('../node_modules/next/dist/bin/next', import.meta.url)), 'build', '--webpack'], {
  cwd: fileURLToPath(new URL('..', import.meta.url)),
  env: { ...process.env, NEXT_PUBLIC_SUPABASE_URL: 'https://wavefm-tests.invalid', NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: 'wavefm-public-test-fixture' },
  stdio: 'inherit',
})
if (result.error) throw result.error
process.exitCode = result.status ?? 1
