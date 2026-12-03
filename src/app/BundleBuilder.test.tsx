import { render, screen, within } from '@testing-library/react';
import axe from 'axe-core';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { STORAGE_KEY } from '../domain/persistence';
import { BundleBuilder } from '../features/builder/BundleBuilder';
import { ReviewPanel } from '../features/review/ReviewPanel';
import { SystemProvider } from '../store/SystemProvider';
import { createSystemStore } from '../store/systemStore';
import { catalogIndex as index, createMemoryStorage } from '../test/fixtures';

function renderApp(storage = createMemoryStorage()) {
  const store = createSystemStore({ index, storage });
  render(
    <SystemProvider index={index} store={store}>
      <BundleBuilder onReviewRequested={() => {}} />
      <ReviewPanel onStartBuilding={() => {}} />
    </SystemProvider>,
  );
  return { storage, user: userEvent.setup() };
}

const card = (name: string) => screen.getByRole('article', { name });
const review = () => screen.getByRole('complementary', { name: 'Your security system' });
const camerasInReview = () => within(review()).getByRole('region', { name: 'Cameras' });
const totalDue = () =>
  within(review()).getByText(
    (_, element) => element?.tagName === 'STRONG' && /Total due today/.test(element.textContent ?? ''),
  );
const stepperValue = (scope: HTMLElement, label: string) =>
  within(within(scope).getByRole('group', { name: `${label} quantity` })).getByRole('status');

describe('Bundle builder', () => {
  it('loads looking like the design: step 1 open, seeded review, live total', () => {
    renderApp();
    expect(screen.getByRole('button', { name: /^Choose your cameras/ })).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('button', { name: /^Choose your plan/ })).toHaveAttribute('aria-expanded', 'false');
    expect(within(review()).getAllByRole('listitem')).toHaveLength(6); // 2 cams, 2 sensors, 1 card, 1 plan
    expect(totalDue()).toHaveTextContent('$209.87');
    expect(within(review()).getByText(/You’re saving \$50\.92/)).toBeInTheDocument();
  });

  it('keeps each color’s quantity separate (brief example: 2 × one color, then switch)', async () => {
    const { user } = renderApp();
    const v4 = card('Wyze Cam v4');

    await user.click(within(v4).getByRole('radio', { name: 'Grey' }));
    expect(stepperValue(v4, 'Wyze Cam v4, Grey')).toHaveTextContent('0');

    await user.click(within(v4).getByRole('button', { name: 'Add one Wyze Cam v4, Grey' }));
    await user.click(within(v4).getByRole('button', { name: 'Add one Wyze Cam v4, Grey' }));
    expect(stepperValue(v4, 'Wyze Cam v4, Grey')).toHaveTextContent('2');

    await user.click(within(v4).getByRole('radio', { name: 'Black' }));
    expect(stepperValue(v4, 'Wyze Cam v4, Black')).toHaveTextContent('0');

    // Grey ×2 is still in the review panel as its own line, next to White ×1.
    expect(stepperValue(camerasInReview(), 'Wyze Cam v4, Grey')).toHaveTextContent('2');
    expect(stepperValue(camerasInReview(), 'Wyze Cam v4, White')).toHaveTextContent('1');
  });

  it('syncs card and review steppers both ways and updates the step counter', async () => {
    const { user } = renderApp();
    const doorbell = card('Wyze Duo Cam Doorbell');
    const camerasTrigger = screen.getByRole('button', { name: /Choose your cameras/ });
    expect(camerasTrigger).toHaveTextContent('2 selected');

    await user.click(within(doorbell).getByRole('button', { name: 'Add one Wyze Duo Cam Doorbell' }));
    expect(stepperValue(camerasInReview(), 'Wyze Duo Cam Doorbell')).toHaveTextContent('1');
    expect(camerasTrigger).toHaveTextContent('3 selected');
    expect(totalDue()).toHaveTextContent('$279.85');

    await user.click(within(camerasInReview()).getByRole('button', { name: 'Add one Wyze Duo Cam Doorbell' }));
    expect(stepperValue(doorbell, 'Wyze Duo Cam Doorbell')).toHaveTextContent('2');

    await user.click(within(camerasInReview()).getByRole('button', { name: 'Remove one Wyze Duo Cam Doorbell' }));
    await user.click(within(camerasInReview()).getByRole('button', { name: 'Remove one Wyze Duo Cam Doorbell' }));
    expect(within(camerasInReview()).queryByText('Wyze Duo Cam Doorbell')).not.toBeInTheDocument();
    expect(camerasTrigger).toHaveTextContent('2 selected');
  });

  it('locks bundle-required items', () => {
    renderApp();
    const sensors = within(review()).getByRole('region', { name: 'Sensors' });
    const hub = within(sensors).getByRole('group', { name: /Wyze Sense Hub quantity, included/ });
    for (const button of within(hub).getAllByRole('button')) expect(button).toBeDisabled();
  });

  it('advances through the accordion with the Next button', async () => {
    const { user } = renderApp();
    await user.click(screen.getByRole('button', { name: 'Next: Choose your plan' }));
    const planTrigger = screen.getByRole('button', { name: /^Choose your plan/ });
    expect(planTrigger).toHaveAttribute('aria-expanded', 'true');
    expect(planTrigger).toHaveFocus();
    expect(screen.getByRole('button', { name: /^Choose your cameras/ })).toHaveAttribute('aria-expanded', 'false');
  });

  it('switches and removes the plan from the plan step', async () => {
    const { user } = renderApp();
    await user.click(screen.getByRole('button', { name: /^Choose your plan/ }));
    await user.click(screen.getByRole('button', { name: 'Select plan: Cam Plus' }));
    const plan = within(review()).getByRole('region', { name: 'Plan' });
    expect(plan).toHaveTextContent('Cam Plus');
    expect(plan).not.toHaveTextContent('Cam Unlimited');

    await user.click(screen.getByRole('button', { name: 'Selected: Cam Plus' }));
    expect(within(review()).queryByRole('region', { name: 'Plan' })).not.toBeInTheDocument();
  });

  it('saves the system and restores it on the next visit', async () => {
    const first = renderApp();
    await first.user.click(within(card('Wyze Cam Floodlight v2')).getByRole('radio', { name: 'Black' }));
    await first.user.click(screen.getByRole('button', { name: 'Add one Wyze Cam Floodlight v2, Black' }));
    await first.user.click(screen.getByRole('button', { name: 'Save my system for later' }));
    expect(screen.getByText(/Saved\. Your system will be here/)).toBeInTheDocument();
    expect(first.storage.data.has(STORAGE_KEY)).toBe(true);

    // "Leave and come back": unmount everything and boot a fresh store on the same storage.
    document.body.innerHTML = '';
    renderApp(first.storage);
    expect(screen.getByText(/Welcome back! We restored your saved system/)).toBeInTheDocument();
    expect(stepperValue(camerasInReview(), 'Wyze Cam Floodlight v2, Black')).toHaveTextContent('1');
    expect(within(card('Wyze Cam Floodlight v2')).getByRole('radio', { name: 'Black' })).toBeChecked();
  });

  it('does not persist anything until the shopper clicks save', async () => {
    const { user, storage } = renderApp();
    await user.click(screen.getByRole('button', { name: 'Add one Wyze Duo Cam Doorbell' }));
    expect(storage.data.size).toBe(0);
  });

  it('reviews the order in the checkout dialog and confirms it', async () => {
    const { user } = renderApp();
    await user.click(screen.getByRole('button', { name: 'Checkout' }));

    const dialog = screen.getByRole('dialog', { name: 'Review your order' });
    expect(within(dialog).getByText('8 items + monthly plan · Free shipping')).toBeInTheDocument();
    expect(within(dialog).getAllByRole('listitem')).toHaveLength(6);
    expect(within(dialog).getByRole('button', { name: 'Place order · $209.87' })).toHaveFocus();

    await user.click(within(dialog).getByRole('button', { name: 'Place order · $209.87' }));
    expect(screen.getByRole('heading', { name: 'Order placed' })).toHaveFocus();
  });

  it('shows an empty state and disables checkout when nothing is chosen', () => {
    const saved = { version: 1, savedAt: '', system: { quantities: {}, activeVariants: {}, planId: null } };
    renderApp(createMemoryStorage({ [STORAGE_KEY]: JSON.stringify(saved) }));
    expect(within(review()).getByText('Your system is empty')).toBeInTheDocument();
    expect(within(review()).getByRole('button', { name: 'Checkout' })).toBeDisabled();
    expect(totalDue()).toHaveTextContent('$0.00');
  });

  it('tells the shopper when saving fails (private mode, full storage)', async () => {
    const storage = createMemoryStorage();
    storage.setItem = () => {
      throw new DOMException('Quota exceeded', 'QuotaExceededError');
    };
    const { user } = renderApp(storage);
    await user.click(screen.getByRole('button', { name: 'Save my system for later' }));
    expect(screen.getByText(/We couldn’t save on this device/)).toBeInTheDocument();
  });

  it('has no detectable accessibility violations (axe-core, WCAG 2.2 AA)', async () => {
    renderApp();
    const results = await axe.run(document.body, {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
      rules: { 'color-contrast': { enabled: false } }, // jsdom can't compute colors; checked in the browser
    });
    expect(results.violations.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
  });
});
