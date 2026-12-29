import nkzw from '@nkzw/oxlint-config'
import { defineConfig } from 'oxlint'

export default defineConfig({
  extends: [nkzw],
  env: nkzw.env,
  ignorePatterns: [
    '**/*.astro',
    'dist/**',
    '.astro/**',
    'node_modules/**',
    '.nx/**',
    'public/scripts/**',
  ],
  overrides: [
    {
      files: ['**/*.{js,mjs,cjs,ts,mts,cts}'],
      rules: {
        'no-unassigned-vars': 'error',
      },
    },
    {
      files: ['**/*.{ts,mts,cts}'],
      rules: {
        'prefer-rest-params': 'error',
        'prefer-spread': 'error',
        '@typescript-eslint/no-namespace': 'error',
        '@typescript-eslint/no-this-alias': 'error',
      },
    },
  ],
})
