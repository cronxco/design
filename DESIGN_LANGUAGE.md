# Cronx Design Framework

The one set of design rules for every Cronx app, on the web and iOS, so a sleep score, a payment or an AI summary reads as the same thing wherever it appears. Sections 1 to 12 and 15 apply to every app. [Section 17](#17-spark) holds the rules that only Spark needs. This file, in `cronxco/design`, is the only copy. Change it here and release a new version of the package.

**How this relates to the rest of the package.** `tokens.json` holds the values (colour shades, type, spacing, corners and shadows), and `examples/` holds the markup. This document says how to use them. The examples and the values are shown live in the [design guide](https://cronxco.github.io/design/).

**Names.** Each thing has one name: daisyUI's where it has one, and otherwise the Cronx Design Framework (CDF) name. On iOS the same names describe the matching SwiftUI view.

| Whose name | Names |
|---|---|
| daisyUI | Alert, Aura, Badge, Calendar, Card, Chat bubble, Countdown, Dock, Drawer, Fieldset, File input, Filter, Join, List, Loading, Menu, Modal, Navbar, Pagination, Progress, Radial progress, Range slider, Rating, Skeleton, Stat, Status, Steps, Swap, Table, Tabs, Timeline, Toast, Tooltip, Validator |
| CDF | Card label, main value, domain icon, reference card anchor, reference card peek, hero-generated, generated surface, generated band, live slot, state screen, check-in scale |

Colours use their CDF name and shade, such as `cronx-spark-5`. daisyUI's own role names, such as `primary`, `success` and `warning`, stay as they are.

## Contents

1. [Principles](#1-principles)
2. [Platform mapping](#2-platform-mapping)
3. [Colour](#3-colour)
4. [Type](#4-type)
5. [Space, shape and surfaces](#5-space-shape-and-surfaces)
6. [Icons](#6-icons)
7. [Cards](#7-cards)
8. [Visual patterns](#8-visual-patterns)
9. [Writing data](#9-writing-data)
10. [Interaction, motion, depth and haptics](#10-interaction-motion-depth-and-haptics)
11. [Accessibility checks](#11-accessibility-checks)
12. [Page patterns](#12-page-patterns)
15. [Checklist for a new screen](#15-checklist-for-a-new-screen)
16. [Sources](#16-sources)
17. [Spark](#17-spark)

Sections 7.3, 7.6, 10.7, 10.8, 13 and 14 were retired in 0.4.0. Their Spark rules are now in section 17, and the numbers are not reused.

---

## 1. Principles

1. **Calm, but alive.** Screens have warmth and depth at rest, respond to touch, and reward you when you finish something.
2. **Restrained delight.** The interface is helpful and delightful, never extravagant or cluttered. This settles arguments between the other rules.
3. **One subject to a screen.** Each screen is about one thing and has one main heading. Apps share these rules, not the same density.
4. **The number first, its meaning second.** Lead with the value and unit. Add one line of context (against your usual, against a target) only when it changes what the reader thinks.
5. **Colour carries meaning.** Use it wherever there is meaning to show, and use it confidently (see [3.1](#31-roles)). For anything essential it is never the only signal.
6. **Built on daisyUI.** Design patterns are based on daisyUI components, extended with Tailwind CSS where needed.
7. **One layout per type, one fallback.** Pick a card's layout from its type through one registry per platform. Anything unknown gets the generic card. Adding a type means adding one entry, never a new branch where the card is used.
8. **Glass is for controls, not content.** On iOS, Liquid Glass floats navigation and controls above content. Content sits on an opaque surface (see [5.3](#53-surfaces)).
9. **Show the essentials, disclose the rest.** The main view holds what the reader came for. Technical detail (raw metadata, activity logs, IDs) is one tap away in a drawer, never in the way.
10. **Say what the data can and cannot tell you.** Show freshness, partial days and missing values honestly. A gap is shown as a gap, never as zero.
11. **Accessible by construction.** Contrast, Dynamic Type, Reduce Motion and Reduce Transparency are design inputs, not checks at the end.

## 2. Platform mapping

The iOS column names Spark's current code. `CronxColor`, `CronxPalette`, `CronxSpacing`, `CronxRadius`, `CronxDepth` and `CronxGlyph` come from this package.

| Concept | iOS (SwiftUI) | Web (Tailwind and daisyUI) |
|---|---|---|
| Page | `Color.sparkSurface` and `.sparkAppBackground()` | `bg-base-100` |
| Card | `.sparkContentSurface` with `.cronxShadow(.resting)` | `surface-card`, and `surface-card-link` when it is a link |
| Nested item in a card | A step back to the page colour | `rounded-lg bg-base-100 p-3` |
| Section with a border | The card with a 2pt cronx-sky stroke | `surface-card border-2 border-info/30` |
| Floating things | System menus and sheets, `.cronxShadow(.floating)` | `bg-base-raised shadow-floating` |
| Controls | `.sparkGlass()` | `btn` |
| Text, secondary text | `.primary`, `.secondary` | `text-base-content`, `text-base-content/70` |
| Main value colour | `Color.domainInk(for:)` or a status ink | `text-main-value` with `--value-ink` (3.6) |
| Domain colour | `Color.domainTint(_:)` | `text-domain-*`, `bg-domain-*`, `--domain-*-wash` |
| Display font | Comfortaa | `font-display` |
| Interface font | SF Pro, the system font | `font-sans` (Allo) |
| Reading font | New York | `font-serif` (Newsreader) |
| Fixed-width font | Geist Mono | `font-mono` (Geist Mono) |
| Spacing | 4pt grid | Tailwind spacing, a 4px grid |
| Corners | 22 on cards | `rounded-box` (16px), `rounded-field` (4px), `rounded-full` |
| Icon | Font Awesome Solid | Font Awesome Solid |
| Domain icon | `DomainGlyph` | A rounded square with a 12% tint (6) |
| Page header | `.navigationTitle` and `.toolbar` | The `page-header` example |
| Technical detail | An inspector sheet | daisyUI Drawer |
| Status | A dot with words | `status status-success` with words |
| Badge | A capsule | `badge` |
| Filter | A row of capsules | daisyUI Filter |
| Tag | `TagChip` | `badge badge-outline` |
| Reference card anchor | `EntityRefChip` | The `reference-card` example |
| Reference card peek | `.popover` with `.presentationCompactAdaptation(.popover)` | The `reference-card` example |
| Empty state | `EmptyState` | The `empty-state` example (12.8) |

## 3. Colour

Use colour wherever there is meaning to show: good, bad, in progress, needs attention, or which domain something belongs to. Use it confidently. A decorative touch is fine if nobody could mistake it for a status.

For anything essential, colour is never the only signal. There is always context, a word, an icon or an arrow as well.

### 3.1 Roles

Use the named roles and domain colours, never raw shades or system colours (`Color.red`, `text-blue-500`, `bg-purple-200`).

| Role | Use | Rule |
|---|---|---|
| `primary` (cronx-spark-5) | The main button, the active tab, progress | A **fill**. Text on it is `primary-content`. As text on a light ground it is too faint (1.7:1), so use `primary-ink`. |
| `accent` (cronx-ocean-5 in light mode, cronx-sky-3 in dark) | Links that stand on their own, and disclosure controls such as "See the week" | Reads as text in both modes. A link inside a sentence takes `highlight` instead (3.3). |
| `success`, `error` (cronx-fern, cronx-flame) | Good and bad | For text, use `success-ink` and `error-ink`. |
| `warning` (cronx-heather) | Needs attention | The warning colour in every Cronx app. cronx-ember means activity, so it is never a warning. |
| `info` (cronx-sky) | In progress, or worth knowing | For text, use `info-ink`. |
| Domain colours | Which domain a thing belongs to | One for each domain (3.2). |
| `mood-2` to `mood-10` | Check-in scores, on their own red-to-green scale | Only to fill shapes. Position and label carry the value. |

**Status colours** show a difference from what was expected, or a contrast that matters. For example, positive balances are in the text colour and debts are in red. Prefer a status or an outlined badge to a filled one.

**Healthy items.** In a list of monitored things, a healthy item has a success status (a green dot), so the list can be read at a glance. It stays quieter than any error or warning. Elsewhere, a screen about now stays neutral until something is wrong.

**A warning gives a clue beyond its colour**: a warning icon, or a short word such as "Stale". An icon on its own needs an accessible name.

**Choose the shade with enough contrast** against its background. Every role and domain has an `-ink` for text, which reaches 4.5:1 in both modes.

**Secondary text** is `text-base-content/70` on the web and `.secondary` on iOS. That is the faintest any text may be. `/50` and `/40` (and `.tertiary` on iOS) are only for decorative icons that have a text label beside them.

**Services never bring their own brand colours.** A Spotify item is a media item.

### 3.2 Domain colours

Each domain has one colour on every platform. Use it for icons and accents, sparingly.

| Domain | Colour | Icon | Fill | Ink, light | Ink, dark |
|---|---|---|---|---|---|
| health | cronx-fern | `fas.heart-pulse` | `#7abaa1` | `#2c7359` | `#b3d8c9` |
| activity | cronx-ember | `fas.person-running` | `#f79129` | `#a75706` | `#f79129` |
| money | cronx-spark | `fas.sterling-sign` | `#ffbf00` | `#664d00` | `#ffbf00` |
| media | cronx-flame | `fas.circle-play` | `#ee6352` | `#b02411` | `#f18274` |
| knowledge | cronx-sky | `fas.book` | `#3f88c5` | `#316ea1` | `#8db9dd` |
| online | cronx-ocean | `fas.globe` | `#244f83`, and `#8db9dd` in dark | `#244f83` | `#8db9dd` |
| anomaly | cronx-heather | `fas.triangle-exclamation` | `#b16c89` | `#854060` | `#d2abbb` |

- **Fill** is for icons, chart marks, radial progress and progress bars. It doesn't need 4.5:1, because a number or label sits beside it.
- **Ink** is for text: a main value, a tag or a reference card anchor.
- **Wash** is a flat tint of the whole card. Any card that belongs to one domain can have one, strong enough to notice: `--card-wash: var(--domain-money-wash)` on a `surface-card`. Dark mode has its own mix.
- **One card, one accent.** The domain icon always has the domain colour. Add either a coloured main value or a wash, never both.
- **Domain or status?** Health and success share cronx-fern, and anomalies and warnings share cronx-heather. The shape tells them apart: a domain shows as an icon, and a status as a dot, badge or arrow.
- An icon with no domain (an action, a menu item, a section heading) is neutral.
- **Tags and reference card anchors** use their domain colour, or neutral if they have no domain. They take a status colour only when they describe a status, such as a declined payment.

### 3.3 Highlights in prose

In AI-written prose, links and key facts share one highlight colour: cronx-ocean-5 in light mode and cronx-spark-5 in dark, in semibold. Links are also underlined. On the web this is `text-highlight`; on iOS, `Color.sparkHighlight`.

- It is the same whatever the fact's domain, so a paragraph has one accent.
- A link inside a sentence opens the linked item's reference card peek (7.5), whose button goes on to its page. `accent` is for links that stand on their own.
- Markdown is always rendered: a link never shows as source. Where the prose appears as a plain label, such as in a list of open questions, the link's text stays and the markup is dropped.

### 3.4 Change and comparison

A change is good or bad according to the metric, not its direction. Lower spend, a lower resting heart rate and fewer awake minutes are good. Each metric declares which way is better, and the **arrow and the amount both** take `success-ink` or `error-ink` from that. A change within the usual range is neutral: `text-base-content/70`, with a flat arrow. Use the backend's status when it sends one. Without one, treat a change under 10% as neutral.

Every comparison has one shape: arrow, amount, direction word, baseline. `↓ 4bpm below 30d trend`, `↑ £9 above 7d trend`, `↓ 12 below 30d trend` for a score. The amount always carries the metric's unit, and only scores go bare. The baseline is the window (`30d`, `7d`, `12w`) followed by "trend". No "your", and no metric name repeated.

### 3.5 AI-generated content

AI-generated content is always distinguishable from content by people or trusted sources, in one of four ways:

| Way | Use it for | How it looks |
|---|---|---|
| **hero-generated** | A key insight | daisyUI's Aura, with a still glow from cronx-spark to cronx-ember. At most one on a screen, so it stays special |
| **Generated surface** | Regular content, such as a summary among other cards | A card with a diagonal gradient from cronx-spark to cronx-ember, and a fine cronx-ember border |
| **Generated band** | Content in a reading flow, such as an article's summary and takeaways | The same gradient across the full width, with fine lines above and below |
| **Wholly AI environment** | A place where everything is AI-written, such as a chat or a guided briefing | The AI icon at the top, in a contrasting colour, says who is writing. It doesn't use the generated surface |

- The icon is always `fas.hexagon-nodes`, with a short name beside it, never the icon alone. Each app chooses its own name, such as "Summary", "Flint" or "Sommelier Intelligence", and uses it throughout. All generated content shares the icon. Never put it beside text a person wrote.
- **Only AI-generated content has a gradient.** Domain washes are flat, so the two can't be confused.
- Text on the surface stays `base-content`, apart from highlights (3.3).
- One generated surface for each card, and never one inside another. Inside a list of generated items, the card carries the surface and the rows stay plain. Keep section spacing between two bands.
- While the AI is writing, the Aura may move. It stays as a still glow once the writing is done (10.2).
- No model names, word counts or character counts.
- On the web these are `.aura.hero-generated`, `.surface-generated` and `.surface-generated-band`. On iOS they are `.sparkGeneratedSurface(radius:)` and `.sparkGeneratedBand()`. They are opaque, not glass. Increase Contrast shows the border at full strength.

### 3.6 Main values

The main value is the big number on a card or detail page.

1. It takes a **status colour** when the value itself is good or bad, such as an overdrawn balance.
2. Otherwise it takes its **domain's ink**, in light and dark.
3. On a card with a wash, or with no domain, it uses the **text colour**.

On the web, `text-main-value` reads `--value-ink`, such as `style="--value-ink: var(--domain-money-ink)"` or `var(--error-ink)`, and uses the text colour when it isn't set. The unit is the same colour, slightly lighter (4).

## 4. Type

| Voice | Font | Use | Do not use for |
|---|---|---|---|
| Display | Comfortaa | One main heading per screen, and main values | Body text, buttons, tables |
| Interface | Allo on the web, SF Pro on iOS | Everything else: rows, labels, controls, most numbers | |
| Reading | Newsreader on the web, New York on iOS | Articles, digests and AI-written prose | Controls, labels |
| Fixed width | Geist Mono | IDs and code | Ordinary times |

- **Numbers in rows and grids use tabular figures** (`.monospacedDigit()`, `tabular-nums`) so columns line up and values don't move on refresh. On the web the theme sets this at the root. Running prose uses its own figures.
- **A unit is about 75% of the size of its number**, in a slightly lighter shade of the same colour: `<span class="value-unit">`. In a narrow card a long unit wraps under the number. `7h 55m` is one string at one size.
- **Interface labels use sentence case.** Prose, such as a digest, may have section headings in capitals.
- **Headings never skip a level**: h1 for the page, h2 for sections, h3 inside a section.
- iOS uses text styles so Dynamic Type works. A layout that cannot hold a value at accessibility sizes stacks vertically rather than cutting the number short.

Web scale:

| Element | Classes |
|---|---|
| Detail page main value | `font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-main-value` |
| Detail page title | `text-xl sm:text-2xl lg:text-3xl font-bold`, above the value |
| Card main value | `font-display text-5xl font-bold text-main-value` |
| Compact card main value | `font-display text-[1.625rem] font-bold text-main-value` |
| Section title | `text-lg font-semibold` |
| Reading text | `font-serif text-lg/7` |
| Card title, list item title | `text-base font-semibold` (or `font-medium` in dense lists) |
| Body | `text-sm` in cards, `text-base` on pages |
| Details, card label | `text-xs text-base-content/70` (`font-semibold` for a card label) |

iOS has three styles for main values, all Comfortaa bold and scaling with Dynamic Type: 56pt on a detail page, 44pt on a card and 26pt on a compact card. The full view is always the loudest.

## 5. Space, shape and surfaces

How things are spaced, how round they are, and how high they sit.

### 5.1 Spacing

A 4pt grid on both platforms. Compose the steps; don't add values between them.

| Between | iOS | Web |
|---|---|---|
| Card padding | 16 | `p-4`; `p-3` for nested items and grid tiles; `!p-2` for cards inside a drawer |
| Elements inside a card | 8–12 | `gap-2` to `gap-3`, `space-y-2` for related items |
| Icon and its text | 8 | `gap-2` |
| Cards in a grid or row, items in a list | 12 | `gap-3`, `space-y-3` |
| Cards stacked down a page | 16, 24 on wide screens | `space-y-4 lg:space-y-6`, `gap-4 lg:gap-6` |
| Groups | 24 | `space-y-6` |
| Sections | 32 | `space-y-8` |

### 5.2 Shape

iOS is rounder than the web on purpose.

| Element | iOS | Web |
|---|---|---|
| Card, menu, alert, modal | 22 | `rounded-box` (16px) |
| Compact card, tile, nested item | 14 | `rounded-box` (16px) for a card, `rounded-lg` (8px) inside one |
| Domain icon, thumbnail | 8 | `rounded-field` (4px) in rows, `rounded-lg` on a detail page |
| Input, button, badge, reference card anchor | System | `rounded-field` (4px) |

Nested corners are concentric: an inner radius is no larger than the outer radius minus the padding, and never below 4px.

### 5.3 Surfaces

**Cards have a soft shadow and sit visibly above the page.** Anything above the page can have a shadow, permanent or temporary. There are three heights, and the higher something sits, the softer and larger its shadow.

| Height | Use | Web | iOS |
|---|---|---|---|
| **Resting** | Cards | `surface-card`, or `shadow-resting` | `.cronxShadow(.resting)` |
| **Raised** | Things held above the page: a sticky navbar, the dock, an item being dragged | `bg-base-raised shadow-raised` | `.cronxShadow(.raised)` |
| **Floating** | Menus, modals, toasts, reference card peeks | `bg-base-raised shadow-floating` | `.cronxShadow(.floating)` |

- **Lighter means higher.** The page is `base-100`, and cards and everything above them are `base-raised`, which is lighter in both modes. That is what lets a shadow read in dark mode.
- **Cards never lift when you point at them.** A card that is a link changes its background (`surface-card-link`).
- **Depth alone never shows importance**, and only these three heights are used.
- **Nested items** in a card step back to the page colour: `rounded-lg bg-base-100 p-3`, with `hover:bg-base-300` when they are links.
- **Glass** is for controls on iOS: the tab bar, toolbars and floating buttons. Content is opaque. Never put glass on glass. Reduce Transparency and Increase Contrast use an opaque fill and a visible edge.
- **One section per page can have a cronx-sky border** for emphasis, such as linked items or a transfer: `border-2 border-info/30`. Never on a card in a grid.
- **No single coloured edges.** No card, peek, list row or section has a coloured stripe on one side. A border runs evenly all round or, on the generated band, along the top and bottom.

## 6. Icons

- **One concept, one icon.** Every app takes its icons from `glyphs.json`, this package's list, and never guesses one from a label. Flint and all generated content share `fas.hexagon-nodes`.
- **Font Awesome Solid** is the default on the web and iOS. Brand icons (`fab.`) are only for a service's or payment network's own mark. Controls the platform owns, such as iOS back navigation and switches, keep the system's icons.
- **Colour**: a domain's icon takes its domain colour (3.2), and a status icon its status colour. Any other icon is neutral: `base-content`, or `base-content/70` when secondary.
- **Domain icon**: a rounded square, with the icon on a 12% tint of its own colour. It has the same shape and size on both platforms. Without a domain, it is `base-content` on `base-300`.
- **Accessibility**: an icon beside a text label is hidden from screen readers. An icon that is a control, or stands alone, has an accessible name.
- **Licences**: check the version and terms of bundled icons. Free, Pro and brand icons differ.

| Use | iOS | Web container | Web icon size |
|---|---|---|---|
| Inline with caption text | 12–14pt, no square | None | `size-3` to `size-3.5` |
| Card label, button, inline with body | 16–20pt, no square | None | `size-4` (`size-5` in a section title) |
| Domain icon in a row | `DomainGlyph(size: 30)` | `size-7.5 rounded-field` | `size-4` |
| Domain icon on a detail page | `DomainGlyph(size: 42)` | `size-10.5 rounded-lg` | `size-5` |
| Empty state | `.largeTitle`, no square | None | `size-12`, `text-base-content/70` |

- In a row, align the domain icon to the first line of text (`mt-1` on the web) rather than centring it on a wrapped block.

Block and event kinds (domains are in [3.2](#32-domain-colours)):

| Kind | Shared Font Awesome icon |
|---|---|
| Sleep, sleep stage | `fas.moon` |
| Heart rate | `fas.heart` |
| HRV | `fas.wave-square` |
| Readiness, score | `fas.gauge-high` |
| Steps | `fas.person-walking` |
| Energy, calories | `fas.fire` |
| Intensity | `fas.bolt` |
| Duration | `fas.clock` |
| Distance | `fas.route` |
| Workout set | `fas.dumbbell` |
| Track, album | `fas.music` |
| Book | `fas.book` |
| Article, bookmark | `fas.file-lines` |
| Payment, receipt | `fas.receipt` |
| Transfer | `fas.money-bill-transfer` |
| Balance | `fas.sterling-sign` |
| Savings pot | `fas.piggy-bank` |
| Budget | `fas.wallet` |
| Income | `fas.hand-holding-dollar` |
| Invoice | `fas.file-invoice-dollar` |
| Task | `fas.circle-check` |
| Place | `fas.location-dot` |
| Person | `fas.user` |
| Calendar event | `fas.calendar` |
| Tag | `fas.tag` |
| Link | `fas.link` |
| Flint, AI-generated content | `fas.hexagon-nodes` |
| Photo | `fas.image` |
| Wine | `fas.wine-glass` |
| Wine bottle, cellar | `fas.wine-bottle` |

Interface icons:

| Meaning | Shared Font Awesome icon |
|---|---|
| Add, create | `fas.plus` |
| Edit | `fas.pen` |
| Delete | `fas.trash` |
| Close, dismiss | `fas.xmark` |
| Take a photo | `fas.camera` |
| Search | `fas.magnifying-glass` |
| Filter | `fas.filter` |
| Settings | `fas.gear` |
| More (card and page menus) | `fas.ellipsis-vertical` |
| Back, forward | `fas.arrow-left`, `fas.chevron-right` |
| Expand, collapse | `fas.chevron-down`, `fas.chevron-up` |
| Open externally | `fas.arrow-up-right-from-square` |
| Show technical detail | `fas.sliders` |
| Success, complete | `fas.circle-check` |
| Error, failed | `fas.circle-xmark` |
| Warning, attention | `fas.triangle-exclamation` |
| Info | `fas.circle-info` |
| Pending | `fas.clock` |
| Payment card | `fas.credit-card`, or `fab.cc-visa`, `fab.cc-mastercard`, `fab.cc-amex`, `fab.cc-apple-pay`, `fab.cc-paypal` for a known network |
| Chart, list, grid view | `fas.chart-simple`, `fas.list`, `fas.grip` |

## 7. Cards

A card is one thing worth knowing or opening.

### 7.1 Anatomy

Every card shares one anatomy, top to bottom. Only the main value or title is required.

1. **Card label**: the domain icon, a label (the type's display name, never its raw key) and, at the end, a time. `text-xs font-semibold`, secondary.
2. **Main value or title**: a value with its unit (3.6), or a title for a card about text.
3. **Content**: laid out to suit what it shows, so a flight looks different from a workout. Use a pattern from [section 8](#8-visual-patterns), or up to three lines of text.
4. **Context**: one secondary line. A comparison (3.4), a source ("Oura") or a count ("+3 more").

**Alignment follows the content.** Text, lists and comparisons start at the left. A card that is a single ring, number or picture may be centred. Don't mix the two in one card, and cards side by side match.

**The whole card is the link** to its detail page, unless it has its own controls. There are no footers, type badges or "View" buttons, because the card label names the type. Secondary actions (open the source, copy) sit in one menu with the same items on both platforms:

- **Web**: a `⋮` button at the end of the card label, after the time, with a target of at least 24 × 24px. The card's link is stretched from its title or label, and the button sits above it, so a button never nests in a link. Rows and compact cards leave it out.
- **iOS**: a long press opens a context menu with a preview of the card. There is no visible button.
- The menu never holds the card's main action.

### 7.2 Sizes

| Size | Where | Shows |
|---|---|---|
| **Reference card anchor** | In prose, in relationship lists, for the two sides of a transfer | Icon and title (7.5) |
| **Compact card** | Widgets, guided briefings, a row of signals | Card label, main value or a 64pt radial progress, one line of context. Two or three across, or the full row when alone. At accessibility text sizes, one column |
| **Row** | Lists and timelines | Domain icon, title or label, and a trailing value or time. At least 44pt high |
| **Full card** | Web grids, lists that need content | The whole anatomy. Full width on phones, a grid on the web (`grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3`) |
| **Whole page** | A detail page | The main value at its largest (4), then the content, context and source (12.2) |

One component renders every size.

### 7.4 Adding a card type

Each platform has one registry from type to layout, and one fallback.

- Add one entry for the type, with its icon, domain and layout. Never match on part of a type's name.
- The label comes from the type's display name, and the icon from `glyphs.json`, then the domain.
- **A type's layout draws the main value and content only.** A shared card shell draws the surface, card label, title, context and link, and switches to the generated surface for AI-written content. The content uses the shared patterns in section 8 rather than its own markup, so layouts can't drift.
- Cards with their own controls have no card-wide link, because it would swallow clicks. Links and buttons inside a linked card need `relative z-10` to sit above it.

Spark's registries are in [17.3](#173-card-registry).

### 7.5 Reference cards and tags

**A reference card anchor** is a soft-filled label that links to an item, place, person or service. It has an icon and the title, in the domain's ink on a 14% tint of its colour, or neutral without a domain. Use it wherever a card would be too much: in a row under a passage of prose, in lists of linked things, and for the two sides of a transfer.

- It shows **only the title**. The service name is added only where you couldn't otherwise tell.
- It looks close to a soft badge. Its icon and its peek tell them apart.

**A reference card peek** is the small card an anchor opens. It is floating (5.3), and shows a domain icon, the type, the title, a few facts (count, last update, service) and one button to the item.

| Where | The anchor |
|---|---|
| Phone or tablet, and iOS | A tap opens the peek, and its button goes on to the item. A tap outside closes it. On iOS, a long press also gives the context menu |
| Computer | Pointing opens the peek, and a click goes straight there |

- Only one peek is open at a time, and Escape closes it.
- An anchor with nowhere to go still opens its peek, which says so in one line.
- The anchor's accessible name is its title, with the service when it shows one. The peek's button can be reached by keyboard.

**A tag** is an outlined badge (`badge badge-outline`) in its domain's ink, or neutral. A dashed outline marks a provisional one, such as a suggestion. It links to everything with that tag. An item can show all its tags, and they wrap.

## 8. Visual patterns

Pick one pattern per card. Each has one implementation per platform, shared across every type that uses it.

| Pattern | Use for | iOS | Web | Rules |
|---|---|---|---|---|
| **Value** | Any single number | `Text` + unit | `font-display text-5xl font-bold text-main-value` with `value-unit` | Icon in the card label, not beside the number. Format per [9](#9-writing-data). |
| **Radial progress** | A ratio with a known maximum: scores out of 100, energy out of 5 | A large ring view (`Gauge(value:in:)` with `.gaugeStyle(.accessoryCircularCapacity)` only in widgets and complications) | `radial-progress` | The ring is the main value: centred, about 128pt on a card (64pt compact), with the number inside as the main value. Track at 15% fill. Every score out of 100 (sleep, readiness, activity) uses it on compact and full cards, with a short tick at the provider's "excellent" threshold (85 for Oura). Never a ring without a maximum. In a row, the score is plain text (`66`), since a one-line row has no room for a ring. |
| **Progress** | Progress or share: reading progress, contributors, popularity | `ProgressView` / `Gauge(value:in:)` with `.gaugeStyle(.linearCapacity)` | `progress` | Label and value as text too. **Against the mean** variant for values with no fixed maximum (sleep duration, steps, spend): a vertical marker labelled "Avg" sits at the 30-day mean, the track runs to about 1.5× the mean, and the difference is stated in text ("↑ 35m above 30d trend", in the 3.4 shape). |
| **Stat grid** | 2–8 related fields of one record: set, reps, weight, RPE, rest | `StatGrid` (adaptive `Grid` or `ViewThatFits`) | `grid grid-cols-[repeat(auto-fit,minmax(4rem,1fr))]` | Each cell centre-aligned, label above value, tabular figures, no dividers. One row when the fields fit; otherwise wrap to a second row (never more than two). Never shrink the type to fit. |
| **Readings** | Separate facts to scan, each with its own source: steps, next event, bank connection. Use a stat grid instead when the fields belong to one record | `LabeledContent` rows, or a two-column `Grid` of tiles | `dl` with `divide-y`, or a `grid-cols-2` of tiles | Row: icon, label, value trailing. Tile: icon, with the label above the value. Icon and value stay neutral until the reading needs attention. Dividers sit midway between rows: pad both sides equally, and use 15% of the text colour (`divide-current/15`), because `base-300` disappears in dark mode. See 12.11. |
| **Flow** | Money or values moving: transfers, FX, before → after, actor → target | `HStack` with `arrow.right` | `flex items-center` with `fas.arrow-right` | Amounts in the interface font, masked numbers as `••1234`. The arrow points from left to right at every width, and long names are shortened. |
| **List** | Takeaways, receipt lines, checklists | `VStack` of rows | `ul` with `space-y-1` | Up to 5 on a full card, then "+N more". Real checkboxes only for tasks. |
| **Image-led** | Album art (1:1), book cover (2:3), photo, bookmark image (16:9) | `AsyncImage` in the content | `img` with `aspect-*` and `object-cover` | Aspect ratio comes from the kind. Placeholder is the kind's icon on a 12% tint. Never tint artwork. |
| **Text** | Summaries, notes, quotes | `body` or `longFormBodySmall`, 3–5 lines | `text-sm line-clamp-5` | Generated text is marked as in [3.5](#35-ai-generated-content). |
| **Trend** | A value over time, on a whole page, and on full cards on a dashboard | Swift Charts | Chart.js | Show the usual range as a band: the mean ± one standard deviation of the baseline window, floored at zero. Label the latest point. A continuous reading (temperature, heart rate) also states its low and high with their times as text: "Min 15.7 °C, 05:31". Charts may have faint gridlines or a labelled scale wherever the size of a value matters. A line for scores and continuous readings; **bars** for daily totals (sleep duration, steps, spend): one bar per day from zero, the usual range as a band drawn over them, earlier bars at 50% fill, the latest at full fill and labelled. |

## 9. Writing data

- **Durations** read `7h 55m`, `42m` or `1m 05s`. They are always formatted on the client from seconds or minutes, never shown as raw values.
- **Money** reads `£24.80` (symbol, two decimals) and `£1,240` in compact cards above £1,000. Outgoings have no minus sign in a context that already says "spent". Incomings show `+£`.
- **Scores** read as a bare number (`88`). "Out of 100" is in the accessible label on both platforms: the VoiceOver label on iOS, the `aria-label` on the web.
- **Counts** use grouping separators: `8,412 steps`. A count in a heading is plain text in brackets: "Linked blocks (5)".
- **Missing values** show `—` with the reason one tap away, never `0`. A partial day says so: "So far today".
- **Times** are relative when that helps, such as for something recent or when accuracy matters less. A tap switches between "2 hours ago" and "07:40". Older or exact times start as a 24-hour time, with the day when it isn't today. Never "7:40 am".
- **Freshness**: when data is older than its TTL, the context line says "From 3h ago" in `secondary`, and the main value does not change colour.
- **Comparisons** name the baseline: "↓ 9 below 30d trend", not "-9". The default baseline is the 30-day trend, written "30d trend"; other windows follow the same form ("7d trend"). The arrow and the amount are coloured good or bad (3.4).
- **Labels** come from the backend `display_name`. Clients don't guess labels from `block_type` strings.
- **Metadata** is plain text: separate items side by side, spaced by a gap (`gap-x-3` on the web, 12 on iOS), wrapping onto a new line when they run out of room. "Monzo", "Current account" and "2h ago" sit next to each other with nothing between them. Where items must run together as one string (an accessible name, a notification, a share sheet), join them with commas. A service, account or type may instead be an outlined badge (12.9).
- **No divider characters.** Never use `·` or `§` as dividers or separators, in the UI or in copy, and do not swap in `•` or `|` instead. Use space, a line break, or commas. Refer to a section as "section 8", not `§8`.
- **No implementation detail** in the interface: no "OAuth", "Webhook" or "API key" labels, no model names.

## 10. Interaction, motion, depth and haptics

**Calm, but alive.** Feedback is immediate and consistent, and finishing something feels like it.

### 10.1 Targets and hierarchy

- Targets: at least 44 × 44pt on iOS; WCAG 2.5.8's 24 × 24 CSS px minimum on web (subject to its spacing and other exceptions). Prefer 44 × 44 CSS px for touch actions; preserve a visible keyboard focus indicator.
- One *dominant* primary action per interaction context: `btn-primary` on web, `.borderedProminent` on iOS. Do not artificially limit a long screen to one actionable operation.
- Feedback is immediate even when an asynchronous operation has yet to commit. Pending, successful, failed and disabled states are visually distinguishable.

### 10.2 Motion

Motion **responds** (a press), **connects** (one screen to the next), **confirms** (something finished) and **focuses** (a menu opening). It can also show that something is live, and give the app some character.

| Moment | Motion | Web |
|---|---|---|
| A screen opens for the first time | Cards rise into place, 70ms apart. Charts and rings draw once. Coming back doesn't replay it | `enter()` from `motion.js`, with `rise-in` and `draw-in` |
| A number changes while you look at it | It rolls briefly to its new value | `roll()` |
| A timer where the seconds matter, such as a rest between sets | Its digits roll down. Otherwise say the time left in words | daisyUI Countdown, with `countdown()` |
| You turn an icon button on or off, such as play and pause | One icon changes to the other | daisyUI Swap |
| Something is really happening: a sync, a live workout, AI writing | It may pulse or loop, and stops when that finishes | `animate-pulse`, or `aria-busy` on `hero-generated` |
| Something finishes | A toast, with Undo where that is possible (10.5) | daisyUI Toast |
| A rare, real achievement, such as reaching a goal | A short celebration. Everyday actions don't get one. Each app lists its own achievements | `celebrate()` |
| You press or point at something | The control responds. A card changes its background and never moves | daisyUI, `surface-card-link` |

- Animations use daisyUI's and Tailwind's default speeds. On iOS, prefer the system's springs, and let a gesture follow the finger.
- Motion never delays the next action, a tap or a save.
- Under Reduce Motion, things appear in place: no travel, no drawing, no rolling and no celebration.
- Animate only what changes. Avoid `transition-all`.

### 10.3 Depth

Depth shows what is above what. The three heights, and what may use them, are in [5.3](#53-surfaces).

- **The page** has an ambient wash on iOS and is flat on the web.
- **Cards** rest just above it, and stay still.
- **Controls** float: Liquid Glass on iOS, and a raised navbar and dock on the web.
- **Temporary things** (menus, modals, peeks, a dragged item) are highest. A modal dims what is behind it.

### 10.4 iOS haptics

Haptics confirm separate events: a toggle, a successful submission, an error, or a swipe to the next card. Strength follows size: light between items, heavier between sections, and a confirming tap at the end.

| Event | Feedback | When |
|---|---|---|
| Moving between items, or a selection | Selection | As it changes |
| Moving between sections | Medium impact | As the section changes |
| Reaching the end, or a saved change | Success | For a saved change, only once it is really saved |
| A tap that opens a card, or an Undo | Light impact | At the tap, or when the Undo is confirmed |
| A failure | Error | With a visible explanation |
| Starting or stopping a timed activity | Start, stop | As it starts or stops |
| Scrolling, background refresh, text arriving | None | |

- Don't duplicate the system's own feedback, and don't add a haptic to every tap.
- Never use a haptic as the only feedback. Give people a setting to turn the app's haptics off.

### 10.5 Loading and completion

- First loads use daisyUI's Skeleton, in the content's real size, so nothing jumps. A background refresh keeps the content in place.
- Show loading when it says something useful. Avoid a spinner in every card.
- **Finishing something shows a brief toast, with Undo where that is possible**: saving, sending, deleting, and work that finishes in the background. A control that already shows its new state, such as a toggle, doesn't need one.
- A toast stays for at least 6 seconds, and longer while it has focus or the pointer is over it. Screen readers announce it.
- If something fails after the screen has already changed, put it back clearly and offer to try again.

### 10.6 Verification

Check touch, keyboard and VoiceOver/screen reader behaviour; light/dark themes; Dynamic Type; Increase Contrast; Reduce Transparency; Reduce Motion; rapid repeated input; failed requests; cancellation; animation interruption; and absence of duplicated haptics. Icon semantics and accessible labels must match across platforms.

## 11. Accessibility checks

Run these on every new card or layout before merging.

- Text is 4.5:1 against its surface in both themes (3:1 at 24pt bold and above). No text below `base-content/70`. Icons and radial progress are 3:1, unless a number beside them carries the same information. Focus indicators are always 3:1.
- For anything essential, colour is never the only signal. There is always context, a word, an icon or an arrow as well.
- The card is one accessible element on both platforms, announced as "Sleep score, 66 out of 100, 12 below 30-day trend, 07:40". On iOS it is one VoiceOver element. On the web it is one link with that accessible name, reached with Tab and opened with Enter; the ⋮ menu is a separate button after it. A card with its own controls has no card-wide link; its controls are reached one by one. Decorative icons are hidden.
- Every form control has a visible label.
- Works at the largest accessibility text size (iOS) and at 200% zoom (web) without clipping a number.
- Works under Reduce Transparency, Increase Contrast and Reduce Motion.
- Tested with empty, missing, very long and very large values (a £12,450.00 payment, a 90-character track title).

## 12. Page patterns

How whole screens are put together.

### 12.1 Page headers

Every web page starts with a title, an optional one-sentence subtitle, and actions on the right. Leave the subtitle out if it would only fill space.

- The title is the page's only `h1` and also names the browser tab ("Money - Spark").
- At most one action is `btn-primary`; the rest are `btn-outline` or `btn-ghost`. Below `sm`, more than one action collapses into a menu behind `fas.ellipsis-vertical`.
- On iOS the header is `.navigationTitle` with a `.toolbar`: at most one prominent action, and the rest in a menu behind the same icon.

### 12.2 Detail pages and progressive disclosure

A detail page (an event, object, block or integration) shows what the reader came for in the main column, and keeps technical detail one tap away.

| Main view | Drawer |
|---|---|
| The title, main value, domain icon and key details | Comments |
| The flow (actor → action → target) | Timeline |
| Linked and related items | Technical metadata (raw values, JSON, IDs in mono) |
| Tags | |
| Anything the reader acts on | Actor and target properties, system information |

```blade
<div class="flex flex-col lg:flex-row gap-4 lg:gap-6">
    <div class="flex-1 space-y-4 lg:space-y-6">
        {{-- The way back: one link to the fixed parent (12.12) --}}
        <a href="{{ $parentUrl }}" wire:navigate class="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-accent hover:underline">
            <x-icon name="fas.arrow-left" class="size-4" aria-hidden="true" />
            {{ $parentName }}
        </a>
        <x-header separator>
            <x-slot:title><h1>{{ $event->display_name }}</h1></x-slot:title>
            <x-slot:actions>
                <x-button wire:click="toggleSidebar" class="btn-ghost btn-sm" aria-label="Show details">
                    <x-icon name="fas.sliders" class="size-4" />
                </x-button>
            </x-slot:actions>
        </x-header>

        {{-- Main value: centred on phones, leading from sm up --}}
        <div class="card surface-card" style="--value-ink: var(--domain-health-ink)">
            <div class="card-body flex flex-col sm:flex-row items-center sm:items-start gap-4 lg:gap-6">
                <div class="size-10.5 shrink-0 rounded-lg bg-domain-health/12 flex items-center justify-center">
                    <x-icon name="fas.heart" class="size-5 text-domain-health" aria-hidden="true" />
                </div>
                <div class="flex-1 min-w-0 text-center sm:text-left">
                    <div class="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-main-value tabular-nums">
                        52<span class="value-unit">bpm</span>
                    </div>
                    <div class="mt-2 flex flex-wrap items-center justify-center sm:justify-start gap-x-3 text-sm text-base-content/70">
                        <span>Oura</span><span>2 hours ago</span>
                    </div>
                </div>
            </div>
        </div>

        {{-- Sections --}}
    </div>

    <x-drawer wire:model="showSidebar" right title="Details" separator with-close-button class="w-11/12 lg:w-1/3">
        <div class="space-y-4 lg:space-y-6">
            <x-collapse wire:model="activityOpen">{{-- Activity, open by default --}}</x-collapse>
            <x-collapse wire:model="metadataOpen">{{-- Technical metadata, closed by default --}}</x-collapse>
        </div>
    </x-drawer>
</div>
```

- The **main value centres on phones** and is leading-aligned from `sm` up (`text-center sm:text-left`, `items-center sm:items-start`, `justify-center sm:justify-start`). On iOS it centres in a compact horizontal size class and is leading-aligned in regular.
- The title is the page header on the web, so the card does not repeat it. It sits above the value. The value uses the detail scale from 4 and the colour from 3.6.
- The drawer is closed by default (`$showSidebar = false`). In it, the timeline is open and technical metadata is closed.
- On iOS the same split is a scroll view of content surfaces, with the drawer as an inspector sheet opened from `fas.sliders` in the toolbar, the same icon as the web.
- **Tags stay on the page.** They are links the reader acts on (7.5), so they sit in the main view after related items, not in the drawer.
- **The timeline** is daisyUI's Timeline: what happened to this one record, newest first. Its icons are neutral, and hexagon-nodes marks what AI did. A day's events are rows or cards instead.
- Times follow [section 9](#9-writing-data).

### 12.3 Sections inside a page

- A section is a card with a heading: `text-lg font-semibold mb-4 flex items-center gap-2`, with a `size-5` icon in `base-content/70`, or the domain colour when the whole section belongs to one domain.
- Items inside it are rows on `bg-base-100` with `hover:bg-base-300`: a domain icon, the title and value on one line, details below, and a trailing `fas.chevron-right`.
- One section per page can have a cronx-sky border (5.3).

### 12.4 Filters

- **Desktop (`lg` and up)**: filters are always visible, in a `surface-card` above the results, in one row: search (`flex-1`), then selects, then a "Clear filters" `btn-outline` aligned to the inputs with an empty label.
- **Phone and tablet**: the same controls in a column inside a collapse headed "Filters", closed by default.
- Use the same controls in both views. Search uses `wire:model.live.debounce.300ms`.
- **Domain filters** use daisyUI's Filter with checkboxes, so every domain stays in view and several can be on at once. Unselected, a domain is its 14% tint with the label in its ink. Selected, it is the solid fill, and it is marked as checked. With radios, Filter hides the other choices once one is picked, which suits one choice from a few, such as a status.
- On iOS, search is `.searchable`, and filters are a row of capsules or a `Menu`.

### 12.5 Forms

| Control | Web | iOS |
|---|---|---|
| Text input, select, textarea | Stacked: `label` above, the control `w-full` below, helper text in `text-xs text-base-content/70` under it | A `Form` row with a visible label |
| Toggle | A horizontal row: label and one-line description on the left, `toggle toggle-primary` on the right, in `p-3 bg-base-100 rounded-box` when grouped (`space-y-3`). Never a toggle inline after its label | `Toggle` in a `Form` section, with the description as the section footer |
| Small checkbox | Inline: `label.cursor-pointer.justify-start.gap-2` with `checkbox checkbox-sm` first | `Toggle` with `.toggleStyle(.checkbox)` on macOS only; a `Toggle` on iOS |
| Radio group | `radio radio-primary` with a label and a one-line description, `space-y-3` | `Picker` (inline or menu) |

| Date | The browser's own picker in a form. daisyUI's Calendar, under a button that shows the date, where someone moves between days | `DatePicker` |
| File | `file-input`, with the kinds and the size it takes under it | `PhotosPicker` or `.fileImporter` |
| Range slider | `range range-primary`, with the value beside its label. Only where roughly right is good enough: money and dates use an input | `Slider`, with its value shown |
| Rating | daisyUI's Rating: five stars for your opinion of something, such as a book or a place, with "4 out of 5" beside them | Five star buttons, as one adjustable element |
| Check-in scale | Five faces with words, for how you feel: Awful, Sad, Meh, Happy, Great | The same faces and words |

Descriptions under toggles and radios use `text-xs text-base-content/70`.

- **Errors sit under the field that caused them** and say how to fix it: "Enter an amount above £0". On the web this is daisyUI's Validator, with `aria-invalid` for errors the server finds, so both look the same.
- Mark what is wrong, never what is right. A correct field doesn't turn green.
- **Related choices** share a `fieldset`, with a `legend` that names them.
- **Rating or check-in scale?** Stars judge a thing, and faces say how you are. Don't use one for the other.

### 12.6 Lists, tables and tabs

- **Tables** (web): `overflow-x-auto` around `table table-zebra`. The first column holds the main information in `font-medium` with metadata below in `text-sm text-base-content/70`. Actions are right-aligned `btn-ghost btn-sm` icon buttons with an `aria-label`. A category may be an outlined badge (12.9). Numbers line up on the right.
- **A long table has Previous and Next** under it, with "1 to 20 of 48" between them, in place of a row of page numbers.
- **Lists** (iOS): `List` with rows, or a `LazyVStack` of rows on a card.
- **View modes** (cards, table, list) of the same data use daisyUI's Join, a compact switch of two to four options, bound to a property marked `#[Url]`, so the choice survives a refresh and can be linked to. On iOS, a segmented `Picker`.
- **Separate subjects are separate pages**, linked by tabs under the header (12.12). Budgets and Spending are pages; Cards and Table are views.
- **Setup never sits beside content.** Cookies, API keys and similar tools go behind the page's Settings action.

### 12.7 Status lists

Pages that monitor many things, such as integrations and updates, sort and collapse by need:

- **Each item has a status**: daisyUI's Status dot with words beside it. A healthy item has a green dot, quieter than any error or warning.
- **Sort by need**: errors first, then warnings, then anything in progress, then healthy items alphabetically.
- **Collapse groups**, with the summary in the heading: the name, a count, and a filled badge only when it informs a decision or action ("3 need an update" in `badge-error`).
- A dot pulses only while its sync is really running (10.2).
- On iOS, use `DisclosureGroup` rows with the same summary.

### 12.8 Empty states

Centred: a `size-12` icon in `base-content/70`, an h3 (`text-lg font-medium`), one sentence saying why it is empty (`text-base-content/70`), and a `btn-primary` only when there is something to create and no filter is hiding results ("Try adjusting your filters" otherwise). Use `py-12`. On iOS, use `EmptyState`.

### 12.9 Badges

- **A filled badge, regular or soft, appears only for a status that informs a decision or action**: failed, needs an update, waiting for approval. Pair the colour with words.
- **Tags, categories and types** may carry their colour, but are outlined (`badge-outline`) or dashed (`badge-dash`).
- **At most one status badge for each item.** Outlined tags don't count.
- A count can be a badge on tabs and menu items. In a heading it is "(5)".
- A service, account or time may be an outlined badge, or plain text (9). Cards have no badge for their type, because the card label names it (7.1).
- A reference card anchor is a separate component (7.5).
- In light mode, soft, outlined and dashed badges need darker text than daisyUI gives them. `theme.css` sets it.

### 12.10 Responsive web layout

- Design for the phone first, then add `sm:` (640px) and `lg:` (1024px) enhancements. The app's menu also changes at `md:` (768px): see 12.12.
- Stacks become rows at `sm`: `flex flex-col sm:flex-row`. A transfer is the exception: its arrow points from left to right at every width.
- Inline metadata wraps on its own gap (9). There are no separators to hide.
- Drawers are `w-11/12` on phones and `lg:w-1/3` wider.
- Card grids: `grid-cols-1 md:grid-cols-2 lg:grid-cols-3`.

### 12.11 State screens

A state screen answers "how is this now?" about one thing: a day, a balance, a trip, a goal. It is for glancing first and adjusting second. Feeds, briefings and detail pages (12.2) keep their own patterns.

**Four zones, always in this order.** Leave out a zone that has nothing in it, but never reorder them, so the reader learns where to look.

| Zone | Holds | Form |
|---|---|---|
| 1. State | The heading, and since when | A heading in the display font and one secondary line |
| 2. Readings | Facts the reader can only read | Readings as a list or grid (8), straight on the page |
| 3. Controls | Things the reader can change | Cards, buttons and toggles |
| 4. Settings | Setup and rarely used options | One link, last |

- **The heading** can say what was found ("£240 left this week", "3 to check") or simply name the subject ("Money"). When it says what was found, write it so it still makes sense when the data is missing: "Not known", never a blank or a zero.
- **Only controls have a surface.** Readings sit straight on the page, with fine dividers. Everywhere else, cards rise above it (5.3). A reading may still open its history when tapped.
- **Neutral until something is wrong.** A reading takes a status colour only when it needs attention, on its icon and its value together, and the value says why: "Offline", "2 can't run".
- **Mixed readings and controls** for one thing stay in their zones. Do not put a switch in a reading.

**The live slot.** Whatever is in progress (a journey, a workout, an import, a sync) gets one live slot between zones 1 and 2, which disappears when it ends. It shows an icon, what is happening, the time left and a progress bar.

- It can hold several things, soonest to finish first. Never a carousel, because hidden panels go unseen.
- Say the time left in words. Show the bar only when progress is known, never as a guess.
- On iOS, the same item can also be a Live Activity, with the same words.

### 12.12 Web navigation

The same in every Cronx web app. iOS keeps its native tab bar.

**One menu, three shapes.** An app defines its menu once and draws it to suit the width. The places, their order, names and icons never change between shapes.

| Width | Menu | Navbar |
|---|---|---|
| Below 768px | A dock: up to four main places, then More | Search, add, notifications, account |
| 768px to 1023px | Labelled icons down the side | The same |
| 1024px and up | A full menu, which the reader may collapse to the labelled icons | The same, with the word "Search" shown |

**The menu**

- **The three or four main places come first**, in the menu or in the dock on phones. The rest sit below, grouped under useful headings.
- An app with five or fewer places puts them all in the dock and has no More.
- Views and filters of a place are controls on its page, not menu items.
- **Admin is last**, for those who have it. For admins, the app's version number sits at the right of the Admin item. On phones, Admin is at the end of More.
- Actions are not places. Adding something is the navbar's add button, not a menu item.

**The navbar**

- It holds the app's name, search, add, notifications and the account menu, in that order, at every width.
- **Settings has one home: the account menu.** Keyboard shortcuts help is there too. **It ends with the version number, for everyone**, which links to what changed.
- Search finds every place in the menu, under the same name.

**Where am I?**

- One item is always marked, on detail pages as well: a receipt marks Money. Match the section, not a single route name. Settings pages mark nothing in the menu, because they sit under the account menu.
- Mark it with `aria-current="page"`, a `bg-current/12` fill and semibold text. In the dock, use bold text and a cronx-spark bar.
- On phones, a place inside More marks More.
- When the places are sections of one long page, as in the design guide, mark the one being read with `aria-current="location"`, and close More when a link in it is used.

**Within a place**

- **Tabs**: links under the page header, one for each page of the place. Each has its own address. Aim for six or fewer. On phones the tabs scroll, fade at the edge and bring the current link into view.
- **Join**: two to four ways to show the same data (12.6).
- A reload, a shared link and the back button all return to the same page and view.

**The way back**

- A detail page has one link above its title, to a fixed parent. It does not depend on how the reader arrived, so it works from a shared link. There are no breadcrumbs.
- The title is the record's own name, never "Event Details".

Each app lists the parent of each kind of record. Spark's are in [17.5](#175-web-menu-and-parents).

**The shell**

```blade
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
...
<body>
    <a href="#main" class="sr-only focus:not-sr-only focus:fixed focus:z-50 focus:bg-base-100 focus:p-3">Skip to content</a>
    {{-- navbar example --}}
    <div class="flex">
        {{-- menu example: hidden below md --}}
        <main id="main" tabindex="-1" class="min-w-0 flex-1 p-4 pb-[calc(6rem+env(safe-area-inset-bottom))] md:pb-4 lg:p-6">
            {{ $slot }}
        </main>
    </div>
    {{-- dock example: hidden from md up --}}
</body>
```

- `viewport-fit=cover` makes room for the iPhone home bar. Never turn off zoom.
- The bottom padding keeps content clear of the dock. Floating buttons sit above it too.
- Every target in the navbar, menu and dock is at least 44 × 44px.
- Every icon has a visible name or an `aria-label`. All of it works from the keyboard.

Markup: the `navbar`, `menu`, `dock`, `tabs`, `join` and `detail-header` examples.

### 12.13 Messages, questions and hints

| To say | Use | Rules |
|---|---|---|
| Something is true of this page now: a bank stopped syncing | Alert, in its soft style | At most one on a page, above the content it affects. Say what happened, then offer the one action that helps |
| Something just finished | Toast | See [10.5](#105-loading-and-completion) |
| This will be lost for good | Modal | Name the thing, and say what goes and what stays. The button repeats the verb ("Delete receipt"), never "OK" or "Yes". The safe choice has focus first |
| What an icon button does | Tooltip | One or two words, the same as its accessible name. Never the only place a fact appears, because touch screens don't show it |
| A field is wrong | Validator | See [12.5](#125-forms) |

- **If it can be undone, don't ask.** Do it, and show a toast with Undo.
- Never use the browser's own pop-up (`confirm()`, `wire:confirm`).
- On iOS, a question is a `.confirmationDialog` with a destructive button, and an icon button has an accessibility label in place of a tooltip.

### 12.14 Guided steps and conversations

- **Steps** show where you are in three to five steps that always run in the same order, such as connecting a bank. Steps that are done have a check icon, the current one is bold, and the rest are neutral. For one amount of progress, use Progress.
- **A chat bubble** holds only what a person wrote. It sits on the trailing side, at `accent` 18%. The AI's answer is written straight on the page, under the icon and the app's name for it, as a wholly AI environment (3.5) with no bubble.

## 15. Checklist for a new screen

- [ ] One subject, one main heading, one main action.
- [ ] Web: a title, a subtitle only if it helps, and actions on the right (12.1). iOS: a navigation title and toolbar.
- [ ] Web: the menu marks where the reader is, the browser tab names the page, and detail pages link to their parent (12.12).
- [ ] Web: the page and view are in the address, so a reload returns to them (12.6).
- [ ] Detail pages keep technical detail in a drawer (12.2).
- [ ] Main values use the right size (4) and colour (3.6), with units at about 75%.
- [ ] Cards rest above the page, don't lift when you point at them, and use only the three heights (5.3).
- [ ] Each card has its domain icon, and either a coloured main value or a wash, not both (3.2).
- [ ] AI-generated content is marked in one of the four ways, with hexagon-nodes (3.5).
- [ ] Every card uses the shared anatomy and a daisyUI component where there is one (7).
- [ ] Reference card anchors show only the title (7.5).
- [ ] Filled badges only for a status that informs a decision. Tags are outlined (12.9).
- [ ] Colour is used wherever it means something, with a word, icon or arrow for anything essential (3).
- [ ] State screens follow the four zones, and only controls have a surface (12.11).
- [ ] Icons come from the shared list (6).
- [ ] No text fainter than `base-content/70` or `.secondary`.
- [ ] Motion plays once on first opening, and there is a still version for Reduce Motion (10.2).
- [ ] Finishing something shows a toast, with Undo where possible (10.5).
- [ ] Spacing from the 5.1 table, and headings in order.
- [ ] Filters collapse on phones, form controls have visible labels, and errors sit under their field (12.4, 12.5).
- [ ] Anything that can't be undone asks first, in a modal that names what goes (12.13).
- [ ] Empty, loading, missing and very large values are all designed (9, 10.5, 12.8).
- [ ] The accessibility checks in 11 pass in both modes.

## 16. Sources

- Apple, [Materials](https://developer.apple.com/design/human-interface-guidelines/materials) and [Adopting Liquid Glass](https://developer.apple.com/documentation/technologyoverviews/adopting-liquid-glass): Liquid Glass is for controls and navigation, not the content layer; don't stack glass on glass.
- Apple, [Meet Liquid Glass (WWDC25)](https://developer.apple.com/videos/play/wwdc2025/219/).
- Apple, [Typography](https://developer.apple.com/design/human-interface-guidelines/typography), [Accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility), [Charting data](https://developer.apple.com/design/human-interface-guidelines/charting-data) and [SF Symbols](https://developer.apple.com/design/human-interface-guidelines/sf-symbols).
- W3C, [WCAG 2.2](https://www.w3.org/TR/WCAG22/): 1.4.3 text contrast, 1.4.11 non-text contrast, 1.4.1 use of colour, 2.5.8 target size, 2.3.3 animation from interactions.
- Cloudscape, [Generative AI output label](https://cloudscape.design/patterns/genai/output-label/); PatternFly, [AI iconography](https://www.patternfly.org/ai/guidelines/iconography); Red Hat, [AI transparency notices](https://ux.redhat.com/ai-guidelines/transparency-notices/): mark generated output with an icon and text, never the icon alone, and not beside human-written text.
- Stephen Few, *Information Dashboard Design*, and Edward Tufte, *The Visual Display of Quantitative Information*: lead with the measure and its context.
- [daisyUI](https://daisyui.com/components/): component names and behaviour.
- Spark iOS, `docs/reviews/2026-09-06-ui-ux-review.md` (findings 4, 8 and 12, and the product roles); the 27 October 2026 block design review; the Spark Design System README and `tokens.json`.
- Spark web, the former `DESIGN_PATTERNS.md` and `BLOCK_CARDS.md` (merged here), and the events show page (`livewire/events/show.blade.php`) they used as a reference.

## 17. Spark

Rules that apply only to Spark web (`cronxco/spark`) and Spark iOS (`cronxco/spark-ios`). Everything above applies to Spark too. Day is the calm briefing, Explore is the dashboard and Flint is the coach: they share the rules, not the density. Day's section headings may use the display font.

### 17.1 Event cards in Up to Speed

Every screen in Up to Speed is Flint speaking: a wholly AI environment (3.5). The Flint byline at the top of each screen marks the voice, and the prose sits straight on the page.

When Flint prose links an event, show it as a card under the paragraph, in the order the prose mentions it. Highlighted phrases in the prose use the `highlight` token (3.3). The backend names each card's `layout`, and the card says what the event is:

- **Metric** (sleep, sleep score, readiness, activity score, steps, other daily metrics): the compact card. Scores show as a radial progress. Durations and counts show as the value over a thin against-the-mean bar (section 8, Progress) with its Avg marker. Up to three in a row; with more than three, the third card reads "+N more" and opens a list. A lone metric card spans the row, with its ring or bar trailing.
- **Journey** (a flight a flight tracker wrote into the calendar): the airport codes are the main value, with each end's local time under it, joined by a route line. While the flight is in the air the plane icon sits along the line at the share of the flight time gone. The context names the flight time and the cities.
- **Calendar** (any other calendar entry): the entry's title, then its time span and length.
- **Payment** (a card or bank payment, or a direct debit): the amount as the main value, the merchant in display case, the account and a Pending badge while the line is pending. Trailing, a strip of the week's payments up to that day, with this one in the domain colour and a caption when it stands out ("Largest this week").
- **Transfer** (money moving rather than spent: bank transfers, direct credits, Monzo Me, pot moves, salary, and money into an open-banking account that isn't a credit card): "Transfer in" or "Transfer out" in the card label with the time, the amount as the main value, then one line with the other party in bold and the account after it, "**Mortgage** into Current Account" (or "from" for money going out), and a Pending badge while it's pending. No week strip, since a transfer isn't spending.
- **Reading** (an article or newsletter issue): the publication's monogram and name in the card label, the article's own headline in the serif face, the read time, then up to four key takeaways, each a bullet shown in full, never truncated.
- **Digest** (one of Flint's own digests: the news roundup, the reading list, a money review): the digest's name in the card label with an icon for its kind, a count line ("3 stories, 8 sources", "4 picks"), then every story or pick in it, never cut short. Each item is its headline in the serif face, with the outlets that covered a story, or a pick's read time, under it. Run notes, the day context, questions and dropped reads are left out. The whole card opens the digest.

**Section headings in the briefing.** Flint writes Playbook-style section headings in capitals ("DRIVING THE DAY", "THE NOVEMBER TRANSFER IS DONE —"). Draw them as a serif headline above the prose that follows, still in capitals, without the trailing dash that led into the paragraph: as 4 allows for prose.

Every layout but Metric spans the row. Only Metric cards carry a comparison line (3.4): a one-off event has no usual, so the others show a fact instead. When the reader has answered a Flint question that links the event, the card ends with "You answered" and the answer (its note when there is one) under a hairline.

Each card sits on its **domain's wash** (3.2), so the main value is in the text colour (3.6). On iOS the cards rise into place 70ms apart after the prose, and rings and route lines draw once; under Reduce Motion they are simply there. A tap gives a light haptic and opens the event.

### 17.2 Chat

Chat is where you talk to Flint. It has its own tab, named "Chat" with a speech-bubble icon.

- **Home.** The home lists your real conversations, newest first. They are grouped by the day each was last active: "Today", "Yesterday", then "Sun 22 Nov", with the year added when it isn't this year. Each row shows the title, a one-line preview, the domains the conversation touched as small icons, the number of changes Flint made, and a 24-hour time. A search field narrows the list on the server. A "Logged" section lists what you logged with the input bar, and each entry opens its event. Typing on the home always starts a new conversation.
- **A conversation** opens full screen and hides the tab bar. Its title is the conversation's title, or "New chat". When you send a question, it moves to the top of the screen and the answer is written below it, so the page doesn't pull along as the text grows. A conversation you open starts at its latest turn.
- **The question** sits in a bubble on the trailing side, at `accent` 18%.
- **The answer** is written on the page under the Flint byline, as a wholly AI environment (3.5). Paragraphs, list text and quotes are serif (`longFormBodySmall`). Headings, list markers, table cells and code use SF. Links take the highlight token (3.3): semibold and underlined.
- **Steps.** While Flint works, each step shows as it runs: a status icon, what Flint did ("Searched payments"), what it covered ("Thu 19 Nov"), what it found ("1 match"), and reference card anchors for the records it found, which open them. A reasoning step shows Flint's short summary in italics. When the answer finishes, the steps fold into one secondary line, such as "3 steps in 4.2s", or "Thought it through" when Flint used no tool. Tapping that line opens the steps again in place. A step still running when an answer stops or fails shows as failed.
- **Cards** for the events an answer links sit under the paragraph or list item that first links them. They use the Up to Speed layouts in 17.1. Inside a list, a calendar entry or metric is a **slim row** instead: its icon, its title or label, and its time or value on one line, 40pt high, on the domain's wash. This keeps a week of plans reading as a list. A card no block links goes at the end of the answer.
- **Changes** Flint made sit after the answer, each with its Undo.
- **Follow-ups.** The latest finished answer can end with up to two questions to ask next, shown as full-width glass pills with a reply icon. Earlier answers drop them.
- **Motion.** Steps appear and fold. Follow-ups fade in once the answer finishes. Linked cards keep the rise and draw-once from 17.1. Under Reduce Motion, all of these simply appear.

### 17.3 Card registry

How Spark applies [7.4](#74-adding-a-card-type).

- **iOS**: add a case to `BlockKind` (or `EventKind`) with its icon, domain and pattern. `BlockCard` and `EventCard` switch on the kind, never on substrings of `block_type` or `action`.
- **Web**: add `resources/views/blocks/types/{block_type}.blade.php` (for example `fetch_key_takeaways.blade.php`), and give the type a `display_name` and a `fas.` icon in the plugin's `getBlockTypes()`. The label comes from that `display_name`, and the domain from the plugin's `getDomain()` (falling back to knowledge). The icon comes from `App\Support\BlockPresentation::KIND_ICONS` first, then the plugin's icon, then the domain icon, so add a `KIND_ICONS` entry only when the icon should differ from the plugin's. `<x-block-card>` includes `$block->getCustomCardLayoutPath()` (`blocks.types.{type}`) when `$block->hasCustomCardLayout()`, and otherwise falls back to the generic value card (blocks with a value) or content card (blocks without). `Block::getBlockTypesWithCustomLayouts()` lists the types that have one.

**A type's layout draws the main value and content only.** It wraps them in `<x-block-card.shell>`, which draws the surface, card label (icon, label, time, `⋮`), optional title, context line and tap target, and switches to the generated surface (3.5) for AI-written blocks. The body uses the shared pattern components (`<x-block-card.value>`, `.ring`, `.bar`, `.stats`, `.takeaways`, `.summary`) rather than its own markup, so layouts cannot drift:

```blade
{{-- resources/views/blocks/types/fetch_key_takeaways.blade.php --}}
@props(['block'])

<x-block-card.shell :block="$block">
    <x-block-card.takeaways :items="$block->metadata['content'] ?? []" />
</x-block-card.shell>
```

The shell takes a `title`, a `context` slot, `linked` and `menu`. With `linked` true (the default) the shell provides the one card-wide detail link. With `linked` false it provides none, for cards with their own controls where a card-wide link would swallow clicks; those controls stay individually reachable. Links and buttons inside the slot need `relative z-10` to sit above the card-wide link. No layout adds its own `card`, `card-body`, shadow, badge, header, footer or gradient.

Block cards appear on event detail pages (`/events/{event}`, every block linked to the event), object pages (`/objects/{object}`, blocks related through relationships) and anywhere `<x-block-card>` is used. The admin blocks table (`/admin/blocks`) stays a table.

### 17.4 Up to Speed haptics and motion

Up to Speed is a guided reading experience with its own rhythm, which follows 10.4: light between pages, heavier between chapters, and a confirming tap at the end.

| Up to Speed interaction | Feedback | Meaning and timing |
|---|---|---|
| Move between pages in the same chapter | Selection | At the foreground page transition, including accessible Next/Previous actions |
| Cross into another chapter | Medium impact | At the chapter transition, including the existing Skip/jump behaviour |
| Arrive at Wrap | Success | Marks completion of the reading journey; it does not claim that a write or all read markers have persisted |
| Explicitly toggle an article read/unread | Selection | At the explicit interaction, retaining immediate feedback while persistence proceeds |
| Acknowledge an anomaly | Light impact | Retain the existing cue after the acknowledgement succeeds |
| Tap a linked event card | Light impact | At the tap that opens the event, as specified in 17.1 |

- A chapter change replaces the tick between pages, and arriving at Wrap replaces the chapter change. Cues never stack.
- Success at Wrap marks the end of the reading. It doesn't claim that anything was saved.
- Cards rise and charts draw as in 10.2. A flight's plane keeps its true position along the route.
- Under Reduce Motion the cards and charts are simply there. The haptics follow the app's own setting.

### 17.5 Web menu and parents

The main places are Day, Flint, Money and Bookmarks. Then, under Explore: Tasks & Projects, Metrics, Map, Media and Tags. Yesterday, Today and Tomorrow can be separate menu items, or a switch at the top of Day. Integrations and Updates are in the account menu, and the version number links to Updates.

| Record | Parent |
|---|---|
| Event | Its day |
| Block | Its event |
| Account, receipt | Money |
| Metric | Metrics |
| Place | Map |
| Media item | Media |
| Tag | Tags |
| Integration | Integrations |

Objects and people have no list page yet, so they have no parent link and mark nothing in the menu.

### 17.6 Detail toolbar on iOS

Back is on its own. Details (sliders) and More (⋮) share one glass group. Share is the one prominent action, on its own. Edit is an item in More, not a toolbar button.

### 17.7 Known differences

Where Spark's code still differs from these rules. Anything else that breaks a rule is a difference too.

- **Cards**: Spark web sets card backgrounds and shadows by hand. They move to `surface-card` and the three heights. Spark iOS moves cards from glass to an opaque surface with the resting shadow.
- **Main values** are cronx-spark in dark mode whatever the domain. They move to 3.6.
- **Domain colours** come from daisyUI's status colours in nine Blade files. They move to the `domain-*` tokens.
- **Tags and reference card anchors** use colours for each type and service. They move to domain colours (3.2).
- **AI icon**: the wand and sparkles move to hexagon-nodes.
- **Fonts**: Spark web still loads Nunito and PT Mono.
- **iOS comparisons** colour by direction, so lower spend shows red. They need to know which way is better (3.4).
- **iOS reference card anchors and tags** have no peek.
- **Raw durations**: iOS can show seconds for sleep stages. Format them in the app (9).
- **Web custom layouts** draw the whole card instead of using the shell (17.3).
- **Web navigation** predates 12.12: one flat list, most detail pages mark nothing, tab choices are lost on reload, zoom is turned off, and many pages have no `h1`.
- **Old daisyUI 4 class names**, such as `form-control` and `label-text`, do nothing in daisyUI 5.
- **Divider characters** (`·`, `§`), Heroicons, and coloured edges on one side remain in places.
