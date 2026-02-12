import { defineConfig } from 'tsup'

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['cjs', 'esm'],
  dts: true,
  clean: true,
  sourcemap: true,
  splitting: false,
  // esbuild already tree-shakes and disabling rollup avoids the default-export warning
  treeshake: false,
  minify: false,
  outDir: 'dist',
  cjsInterop: true,
})
