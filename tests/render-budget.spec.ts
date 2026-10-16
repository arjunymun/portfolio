import { expect, test } from "@playwright/test";
import { createRenderBudget } from "../components/next/render-budget";

test("sustained slow frames reduce the drawing-buffer ratio within bounds", () => {
  const budget = createRenderBudget(1.5);
  expect(budget.sample(300)).toBe(1.5);
  expect(budget.sample(300)).toBe(1.5);
  expect(budget.sample(300)).toBe(1.5);
  expect(budget.sample(300)).toBe(0.6);
  for (let i = 0; i < 10; i++) expect(budget.sample(300)).toBe(0.6);
});

test("isolated long frames and the normal 40fps cap retain native resolution", () => {
  const budget = createRenderBudget(1);
  for (let i = 0; i < 240; i++) {
    expect(budget.sample(i % 60 === 30 ? 300 : 33.3)).toBe(1);
  }
});

test("stable rendering recovers gradually and never exceeds the display cap", () => {
  const budget = createRenderBudget(1);
  for (let i = 0; i < 4; i++) budget.sample(300);
  expect(budget.sample(300)).toBe(0.6);
  for (let i = 0; i < 119; i++) expect(budget.sample(33.3)).toBe(0.6);
  expect(budget.sample(33.3)).toBe(0.7);
  for (let i = 0; i < 600; i++) budget.sample(33.3);
  expect(budget.sample(33.3)).toBe(1);
});

test("visibility resets discard idle gaps without changing the current budget", () => {
  const budget = createRenderBudget(1);
  for (let i = 0; i < 4; i++) budget.sample(300);
  budget.reset();
  expect(budget.sample(10000)).toBe(0.6);
  expect(budget.sample(Number.NaN)).toBe(0.6);
  expect(budget.sample(0)).toBe(0.6);
  expect(budget.sample(33.3)).toBe(0.6);
});

test("fractional display caps remain exact when adaptive ratios are rounded", () => {
  for (const maximum of [0.375, 1 / 3, 1.25]) {
    const budget = createRenderBudget(maximum);
    for (let i = 0; i < 8; i++) {
      expect(budget.sample(300)).toBeLessThanOrEqual(maximum);
    }
    for (let i = 0; i < 1200; i++) {
      expect(budget.sample(33.3)).toBeLessThanOrEqual(maximum);
    }
    expect(budget.sample(33.3)).toBe(maximum);
  }
});
