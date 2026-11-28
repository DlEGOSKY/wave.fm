import { defineConfig, globalIgnores } from 'eslint/config'
import nextVitals from 'eslint-config-next/core-web-vitals'
import nextTs from 'eslint-config-next/typescript'
export default defineConfig([
  ...nextVitals, ...nextTs,
  { rules: { 'react/no-unescaped-entities': 'off', '@next/next/no-img-element': 'off',
    'react-hooks/set-state-in-effect': 'off', 'react-hooks/refs': 'off' } },
  globalIgnores(['.next/**', 'out/**', 'coverage/**', 'playwright-report/**', 'test-results/**', 'next-env.d.ts']),
])
