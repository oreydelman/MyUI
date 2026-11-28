import { Box, Button, Card, CardContent, Chip, Switch, TextField, Typography } from '@mui/material';
import type { Meta, StoryObj } from '@storybook/react-vite';

const meta: Meta = { title: 'Theme/Overview' };

export default meta;

const SWATCHES = ['primary', 'secondary', 'error', 'success', 'warning', 'info'] as const;

export const Overrides: StoryObj = {
  render: () => (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, maxWidth: 520 }}>
      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
        {SWATCHES.map(name => (
          <Chip key={name} label={name} color={name} />
        ))}
      </Box>
      <Card>
        <CardContent sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <Typography variant="h5">Card title — כותרת</Typography>
          <Typography variant="body2" color="text.secondary">
            Cards, inputs and buttons take their look from the theme.
          </Typography>
          <TextField variant="filled" label="Filled input" />
          <TextField variant="filled" label="Multiline" multiline minRows={3} />
          <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
            <Button variant="contained">Primary</Button>
            <Button variant="outlined">Secondary</Button>
            <Button variant="contained" color="error">
              Delete
            </Button>
            <Switch defaultChecked />
          </Box>
        </CardContent>
      </Card>
    </Box>
  ),
};
