# Bundle Builder

A multi-step security-system builder with a live review panel, built with React 19 and TypeScript.
It follows the Figma desktop frame (1440 px) closely and stays responsive down to a 320 px phone.

<p>
  <img src="docs/desktop.webp" alt="Desktop: four-step builder with the review panel on the right" width="72%" />
  <img src="docs/mobile.webp" alt="Mobile: the same builder in one column" width="22%" />
</p>

## Quick start

Requires **Node 20.19+** (22 LTS recommended, see `.nvmrc`). Vite 8 needs it; `npm install` stops with a clear
message on older versions. With nvm: `nvm install && nvm use`.

```bash
npm install
npm run dev        # web on http://localhost:5173, API on http://localhost:3001
```

Production build, served with the API on one port:

```bash
npm run build
npm start          # http://localhost:4173
```

| Script              | What it does                                             |
| ------------------- | -------------------------------------------------------- |
| `npm run dev`       | Starts the API (`server/`) and Vite together             |
| `npm test`          | Unit and integration tests (Vitest + Testing Library)    |
| `npm run lint`      | oxlint (TS, React, a11y) + Stylelint design-system rules |
| `npm run typecheck` | Strict TypeScript                                        |
| `npm run check`     | Everything CI runs: typecheck, lint, test, build         |

## Architecture

```
data/catalog.json        Source of truth: steps, products, variants, plans, prices (cents), default system
server/index.mjs         Zero-dependency Node API: GET /api/catalog (+ serves dist/ for `npm start`)
src/
  domain/                Pure TypeScript, no React. All business rules live here and are unit-tested.
    catalog.ts           Zod schema for the JSON + an index for O(1) lookups
    system.ts            State shape and transitions (setQuantity, selectVariant, selectPlan, sanitize)
    selectors.ts         Derived data: review groups, "N selected", totals, savings, financing
    persistence.ts       Versioned, validated localStorage save/restore
    money.ts             Cents formatting, discount %, amortized monthly payment
  store/                 Thin Zustand store wiring domain transitions to React (selector subscriptions)
  api/                   Fetches + validates the catalog, cached for React's use()
  features/builder/      Accordion, product/plan cards, variant chips
  features/review/       Review panel, line items, totals, save, checkout dialog, mobile total bar
  components/            Shared UI (stepper, price stack, badge) and icons exported from the Figma file
  styles/tokens/         primitives.css (raw Figma values) → semantic.css (roles used by components)
```

Data flows one way: **JSON → validated catalog index → store (state + actions) → components**.
Components never compute prices or rules themselves; they call selectors from `domain/`.

## How I built it

### Each color has its own quantity

This was the most important rule in the task, so I built the state around it.
Every line in the system has its own key: `productId/variantId` (for example `wyze-cam-v4/black`).
The color that is selected on the card is saved in a different place (`activeVariants`).

So if you add 2 Grey and then click Black, the card shows `0` (Black's count), and Grey ×2 stays in the review panel as its own line.
The card stepper and the review stepper use the same action and the same store, so they always show the same number.

### I don't save what I can calculate

Totals, savings, the "as low as" price, the "N selected" counter and even the "Save 22%" badges are calculated from the prices.
They are never saved by hand, so they can't show different numbers.
All money is in cents (whole numbers) to avoid decimal bugs.
The badge percentage is rounded down, so it never shows a bigger discount than the real one.

### Everything comes from the JSON

All cards, colors, review groups and prices come from `data/catalog.json`.
When the app loads the JSON, it checks it with Zod. If the file is broken, the user sees a "Try again" screen, not a broken page.

The JSON comes from a small API (the bonus part). It has no dependencies, and it reads the file again on every request, so you can change the data while `npm run dev` is running.

### Save my system for later

The system is saved only when the user clicks the link, like the task asks.
I save only what is needed (quantities, colors and plan, no prices), with a version number.

When the user comes back, the saved data is checked against the current catalog first.
So an old save, a broken save or a product that doesn't exist anymore can't crash the app.
The panel also tells the user when the system was saved, when it was restored, when there are changes that are not saved yet, or when saving didn't work (private mode or full storage).

### Design system with rules

All the raw values from Figma are in one file: `styles/tokens/primitives.css`.
Components never use them directly. They use tokens with clear names like `--color-text-accent`, `--text-card-title` or `--radius-card`.

Stylelint stops the build if a component uses a raw color (hex/rgb), a raw font size or weight, a px radius, `!important` or `transition: all`.
This way the UI stays consistent even when the project grows.

### Accessibility

- The accordion follows the WAI-ARIA disclosure pattern, and each step button is named by its visible text.
- The color chips are real radio buttons, so arrow keys work.
- The steppers announce their value. When a line is removed, the focus goes to the review title and the change is announced.
- Keyboard users see a focus ring.
- On phones, the stepper buttons have a 44 px touch area, but they still look the same size.
- There is a skip link, every section is a named landmark, and the fixed total bar never covers the focused element.
- The app respects `prefers-reduced-motion`.
- An axe-core test (WCAG 2.2 AA) runs with the other tests.

### Responsive

I made three layouts, one for each Figma frame:

- **1000 px and up, desktop (Frame 1735):** builder 768 px and review 399 px, with 29 px between them. Exact at 1440 px, and fluid under 1200 px.
- **600 to 999 px, tablet (Frame 1736):** the steps are on top and the review is under them. The cards become vertical (photo on top) and show 2 to 4 per row. If the last row is short, it is centered. Titles are bigger (28 px), and the review shows the big guarantee badge with its text. On wide tablets the review is split in two columns: items on the left, totals and checkout on the right. On smaller tablets it stays in one column so nothing gets tight.
- **Under 600 px, phone (iPhone frame):** "Let’s get started!" title, steps from edge to edge, and the count is shown on every step.

The card grid and the review columns use container queries, so they follow the space they really have, not the screen width.
Under 1000 px, a small bar at the bottom shows the live total. It hides when the review panel is on the screen.

### Accordion details

Steps open with a small height animation and close directly.
When you click a step header, the header stays under your mouse, even if the step above closes. Most accordions jump here.
The "Next" button opens the next step, scrolls to it and moves the focus to its header.

### I measured the layout

I took the positions of the elements from the Figma file and compared them with the browser at 1440 px.
Steps and cards are within 1 px.
Figma draws its thin lines inside the boxes. Normal CSS borders would make the boxes taller, so I draw these lines with inset shadows (`--stroke-*` tokens).

## Where the Figma doesn't match itself, and what I did

- **Wyze Cam Pan v3 price.** The card says $34.98 each, but the review panel shows $47.98 for two (that is $23.99 each). The app calculates every line from the card price, so the starting total is **$209.87**, not $187.89. I'm confident this is right because the design's **"saving $50.92"** and **"as low as $19.19/mo"** are exactly the same as my calculated numbers (financing on 12 months at 17.5% APR).
- **Savings** = the price before discount of the items and the plan, minus what you pay. The free shipping is shown, but it's not counted in the savings. This is the same as the Figma numbers.
- **Disabled stepper buttons.** In Figma, the minus button of Cam v4 looks disabled at quantity 1. I use the disabled style only when the value is at its limit (0, the max, or a locked item).
- **Selected color chip.** Figma highlights the chip only on selected cards. I always highlight the selected color, because the stepper changes that color and the user needs to know which one.
- **Card spacing.** The space between the photo and the text is 19 px on two cards and 13 px on three. I used 13 px on all of them.
- **Review row spacing.** Rows are 12 px apart in Cameras but 8 px apart in Sensors. I used 12 px everywhere, so everything under Sensors is 5 px lower than in Figma.
- **Steps 2 to 4 are not designed.** They use the same cards. For the plan, the user can pick only one: choosing a plan replaces the other one, and clicking it again removes it.
- **Wyze Sense Hub (Required)** is fixed at 1 and free, like in the review design. In a real store it would be added automatically with the first sensor.
- **Color names in the review.** The color is shown under a line only when the same product is added in more than one color. This keeps the starting panel the same as Figma.

## Notes and trade-offs

- **Fonts.** Gilroy and TT Norms Pro are paid fonts, so they are not in the project. If Gilroy is installed on your computer, the app uses it. If not, it uses **Urbanist**. I picked Urbanist after comparing text widths from the Figma file with seven free fonts. It is about 2% narrower than Gilroy and very stable, so the lines break in the same places as the design.
- **Contrast.** Three colors in the Figma don't pass WCAG AA: the category labels (#A8B2BD on #EDF4FF, 1.9:1), the crossed-out prices in the review (4.05:1) and the green savings text (2.9:1). I kept them like the design, and I would talk about it with the designer. If the user turns on "increase contrast" in their system settings, the same tokens switch to colors that pass AA (`prefers-contrast: more`), and axe finds zero problems in that mode. Everything I designed myself (the checkout dialog, the status messages and the phone total bar) passes AA by default.
- **Images.** The product photos come from the Figma file. Three colors (Cam v4 Grey and Black, Cam Pan v3 Black) were only small 48 px images there, so I added official Wyze photos for them. All photos are cropped the same way and saved as WebP. When you change the color chip, the card photo changes too.
- **Checkout** has no real page to go to, so it opens an order review with the items, the price details and the total to pay today. "Place order" then shows a confirmation. It uses a native `<dialog>` (focus stays inside, Esc and click outside close it), and on phones it opens from the bottom. No payment is taken.

## Not done yet (next steps)

- End-to-end and visual tests in a real browser (Playwright) to protect the pixel layout.
- Saving the cart on the server, and keeping the open step in the URL.
