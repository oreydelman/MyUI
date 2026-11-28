import { Card, CardContent, Typography } from '@mui/material';
import type { Meta, StoryObj } from '@storybook/react-vite';

import {
  Center,
  Column,
  PageLayout,
  ResponsiveRow,
  Row,
  ScrollableColumn,
} from '../src/web/layout';

const meta: Meta = { title: 'Layout/Primitives' };

export default meta;

const Tile = ({ label }: { label: string }) => (
  <Card>
    <CardContent>
      <Typography>{label}</Typography>
    </CardContent>
  </Card>
);

export const RowStory: StoryObj = {
  name: 'Row',
  render: () => (
    <Row spacing={2}>
      <Tile label="One" />
      <Tile label="Two" />
    </Row>
  ),
};

export const ColumnStory: StoryObj = {
  name: 'Column',
  render: () => (
    <Column spacing={2}>
      <Tile label="One" />
      <Tile label="Two" />
    </Column>
  ),
};

export const CenterStory: StoryObj = {
  name: 'Center',
  render: () => (
    <Column height={300}>
      <Center>
        <Tile label="Centered" />
      </Center>
    </Column>
  ),
};

export const ScrollableColumnStory: StoryObj = {
  name: 'ScrollableColumn',
  render: () => (
    <ScrollableColumn maxHeight={240} spacing={1}>
      {Array.from({ length: 12 }, (_, index) => (
        <Tile key={index} label={`Row ${index + 1}`} />
      ))}
    </ScrollableColumn>
  ),
};

export const ResponsiveRowStory: StoryObj = {
  name: 'ResponsiveRow',
  render: () => (
    <ResponsiveRow spacing={2}>
      <Tile label="Stacks below 600px" />
      <Tile label="Side by side above" />
    </ResponsiveRow>
  ),
};

export const PageLayoutStory: StoryObj = {
  name: 'PageLayout',
  render: () => (
    <PageLayout hasNaturalHeight>
      <Tile label="Padded, centered, max 1600px" />
    </PageLayout>
  ),
};
