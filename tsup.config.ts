import { defineConfig, type Options } from 'tsup';

const shared: Options = {
  format: ['esm', 'cjs'],
  dts: true,
  // Shared chunks keep every React context a single instance across entries, in both formats.
  splitting: true,
  treeshake: true,
  sourcemap: true,
  // The build script empties `dist` once: the two builds run side by side.
  clean: false,
  target: 'es2022',
};

// Output names are the public import paths, whatever the source folders are called.
const web = (name: string) => [name, `src/web/${name}.ts`] as const;

export default defineConfig([
  {
    ...shared,
    entry: Object.fromEntries([
      ...[
        'index',
        'theme/index',
        'layout/index',
        'hooks/index',
        'shell/index',
        'dialogs/index',
        'inputs/index',
        'ui/index',
        'date/index',
        'motion/index',
      ].map(web),
      ['core/index', 'src/core/index.ts'],
    ]),
  },
  {
    ...shared,
    entry: {
      'native/index': 'src/native/index.ts',
      'native/forms/index': 'src/native/forms/index.ts',
    },
    tsconfig: 'tsconfig.native.json',
  },
]);
