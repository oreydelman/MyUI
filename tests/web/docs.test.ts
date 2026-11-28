import { readFileSync } from 'node:fs';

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
