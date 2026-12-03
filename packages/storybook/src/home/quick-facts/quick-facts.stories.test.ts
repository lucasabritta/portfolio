import type { StoryPlayFn } from "@ui/storybook-play-types";
import { expect, within } from "storybook/test";

import { storyFixtureEmail, storyFixtureQuickFactCount } from "@ui/fixtures/cv-story-args";

export const quickFactsDefaultPlay: StoryPlayFn = async ({ canvasElement }) => {
  const canvas = within(canvasElement);
  expect(canvas.getByRole("heading", { level: 2, name: /^quick facts$/i })).toBeVisible();
  expect(canvas.getAllByRole("term")).toHaveLength(storyFixtureQuickFactCount);
  expect(canvas.getAllByRole("definition")).toHaveLength(storyFixtureQuickFactCount);
  expect(canvas.getByRole("link", { name: storyFixtureEmail })).toHaveAttribute(
    "href",
    `mailto:${storyFixtureEmail}`,
  );
  const linkedin = canvas.getByRole("link", { name: /opens in a new tab/i });
  expect(linkedin).toHaveAttribute("target", "_blank");
};

export const quickFactsEmptyPlay: StoryPlayFn = async ({ canvasElement }) => {
  expect(within(canvasElement).getByRole("status")).toHaveTextContent(/no facts listed/i);
};

export const quickFactsLongContentPlay: StoryPlayFn = async ({ canvasElement }) => {
  const canvas = within(canvasElement);
  expect(canvas.getAllByRole("term")).toHaveLength(storyFixtureQuickFactCount);
};

export const quickFactsNarrowViewportPlay: StoryPlayFn = async ({ canvasElement }) => {
  const canvas = within(canvasElement);
  expect(canvas.getByRole("heading", { name: /^quick facts$/i })).toBeVisible();
  expect(canvas.getAllByRole("term").length).toBeGreaterThan(0);
};
