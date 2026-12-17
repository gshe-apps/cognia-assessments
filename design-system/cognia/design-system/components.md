# Components

## Hover states

Apply `--hover-overlay` (`rgba(0, 0, 0, 0.10)`) over the resting background of interactive controls in every theme and mode. Preserve the opacity of text, icons, and the component itself. Use `--primary-hover` for solid primary fills, where the token composites the same overlay over `--primary`. Keep focus, selection, and disabled states distinct.

---

## How to implement

### Adding a shadcn component

```bash
npx shadcn@latest add [component-name]
```

This copies the component into `src/components/ui/`. Import from `@/components/ui/[component-name]` and apply only the classes and variants documented in this file.

- Always import from `@/components/ui/` — never from anywhere else.

---

### Adding a component variant

Open the component in `src/components/ui/[component-name].tsx` and add to the `variants` object inside the `cva` call. Always use CSS variables — never hardcode colours.

```tsx
const badgeVariants = cva(
  "inline-flex items-center rounded-full font-medium",
  {
    variants: {
      variant: {
        // existing variants...
        "theme-solid": "bg-[var(--accent-300)] text-[var(--primary-foreground)]",
        "theme-light": "bg-[var(--accent-100)] text-[var(--secondary-foreground)]",
      }
    }
  }
)
```

Only implement variants documented in this file. If a new variant is needed, ask the designer to add the spec here first.

---

### Creating a new page

```tsx
// src/app/assessments/layout.tsx — apply theme here
export default function AssessmentsLayout({ children }) {
  return (
    <div className="theme-assessments">
      {children}
    </div>
  )
}

// src/app/assessments/page.tsx
export default function AssessmentsPage() {
  return (
    <main className="flex flex-col gap-8 p-8">
      <div>
        <h1 className="text-title-page font-bold">Assessments</h1>
        <p className="text-body-base text-muted-foreground">
          Overview of all assessments.
        </p>
      </div>
    </main>
  )
}
```

Every page that fetches data must have a loading state using `Skeleton`:

```tsx
// src/app/assessments/loading.tsx
export default function Loading() {
  return (
    <div className="flex flex-col gap-4 p-8">
      <Skeleton className="h-10 w-64" />
      <Skeleton className="h-4 w-48" />
      <Skeleton className="h-64 w-full" />
    </div>
  )
}
```

Every page that displays a list or table must handle the empty case:

```tsx
{data.length === 0 && (
  // Use the Empty layout (see Empty): icon, title, description, action, on a 50% white surface
  <Empty className="rounded-xl bg-card/50 py-16 px-6 gap-2">..</Empty>
)}
```

**Rules**
- Always apply the product theme in `layout.tsx`, never in `page.tsx`.
- Every page sits inside the standard shell: the top navigation header, `bg-background` for the page, and the footer. See Navigation shell and Footer below.
- Never apply theme classes to individual components.
- Graph cards must always use the ghost card variant.

---

### Plain HTML prototypes

HTML prototypes have no React, so they use `assets/components.css`: one class per documented variant, mapped 1:1 to shadcn so a prototype doubles as a dev spec. See `assets/components-reference.html` for every component live.

| shadcn | Plain HTML class |
|---|---|
| `<Button>` / `variant="outline"` / `"ghost"` / `"destructive"` / `"secondary"` / inverse | `.btn` / `.btn-outline` / `.btn-ghost` / `.btn-destructive` / `.btn-secondary` / `.btn-inverse`; destructive state `.is-destructive` |
| `size="lg"` / `"sm"` / `"xs"` / `"icon"` | `.btn-lg` / `.btn-sm` / `.btn-xs` / `.btn-icon` |
| `<Card>`, ghost, themed, solid themed, clickable | `.card`, `.card-ghost`, `.card-themed`, `.card-themed-solid`, `a.card-link > .card` |
| `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, `CardFooter` | `.card-header`, `.card-title`, `.card-description`, `.card-content`, `.card-footer` |
| `<Badge variant="...">` | `.badge` + `.badge-secondary`, `-outline`, `-success`, `-warning`, `-destructive`, `-info`, `-theme-solid`, `-theme-light` |
| `<Input>`, `<Textarea>`, `<Select>` | `.input`, `.textarea`, `.select` inside `.select-wrap` |
| Search input | `.search.search-lg[role=search]` (`.search-md`, `.search-sm`) > `svg.search-icon` + `input.input.search-input[type=search]` + `.tooltip-wrap.search-clear`; clear button and Escape from `assets/components.js` |
| Filter chip | `.chip-list[role=list]` > `.chip[role=listitem]` > label + `button.chip-remove` |
| `<Label>`, field, error | `.label`, `.field`, `.field-error`; forms use `.form` and `.form-grid` |
| `<Checkbox>`, `<RadioGroupItem>`, `<Switch>` | `.checkbox`, `.radio` inside `label.check`; `button.switch[role=switch]` |
| `<TabsList>`, `<TabsTrigger>`, `<ToggleGroup>` | `.tabs-list`, `.tab[role=tab][aria-selected]`; toggle groups and segmented pickers `.tabs-list[role=group]` > `.tab[aria-pressed]` |
| `<Table>` | `.table-wrap > table.table` (or `div.table[role=table]` in templates); numeric cells `.num`, clickable rows `.row-link`, sortable headers `.table-sort` |
| `<Alert variant="...">` | `.alert` + `.alert-info`, `-success`, `-warning`, `-destructive` |
| `<Dialog>`, `<AlertDialog>`, `<Sheet>`, `<Drawer>` | `dialog.dialog` > `.dialog-header` (`.dialog-title`, `button.dialog-close`, `.dialog-description`), `.dialog-body`, `.dialog-footer`; `dialog.dialog[role=alertdialog]`, `dialog.dialog.sheet`, `dialog.dialog.drawer` > `.drawer-handle` |
| `<DropdownMenu>` | `.dropdown` (`.dropdown-end` to align right) > trigger + `.menu`, `.menu-item`, `.menu-separator`; behaviour from `assets/components.js` |
| `<Tooltip>` | `.tooltip-wrap` > `.tooltip[role=tooltip]` |
| `<Avatar>` | `.avatar`, `.avatar-sm`, `.avatar-lg` |
| `<Progress>`, `<Skeleton>`, `<Separator>`, `<Accordion>` | `.progress`, `.skeleton`, `.separator`, `details.accordion-item` |
| Navigation shell, Footer | `body.shell`, `.shell-header`, `.shell-main`, `.shell-footer` |
| `<RadioGroup>`, `<ToggleGroup>`, `<Toggle>`, `<NativeSelect>` | `.radio-group` (`.radio-group-row`) of `label.check` > `input.radio`; `.tabs-list[role=group]` > `.tab[aria-pressed]`; `button.toggle[aria-pressed]` (`.toggle-outline`); `.select-wrap > select.select` |
| `<Field>`, `<Empty>`, `<Spinner>`, `<Kbd>` | `.field` > `.label`, control, `.field-hint`, `.field-error`; `.empty-state` > `.empty-media`, `.empty-title`, `p`; `svg.spinner`; `kbd.kbd`, `.kbd-group` |
| `<AspectRatio>`, `<ScrollArea>`, `<Separator>` | `.aspect-ratio` (`--ratio`), `.scroll-area`, `.separator` |
| `<Breadcrumb>`, `<Pagination>` | `nav.breadcrumb > ol.breadcrumb-list` > `.breadcrumb-item`, `.breadcrumb-link`, `.breadcrumb-page`, `.breadcrumb-separator`; `nav.pagination > ul` > `.pagination-link`, `.pagination-prev`, `.pagination-next`, `.pagination-ellipsis` |
| `<ButtonGroup>`, `<InputGroup>`, `<InputOTP>` | `.button-group[role=group]` > `.btn`; `.input-group` > `.input-group-addon` + `input.input`; `.input-otp` > `input.input-otp-slot`, `.input-otp-separator` |
| `<Popover>`, `<HoverCard>` | `.popover-wrap` > `button[aria-haspopup=dialog]` + `.popover[hidden]` (`.popover-end`); `.hover-card-wrap` > `.hover-card` |
| `<Command>`, `<Combobox>`, `<DatePicker>`, `<Calendar>` | `.command` > `.command-search` (`input.command-input`), `.command-list`, `.command-group`, `.command-group-heading`, `.command-item`, `.command-empty`; `.popover-wrap.combobox` > `.combobox-trigger` (`.combobox-value`) + `.popover` > `.command`; `.date-picker-trigger` + `.popover` > `.calendar`; `.calendar` > `.calendar-header`, `.calendar-caption`, `.calendar-grid`, `.calendar-weekday`, `button.calendar-day` |
| `<ContextMenu>`, `<Menubar>`, `<NavigationMenu>` | `[data-context-menu].context-menu` > `.menu`; `.menubar[role=menubar]` > `.dropdown` > `.menubar-trigger` + `.menu`; `nav.navigation-menu` > `.navigation-menu-link`, `.menu.navigation-menu-panel` |
| `<Carousel>`, `<Chart>`, `<Collapsible>`, `<Resizable>`, `<Slider>`, `<Sidebar>`, `<Item>` | `.carousel` > `.carousel-viewport` > `.carousel-item`, `.carousel-prev`, `.carousel-next`; `.chart`, `.chart-legend`, `.chart-swatch`, `.chart-tooltip`; `details.collapsible > summary.collapsible-trigger`; `.resizable` > `.resizable-panel`, `.resizable-handle`; `input.slider[type=range]`; `.sidebar-layout` > `aside.sidebar` > `.sidebar-group`, `.sidebar-group-label`, `.sidebar-link`; `.item` > `.item-media`, `.item-content` (`.item-title`, `.item-description`), `.item-actions`, `.item-group` |

**Rules**
- Never add CSS for these components in a project, and never edit the project's copy of `components.css`. The check fails if the copy differs from the plugin.
- If a screen needs something not in this table, ask the designer to add it here and in `components.css` first.

---

### Button

Buttons trigger actions. Use them for form submissions, confirmations, and decisions. Never use a button where a link is more appropriate.

**Variants**

| Variant | shadcn variant | When to use |
|---|---|---|
| Solid | `default` | The single most important action on a page or section |
| Outline | `outline` | Supporting actions alongside a primary button |
| Ghost | `ghost` | Low emphasis actions, inline controls, icon-only buttons |
| Destructive | `destructive` | Delete, remove, or irreversible actions only |
| Secondary | `secondary` (`.btn-secondary`) | A supporting action on a white or page surface that needs a fill rather than an outline: the Create action inside a search bar, suggested searches under it (with `.btn-pill`) |
| Inverse | `.btn-inverse` | The solid action on a Solid themed card: white fill, foreground text |
| Link | `link` (`.btn-link`) | An inline text action, such as "Change class" on a card: foreground text, no fill or padding, underline on hover; a trailing icon may use `.icon-theme` |

**Sizes**

| Size | Prop | Use for |
|---|---|---|
| Large | `size="lg"` | Hero sections, empty states, prominent CTAs |
| Medium | `size="default"` | Default for most UI contexts |
| Small | `size="sm"` | Compact UI, table rows, inline actions |
| Extra small | `size="xs"` | Tight spaces, toolbars, tag actions |
| Heading | `.btn-heading` (with Ghost) | A page or section heading that opens a picker, such as the assessment name on Results |

**Rules**
- Always use `size="lg"` as the default button size. The `lg` size is 48px (`h-12`) and provides the correct touch target for most contexts. Reserve `sm`, `xs`, and icon sizes for compact UI only.
- All text buttons (non-icon) have a minimum width of 64px (`min-w-16`) and horizontal padding of 16px (`px-4`). These are baked into the size variants — never override them.
- Only one solid button per page section. Never two side by side.
- Buttons use `--primary` across all product themes — they do not re-skin per theme.
- Destructive is a state applied to any variant, not a separate button type. On a ghost or outline button the label and icon are red: use `--destructive` mixed 80% with `--foreground` (`text-[color-mix(in_srgb,var(--destructive)_80%,var(--foreground))]`) so a 16px label meets 4.5:1 on both the page and card surfaces. The hover stays the variant's usual hover.
- Labels are always sentence case and at most three words ("Save supports", "Show 5 banks", "Yes, continue"). A count or number counts as a word. Never put a sentence or a confirmation statement on a button: say it in the dialog title or description, and keep the button to a short verb phrase.
- Never show a hover state on a disabled button.
- Heading switcher: when a heading itself switches what the page shows (another assessment, class or grouping), make the whole heading one ghost `.btn-heading` with the chevrons-up-down icon at the end. Clicking opens a menu for up to 8 short options, or a dialog list (List in a dialog) for longer lists or rows that need a second line. Never add a separate "Switch" button next to the heading.
- Icons can appear on the left, right, or both sides of the label.
- Primary (solid) CTAs must always be active — never disable them preemptively. Show inline validation errors on click for missing required fields instead of disabling the button.
- Solid buttons and the profile button use `--primary-hover`. Outline, ghost, and destructive buttons use the same 10% black overlay over their own resting surfaces.
- Outline buttons use `border-primary` for their border — never `border-border` or any other border token.
- Buttons never have a shadow, in any variant or state (resting, hover, active, focus) and including FABs. Use `shadow-none`. Hover feedback comes from the background change only. The focus ring (`--ring`) is a focus state, not a shadow, and stays.
- On a dark or accent-coloured surface (a session card header on `--accent-400`, say), ghost and icon buttons are white: the surface's `--primary-foreground`. Their hover is the same 10% overlay in white, `--hover-overlay-inverse`, so it lightens instead of darkening, and the focus ring is white. In plain HTML put `.on-dark` on the surface; in React add `text-primary-foreground hover:bg-[var(--hover-overlay-inverse)]` to the ghost button.

```tsx
<Button>Save changes</Button>
<Button variant="outline">Cancel</Button>
<Button variant="ghost">Learn more</Button>
<Button variant="destructive">Delete record</Button>
<Button><PlusIcon />Add item</Button>
<Button disabled><Spinner />Loading...</Button>
<Button disabled>Save changes</Button>
```

**Responsive width**

Buttons are full-width on mobile and shrink to fit their content on tablet and desktop. Alignment is controlled by the container, never the button itself.

| Context | Mobile | Tablet+ |
|---|---|---|
| Forms and modals | `w-full` | `w-auto`, container uses `md:flex-row md:justify-end` |
| Centred / hero (empty states, confirmation screens) | `w-full` | `w-auto`, container uses `md:items-center` |
| Inline / body content | natural width | natural width |

```tsx
{/* Form — right-aligned on tablet+ */}
<div className="flex flex-col md:flex-row md:justify-end gap-2">
  <Button variant="ghost" className="w-full md:w-auto">Cancel</Button>
  <Button className="w-full md:w-auto">Save changes</Button>
</div>

{/* Hero / confirmation — centred on tablet+ */}
<div className="flex flex-col items-stretch md:items-center gap-3">
  <Button className="w-full md:w-auto">Start now</Button>
</div>
```

**Floating action buttons (FABs)**

FABs are `rounded-full` pill buttons fixed to the bottom-right corner of the screen. Position them with `fixed bottom-6 right-6`. Like every button, a FAB has no shadow. FABs always contain a leading icon and a short label.

```tsx
<div className="fixed bottom-6 right-6">
  <Button className="rounded-full px-4 py-3 h-auto shadow-none gap-2">
    <PlusIcon className="size-4" />
    New
  </Button>
</div>
```

---

### Card

Cards group related content and actions into a single container.

**Variants**

| Variant | className | When to use |
|---|---|---|
| Default | `rounded-xl` | Standard content grouping |
| Ghost | `bg-transparent py-0 rounded-none` + `px-0` on CardHeader and CardContent | Always used for graph cards, subtle grouping |
| Themed | `rounded-xl` + `style={{ backgroundColor: 'var(--accent-100)' }}` | Explicitly requested product-accented surfaces |
| Selected | `rounded-xl bg-[var(--accent-100)]` (plain HTML `.card-selected`) | A card the user has picked: selectable option cards, chosen plans, chosen item banks |
| Solid themed | `rounded-xl bg-[var(--accent-300)] text-[var(--primary-foreground)]` (plain HTML `.card-themed-solid`) | The one highlighted card in a set, such as the current step of a getting-started checklist. Its descriptions and icons are `--primary-foreground`, its action is an Inverse button. Once per set, and only in themes where white on `--accent-300` meets 4.5:1 (Assessments, Learn) |
| Banded | plain HTML `.card.card-banded` > `.card-band.tint-*` + `.card-content` | A card in a grid whose key and kind lead it, such as an item card: a tinted strip across the top (48px, `--tint-light` of a Tint, `--accent-100` without one) holds the code on the left and the kind on the right in Body Small. The band keeps its tint when the card is selected; the card body takes the `--accent-100` selected fill |
| Floating action bar | plain HTML `.card.card-floating.on-dark` | A selection bar fixed to the bottom centre of the page (`z-40`, 24px from the bottom): `--primary` fill, `--primary-foreground` text, `--shadow-lg`. Holds the selection count, a ghost Clear button and one `.btn-inverse` action. Show it only while something is selected |

**Rules**
- Cards use a 12px corner radius (`rounded-xl`, or `var(--radius-xl)` in plain CSS). Tables share it (see Table). Every other component keeps 8px (`rounded-lg`).
- Cards never have a border, in any variant or state, including selected and highlighted, and no project stylesheet may add one. All cards have `border-0 ring-0 shadow-none` by default. Do not add a border, outline or ring. Keep the default card surface for emphasis unless the user explicitly requests the themed treatment.
- Cards have no shadow (`shadow-none`). The exceptions: the raised card link on hover (`shadow-md`), a card stack, and a floating action bar (a sticky or fixed card that floats over the page, such as a step bar at the bottom of a flow), which keeps its shadow so it reads as lifted.
- Every card stack uses `--shadow-stack`, whether it is `.card-stack` or a hand-built deck, so all stacks look the same. Never draw a stack's shadow with `filter: drop-shadow` or another shadow token.
- Selected cards fill with `--accent-100`, never a primary border, outline or ring. This applies to every card the user can pick (option cards with a checkbox or radio, single or multi select). The fill re-skins with the product theme. Keep the checkbox or radio visible so the state is not shown by colour alone, and keep the hover treatment on selected cards. In plain HTML, `.card-selected` sets it, and `components.css` applies it automatically when the card's direct child checkbox or radio is checked, or when the card (or its wrapping link or label) has `aria-selected`, `aria-pressed` or `aria-checked="true"`. Keyboard focus still shows the 2px `--ring` focus outline.
- One primary action per card maximum.
- Cards stretch to fill their container — never set a fixed width.
- Clickable cards use the 10% black overlay on hover and retain their default shadow treatment.
- If the entire card is clickable, wrap it in a link — do not attach onClick to the card div.
- Cards containing a graph must always use the ghost variant. No exceptions.
- Raised clickable card (`a.card-link.card-link-raised`): shows `shadow-md` on hover in place of the overlay. Use it for tiles in a grid and for cards in a stack.
- Card stack (`.card-stack`): clickable cards that overlap like a pile, each over the bottom of the one above (24px by default; set `--stack-overlap` from the spacing scale to cover more), with `--shadow-stack` (a soft upward shadow) marking each top edge. Keep the title and the main value in the visible part; the covered part holds secondary detail only. On hover or keyboard focus the card slides up by the overlap (transform, `duration-200`) to show what was covered, and any revealed actions appear.
- The themed variant re-skins automatically when the product theme class changes.

```tsx
// Default
<Card className="rounded-xl">
  <CardHeader>
    <CardTitle>Report title</CardTitle>
    <CardDescription>Supporting description</CardDescription>
  </CardHeader>
  <CardContent>Content here</CardContent>
  <CardFooter><Button>View report</Button></CardFooter>
</Card>

// Ghost — always use for graph cards
<Card className="bg-transparent py-0 rounded-none">
  <CardHeader className="px-0"><CardTitle>Survey overview</CardTitle></CardHeader>
  <CardContent className="px-0">{/* chart here */}</CardContent>
</Card>

// Themed — use inline style not Tailwind class
<Card className="rounded-xl" style={{ backgroundColor: 'var(--accent-100)' }}>
  <CardHeader><CardTitle>Featured section</CardTitle></CardHeader>
  <CardContent>Content here</CardContent>
</Card>

// Clickable
<Link href="/report/1">
  <Card className="rounded-xl shadow-none hover:bg-[linear-gradient(var(--hover-overlay),var(--hover-overlay))] transition-all duration-200 cursor-pointer">
    <CardContent>Content here</CardContent>
  </Card>
</Link>
```

---

### Tints

Pastel fills for illustration tiles, icon chips and card bands, mixed from existing tokens (no new colours). Add one class to the element: `.tint-purple` (`--accent-200`/`--accent-100`, icon `--accent-400`, so it follows the product theme), `.tint-blue` (`--info`), `.tint-green` (`--success`), `.tint-orange` (`--warning`). Each sets `--tint` (stronger, for tiles), `--tint-light` (paler, for chips and bands) and `--tint-foreground` (the icon).

Tinted button `.btn-tinted` with a `.tint-*` class: a light status-tone fill with foreground text, to link a shortcut to the tile of the same tone. Status label `.status-label` with a `.tint-*` class: a small semibold label in that tone, heading an item.

Status dot `.badge-dot` on a badge: a small dot in the badge colour before its label. Hatched surface `.hatched`: fine diagonal lines for calendar days that hold no sessions.

Accent progress `.progress-accent`: the indicator in accent 300, for points earned in results tables and evidence cards.

Card tiles `.empty-tiles-cards` on `.empty-tiles`: the three tiles become white mini cards (border, medium shadow) that preview the library: outer cards tilt and tuck behind a raised middle card holding an Icon chip. Fill them with `.empty-tile-label`, `.empty-tile-line` (`.is-short`, `.is-accent`), `.empty-tile-option` (`.is-on`).

Floating empty state `.empty-state-floating` with `.empty-state-hero`: the hero sizes without the card background, so it floats on the page.

Soft item `.item-soft`: a paler grey than `.item-muted` for items stacked inside a card, such as Learning priorities.

Segmented tabs `.tabs-list-segmented`: page views on a --secondary track, the selected tab a --card pill with no outline (Results: Summary, Learners, Items).

Tinted card `.card-tinted` with a `.tint-*` class (`.tint-green`, `.tint-orange`, `.tint-red`): a summary tile filled with the tint's light colour. Text stays foreground; the status tone shows in its icon chip and a toned progress bar (`.progress-success`, `.progress-warning`, `.progress-destructive`, or `.progress-inverse` on a solid themed card). Themed button `.btn-themed`: an --accent-100 button with foreground text for a highlighted shortcut such as "3 need scoring". Chart bars `.chart-bar`, `.chart-bar-current`, `.chart-bar-soft` (accent-200, for a distribution with no current bar), `.chart-bar-muted` (grey, for the bars around one highlighted bar), `.chart-bar-pending` (hatched, for work still being scored, with `.chart-swatch-pending` in the legend) and `.chart-tooltip-inverse` (a dark tooltip).

Ripple band `.card-band-ripple`: add it to a `.card-band` for soft concentric arcs over the tint. Decoration only. Row banded card `.card-banded-row`: the band runs down the left side of a full-width card (144px wide) for list rows, and the `.card-content` lays out in a row.

Accent tints `.tint-accent-1` to `.tint-accent-4`: four light, subtle steps of the product accent (`--accent-100`, then `--accent-100`, `--accent-200` and `--accent-300` mixed into the card colour). Use them where a set of cards needs gentle variety in one colour, such as item card header bands. Never use `--accent-400` or darker as a fill.

- Tints are decoration and grouping only. Never use them for status (use Badge) or as the only way to tell things apart.
- Text on a tint is `--foreground`; icons use `--tint-foreground`.
- **Icon chip** (`span.icon-chip.tint-*`): a 40px tinted square with 8px corners behind a 20px Lucide icon, leading a tip or feature card (title in Body Strong, description in Body Small muted).

### Icon

Icons use Lucide only (Lucide React in code, Lucide's SVG markup from lucide.dev in HTML prototypes). The default icon colour is `--muted-foreground` (charcoal).

**Standard usage**

```tsx
import { BarChart } from 'lucide-react'

<BarChart className="text-muted-foreground" />
```

**Accent variant**

```tsx
<div className="bg-white rounded-lg p-2">
  <BarChart className="text-[var(--accent-300)]" />
</div>
```

**Rules**
- Use Lucide icons only, in every product and prototype. Never draw your own SVG icon, use another icon set, or use emoji or text symbols (such as →, ▲, ▼, ✓, ×) as icons. If Lucide has no fitting icon, ask the designer.
- In HTML prototypes, paste the Lucide SVG unchanged: `viewBox="0 0 24 24"`, `fill="none"`, `stroke="currentColor"`, `stroke-width="2"`, round caps and joins, and `aria-hidden="true"` unless it is the only label.
- Icons larger than 24px keep a 2px line, so they match the icons around them: use Lucide's absolute stroke width (`absoluteStrokeWidth` in code; in HTML set `stroke-width` to 48 divided by the size, so 1.5 at 32px).
- Default icon colour is always `--muted-foreground`. Use `text-muted-foreground` on all icons unless a specific variant applies.
- Only use `--accent-300` when the icon is on a white background and the accent adds meaningful context. On a tinted surface (an `--accent-100` card or selected row), use `--accent-400` so the icon keeps 3:1 contrast.
- Never hardcode a colour value for icons — always use a CSS variable.
- One icon, one colour. Every line of an icon takes the same colour (`currentColor`). Never layer two icons into one, add hand-drawn marks (sparkles, dots, rings) to a Lucide icon, or build an icon from filled circles. If the meaning needs more, use a badge or text beside the icon.
- Exception: a graphic, not an icon. A small illustration that sets the tone of a message (an insight badge, an empty-state picture) may use several colours. Mark it `class="graphic"` and `aria-hidden="true"`, keep it beside text that carries the meaning, and never use one inside a button, field, tab or menu.
- Always pair icon-only controls with a tooltip.
- Do not add a coloured background container to icons. The only permitted container background is `bg-white`, and only for the accent variant.
- When the icon already sits on a white surface (a card), drop the container and colour the icon itself: `.icon-theme` in plain HTML, `text-[var(--accent-300)]` in code. A white box on a white card shows up as a patch when the card is hovered.
- Status icons: an icon that marks a status (completed, needs review, failed, in progress) may use the status colour, `.icon-success`, `.icon-warning`, `.icon-destructive` or `.icon-info` (`text-success` and so on in code). Only next to text that states the same status, such as a "Results are in" heading, so colour is never the only cue. Trend arrows count too: a green rising arrow or red falling arrow next to a figure or sentence that says it went up or down. Text never takes the status or accent colour outside a badge, alert or data value.

---

### Badge

Badges communicate status, category, or metadata. They are read-only — never interactive.

**Variants**

| Variant | Background token | Text token | When to use |
|---|---|---|---|
| `default` | `--primary` | `--primary-foreground` | Neutral labels, categories |
| `secondary` | `--secondary` | `--secondary-foreground` | Low emphasis metadata |
| `outline` | transparent | `--foreground` | Subtle tags, filters |
| `success` | `--success-light` | `--success` | Completed, approved, active |
| `warning` | `--warning-light` | `--warning` | Pending, in review, expiring |
| `destructive` | `--destructive-light` | `--destructive` | Failed, cancelled, error |
| `info` | `--info-light` | `--info` | In progress, processing |
| `theme-solid` | `--accent-300` | `--primary` | High emphasis product-accented label |
| `theme-light` | `--accent-100` | `--secondary-foreground` | Low emphasis product-accented label |

**Rules**
- Badges are labels — never use them as buttons or links.
- Maximum two words per badge label.
- Use sentence case for badge labels.
- Use only one status badge per row or card.
- Do not use colour alone to communicate status — always pair with a label.

```tsx
<Badge variant="success">Completed</Badge>
<Badge variant="warning">Pending</Badge>
<Badge variant="destructive">Cancelled</Badge>
<Badge variant="info">Processing</Badge>
<Badge variant="theme-solid">Featured</Badge>
<Badge variant="theme-light">Featured</Badge>
```

---

### Input

Inputs collect single-line text from the user.

**Rules**
- Inputs must have a minimum height of 48px (`h-12`).
- Every input must have a visible label — never rely on placeholder text as a label.
- Placeholder text should give an example value, not repeat the label.
- Show validation errors inline below the input, not in a toast.
- Required fields must be marked with an asterisk (*) after the label.
- Input fields have no border (`border-0`). This applies to every input field: text inputs, textareas and select triggers. The fill shows where the field is instead:
  - On the `--background` surface, apply `bg-[var(--primary-foreground)]` to give it a white fill that lifts it from the off-white page surface.
  - On a white surface (`--card`, `--popover`), apply `bg-secondary` so the field stays visible against the white.
- Focus shows the standard 3px `--ring` focus ring. An error shows the inline error message below the field and the ring in `--destructive` (`aria-invalid` styling); never rely on colour alone.

```tsx
<div className="flex flex-col gap-2">
  <Label htmlFor="email">Email address *</Label>
  <Input id="email" type="email" placeholder="name@company.com" className="border-0" />
  <p className="text-body-small text-destructive">Please enter a valid email.</p>
</div>
```

---

### Search input

Search inputs filter or find content on the current screen, for example the rows of a table or the items in a list, and the large "Ask a question" search on Home pages. A search input is a normal shadcn `Input` with the changes below, so every Input rule applies unless this section says otherwise.

**The Cognia changes to a normal Input**

1. Fully round corners: `rounded-full`.
2. No border (`border-0`) and no shadow (`shadow-none`).
3. White fill, `bg-[var(--primary-foreground)]`. On a white surface (card, popover, dropdown menu) the fill turns `bg-secondary` so the field stays visible.
4. The Lucide `Search` icon (16px, `--muted-foreground`, decorative) on the left.
5. A clear button on the right: a round ghost icon button (`variant="ghost" size="icon"`, small) with the Lucide `X`, shown only when the field has a value, with the tooltip "Clear search".
7. The search icon, the clear button and any AI button are centred vertically on the field (`top-1/2 -translate-y-1/2`), at every size.
6. Three sizes:

| Size | Height | Text | Use for |
|---|---|---|---|
| `lg` (default) | 48px (`h-12`) | Body Base 16px | Standalone search and the large "Ask a question" AI search |
| `md` | 40px (`h-10`) | Body Small 14px | Toolbars beside tabs, filters and buttons |
| `sm` | 32px (`h-8`) | Body Small 14px | Compact panels, next to 32px tabs and chips |

Text inputs and selects come in the same three sizes: `.input-md` / `.select-md` (40px) and `.input-sm` / `.select-sm` (32px); lg (48px) needs no class. Controls side by side in one toolbar, filter bar or header share one size: a toolbar is a 40px search, 40px selects and default 40px buttons, never a mix with 48px or 32px controls.

Field fill follows the surface: white (`--primary-foreground`) on the grey page and in dialogs, `--secondary` on a white card. Plain `<input>`, `<select>` and `<textarea>` elements follow the same rule. A white panel that holds fields is a `.card`, so its fields switch to `--secondary`; never set a field's fill in a project stylesheet.

**Rules**

- Focus is the standard 3px `--ring` focus ring on the input itself, following its round shape.
- The clear button and `Esc` clear the field and return focus to it (`assets/components.js` does this in plain HTML). When the clear button is focused it shows its own focus ring.
- Placeholder names the scope in sentence case: "Search assessments", "Search wording or standard". Do not use a generic "Search items...", and do not end with an ellipsis.
- Labelling:
  - Search in a toolbar above the content it filters: the visible label may be left out. The input must have an `aria-label` that matches the placeholder, and its wrapper uses `role="search"`.
  - A standalone search (the main task of the page, or a search field inside a form): use a visible label, as with any other input.
- AI search ("Ask a question"): no separate submit button. A round ghost icon button with the Lucide `Sparkles` icon in `--ai-accent` sits inside the field on the right (`type="submit"`, `aria-label="Ask Cognia AI"`, tooltip "Ask Cognia AI"); Enter also submits. The clear button sits to its left. Plain HTML: add `.search-ai` to the wrapper and `span.tooltip-wrap.search-action` after the clear button.
- Results: filter as the user types, after a 300ms pause (debounce, not an animation). Announce the updated count with `aria-live="polite"`.
- No results: show the empty state in place of the content, naming the term, with a way out: "No assessments match "biology"" plus a "Clear search" button.
- Keep the search term in the URL (`?q=`) so it survives Back and can be shared.
- A filter button beside the search is a separate ghost icon button with a tooltip. It never sits inside the input. Applied filters show as Filter chips.

```tsx
<div role="search" className="relative w-full">
  <Search className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" aria-hidden="true" />
  <Input
    type="search"
    aria-label="Search assessments"
    placeholder="Search assessments"
    className="h-12 rounded-full border-0 shadow-none bg-[var(--primary-foreground)] pl-10 pr-12"   // md: h-10 text-body-small, sm: h-8 pl-8 text-body-small; on a card: bg-secondary
  />
  {value && (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button variant="ghost" size="icon" className="absolute right-2 top-1/2 -translate-y-1/2 size-8 rounded-full" aria-label="Clear search" onClick={clear}>
          <X className="size-4" />
        </Button>
      </TooltipTrigger>
      <TooltipContent>Clear search</TooltipContent>
    </Tooltip>
  )}
</div>
```

**Search bar**: the page's main search, with its keyboard shortcut (`Kbd`) and one Secondary action inside the bar. A white bar with card corners (12px, `rounded-xl`) and no shadow: the 48px field and the 48px action sit 8px inside the bar, so it is 64px tall; the shortcut hides once the user types. Plain HTML: `div.search.search-bar[role=search]` > `svg.search-icon` + `input.search-input` + `.kbd-group` + `.btn.btn-secondary.btn-lg`.

**Search bar with a leading picker**: when the search can be read more than one way (Intent or Keywords), a 16px Lucide icon and an inline select (`.select.select-inline` with a visually hidden label) take the search icon's place, inside `span.search-bar-lead`. The clear button sits in line just before the action. When the bar is the page's one main task its action may be the solid button. Plain HTML: `div.search.search-bar[role=search]` > `span.search-bar-lead` (svg + select) + `input.input.search-input` + `span.tooltip-wrap.search-clear` + `.btn.btn-lg`.

**Plain HTML**: `div.search.search-lg[role=search]` (or `.search-md`, `.search-sm`) > `svg.search-icon` + `input.input.search-input[type=search]` + `span.tooltip-wrap.search-clear` > `button.btn.btn-ghost.btn-icon.btn-sm` + `span.tooltip`.

---

### Filter chip

Filter chips show the filters applied to a list, table or chart, and let the user remove each one. Always use this component for applied filters; never build chips from badges, buttons or tabs.

**Cognia overlay**
- Grey pill (`rounded-full bg-secondary`) on every surface, 32px high, no border, no shadow.
- Label in Body Small Strong (14px semibold), `--foreground`, then a remove button: Lucide `X` (14px) in a 24px round ghost button with `aria-label="Remove [label]"`.
- 8px between chips; chips wrap onto new lines.

**Rules**
- One chip per applied value, labelled with the value itself ("Grade 5", "A. Baldwin Middle"), sentence case.
- Removing a chip removes that filter immediately and returns focus to the next chip, or to the filter button when none are left.
- When two or more chips show, add a ghost "Clear all" button after them.
- Chips are for applied filters only. To pick options use Tabs / Toggle Group, Checkbox or Select.

```tsx
<div role="list" aria-label="Applied filters" className="flex flex-wrap gap-2">
  <span role="listitem" className="inline-flex h-8 items-center gap-1 rounded-full bg-secondary pl-3 pr-1 text-body-small font-semibold">
    Grade 5
    <Button variant="ghost" size="icon" className="size-6 rounded-full" aria-label="Remove Grade 5"><X className="size-3.5" /></Button>
  </span>
</div>
```

**Plain HTML**: `div.chip-list[role=list]` > `span.chip[role=listitem]` > label + `button.chip-remove`.

---

### Select

Selects let users choose one option from a list. Every field that opens a list when clicked is a Select, and every Select opens the same list: the Dropdown Menu surface.

**Cognia overlay**
- Trigger: an input field (Input field rules: no border, filled to suit its surface) showing the chosen value, with a 16px Lucide `ChevronDown` on the right in `--muted-foreground`.
- List: the Dropdown Menu surface (`bg-popover`, 8px corners, `shadow-md`, 4px padding, no border), at least as wide as the trigger, 4px below it (above it when there is no room), at most 320px tall, then it scrolls.
- Items: Body Small (14px) regular, 8px padding, 8px corners; hover shows the hover overlay.
- Selected item: when the list opens with an option already chosen, that item is semibold (`font-semibold`) with a 16px Lucide `Check` on the right, in the item's text colour. Every item keeps room for the check (`pr-8`) so the list doesn't shift.
- Groups: a 14px semibold `--muted-foreground` label above each group (`SelectLabel`).
- Opening the list moves focus to the selected item. Arrow keys, Home, End and typing a letter move through it; Enter or Space chooses; Escape closes and returns to the field.

**Rules**
- Use a select when there are 5 or more options. For 4 or fewer, consider radio buttons or a tab picker.
- Sizes match the search field: 48px by default, `.select-md` (40px, 14px text) in toolbars, `.select-sm` (32px) in compact panels. Match the controls beside it.
- Never show the browser's own list: plain HTML gets the Cognia list from `assets/components.js`.
- Always include a default placeholder: "Select an option". The placeholder is not an item in the list.
- If the list exceeds 20 items, use a searchable combobox instead.
- A menu of actions (Edit, Duplicate, Delete) is a Dropdown Menu, not a Select.

**Inline select**
- Use `.select.select-inline` when the choice is part of a heading or sentence, such as "Overview of results by [Class]". It works like a filter: the heading reads as one line and the select switches the view.
- A white pill: fully rounded (`--rounded-full`), white background on every surface (including inside a card), no border, a 16px chevron down on the right, and the font of the text around it, so in a heading it is the heading's size and weight.
- Hover shows the hover overlay. Give it a visually hidden label that describes the choice, such as "Group results by".

```tsx
<Select>
  <SelectTrigger>
    <SelectValue placeholder="Select a product area" />
  </SelectTrigger>
  <SelectContent position="popper">
    <SelectItem value="assessments">Assessments</SelectItem>
    <SelectItem value="learning">Learning</SelectItem>
    <SelectItem value="surveys">Observations & Surveys</SelectItem>
  </SelectContent>
</Select>
```

In code, keep shadcn's `SelectItem` and move its `ItemIndicator` (the check) to the right (`absolute right-2`), and add `data-[state=checked]:font-semibold` to the item.

Plain HTML: a native select with the `select` class. Load a copy of `assets/components.js`, which opens the Cognia list in place of the browser's, marks the chosen option, and fires the select's own `input` and `change` events, so screen scripts read `select.value` as usual.

```html
<div class="field">
  <label class="label" for="grade">Grade</label>
  <select class="select" id="grade">
    <option value="" disabled selected>Select an option</option>
    <option>Grade 6</option>
    <option>Grade 7</option>
  </select>
</div>
```

---

### Multi-select

A field for choosing several options from a list, such as grade levels or subjects.

**Cognia overlay**
- Field: the same as the Select trigger (an input field with a Lucide `ChevronDown`), showing the chosen labels separated by commas, or the placeholder "Select an option" in `--muted-foreground`. Long lists of choices end in an ellipsis.
- List: the Dropdown Menu surface, as in Select. Each item has a square Checkbox on the left and its label; ticked items are semibold. The list stays open while ticking, and closes on Escape, Tab or a click outside.

**Rules**
- Use a multi-select when several options can apply and there are 5 or more. For 4 or fewer, show the checkboxes directly.
- Never separate the chosen labels with a dot or "|": use commas.

Plain HTML (load a copy of `assets/components.js`):

```html
<div class="field">
  <span class="label" id="grade-label">Grade level</span>
  <div class="multiselect" data-placeholder="Select an option">
    <button type="button" class="select multiselect-trigger" aria-haspopup="listbox" aria-expanded="false" aria-labelledby="grade-label"><span class="multiselect-value"></span></button>
    <div class="menu select-menu multiselect-list" role="group" aria-labelledby="grade-label" hidden>
      <label class="menu-item"><input class="checkbox" type="checkbox" name="grade" value="5">Grade 5</label>
      <label class="menu-item"><input class="checkbox" type="checkbox" name="grade" value="6">Grade 6</label>
    </div>
  </div>
</div>
```

---

### Checkbox

Checkboxes let users select one or more options.

**Rules**
- Use checkboxes for multi-select. Use a switch for a single on/off toggle.
- Always pair a checkbox with a visible label to its right.
- Checkboxes are 16px with 4px corners (`rounded-sm`) both unticked and ticked. Unticked: `bg-[var(--primary-foreground)]` with a 1px `border-primary`. Ticked: solid `bg-primary` with a `--primary-foreground` Lucide `Check`.
- Check circle (`.checkbox.checkbox-circle`): a 20px round checkbox for picking rows in a list, such as learners for a session. It sits at the right end of the row, and the whole row toggles it. Unticked: a silver outline (`border-ring`, 3:1 against white). Ticked: the same solid `bg-primary` and check as the checkbox. Use the square checkbox everywhere else.
- In grouped selection lists, align the group checkbox and its row checkboxes on the same vertical line unless the reference explicitly specifies an offset. Use a shared checkbox column or spacing based on the actual width of preceding controls, gaps, and row padding. Verify alignment in the rendered layout, including when groups expand and rows wrap.

```tsx
<div className="flex items-center gap-2">
  <Checkbox id="terms" className="size-4 rounded-sm border-primary bg-[var(--primary-foreground)] data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground" />
  <Label htmlFor="terms">I agree to the terms and conditions</Label>
</div>
```

---

### Switch

A switch toggles a single setting on or off immediately.

**Rules**
- Use a switch only for settings that take effect immediately.
- If the action requires a save or confirmation step, use a checkbox instead.
- Place the label to the left of the switch.

```tsx
<div className="flex items-center gap-2">
  <Label htmlFor="notifications">Email notifications</Label>
  <Switch id="notifications" />
</div>
```

---

### Dialog

Dialogs (modals) interrupt the user to focus on a critical task or confirmation. Every modal looks the same, including Alert Dialog, Sheet and Drawer, which follow these rules too.

**Cognia overlay**

- Background: the theme background, `bg-background` (`--background`), never white or a card colour. Fields inside a dialog use the white input fill, the same as on the page.
- Corners: 12px (`rounded-xl`, `var(--radius-xl)` in plain CSS). Sheets and drawers keep square edges where they touch the screen.
- Backdrop: `#000012` at 30% opacity, from the `--backdrop-overlay` token (`bg-[var(--backdrop-overlay)]` on `DialogOverlay`).
- Header: the title is 24px Heading (`text-heading font-semibold`). On the same line, far right, is the close button: a ghost icon button (`variant="ghost" size="icon"`) with the Lucide `X` icon in `--primary` (`text-primary`). The description, if any, sits under the title.
- Footer: always bottom right of the modal (`justify-end`). With two buttons, the second action is a ghost button and the main action is a solid button at the far right. On mobile both stack full width, main action on top (`flex-col-reverse md:flex-row`).
- A destructive confirmation uses the solid destructive button as its main action, with the ghost Cancel to its left.

**Rules**
- Every dialog must have a title, a body, and a clear way to dismiss it (the X, the ghost button and `Esc`). A `.dialog-description` under the title is optional: add one only when it is asked for or the title cannot stand alone (a destructive confirmation, say), never as filler.
- A click on the backdrop closes a dialog. An Alert Dialog only closes through its buttons.
- Destructive dialogs must always have a cancel option.
- Do not open a dialog from inside another dialog.
- If the content needs scrolling, use a sheet instead.

```tsx
// components/ui/dialog.tsx, Cognia overrides on the shadcn defaults
DialogOverlay: "fixed inset-0 z-50 bg-[var(--backdrop-overlay)]"
DialogContent: "rounded-xl border-0 bg-background p-6 gap-6 shadow-lg"   // showCloseButton={false}, the close button lives in the header
DialogHeader:  "grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 text-left"
DialogTitle:   "text-heading font-semibold"
DialogFooter:  "flex flex-col-reverse gap-2 md:flex-row md:justify-end"

<Dialog>
  <DialogTrigger asChild>
    <Button variant="destructive">Delete record</Button>
  </DialogTrigger>
  <DialogContent showCloseButton={false}>
    <DialogHeader>
      <DialogTitle>Delete this record?</DialogTitle>
      <DialogClose asChild>
        <Button variant="ghost" size="icon" aria-label="Close"><X className="text-primary" /></Button>
      </DialogClose>
      <DialogDescription className="col-span-2">This action cannot be undone.</DialogDescription>
    </DialogHeader>
    <DialogFooter>
      <DialogClose asChild><Button variant="ghost" size="lg">Cancel</Button></DialogClose>
      <Button variant="destructive" size="lg">Delete record</Button>
    </DialogFooter>
  </DialogContent>
</Dialog>
```

**Plain HTML** (`assets/components.css` and `assets/components.js`):

```html
<dialog class="dialog" aria-labelledby="delete-title">
  <div class="dialog-header">
    <h2 class="dialog-title" id="delete-title">Delete this record?</h2>
    <button class="btn btn-ghost btn-icon dialog-close" type="button" aria-label="Close"><svg><!-- Lucide x --></svg></button>
    <p class="dialog-description">This action cannot be undone.</p>
  </div>
  <div class="dialog-body"><!-- content --></div>
  <div class="dialog-footer">
    <button class="btn btn-ghost btn-lg" type="button">Cancel</button>
    <button class="btn btn-destructive btn-lg" type="button">Delete record</button>
  </div>
</dialog>
```

Open with `dialog.showModal()`. `.dialog-close` and a click on the backdrop close it.

**Success dialog**

A variant that confirms a finished task, such as "Assessment created". It replaces the standard header and footer layout.

- White card (`bg-card`), 12px corners, 32px top and bottom padding, 24px at the sides, max 512px wide. Everything is centred.
- A 32px solid `--success` circle with a white Lucide `Check` (16px) at the top, 16px above the title.
- Title in Body Base Strong (16px semibold), description in Body Base (16px, `text-foreground`), 8px apart.
- No close X. Two equal-width large buttons 24px below: the secondary action as an outline button on the left, the main action as a solid button on the right. On mobile they stack full width, main action on top.
- `Esc` and the backdrop close it, as with any dialog.

**Plain HTML**:

```html
<dialog class="dialog dialog-success" aria-labelledby="done-title" aria-describedby="done-desc">
  <span class="dialog-success-icon"><svg><!-- Lucide check --></svg></span>
  <h2 class="dialog-title" id="done-title">Assessment created</h2>
  <p class="dialog-description" id="done-desc">New classroom assessment has been created for Grade 5A</p>
  <div class="dialog-footer">
    <button class="btn btn-outline btn-lg" type="button">Create another</button>
    <a class="btn btn-lg" href="..">Go to assessments</a>
  </div>
</dialog>
```

**Small dialog**

For short confirmations: one title, one sentence and two actions, such as "Ready to hand in?" or the "Assessment created" success dialog.

- 400px wide (`max-w-[400px]`, `.dialog-sm` in plain CSS), never wider.
- The two buttons stretch to fill the modal width, side by side and equal width, at every screen size (`flex-row` with `flex-1` on each button). The ghost or outline action sits on the left, the solid main action on the right.
- Everything else follows Dialog, or Success dialog when it confirms a finished task.
- Use a standard dialog instead when the content is more than a sentence or there is a form.

```tsx
<DialogContent showCloseButton={false} className="max-w-[400px]">
  ...
  <DialogFooter className="flex-row [&>*]:flex-1">
    <Button variant="ghost" size="lg">Not yet</Button>
    <Button size="lg">Hand in</Button>
  </DialogFooter>
</DialogContent>
```

**Plain HTML**: add `.dialog-sm` to the dialog, for example `<dialog class="dialog dialog-sm">` or `<dialog class="dialog dialog-success dialog-sm">`.

**Lists in a dialog**

For a list of things to choose from inside a modal (supports, groups, options).

- The list is a white card on the dialog's grey background, inside the dialog's normal padding: `--card` background, no border, 12px corners (`--radius-xl`). No side bleed.
- Rows are white with no gap between them. A selected row fills the whole row from edge to edge.
- Rows are at least 48px tall: icon (24px, optional), then the label, then the checkbox or radio pushed to the right.
- A 1px `--border` line between rows, never after the last. A selected row is `--accent-100`, and two selected rows next to each other join into one block with no line between them.
- Hover is the shared 10% overlay (`--hover-overlay`).
- Sort the rows in a sensible order, A to Z unless there is a better one.
- Put the list in `.dialog-body`. The body scrolls when the screen is too short (`max-height: calc(100dvh - 280px)`), with a thin scrollbar in an 8px gutter to the right of the card, never inside it. Keep the list short enough not to scroll on a normal laptop screen.
- Long lists stay in one column. Labels can drop to Body Small Strong (14px semibold); rows stay at least 48px. When the list should be read whole (12 supports, say), let the dialog grow to show every row (`max-height: none` on that dialog's body) rather than scrolling inside it.

**Plain HTML**: `.dialog-list` on the `<ul>`, `.dialog-list-item` on the `<label>` in each `<li>`. Row padding is `--space-3` by `--space-4`. Markup order is icon, label, then the checkbox, so the label sits next to the icon and the checkbox is on the far right.

```html
<ul class="dialog-list" aria-label="Learner supports">
  <li><label class="dialog-list-item"><svg class="icon"><!-- Lucide --></svg><span>Calculator</span><input class="checkbox checkbox-circle" type="checkbox"></label></li>
  <li><label class="dialog-list-item"><svg class="icon"><!-- Lucide --></svg><span>Extended time</span><input class="checkbox checkbox-circle" type="checkbox" checked></label></li>
</ul>
```

---

### Alert Dialog

A dialog that asks the user to confirm an important or irreversible action. Same look as Dialog.

**Rules**
- Use it only for confirmations the user must answer. Everything else is a Dialog.
- The backdrop does not close it; only its buttons and `Esc` do.
- Plain HTML: `dialog.dialog[role=alertdialog]`.

```tsx
<AlertDialog>
  <AlertDialogTrigger asChild><Button variant="outline">Unpublish</Button></AlertDialogTrigger>
  <AlertDialogContent>
    <AlertDialogHeader>
      <AlertDialogTitle>Unpublish this assessment?</AlertDialogTitle>
      <AlertDialogDescription>Learners will no longer see it.</AlertDialogDescription>
    </AlertDialogHeader>
    <AlertDialogFooter>
      <AlertDialogCancel asChild><Button variant="ghost">Cancel</Button></AlertDialogCancel>
      <AlertDialogAction>Unpublish</AlertDialogAction>
    </AlertDialogFooter>
  </AlertDialogContent>
</AlertDialog>
```

---

### Sheet

Sheets slide in from the edge of the screen for secondary tasks or filters. They follow the Dialog overlay (theme background, header with the X, footer bottom right, backdrop).

**Rules**
- Use `side="right"` for detail panels and filters. Use `side="bottom"` on mobile.
- Do not use a sheet for simple confirmations — use a dialog.
- Plain HTML: `dialog.dialog.sheet`.

```tsx
<Sheet>
  <SheetTrigger asChild>
    <Button variant="outline">Open filters</Button>
  </SheetTrigger>
  <SheetContent className="bg-background">
    <SheetHeader>
      <SheetTitle>Filters</SheetTitle>
      <SheetDescription>Narrow down your results.</SheetDescription>
    </SheetHeader>
  </SheetContent>
</Sheet>
```

---

### Tabs

Tabs organise content into parallel sections. Toggle Groups and segmented pickers (Week / Month, eleot / erel / TOT) use exactly the same look.

**Cognia overlay**
- Separate, fully round pills (`rounded-full`), 32px high (`h-8`), `px-4`, 8px apart (`gap-2`). No container background, no shared track.
- Selected: solid primary, `bg-primary text-primary-foreground border-primary`.
- Unselected: transparent with a 1px border of `#000012` at 30% (`border-[color-mix(in_srgb,var(--primary)_30%,transparent)]`), `text-foreground`.
- Label in Body Small Strong (14px semibold). Hover is the 10% overlay; the selected pill uses `--primary-hover`.
- 8px between pills (`gap-2`), and 8px between tab sets that sit next to each other in a row.

**Rules**
- Keep tab labels to one or two words maximum, sentence case (product names such as eleot keep their own case).
- Never use more than 6 tabs in one set.
- Do not use tabs for sequential workflows.
- Tabs switch content (`role="tablist"`, `aria-selected`). A segmented picker or toggle group changes a setting or a view (`role="group"`, `aria-pressed`).

```tsx
// components/ui/tabs.tsx, Cognia overrides on the shadcn defaults
TabsList:    "inline-flex h-auto gap-2 bg-transparent p-0"
TabsTrigger: "h-8 rounded-full border border-[color-mix(in_srgb,var(--primary)_30%,transparent)] px-4 text-body-small font-semibold text-foreground shadow-none data-[state=active]:border-primary data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-none"
// ToggleGroupItem: the same classes, with data-[state=on] in place of data-[state=active]

<Tabs defaultValue="overview">
  <TabsList>
    <TabsTrigger value="overview">Overview</TabsTrigger>
    <TabsTrigger value="results">Results</TabsTrigger>
    <TabsTrigger value="history">History</TabsTrigger>
  </TabsList>
  <TabsContent value="overview">Overview content</TabsContent>
  <TabsContent value="results">Results content</TabsContent>
  <TabsContent value="history">History content</TabsContent>
</Tabs>
```

**Plain HTML**: `.tabs-list[role=tablist]` > `button.tab[role=tab][aria-selected]`; a toggle group or segmented picker is `.tabs-list[role=group]` > `button.tab[aria-pressed]`.

**Secondary chips (settings with several values)**
- In a form, a setting with several short values (Attempts 1 / 2 / 3, Time limit 5 min / 10 min ...) uses chips: the same pills with no outline (`border-transparent`), and the selected chip is `bg-secondary text-secondary-foreground`.
- Either/or settings (Yes / No, As created / Shuffle) use the segmented Button Group instead (see Button Group).
- Navigation tabs and view switchers keep the solid primary selected pill.

```tsx
// ToggleGroupItem in a settings form
"... border-transparent data-[state=on]:bg-secondary data-[state=on]:text-secondary-foreground"
```

**Vertical list**: a single-choice column for drilling down inside a dialog, such as Grade then Subject in a class picker. Full-width rows, no outline, left-aligned Body Base (16px regular), 8px corners, 40px tall; hover is the 10% overlay and the selected row is solid primary. Plain HTML: `.tabs-list.tabs-list-vertical[role=group]` > `button.tab[aria-pressed]`. A final pick with a value per row (Class and learners) stays a `.dialog-list` of radios.

**Plain HTML**: `.tabs-list.tabs-list-secondary[role=group]` > `button.tab[aria-pressed]`. Never put `.tabs-list-secondary` on a `role=tablist`: tabs and view switchers (My assessments / Assessment library) use the solid primary pill.

---

### Table

Tables display structured data for comparison and reference. Always use the shadcn `Table` with the Cognia overrides below; never build a table from cards, lists or a custom grid.

**Rules**
- Always include a column header row. Header labels are in sentence case ("Last updated", not "Last Updated" or "LAST UPDATED").
- The header row is 48px (`h-12`), white (`bg-card`), and uses Body Small at regular weight (`text-body-small font-normal text-muted-foreground`).
- Body rows are 64px (`h-16`). Rows alternate from the top: the first row is 50% white (`bg-card/50`), the second white (`bg-card`), and so on.
- No lines between rows or around the table (`border-0`). The alternating rows separate them.
- The table has a 12px corner radius (`rounded-xl` on the table container, `var(--radius-xl)` in plain CSS), the same as a card. The corners clip the white header row and the last row, including its hover colour, so never round individual cells or rows.
- No container background. Do not put a table inside a white card; it sits straight on the page (or the card's surface) with its own white header row.
- Right-align numbers (counts, percentages, scores, dates written as numbers) and the last column. Left-align other text.
- Only rows that open something get a hover state (`hover:bg-[image:linear-gradient(var(--hover-overlay),var(--hover-overlay))] cursor-pointer`). A clickable row holds a link or button to the same place in its first cell, so it works with a keyboard. Rows that only show data have no hover.
- In a list and detail layout, the open row uses `bg-secondary` and `aria-selected="true"`.
- Sortable columns use a plain header button with the Lucide `ChevronsUpDown` icon, which becomes `ChevronUp` or `ChevronDown` for the sorted column. The sorted header turns `text-foreground`.
- Paginate tables with more than 25 rows.
- Show an empty state when there is no data, never an empty table.
- Keep row actions in a `DropdownMenu` in the last column.
- Icons in tables follow the Icon rules: Lucide only.

```tsx
// components/ui/table.tsx, Cognia overrides on the shadcn defaults
Container:   "relative w-full overflow-x-auto rounded-xl"       // the div with data-slot="table-container"; 12px corners
Table:       "w-full caption-bottom text-body-small"           // no wrapper background
TableHeader: "[&_tr]:border-0"
TableBody:   "[&_tr:nth-child(odd)]:bg-card/50 [&_tr:nth-child(even)]:bg-card"
TableRow:    "border-0"                                        // no hover by default
TableHead:   "h-12 px-4 bg-card text-left align-middle font-normal text-muted-foreground whitespace-nowrap last:text-right"
TableCell:   "h-16 px-4 align-middle last:text-right"

<Table>
  <TableHeader>
    <TableRow>
      <TableHead>Name</TableHead>
      <TableHead>Status</TableHead>
      <TableHead className="text-right">Amount</TableHead>
      <TableHead><span className="sr-only">Actions</span></TableHead>
    </TableRow>
  </TableHeader>
  <TableBody>
    <TableRow className="cursor-pointer hover:bg-[image:linear-gradient(var(--hover-overlay),var(--hover-overlay))]">   {/* only when the row opens something */}
      <TableCell><Link href="/people/alice">Alice Johnson</Link></TableCell>
      <TableCell><Badge variant="success">Completed</Badge></TableCell>
      <TableCell className="text-right tabular-nums">$320.00</TableCell>
      <TableCell>
        <DropdownMenu>{/* actions */}</DropdownMenu>
      </TableCell>
    </TableRow>
  </TableBody>
</Table>
```

**Plain HTML** (`assets/components.css`): `div.table-wrap > table.table` (the wrapper gives the 12px corners, so never leave it out), numeric cells `.num`, the actions cell `.actions`, a sortable header button `.table-sort` (sort direction from the header's `aria-sort`), clickable rows `tr.row-link` (open row `aria-selected="true"`) (`assets/components.js` makes the whole row follow its first link). Where a template engine cannot render `<table>`, use `div.table[role=table]` with `[role=row]`, `[role=columnheader]` and `[role=cell]`; the flow's layout file sets only the column widths through `--table-columns`.

---

### Alert

Alerts communicate important information inline within the page.

**Rules**
- Keep alert text to one or two sentences maximum.
- Place alerts at the top of the relevant section.
- Do not stack more than two alerts on the same page.

```tsx
<Alert>
  <AlertTitle>Heads up</AlertTitle>
  <AlertDescription>This report has not been reviewed yet.</AlertDescription>
</Alert>

<Alert variant="destructive">
  <AlertTitle>Error</AlertTitle>
  <AlertDescription>Your session has expired. Please log in again.</AlertDescription>
</Alert>
```

---

### Dropdown Menu

Dropdown menus reveal a list of actions related to a trigger element.

**Rules**
- Use a dropdown for 3 or more related actions, or for different ways to start one task (for example Create assessment: from scratch or from the library). Otherwise, for fewer than 3, use buttons directly.
- A trigger that opens a menu shows a chevron and does nothing else. If the button also needs a default action of its own, that is a split button, which is not documented yet: ask the designer.
- Items may lead with a 16px icon. Items that go to another page are links (`<a>`); items that act on the page are buttons.
- Place destructive actions at the bottom, separated from other actions.
- A menu that shows a current choice (sort order, view) marks it like a Select item: semibold with a Lucide `Check` on the right (`role="menuitemradio" aria-checked="true"`, with `svg.menu-item-check`).
- Keep labels in verb + noun format: "Edit record", "Delete record".

```tsx
<DropdownMenu>
  <DropdownMenuTrigger asChild>
    <Button variant="ghost" size="sm"><MoreHorizontal /></Button>
  </DropdownMenuTrigger>
  <DropdownMenuContent>
    <DropdownMenuItem>Edit record</DropdownMenuItem>
    <DropdownMenuItem>Duplicate</DropdownMenuItem>
    <DropdownMenuSeparator />
    <DropdownMenuItem className="text-destructive">Delete record</DropdownMenuItem>
  </DropdownMenuContent>
</DropdownMenu>
```

Plain HTML (load a copy of `assets/components.js`, which adds opening, keyboard, Escape and click-outside behaviour):

```html
<div class="dropdown dropdown-end">
  <button type="button" class="btn btn-lg" id="create-trigger" aria-haspopup="menu" aria-expanded="false" aria-controls="create-menu">
    Create assessment <svg aria-hidden="true"><!-- chevron-down --></svg>
  </button>
  <div class="menu" role="menu" id="create-menu" aria-labelledby="create-trigger" hidden>
    <a class="menu-item" role="menuitem" tabindex="-1" href="create.html"><svg aria-hidden="true"></svg>Create from scratch</a>
    <a class="menu-item" role="menuitem" tabindex="-1" href="library.html"><svg aria-hidden="true"></svg>Use assessment library</a>
  </div>
</div>
```

---

### Tooltip

Tooltips reveal additional context on hover or focus.

**Cognia overlay**
- White (`bg-popover text-popover-foreground`), 8px corners (`rounded-lg`), medium shadow (`shadow-md`), no border.
- Maximum width 200px (`max-w-[200px]`); longer text wraps.
- Text is Body Small (14px) regular.

**Rules**
- Always pair icon-only buttons with a tooltip.
- Keep tooltip text to one short sentence.
- Never put interactive content inside a tooltip. Use a Popover for that.
- Tooltips must appear on keyboard focus, not just hover.

```tsx
// components/ui/tooltip.tsx, Cognia overrides on the shadcn defaults
TooltipContent: "max-w-[200px] rounded-lg bg-popover px-3 py-2 text-body-small text-popover-foreground shadow-md text-balance"   // no arrow

<Tooltip>
  <TooltipTrigger asChild>
    <Button variant="ghost" size="icon" aria-label="Settings"><SettingsIcon /></Button>
  </TooltipTrigger>
  <TooltipContent>Settings</TooltipContent>
</Tooltip>
```

---

### Avatar

Avatars represent a user or entity visually.

**Rules**
- Always provide a fallback using first and last name initials.
- Always use `rounded-full`.
- Do not show more than 5 stacked avatars without a count indicator.
- Fallback background must use `bg-secondary` with `text-secondary-foreground` — never accent or status colours.
- Fallback text must be regular font weight — never bold or semibold.

| Size | className | Use for |
|---|---|---|
| Small | `h-6 w-6` | Table rows, compact lists |
| Medium | `h-8 w-8` | Comments, mentions |
| Large | `h-10 w-10` | Profile headers, cards |

```tsx
<Avatar>
  <AvatarImage src="/user.jpg" alt="Alice Johnson" />
  <AvatarFallback className="bg-secondary text-secondary-foreground font-normal">AJ</AvatarFallback>
</Avatar>
```

---

### Skeleton

Skeletons show a placeholder while content is loading.

**Rules**
- Match the skeleton shape and size to the content it replaces.
- Do not use a spinner for page-level loading — use skeletons.
- Do not use skeletons for actions that complete in under 300ms.

```tsx
<div className="flex flex-col gap-2">
  <Skeleton className="h-4 w-48" />
  <Skeleton className="h-4 w-32" />
</div>
```

---

### Progress

**Rules**
- Use a progress bar for processes with a known completion percentage.
- Progress ring (`.progress-ring`): the same progress as a 40px ring, for a compact list row. shadcn has no ring, so this is a Cognia component: an SVG circle with a 3px stroke and round ends, drawn with `stroke-dasharray` so the line stays smooth at any size. The count sits inside in Body Small Strong ("3/4"). The arc uses the status colour for how far along it is: `--success` from 75%, `--warning` from 50%, `--destructive` below, on a `--secondary` track. Give it `role="img"` and an `aria-label` that says the count in words ("3 of 4 scored").
- Use a spinner for processes with an unknown duration.
- Always label the progress bar.

```tsx
<Progress value={65} />
```

---

### Separator

**Rules**
- Use a separator only between the items of a list (menu items, command items, a settings list). Never use one, or a one-sided border, to divide sections, cards, rows of metrics, or the header, body and footer of a card, popover or dialog. Use spacing, grouping or a heading instead (see Global rules in `DESIGN.md`).
- Never use a vertical separator, a dot or a pipe between pieces of content on one line. Use a badge, a right-aligned value, subtext above the title, or separate lines.

```tsx
<Separator />
<Separator orientation="vertical" />
```

---

### Logo

The Cognia logo assets are in this plugin under `assets/logos/`. In code projects, copy them to `public/logos/`.

| File | Use for |
|---|---|
| `logos/logo.svg` | Full wordmark — primary header use |
| `logos/C.svg` | Icon mark — compact / icon-only contexts |

**Rules**
- Always source logo files from the plugin's `assets/logos/`. Never create, redraw, or substitute a logo.
- The logo is always static — never add hover, focus, active, or any interactive state styling to it.
- Never alter the logo colour via CSS, `filter`, `opacity`, or any other mechanism.
- Never wrap the logo in an interactive element that applies visual effects to it.

```tsx
{/* Correct — static, no visual state on the logo */}
<button onClick={() => router.push('/dashboard')}>
  <img src="/cognia-logo.svg" alt="Cognia" className="h-7 w-auto" />
</button>

{/* Wrong — hover changes the logo appearance */}
<button className="hover:opacity-70">
  <img src="/cognia-logo.svg" alt="Cognia" className="h-7 w-auto" />
</button>
```

---

### Navigation shell

Every screen uses the same shell: the top navigation header, the page on the theme background, and the footer. There is no side navigation.

**Exception: learner full-screen flows.** Screens a young learner uses on their own (sign-in, the classroom, taking a test) may drop the header and footer so nothing competes with the task. They still sit on `--background` and keep the logo visible. List them in the project's `shellExempt`.

**Page background**
- The screen background is always `bg-background` (`--background`). Never use `bg-card`, `bg-secondary`, an accent or any other colour for the page itself.

**Top navigation header**

The header is full width, 52px tall, with `px-8` (32px) side padding and three areas laid out as `grid-cols-[1fr_auto_1fr]` with `gap-6`.

| Area | Contents |
|---|---|
| Left | The Cognia logo (`logos/logo.svg`, 28px tall), then the product name, for example "Interim Assessment", in `text-body-base font-bold text-foreground`, with `gap-3` between them. |
| Middle | The product's nav items, centred, `gap-1` between them. Each item is `text-body-small font-semibold text-foreground` with `px-3 py-1` and a 2px transparent bottom border. |
| Right | The grid icon button (40px, ghost, `rounded-lg`, `aria-label="Apps"`) that opens the hub window, then the profile button next to it (36px circle, `bg-primary text-primary-foreground`, the person's initials in `text-body-small font-bold`) that opens the account menu. `gap-2` between them. |

**Rules**
- The header has no background colour, no bottom border and no shadow. It sits directly on the page background.
- The selected nav item has a 2px bottom border in `--brand-coral` (the red underline) and `aria-current="page"`. Do not add a background or change the text colour for the selected item.
- Hover on a nav item uses `--hover-overlay` with `rounded-lg`. This includes the selected item: its hover fill has 8px corners on all four sides and sits above the red underline, which stays a straight line with square ends (draw the underline on an `::after` layer 2px tall at the bottom, so the link itself can take `rounded-lg`).
- Keep the order exactly as above: logo, product name, nav items, grid icon, profile. Do not add other controls to the header.
- On mobile the nav items move to a second row below the logo and icons, and scroll sideways if they do not fit.

```tsx
{/* Correct: transparent header, red underline on the selected item */}
<header className="grid h-[52px] grid-cols-[1fr_auto_1fr] items-center gap-6 px-8">
  <div className="flex items-center gap-3">
    <img src="/logos/logo.svg" alt="Cognia" className="h-7 w-auto" />
    <span className="text-body-base font-bold text-foreground">Interim Assessment</span>
  </div>
  <nav aria-label="Interim" className="flex justify-center gap-1">
    <a href="/interim" aria-current="page" className="text-body-small font-semibold px-3 py-1 border-b-2 relative border-transparent after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:bg-[var(--brand-coral)] hover:bg-[var(--hover-overlay)] hover:rounded-lg">Overview</a>
    <a href="/interim/library" className="text-body-small font-semibold px-3 py-1 border-b-2 border-transparent hover:bg-[var(--hover-overlay)] rounded-lg">Library</a>
  </nav>
  <div className="flex items-center justify-end gap-2">
    <Button variant="ghost" size="icon" aria-label="Apps"><LayoutGrid /></Button>
    <button aria-label="Account: Jordan Ellis" className="h-9 w-9 rounded-full bg-primary text-primary-foreground text-body-small font-bold">JE</button>
  </div>
</header>

{/* Wrong: background colour or border on the header */}
<header className="bg-card border-b ...">...</header>
```

---

### Footer

Every screen ends with the same footer, exactly as shown here. It sits at the bottom of the screen even when the content is short (make the page a `min-h-screen flex flex-col` and give the footer `mt-auto`).

**Layout**
- Full width, `px-8 py-3` (32px by 12px), a 1px top border in `--border`, and no background colour.
- Inside, the content is spread with `justify-between` and wraps on small screens with `gap-4`.
- Left: "© 2026 Cognia, Inc. All rights reserved." in `text-body-small font-semibold text-muted-foreground`.
- Right, in this order with `gap-4`: the language selector ("English" with a chevron down icon), "Help & Support", and "cognia.org" (links to https://www.cognia.org).
- The links are `text-body-small text-muted-foreground` with no underline, and underline on hover.
- The language selector is `text-body-small text-muted-foreground` with a 2px `--brand-coral` bottom border and `gap-2` between the label and the icon.
- Focus on any footer control shows the standard 3px `--ring` focus ring.

**Rules**
- Do not add, remove or reorder footer items, and do not give the footer a background colour.
- Update the year when the copyright year changes; keep the rest of the wording as is.

```tsx
<footer className="mt-auto border-t px-8 py-3">
  <div className="flex flex-wrap items-center justify-between gap-4">
    <p className="text-body-small font-semibold text-muted-foreground">© 2026 Cognia, Inc. All rights reserved.</p>
    <nav aria-label="Footer" className="flex flex-wrap items-center gap-4">
      <button aria-haspopup="listbox" aria-label="Language: English" className="flex items-center gap-2 border-b-2 border-[var(--brand-coral)] pt-2 pb-1 px-1 text-body-small text-muted-foreground">
        English <ChevronDown className="h-4 w-4" />
      </button>
      <a href="/help" className="text-body-small text-muted-foreground hover:underline">Help &amp; Support</a>
      <a href="https://www.cognia.org" className="text-body-small text-muted-foreground hover:underline">cognia.org</a>
    </nav>
  </div>
</footer>
```

---

### Accordion

**Rules**
- Use `type="single"` to allow only one open panel at a time in most cases.
- Keep accordion titles short and descriptive.
- Do not nest accordions inside accordions.

```tsx
<Accordion type="single" collapsible>
  <AccordionItem value="item-1">
    <AccordionTrigger>Section title</AccordionTrigger>
    <AccordionContent>Section content here.</AccordionContent>
  </AccordionItem>
</Accordion>
```

---

### Sonner

Sonner is the shadcn-recommended replacement for the deprecated Toast component. The `Toaster` is mounted once in `app/layout.tsx` via `@/components/ui/sonner`. Always import helper functions from `@/lib/toast` — never call sonner directly.

| Function | Type | Duration |
|---|---|---|
| `toastSuccess(msg)` | Success | Auto-dismiss 5 s |
| `toastInfo(msg)` | Info | Auto-dismiss 5 s |
| `toastWarning(msg)` | Warning | Persists |
| `toastError(msg)` | Error | Persists |

**Rules**
- All toasts get a close button regardless of type (configured globally in `@/components/ui/sonner`).
- Errors and warnings persist until manually dismissed.
- Success and info auto-dismiss at 5 s but remain manually dismissable.
- Never auto-dismiss a toast that contains an interactive element — use `duration: Infinity`.
- One toast per user action. Messages are sentence case, one sentence, no trailing period.


---

## shadcn components without a Cognia overlay yet

These are the rest of the shadcn library. They are available now with shadcn's default look, built only from Cognia tokens (and in plain HTML from `assets/components.css`). The general rules still apply: tokens only, Lucide icons only, the 10% hover overlay, the 3px focus ring, sentence case, and the type and spacing scales. When one needs Cognia-specific rules, the designer adds them here.

Add any of them in code with `npx shadcn@latest add [name]`.

### Aspect Ratio

Keeps media at a fixed ratio. `<AspectRatio ratio={16 / 9}>`. Plain HTML: `.aspect-ratio` with `style="--ratio: 16 / 9"`.

### Breadcrumb

Shows where a page sits in the hierarchy and links back up it.
- Use on pages two or more levels deep. The last item is the current page, not a link (`aria-current="page"`).
- Separator: Lucide `ChevronRight`.

```tsx
<Breadcrumb><BreadcrumbList>
  <BreadcrumbItem><BreadcrumbLink href="/assessments">Assessments</BreadcrumbLink></BreadcrumbItem>
  <BreadcrumbSeparator />
  <BreadcrumbItem><BreadcrumbPage>Results</BreadcrumbPage></BreadcrumbItem>
</BreadcrumbList></Breadcrumb>
```

### Button Group

Joins related buttons into one control, for example a split button or "Previous / Next". All buttons in a group share one variant. `<ButtonGroup>`.

**Segmented picker (settings in a form)**
- Use for an either/or setting inside a form: Item order (As created / Shuffle), Calculator allowed? (Yes / No). Two or three options, one or two words each. Settings with more values (Attempts, Time limit) use secondary chips (see Tabs).
- One transparent track with 8px corners (`rounded-lg bg-transparent`, like every other button) with a 1px `--border` outline and 1px `--border` dividers between segments. Segments are ghost buttons at the default 40px height, label 14px semibold.
- The selected segment is `bg-secondary text-secondary-foreground`; unselected segments have no fill. Never solid primary.
- `role="group"` with an `aria-label` naming the setting, and `aria-pressed` on each button.

```tsx
<ButtonGroup aria-label="Item order" className="overflow-hidden rounded-lg border border-border bg-transparent">
  <Button variant="ghost" aria-pressed={asCreated} className="rounded-none aria-pressed:bg-secondary">As created</Button>
  <Button variant="ghost" aria-pressed={!asCreated} className="rounded-none border-l border-border aria-pressed:bg-secondary">Shuffle</Button>
</ButtonGroup>
```

**Plain HTML**: `.button-group.button-group-segmented[role=group]` > `button.btn.btn-ghost[aria-pressed]`.

### Calendar

A month grid for picking a date or range. `<Calendar mode="single" selected={date} onSelect={setDate} />`. Today is marked with a grey fill, the selected day is solid primary.

### Carousel

Shows one item at a time with previous and next arrows (outline icon buttons, round). Do not autoplay. `<Carousel><CarouselContent><CarouselItem>..</CarouselItem></CarouselContent><CarouselPrevious /><CarouselNext /></Carousel>`.

### Chart

shadcn charts (Recharts). Always inside a ghost card (see Card). Series use `--chart-1` to `--chart-5` in order. Every chart has a legend or direct labels, and a tooltip on hover and focus (accessibility.md: never colour alone).

### Collapsible

Shows and hides one block of content under a trigger. For several stacked sections use Accordion. `<Collapsible><CollapsibleTrigger>..</CollapsibleTrigger><CollapsibleContent>..</CollapsibleContent></Collapsible>`.

### Combobox

A select with a search box, for lists longer than 20 items (see Select). Built from Popover + Command; the trigger is an outline button showing the chosen value with Lucide `ChevronsUpDown`, and the chosen item is semibold with a check on the right, as in Select.

### Command

A searchable list of actions or options, with groups, an empty message and optional keyboard shortcuts (`Kbd`). `<Command><CommandInput placeholder="Search actions" /><CommandList><CommandEmpty>No results found.</CommandEmpty><CommandGroup heading="Suggestions"><CommandItem>..</CommandItem></CommandGroup></CommandList></Command>`.

### Context Menu

A menu on right click. Always offer the same actions somewhere visible too (a row's Dropdown Menu), because right click is hidden. Items follow the Dropdown Menu rules.

### Date Picker

A Popover holding a Calendar, opened from an outline button that shows the chosen date (Lucide `Calendar` icon on the left), or "Pick a date". Plain HTML prototypes may use a native `input.input[type=date]`.

### Drawer

A panel that slides up from the bottom, for mobile. Follows the Dialog overlay; adds a grab handle at the top. `<Drawer>`. Plain HTML: `dialog.dialog.drawer`.

### Empty

The empty state for a list, table, panel or page. Every empty state in every product uses this one layout.

**Cognia overlay**
- Layout: one centred column (`flex flex-col items-center justify-center text-center`), `py-16 px-6`.
- Surface: 50% white (`bg-card/50`, `color-mix(in srgb, var(--card) 50%, transparent)` in plain CSS) with 12px corners (`rounded-xl`). Only the fill is at 50%; text and icon stay fully opaque. On a white surface (inside a card) it reads as white.
- Icon: a Lucide icon, 24px, `--muted-foreground`, with no background (`EmptyMedia` with `bg-transparent`). 16px below it (`mb-2` on top of the 8px gap) sits the title.
- Title: Body Strong (`text-body-base font-semibold text-foreground`).
- Description: one or two short sentences in Body Base (`text-body-base text-muted-foreground`), 8px below the title (`gap-2`).
- Action (optional): one button, `size="lg"`, 16px below the description. Use it for the way out ("Clear search", "Add item").

**Rules**
- Show the empty state in place of the content. A table with no rows is never shown: replace the whole table (header row included) with the empty state.
- Name what is missing and why ("No tests match these filters"), then say what to do next.
- Do not use illustrations, stacked cards or animation; the icon is the only graphic. The one exception is the First visit empty state below.

```tsx
<Empty className="rounded-xl bg-card/50 py-16 px-6 gap-2">
  <EmptyHeader className="gap-2">
    <EmptyMedia variant="icon" className="mb-2 bg-transparent"><FileText className="size-6 text-muted-foreground" /></EmptyMedia>
    <EmptyTitle className="text-body-base font-semibold">No tests yet</EmptyTitle>
    <EmptyDescription className="text-body-base text-muted-foreground">Create a test to see it here.</EmptyDescription>
  </EmptyHeader>
  <EmptyContent className="mt-4"><Button size="lg">Create test</Button></EmptyContent>
</Empty>
```

**Plain HTML**: `div.empty-state` > `span.empty-media` (Lucide svg) + `.empty-title` + `p` + optional `button.btn.btn-lg`.

**First visit** (`.empty-state.empty-state-hero`): for a page or library the person has not used yet (no search, nothing created). A white card in place of the content: three tilted tiles (`.empty-tiles` > three `span.empty-tile.tint-*`, 96 by 120px, 12px corners, the outer two turned 8 degrees; the middle one holds a 32px Lucide icon), a Heading title (24px semibold), a one or two sentence description and up to two actions in `.empty-actions` (outline, then solid). Optional tip cards may follow below it: a row of three cards, each with an Icon chip (see Tints), a Body Strong title and a Body Small description. Once the person has searched or created something, use the plain empty state.
### Field

Groups a label, control, hint and error (see Input and forms.md). `<Field><FieldLabel>..</FieldLabel><Input /><FieldDescription>..</FieldDescription><FieldError>..</FieldError></Field>`.

### Hover Card

A small card shown on hover or focus to preview something, for example a person or a school. Read-only; never the only way to reach information. `<HoverCard><HoverCardTrigger>..</HoverCardTrigger><HoverCardContent>..</HoverCardContent></HoverCard>`.

### Input Group

An input with icons, text or buttons inside it, for example a prefix like "https://" or a copy button. Same fill and no-border rules as Input. `<InputGroup><InputGroupAddon>..</InputGroupAddon><InputGroupInput /></InputGroup>`.

### Input OTP

One box per character for one-time codes or session codes. Typing moves to the next box; pasting fills them all. `<InputOTP maxLength={6}><InputOTPGroup><InputOTPSlot index={0} />..</InputOTPGroup></InputOTP>`.

### Item

A list row with media (icon or avatar), title, description and actions. Use for simple lists that are not tables. Variants: default, outline, muted. `<Item><ItemMedia /><ItemContent><ItemTitle /><ItemDescription /></ItemContent><ItemActions /></Item>`.

- Icon media (`<ItemMedia variant="icon">`, `.item-media-icon`): a 40px tile in `--secondary` mixed 50% with `--card` (lighter than `bg-secondary`), 8px corners, behind a 24px Lucide icon in `--muted-foreground`. Use it when the icon stands for the row's object, such as a file.
- Divided list (`.item-group-divided`, marked up with `role="list"` and `role="listitem"`): items with no surface of their own and a 1px `--border` line between them. This is the list exception to the no-grey-lines rule. Its rows have square corners, so the lines run edge to edge.
- Striped list (`.item-group-striped`): a list of selectable or scannable rows (learners, results) that sits straight on the page like a table: rows alternate 50% white and white from the top, no gaps and no lines, 12px corners on the group. Never put it inside a white card, where the stripes disappear.
- Revealed actions (`.item-actions-reveal`, in an Item or a clickable card): the action appears on hover or keyboard focus (opacity, `duration-200`), and always on touch screens. Use it only when the whole row is also a link to the same place, so the action is never the only way in.
- Title and description are both Body Small (14px). Put context such as the class or grade in the description, not after a separator.

### Kbd

Shows a keyboard key or shortcut: `<Kbd>Esc</Kbd>`, several keys in `<KbdGroup>`.

### Menubar

A row of menus, as in a desktop app (File, Edit, View). Rarely needed in Cognia products; prefer buttons and a Dropdown Menu.

### Native Select

Not used on its own: the browser's list is replaced by the Cognia list (see Select). Add `data-native` to a select only where the browser's list is genuinely needed, and ask the designer first.

### Navigation Menu

Links with drop-down panels for marketing-style sites. Product screens use the Navigation shell instead.

### Pagination

Moves between pages of a table or list (Table: paginate above 25 rows). Previous and Next are ghost buttons with Lucide `ChevronLeft` / `ChevronRight`; page numbers are ghost icon buttons; the current page is an outline icon button with `aria-current="page"` (or `aria-pressed="true"` when the pages are buttons); gaps use an ellipsis. Plain HTML: `.pagination-link` on a ghost icon button picks up the outline from either attribute.

```tsx
<Pagination><PaginationContent>
  <PaginationItem><PaginationPrevious href="?page=1" /></PaginationItem>
  <PaginationItem><PaginationLink href="?page=1">1</PaginationLink></PaginationItem>
  <PaginationItem><PaginationLink href="?page=2" isActive>2</PaginationLink></PaginationItem>
  <PaginationItem><PaginationEllipsis /></PaginationItem>
  <PaginationItem><PaginationNext href="?page=3" /></PaginationItem>
</PaginationContent></Pagination>
```

### Popover

Floating content opened by a click, which can hold interactive content (unlike a Tooltip): filters, a date picker, a short form, an explanation with a link. White, 8px corners, medium shadow. Closes on `Esc` and a click outside. `<Popover><PopoverTrigger asChild><Button variant="outline">..</Button></PopoverTrigger><PopoverContent>..</PopoverContent></Popover>`.

### Radio Group

Single choice from up to 4 options (5 or more: Select). Each radio has a visible label to its right. `<RadioGroup defaultValue="a"><div className="flex items-center gap-2"><RadioGroupItem value="a" id="a" /><Label htmlFor="a">..</Label></div></RadioGroup>`.

### Resizable

Panels the user can resize by dragging the handle between them, for example list and detail. `<ResizablePanelGroup direction="horizontal"><ResizablePanel /><ResizableHandle /><ResizablePanel /></ResizablePanelGroup>`.

### Scroll Area

A scrolling region with a thin scrollbar, for long lists inside a fixed height. `<ScrollArea className="h-72">..</ScrollArea>`.

### Sidebar

An in-page panel of sections or filters beside the content. Not for app navigation: every screen uses the top Navigation shell, with no side navigation.

### Slider

Picks a value or range on a scale. Always show the current value next to it, and label it. `<Slider defaultValue={[40]} max={100} step={1} />`.

### Spinner

A loading indicator for actions with an unknown duration, usually inside a button (`<Button disabled><Spinner />Saving</Button>`). Page-level loading uses Skeleton. Lucide `LoaderCircle`, rotating. Plain HTML: `svg.spinner`.

### Toggle

A single button that turns something on or off, for example bold or "Show answers". `<Toggle aria-label="..">..</Toggle>`; `variant="outline"` adds a border.

### Toggle Group

A set of Toggles where one (or several) can be on, for example a view switcher or a segmented picker. Same pill look as Tabs (see Tabs). `<ToggleGroup type="single">`. Plain HTML: `.tabs-list[role=group]` with `.tab[aria-pressed]`.
