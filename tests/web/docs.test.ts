import { existsSync, readFileSync } from 'node:fs';

import * as root from '../../src/web';
import * as date from '../../src/web/date';
import * as motion from '../../src/web/motion';
import * as shell from '../../src/web/shell';
import * as theme from '../../src/web/theme';

const index = readFileSync('COMPONENTS.md', 'utf8');

// Components, hooks and helper functions. Constants such as FIT_ROW_ATTRIBUTE are covered by prose.
const names = [
  ...new Set([root, theme, shell, date, motion].flatMap(module => Object.keys(module))),
].filter(name => !/^[A-Z_]+$/.test(name) && name !== 'defaultLabels' && name !== 'defaultFonts');

describe('COMPONENTS.md', () => {
  it.each(names)('lists %s', name => {
    expect(index).toContain(`\`${name}\``);
  });
});

// React Native can't be imported here, so the native names are read from the index files.
const exportedValues = (file: string): string[] => {
  const source = readFileSync(file, 'utf8');
  const folder = file.slice(0, file.lastIndexOf('/'));
  const nested = [...source.matchAll(/export \* from '(\.[^']+)'/g)].flatMap(([, path]) => {
    const target = path.startsWith('../') ? null : `${folder}/${path.slice(2)}`;

    if (!target) {
      return [];
    }

    return exportedValues(
      existsSync(`${target}/index.ts`) ? `${target}/index.ts` : `${target}/index.tsx`
    );
  });
  const listed = [...source.matchAll(/export \{([^}]+)\}/g)].flatMap(([, list]) =>
    list
      .split(',')
      .map(
        entry =>
          entry
            .trim()
            .split(/\s+as\s+/)
            .pop() ?? ''
      )
      .filter(entry => entry && !entry.startsWith('type '))
  );
  const declared = [...source.matchAll(/^export const (\w+)/gm)].map(([, name]) => name);

  return [...nested, ...listed, ...declared];
};

const nativeNames = [
  ...new Set(
    ['src/native/index.ts', 'src/native/forms/index.ts'].flatMap(file => exportedValues(file))
  ),
].filter(name => /^(use[A-Z]|[A-Z]+[a-z])/.test(name) && !/^default/.test(name));

describe('COMPONENTS_NATIVE.md', () => {
  const nativeIndex = readFileSync('COMPONENTS_NATIVE.md', 'utf8');

  it.each(nativeNames)('lists %s', name => {
    expect(nativeIndex).toContain(`\`${name}\``);
  });
});
