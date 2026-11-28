// Checks the built package: the root-safe entries never reach an optional peer, and React contexts
// are shared between entries in both ESM and CJS. Run after `npm run build`.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';

const require = createRequire(import.meta.url);
const { createElement: h } = require('react');
const { renderToString } = require('react-dom/server');

const OPTIONAL_PEERS = [
  '@emotion/cache',
  '@mui/x-date-pickers',
  'dayjs',
  'framer-motion',
  'stylis',
  'stylis-plugin-rtl',
];
const ROOT_SAFE = [
  'index',
  'layout/index',
  'hooks/index',
  'dialogs/index',
  'inputs/index',
  'ui/index',
];

const failures = [];

const collectImports = (file, seen = new Set(), external = new Set()) => {
  if (seen.has(file)) {
    return external;
  }

  seen.add(file);

  const source = readFileSync(file, 'utf8');
  const pattern = /(?:from\s*|require\(|import\s*\(?\s*)["']([^"']+)["']/g;

  for (const [, specifier] of source.matchAll(pattern)) {
    if (specifier.startsWith('.')) {
      collectImports(resolve(dirname(file), specifier), seen, external);
    } else {
      external.add(specifier);
    }
  }

  return external;
};

for (const entry of ROOT_SAFE) {
  for (const extension of ['js', 'cjs']) {
    const imports = [...collectImports(resolve('dist', `${entry}.${extension}`))];
    const leaked = imports.filter(specifier =>
      OPTIONAL_PEERS.some(peer => specifier === peer || specifier.startsWith(`${peer}/`))
    );

    if (leaked.length > 0) {
      failures.push(`${entry}.${extension} reaches optional peers: ${leaked.join(', ')}`);
    }
  }
}

const render = ({ root, theme, shell }, direction) =>
  renderToString(
    h(
      theme.AppThemeProvider,
      { direction },
      h(root.MyUIProvider, { labels: { toggleTheme: 'switch-theme' } }, [
        h(shell.ThemeToggleButton, { key: 'toggle' }),
        h(root.IconFrame, { key: 'icon' }),
      ])
    )
  );

const load = {
  cjs: async name => require(resolve('dist', `${name}.cjs`)),
  esm: async name => import(`../dist/${name}.js`),
};

for (const [format, loadEntry] of Object.entries(load)) {
  try {
    const modules = {
      root: await loadEntry('index'),
      theme: await loadEntry('theme/index'),
      shell: await loadEntry('shell/index'),
    };

    for (const name of ['layout', 'hooks', 'dialogs', 'inputs', 'ui', 'date', 'motion']) {
      await loadEntry(`${name}/index`);
    }

    for (const direction of ['ltr', 'rtl']) {
      // The label and the button appear only if both contexts crossed the entry boundary.
      if (!render(modules, direction).includes('aria-label="switch-theme"')) {
        failures.push(`${format} (${direction}): contexts are not shared between entries`);
      }
    }
  } catch (error) {
    failures.push(`${format}: ${error.stack}`);
  }
}

if (failures.length > 0) {
  console.error(failures.join('\n'));
  process.exit(1);
}

console.log('dist verified: optional peers isolated, contexts shared in ESM and CJS');
