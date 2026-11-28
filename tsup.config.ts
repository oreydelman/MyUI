import { defineConfig } from 'tsup';

export default defineConfig({
  entry: [
    'src/index.ts',
    'src/theme/index.ts',
    'src/layout/index.ts',
    'src/hooks/index.ts',
    'src/shell/index.ts',
    'src/dialogs/index.ts',
    'src/inputs/index.ts',
    'src/ui/index.ts',
    'src/date/index.ts',
    'src/motion/index.ts',
  ],
  format: ['esm', 'cjs'],
  dts: true,
  // Shared chunks keep every React context a single instance across entries, in both formats.
  splitting: true,
  treeshake: true,
  sourcemap: true,
  clean: true,
  target: 'es2022',
});
