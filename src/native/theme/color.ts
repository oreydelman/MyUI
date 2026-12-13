const parse = (color: string): [number, number, number] | null => {
  const hex = /^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.exec(color.trim());

  if (hex) {
    const digits = hex[1].length === 3 ? [...hex[1]].map(digit => digit + digit).join('') : hex[1];

    return [0, 2, 4].map(start => parseInt(digits.slice(start, start + 2), 16)) as [
      number,
      number,
      number,
    ];
  }

  const rgb = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/i.exec(color.trim());

  return rgb ? [Number(rgb[1]), Number(rgb[2]), Number(rgb[3])] : null;
};

/** Returns `color` at the given opacity. Colors it can't parse are returned unchanged. */
export const alpha = (color: string, opacity: number) => {
  const channels = parse(color);

  return channels ? `rgba(${channels.join(', ')}, ${opacity})` : color;
};

/** Black or white, whichever reads better on `background`. */
export const contrastText = (background: string) => {
  const channels = parse(background);

  if (!channels) {
    return '#ffffff';
  }

  const [r, g, b] = channels.map(channel => {
    const value = channel / 255;

    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;

  return luminance > 0.3 ? 'rgba(0, 0, 0, 0.87)' : '#ffffff';
};

const mix = (color: string, target: number, amount: number) => {
  const channels = parse(color);

  if (!channels) {
    return color;
  }

  const [r, g, b] = channels.map(channel => Math.round(channel + (target - channel) * amount));

  return `rgb(${r}, ${g}, ${b})`;
};

/** Mixes `color` toward black. `amount` is 0 (unchanged) to 1 (black). */
export const darken = (color: string, amount: number) => mix(color, 0, amount);

/** Mixes `color` toward white. `amount` is 0 (unchanged) to 1 (white). */
export const lighten = (color: string, amount: number) => mix(color, 255, amount);

/** For surfaces that stay dark or light in every color mode, such as a bank card. */
export const fixedColors = { white: '#ffffff', black: '#000000' } as const;
