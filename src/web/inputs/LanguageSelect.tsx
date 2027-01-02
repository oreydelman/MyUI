import Box from '@mui/material/Box';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import Typography from '@mui/material/Typography';

import { type FlagCode, flagImages } from '../../core/flags/flagImages';
import { Row } from '../layout/Row';
import { useSelectBackLayer } from './useSelectBackLayer';

export interface LanguageOption<TCode extends string = string> {
  code: TCode;
  /** The language's name in that language. */
  label: string;
  flag: FlagCode;
}

export interface LanguageSelectProps<TCode extends string = string> {
  /** Accessible name, e.g. "Language". */
  label: string;
  value: TCode;
  languages: readonly LanguageOption<TCode>[];
  onChange: (code: TCode) => void;
}

/**
 * The language menu of a settings screen: flag and name. Put it in a `SettingsRow`.
 *
 * @example
 * <SettingsRow label="Language">
 *   <LanguageSelect label="Language" value={lang} onChange={setLang}
 *     languages={[{ code: 'en', label: 'English', flag: 'GB' }]} />
 * </SettingsRow>
 */
export const LanguageSelect = <TCode extends string>({
  label,
  value,
  languages,
  onChange,
}: LanguageSelectProps<TCode>) => {
  const openProps = useSelectBackLayer();

  return (
    <Select
      {...openProps}
      size="small"
      value={value}
      onChange={event => onChange(event.target.value as TCode)}
      inputProps={{ 'aria-label': label }}
      sx={{ width: 160, flexShrink: 0 }}
    >
      {languages.map(language => (
        <MenuItem key={language.code} value={language.code}>
          <Row spacing={1.5} alignItems="center">
            <Box component="img" src={flagImages[language.flag]} alt="" sx={{ width: 20 }} />
            <Typography variant="body2">{language.label}</Typography>
          </Row>
        </MenuItem>
      ))}
    </Select>
  );
};
