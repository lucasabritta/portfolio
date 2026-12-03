import type { Meta, StoryObj } from "@storybook/react";

import {
  narrowMobileStory,
  quickFactsArgs,
  quickFactsEmptyArgs,
  quickFactsLongContentArgs,
} from "@ui/fixtures/cv-story-args";
import { QuickFacts } from "./quick-facts";
import {
  quickFactsDefaultPlay,
  quickFactsEmptyPlay,
  quickFactsLongContentPlay,
  quickFactsNarrowViewportPlay,
} from "./quick-facts.stories.test";

const meta = {
  title: "Patterns/Sections/QuickFacts",
  component: QuickFacts,
  tags: ["autodocs"],
} satisfies Meta<typeof QuickFacts>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: quickFactsArgs(),
  play: quickFactsDefaultPlay,
};

export const Empty: Story = {
  args: quickFactsEmptyArgs(),
  play: quickFactsEmptyPlay,
};

export const LongContent: Story = {
  args: quickFactsLongContentArgs(),
  play: quickFactsLongContentPlay,
};

export const NarrowViewport: Story = {
  args: quickFactsArgs(),
  ...narrowMobileStory,
  play: quickFactsNarrowViewportPlay,
};
