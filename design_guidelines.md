# My Trips Dashboard - Design Guidelines

## Design Approach

**Selected System:** Modern Glassmorphism + Vibrant Data Visualization
- **Rationale:** Combining contemporary glassmorphism with vibrant gradients and smooth animations creates an engaging, premium travel dashboard experience
- **Key Principles:** Visual depth, delightful interactions, information clarity with personality, modern aesthetics

## Core Design Elements

### Typography
- **Primary Font:** Inter (Google Fonts)
- **Hierarchy:**
  - Page Title: 32px, Semi-bold
  - Widget Headers: 18px, Medium
  - Stats Numbers: 28px, Bold
  - Labels/Metadata: 14px, Regular
  - Body Text: 15px, Regular

### Layout System
**Spacing Units:** Tailwind 2, 4, 6, 8, 12 for consistency
- Page Container: max-w-7xl with px-6 py-8
- Widget Padding: p-6
- Widget Gaps: gap-6 in grid
- Internal Widget Spacing: space-y-4 for content stacking

**Grid Structure:**
- Desktop: 3-column grid (grid-cols-3) for widget placement
- Tablet: 2-column (md:grid-cols-2)
- Mobile: Single column (grid-cols-1)
- Widgets span 1-3 columns based on content density

### Component Library

#### Widget Cards (Core Component)
- Rounded corners: rounded-xl
- Border: 1px solid with subtle shadow
- Drag handle: Top-right corner, 6-line grip icon
- Header area: Widget title + action menu (3-dot)
- Minimum height: 240px for consistency
- Hover state: Subtle lift effect (translate-y-[-2px])
- Dragging state: Increased shadow + slight opacity (0.95)

#### Widget Types & Layouts

**Trip Statistics Widget (spans 1 column):**
- 2x2 grid of metric cards
- Each metric: Large number + small label + icon
- Metrics: Total Trips, Countries Visited, Total Spent, Avg Trip Duration

**Upcoming Trips Widget (spans 2 columns):**
- Horizontal scrollable card list
- Each trip card: Destination image (16:9), dates, location, budget indicator
- 3-4 cards visible, smooth horizontal scroll

**Recent Activity Widget (spans 1 column):**
- Vertical list with timeline connector
- Items: Avatar + Action description + timestamp
- Max 5 items with "View all" link

**Budget Overview Widget (spans 2 columns):**
- Donut chart on left (40% width)
- Category breakdown list on right (60% width)
- Each category: Color indicator + name + amount + percentage

**Quick Actions Widget (spans 1 column):**
- 2x2 button grid
- Large touch targets (h-20)
- Icon + label for each action
- Actions: Plan Trip, Add Expense, View Map, Export Data

**Trip Calendar Widget (spans 3 columns):**
- Monthly calendar view
- Trip markers on dates with color coding
- Click dates to view trip details

#### Navigation & Controls

**Top Bar:**
- Page title: "My Trips" (left)
- View toggle: Grid/List view icons (center-right)
- "Customize Dashboard" button (right) - triggers edit mode
- Edit mode adds "Done" button + "Reset Layout" link

**Edit Mode Indicators:**
- Drag handles become visible (always-show, not hover-only)
- Widget borders get dashed style
- Add overlay instructions: "Drag widgets to rearrange"
- "Add Widget" floating button (bottom-right corner, size-16, rounded-full)

**Empty State (No Trips):**
- Centered illustration (travel-themed)
- Heading: "Start Your Journey"
- Description + "Plan Your First Trip" CTA button

### Interactive States

**Widget Drag Behavior:**
- Cursor changes to grab/grabbing
- Placeholder shadow shows drop zone
- Other widgets smoothly reflow
- Drop animation: Gentle settle-in effect

**Loading States:**
- Skeleton screens within widget cards
- Pulsing animation on metric placeholders
- Shimmer effect on chart areas

### Images

**Image Usage:**
- No hero image (dashboard interface, not marketing page)
- Upcoming Trips widget cards: Destination preview images (landscape, 16:9 ratio, 280px width)
- Empty state: Illustration of suitcase/map/airplane motif (centered, 240px width)
- Recent activity: Small avatar images (32px circular)

**Image Treatment:**
- Destination images: Subtle overlay gradient for text legibility
- Rounded corners matching card style (rounded-lg)

### Accessibility

- Drag handles announce "Draggable widget" to screen readers
- Keyboard navigation: Arrow keys to reorder widgets
- Focus indicators on all interactive elements (2px ring)
- ARIA labels for all icon-only buttons
- Consistent tab order during edit mode

### Visual Cohesion

**Widget Consistency:**
- All widgets share identical border radius, shadow depth
- Unified header structure across all widget types
- Consistent icon sizing (20px for actions, 24px for stats)

**Hierarchy Signals:**
- Widget headers use medium weight, slight opacity reduction
- Primary data uses bold weight + larger size
- Supporting text maintains 14px consistency

**Data Visualization:**
- Charts use consistent stroke width (2px)
- Maximum 6 colors in any single chart
- Legend placement: Always bottom-aligned for charts

This dashboard prioritizes efficient information access while maintaining the flexibility users need to create their ideal trip management workspace.