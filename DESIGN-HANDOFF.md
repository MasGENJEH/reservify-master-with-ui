# Reservify UI Design - Handoff Documentation

**Generated:** 2026-12-02  
**Design File:** `reservify-ui-design.figcraft`  
**Screenshots:** `screenshots/` folder  
**Design System:** Antislop-UI compliant (no generic templates, no fake data, purpose-driven design)

---

## 📐 Design System

### Colors

```css
/* Brand & Primary */
--primary-blue: #1E40AF;      /* Brand color, active states, primary buttons */
--accent-teal: #0D9488;       /* Key moment buttons ONLY (Login, Download Report) */

/* Status Colors (Universal Language) */
--success-green: #059669;     /* Available, Confirmed, Success states */
--warning-amber: #D97706;     /* Pending, Maintenance, Warning states */
--danger-red: #DC2626;        /* Booked, Cancelled, Error states */

/* Neutrals */
--gray-900: #111827;          /* Primary text */
--gray-600: #6B7280;          /* Secondary text, labels */
--gray-400: #9CA3AF;          /* Placeholder text */
--gray-200: #E5E7EB;          /* Borders, dividers */
--gray-50: #F9FAFB;           /* Background, secondary surfaces */
--white: #FFFFFF;             /* Cards, primary surfaces */
```

### Typography

**Font Family:** Inter (system fallback: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto)

**Scale:**
- **Display:** 32px / Bold (700) - Page titles (Login, Dashboard)
- **H1:** 24px / Semi-Bold (600) - Section titles (top bar)
- **H2:** 18px / Semi-Bold (600) - Card titles, subsection headers
- **Body:** 14px / Regular (400) - Main content, table cells
- **Body Strong:** 14px / Medium (500) or Semi-Bold (600) - Emphasized content
- **Small:** 12px / Medium (500) - Labels, captions
- **Small Strong:** 12px / Semi-Bold (600) - Uppercase labels (TABLE HEADERS)
- **Tiny:** 11px / Semi-Bold (600) - Badge text, status labels

**Letter Spacing:**
- Uppercase labels: 5% (0.6px at 12px)
- All other text: 0

### Spacing & Layout

**Corner Radius (Purpose-driven):**
- 4px: Input fields (precise interaction targets)
- 6px: Small buttons, dropdowns
- 8px: Standard buttons, cards
- 12px: Large cards (login card, config cards)
- 18px: Circular elements (stepper circles)
- 20px: Logo placeholder

**Shadows:**
- **Minimal use** - Only borders (1px solid #E5E7EB)
- NO drop shadows, NO glow effects, NO glassmorphism

**Common Spacings:**
- 8px: Tight spacing (badge padding)
- 16px: Standard gap (input padding, card padding)
- 24px: Section spacing (card internal margins)
- 32px: Page margins (main content)

---

## 🎨 Screens Overview

### 1. Login Page (`01-login.png`)

**Layout:** Centered card (600x500px) on gray background

**Components:**
- Logo placeholder: 100x100px, blue rounded rect
- Title: "RESERVIFY" (32px bold, Primary Blue)
- Subtitle: "Room Booking System" (16px, gray)
- Username input: 440x48px, white bg, gray border, 4px radius
- Password input: Same as username
- Login button: 440x48px, **Accent Teal** (#0D9488), 8px radius
  - Text: "Masuk" (Indonesian for "Login")
- Footer: Copyright text, centered

**Key Decision:** Accent Teal ONLY on this button (key moment principle)

---

### 2. Dashboard Admin (`02-dashboard.png`)

**Layout:** Sidebar (240px) + Main content (1680px)

**Sidebar:**
- Logo + "RESERVIFY" branding
- Navigation grouped:
  - MAIN: Dashboard (active - blue background + blue text)
  - BOOKINGS: All Bookings
- Active state: 10% opacity blue bg (#1E40AF1A), bold blue text

**Main Content:**
- **Stat Cards Row:** 4 cards, 380px wide each
  - Total Rooms: 12
  - Bookings Today: 8
  - Active Employees: 24
  - Pending Approvals: 3
  - Format: Small label (gray) + Large number (36px bold)

- **Today's Schedule Table:**
  - Columns: ROOM, TIME, EMPLOYEE, STATUS
  - 2 rows showing:
    1. Meeting Room A, 09:00-11:00, John Anderson, Confirmed (green)
    2. Conference Room B, 13:00-15:00, Sarah Wijaya, Pending (amber)
  - Status badges: Solid color bg, white text, 4px radius
  - NO empty state text (table shows real data)

**Anti-pattern avoided:** NO generic 4-cards-chart-table template

---

### 3. Room List (`03-roomlist.png`)

**Layout:** Sidebar + Filter sidebar (280px) + Grid (3 columns)

**Filter Sidebar:**
- Title: "FILTERS" (uppercase, 12px)
- Status checkboxes:
  - Available (checked - blue filled)
  - Room Type options

**Room Cards (420x320px each):**
- Image placeholder: 420x180px gray, top rounded corners
- Room name: 18px bold
- Type + Capacity: 14px gray ("Conference • Capacity: 10")
- Status badge: Solid color (green/red), 4px radius
- View Details button: **Outline style** (blue border, blue text, 6px radius)

**Cards shown:**
1. Meeting Room A - Available (green)
2. Conference Room B - Booked (red)
3. Training Room - Available (green)

**Anti-pattern avoided:** NO uniform cards without meaning (status creates variation)

---

### 4. Booking Flow (`04-booking.png`)

**Layout:** Centered wizard card (1000x800px), no sidebar

**Stepper (Linear, 4 steps):**
- Step 1: Completed (green circle, white checkmark)
- Step 2: Current (blue circle, number "2") ← ACTIVE
- Step 3: Upcoming (gray circle, number "3")
- Step 4: Upcoming (gray circle, number "4")
- Connectors: 2px lines (green for completed, gray for upcoming)
- Labels below circles (12px, gray/blue for active)

**Step 2 Content: Date & Time**
- Left: Date Picker
  - Calendar header: "December 2026"
  - Selected date: Blue border frame with "Monday, December 2, 2026"
- Right: Time Slots
  - **09:00-10:00:** White bg, green "Available" badge
  - **10:00-11:00:** RED bg (#FEF2F2), red border, red badge "Booked by John Anderson"
  - Conflict detection visual: Light red background tint

**Room Summary Box:**
- "Selected: Meeting Room A"
- "Conference Room • Capacity: 10 people"

**Navigation:**
- Back: Ghost button (gray border, gray text)
- Next: Primary Blue solid button

**Key Feature:** Visual conflict detection (red background for booked slots)

---

### 5. Transaction List (`05-transactions.png`)

**Layout:** Sidebar + Filter bar + Table + Pagination

**Filter Bar:**
- Search input: 300px wide, gray bg
- Status dropdown: "All Status"
- Date Range: "Dec 1 - Dec 31, 2026" (future dates OK for demo)

**Table:**
- Columns: BOOKING ID, ROOM, EMPLOYEE, DATE, TIME, STATUS, ACTIONS
- 2 rows:
  1. BKG-2026-001, Meeting Room A, John Anderson, Dec 2, 2026, 09:00-11:00, Confirmed (green)
  2. BKG-2026-002, Conference Room B, Sarah Wijaya, Dec 2, 2026, 13:00-15:00, Pending (amber)
- 3-dot menu (⋮) for actions

**Pagination:**
- Left: "Showing 1-10 of 47 bookings" (real count)
- Right: Rows per page dropdown (10), page indicator "1 of 5"
- Prev button: Disabled (gray, page 1)
- Next button: Active (blue border)

**Top Bar:**
- "Export Report" button (outline blue)

---

### 6. Employee Management (`06-employees.png`)

**Layout:** Sidebar + Tab switcher + Table

**Tab Bar:**
- **Employees** (active - blue text, blue underline)
- Facilities (inactive - gray text)
- Tabs positioned at top of main content, underline indicator (3px blue)

**Employee Table:**
- Columns: NAME, USERNAME, ROLE, DIVISION, POSITION, ACTIONS
- 2 rows:
  1. John Anderson, j.anderson, Admin (blue badge), IT Department, System Administrator
  2. Sarah Wijaya, s.wijaya, Employee (green badge), HR Department, HR Manager
- Role badges: Solid color (blue for Admin, green for Employee)

**Top Bar:**
- "+ Add Employee" button (Primary Blue solid)

**Anti-pattern avoided:** NO generic user list template (roles are meaningful)

---

### 7. Reports (`07-reports.png`)

**Layout:** Sidebar + Config card + Preview

**Report Config Card:**
- Title: "Generate Report"
- Inputs:
  - DATE RANGE: "December 1 - December 31, 2026" (dropdown)
  - REPORT TYPE: "All Bookings Summary" (dropdown)
- **Download Report button:** **Accent Teal** (#0D9488) ← Key moment

**Preview Section:**
- Label: "PREVIEW" (uppercase)
- Stats Row (large numbers):
  - Total Bookings: 47 (black)
  - Confirmed: 38 (green)
  - Pending: 6 (amber)
  - Cancelled: 3 (red)
- Note: "Report will include detailed breakdown by room, employee, and time period."

**Key Decision:** Accent Teal ONLY on Download button (second key moment)

---

## 🚫 Forbidden Patterns (Antislop-UI Compliance)

### DO NOT USE:
- ❌ Blue-purple gradients
- ❌ Glassmorphism effects
- ❌ Pill shapes everywhere (use appropriate radius per component)
- ❌ Decorative emoji in UI
- ❌ Fake data (john@example.com, Lorem Ipsum, placeholder@test.com)
- ❌ Invented numbers without basis
- ❌ Uniform card grids without variation
- ❌ Filler activity feeds
- ❌ Generic dashboard shells (4 cards + chart + table)
- ❌ Endless animations (pulse, glow, shimmer)
- ❌ Decorative icons without purpose
- ❌ Arrows on secondary buttons

### ALWAYS:
- ✅ Purpose-driven color choices (write rationale for each accent use)
- ✅ Real or honest placeholder data
- ✅ Functional states (show real conflict, real availability)
- ✅ Meaningful variations (status affects appearance)
- ✅ Universal color language (green=success, red=danger, amber=warning)
- ✅ Clean borders over shadows
- ✅ Layout based on content needs, not templates

---

## 🔧 Component Patterns

### Buttons

**Primary (Filled):**
- Background: Primary Blue (#1E40AF)
- Text: White, 14px semi-bold
- Height: 44-48px
- Radius: 8px
- Use: Main actions (Add Room, Next step)

**Key Moment (Filled):**
- Background: Accent Teal (#0D9488)
- Text: White, 14px semi-bold
- Height: 44-48px
- Radius: 8px
- Use: ONLY Login and Download Report

**Secondary (Outline):**
- Border: 1px Primary Blue
- Text: Primary Blue, 14px semi-bold
- Background: Transparent or White
- Height: 36-44px
- Radius: 6-8px
- Use: View Details, Export Report

**Ghost:**
- Border: 1px Gray (#E5E7EB)
- Text: Gray (#6B7280), 14px semi-bold
- Background: Transparent
- Use: Back button, Cancel actions

### Status Badges

**Structure:**
- Solid background (status color)
- White text, 11px semi-bold
- Padding: 4px 14px (variable width)
- Height: 20-24px
- Radius: 4px
- NO glow, NO pulse, NO animation

**States:**
- Confirmed/Available: Green (#059669)
- Pending/Maintenance: Amber (#D97706)
- Booked/Cancelled: Red (#DC2626)

### Form Inputs

**Text Input:**
- Background: White or Light Gray (#F9FAFB)
- Border: 1px Gray (#E5E7EB)
- Radius: 4px
- Height: 48px
- Padding: 16px
- Focus: Blue border (#1E40AF), 2px

**Dropdown:**
- Same as text input
- Add dropdown indicator (chevron) on right

### Tables

**Header:**
- Background: Light Gray (#F9FAFB)
- Text: 12px semi-bold, Gray (#6B7280), uppercase, 5% letter-spacing
- Padding: 16px 24px
- Height: 48px

**Row:**
- Background: White
- Border bottom: 1px Gray (#E5E7EB)
- Text: 14px regular, Gray (#6B7280)
- Padding: 22px 24px
- Height: 64-72px
- Hover: Subtle gray background (optional)

**Deciding Fields First:**
- Order columns by importance (ID/Name → Details → Status → Actions)

### Cards

**Standard Card:**
- Background: White
- Border: 1px Gray (#E5E7EB)
- Radius: 8px
- Shadow: NONE (use border only)
- Padding: 24px

**Large Card (Login, Config):**
- Radius: 12px
- Padding: 32px or more

**Room Card:**
- Image top (rounded top corners only)
- Content padding: 20px
- Action button at bottom

---

## 📦 Assets Needed

### Images:
- Room placeholder images (420x180px, various meeting rooms)
- Logo (replace blue rectangle with actual logo)

### Icons (if needed):
- Search icon (optional for search inputs)
- Chevron down (dropdowns)
- Calendar icon (optional for date pickers)
- Keep minimal - most interfaces work without decorative icons

---

## 🎯 Implementation Priority

### Phase 1 (MVP):
1. Login Page
2. Dashboard Admin
3. Room List
4. Booking Flow (core user journey)

### Phase 2:
5. Transaction List
6. Employee Management

### Phase 3:
7. Reports

---

## 🔄 Role-Based Variants

### Dashboard:
- **Admin:** See all stats + Today's Schedule (as designed)
- **Employee:** See personal bookings + Available rooms
- **GA:** See facility status + maintenance requests

### Sidebar Navigation:
- Show/hide menu items based on role
- Admin sees: Dashboard, All Bookings, Rooms, Facilities, Employees, Reports
- Employee sees: Dashboard, My Bookings, Rooms
- GA sees: Dashboard, All Bookings, Rooms, Facilities

---

## ✅ Quality Checklist

Before shipping each screen:

- [ ] No blue-purple gradients
- [ ] No glassmorphism
- [ ] No emoji in UI text
- [ ] Real data (or honest "[Placeholder Name]" if needed temporarily)
- [ ] Status colors match universal language (green/amber/red)
- [ ] Radius appropriate per component (4px inputs, 8px buttons, 12px cards)
- [ ] Borders instead of shadows
- [ ] Active states clear and distinguishable
- [ ] Focus states meet accessibility standards
- [ ] Responsive breakpoints planned (mobile, tablet, desktop)

---

## 📞 Questions?

Refer to:
- **Design file:** `reservify-ui-design.figcraft`
- **Screenshots:** `screenshots/` folder (all 7 screens)
- **Antislop-UI principles:** `.agents/skills/antislop-ui` (if available)

Design rationale documented in this file. All decisions are purpose-driven, not template-driven.

**Last updated:** 2026-12-02
