# MainCrafts Technology Website

A complete, responsive, multi-page website for the fictional software company MainCrafts Technology.

## Pages

- `index.html` — Home page with hero section, service cards, and footer.
- `about.html` — Company introduction, mission, vision, values, and team section.
- `contact.html` — Contact form with JavaScript validation, contact details, and map placeholder.
- `submissions.html` — Displays all contact form submissions saved in LocalStorage.
- `tasks.html` — **Task Manager Dashboard** — full CRUD system with LocalStorage persistence.

## Tech Stack

- HTML5
- CSS3 (Flexbox + CSS Grid)
- Vanilla JavaScript
- Google Fonts (Poppins)
- Font Awesome 6 Icons

## How to Run

Open `index.html` in any modern browser. The navigation links connect all five pages.

## Features

### General
- Sticky responsive navbar with hamburger menu
- Modern gradient hero sections
- CSS Grid and Flexbox responsive layouts
- Fade-in on scroll animations (IntersectionObserver)
- Scroll-to-top button
- Accessible labels, semantic HTML, keyboard-friendly navigation

### Contact Form (contact.html)
- Inline validation (name, email format, message)
- Saves submissions to LocalStorage on submit
- Success message with link to Submissions page

### Submissions (submissions.html)
- Reads and displays all saved contact submissions
- Per-card delete and Clear All actions
- Live count of stored submissions

### Task Manager Dashboard (tasks.html)
- **Add Task** — title, description, priority (low/medium/high), optional due date
- **Edit Task** — pre-fills form, updates in place
- **Delete Task** — removes a single task with confirmation
- **Mark as Completed** — checkbox toggle with visual strikethrough
- **LocalStorage persistence** — tasks survive page refresh
- **Search bar** — real-time filter by title or description
- **Status filter** — All / Pending / Completed
- **Sort** — Newest, Oldest, By Priority, A→Z
- **Stats row** — total, pending, completed, % done
- **Clear Completed** — bulk remove all finished tasks
- Overdue due date highlight in red
- Priority color-coded left border on each card
- Responsive: stacks to single column on tablet/mobile
