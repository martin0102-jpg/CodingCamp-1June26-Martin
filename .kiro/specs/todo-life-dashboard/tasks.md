# Implementation Plan: To Do List Life Dashboard

## Overview

Implement a self-contained, client-side productivity dashboard in three files (`index.html`, `css/style.css`, `js/app.js`) with no build step, no framework, and no external dependencies. The build order follows the architecture defined in the design: scaffold → utilities → Greeting Panel → Focus Timer → To-Do List → Quick Links → wiring/integration.

---

## Tasks

- [x] 1. Scaffold project structure and HTML shell
  - Create `index.html` with the four `<section>` elements: `#greeting-panel`, `#focus-timer`, `#todo-list`, `#quick-links`
  - Add all required child elements per the DOM structures in the design document
  - Create empty `css/style.css` and `js/app.js` files and link them in `index.html`
  - Include the `maxlength` attributes on all relevant inputs (`todo-input`, `link-label-input`, `link-url-input`)
  - _Requirements: 9.1, 9.2, 9.3, 9.5_

- [x] 2. Implement storage helpers and constants
  - [x] 2.1 Implement `saveToStorage` and `loadFromStorage` in `js/app.js`
    - `saveToStorage(key, value)` wraps `localStorage.setItem` with try/catch, returns boolean
    - `loadFromStorage(key, fallback)` wraps `localStorage.getItem` + `JSON.parse` with try/catch, returns fallback on failure
    - Define `localStorage` key constants `tld_tasks` and `tld_links`
    - _Requirements: 6.1, 6.2, 6.3, 8.5_

  - [x] 2.2 Write property test for storage round-trip (Properties 13 and 18)
    - Set up `tests/index.html` loading fast-check via `<script>` tag
    - **Property 13: Tasks persistence round-trip** — for any `Task[]`, serialize then deserialize and assert structural equality
    - **Property 18: Links persistence round-trip** — for any `Link[]`, serialize then deserialize and assert structural equality
    - **Validates: Requirements 6.1, 6.2, 7.4, 8.5**

- [ ] 3. Implement validation utilities
  - [ ] 3.1 Implement `isValidUrl`, `isNonEmpty`, and `trimmed` pure helper functions in `js/app.js`
    - `isValidUrl(url)`: returns `true` if trimmed url is non-empty, contains at least one `.`, and has no whitespace
    - `isNonEmpty(str)`: returns `true` if `str.trim().length > 0`
    - `trimmed(str)`: returns `str.trim()`
    - _Requirements: 7.3, 8.2, 8.3_

  - [~] 3.2 Write property test for URL validator (Property 14)
    - **Property 14: URL structural validation** — for any string, assert `isValidUrl` returns `true` iff trimmed, contains `.`, and has no spaces
    - Use `fc.string()` covering both valid and invalid patterns
    - **Validates: Requirements 7.3, 8.2, 8.3**

- [ ] 4. Implement Greeting Panel
  - [ ] 4.1 Implement `formatTime`, `formatDate`, `getGreetingMessage`, `updateGreeting`, and `initGreeting`
    - `formatTime(date)`: returns zero-padded `HH:MM` string
    - `formatDate(date)`: returns `"Weekday, DD Month YYYY"` string using full English names
    - `getGreetingMessage(hour)`: returns correct greeting for hour ranges 5–11, 12–17, 18–21, 0–4/22–23
    - `updateGreeting()`: reads `new Date()`, writes to `#greeting-time`, `#greeting-date`, `#greeting-message`
    - `initGreeting()`: calls `updateGreeting()` immediately, then sets up `setInterval` firing every second
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7_

  - [ ]* 4.2 Write property test for greeting message correctness (Property 1)
    - **Property 1: Greeting message correctness** — for any integer hour in [0, 23], assert `getGreetingMessage(hour)` returns the correct greeting string
    - Use `fc.integer({ min: 0, max: 23 })`
    - **Validates: Requirements 1.4, 1.5, 1.6, 1.7**

  - [ ]* 4.3 Write property test for time formatting (Property 2)
    - **Property 2: Time formatting** — for any `Date`, assert `formatTime(date)` returns a 5-char string matching `HH:MM`
    - Use `fc.date()`
    - **Validates: Requirements 1.1**

  - [ ]* 4.4 Write property test for date formatting (Property 3)
    - **Property 3: Date formatting** — for any `Date`, assert `formatDate(date)` returns a string matching `"Weekday, DD Month YYYY"` with correct full English names and numeric values
    - Use `fc.date()`
    - **Validates: Requirements 1.2**

- [ ] 5. Implement Focus Timer
  - [ ] 5.1 Implement timer state, `formatTimerDisplay`, `renderTimerDisplay`, and `setTimerButtonState`
    - Define `timerState = { remaining: 1500, intervalId: null, finished: false }`
    - `formatTimerDisplay(seconds)`: converts integer seconds to `MM:SS` zero-padded string
    - `renderTimerDisplay()`: writes formatted remaining to `#timer-display`
    - `setTimerButtonState(running, finished)`: applies/removes `disabled` attributes to Start, Stop, Reset buttons per design spec
    - _Requirements: 2.1, 2.3, 2.7, 2.8, 2.9_

  - [ ]* 5.2 Write property test for timer display formatting (Property 4)
    - **Property 4: Timer display formatting** — for any integer in [0, 1500], assert `formatTimerDisplay` returns a 5-char `MM:SS` string with correct numeric value
    - Use `fc.integer({ min: 0, max: 1500 })`
    - **Validates: Requirements 2.3**

  - [ ]* 5.3 Write property test for timer button state (Property 5)
    - **Property 5: Timer button state** — for any `{ running, finished }` boolean pair, assert `setTimerButtonState` applies the correct `disabled` attribute to each button
    - Use `fc.record({ running: fc.boolean(), finished: fc.boolean() })`
    - **Validates: Requirements 2.7, 2.8, 2.9**

  - [ ] 5.4 Implement `initTimer`, `startTimer`, `stopTimer`, `resetTimer`, `tickTimer`, and `onTimerFinished`
    - `initTimer()`: calls `renderTimerDisplay()` and sets initial button state
    - `startTimer()`: sets `setInterval` for `tickTimer`, calls `setTimerButtonState(true, false)`
    - `stopTimer()`: clears interval, retains `remaining`, calls `setTimerButtonState(false, false)`
    - `resetTimer()`: clears interval, restores `remaining = 1500`, `finished = false`, hides done indicator, calls `renderTimerDisplay()` and `setTimerButtonState(false, false)`
    - `tickTimer()`: decrements `remaining`, calls `renderTimerDisplay()`; when `remaining === 0` calls `onTimerFinished()`
    - `onTimerFinished()`: clears interval, sets `finished = true`, shows `#timer-done-indicator`, calls `setTimerButtonState(false, true)`
    - _Requirements: 2.2, 2.4, 2.5, 2.6, 2.7, 2.8, 2.9_

- [ ] 6. Checkpoint — Greeting Panel and Focus Timer
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 7. Implement To-Do List core
  - [ ] 7.1 Implement `addTask`, `deleteTask`, `toggleTask`, and task state
    - Define `tasks = []` in-memory array
    - `addTask(text)`: validate non-empty/non-whitespace (≤ 500 chars via `isNonEmpty`), generate UUID, push `{ id, text: trimmed, completed: false }`, call `saveTasks()` then `renderTasks()`; retain input focus on rejection
    - `deleteTask(id)`: filter task from `tasks`, call `saveTasks()` then `renderTasks()`
    - `toggleTask(id)`: flip `completed` boolean for matching task, call `saveTasks()` then `renderTasks()`
    - Include UUID fallback: use `crypto.randomUUID()` with `Date.now().toString(36) + Math.random().toString(36).slice(2)` as fallback
    - _Requirements: 3.2, 3.3, 5.1, 5.2, 5.3_

  - [ ]* 7.2 Write property test for task addition (Property 6)
    - **Property 6: Task addition grows the list** — for any valid non-empty string ≤ 500 chars, assert `addTask` increases `tasks.length` by 1 and new task has trimmed text and `completed: false`
    - Use `fc.string({ minLength: 1, maxLength: 500 }).filter(s => s.trim().length > 0)`
    - **Validates: Requirements 3.2**

  - [ ]* 7.3 Write property test for whitespace task rejection (Property 7)
    - **Property 7: Whitespace task rejection** — for any whitespace-only string, assert `addTask` leaves `tasks` array unchanged
    - Use `fc.stringOf(fc.constantFrom(' ', '\t', '\n'))`
    - **Validates: Requirements 3.3**

  - [ ]* 7.4 Write property test for toggle round-trip (Property 11)
    - **Property 11: Task toggle round-trip** — for any task, calling `toggleTask(id)` twice leaves `completed` equal to original value
    - Use a synthetic task record with `fc.boolean()` for initial `completed`
    - **Validates: Requirements 5.1, 5.2**

  - [ ]* 7.5 Write property test for task deletion (Property 12)
    - **Property 12: Task deletion removes exactly one task** — for any non-empty `Task[]`, calling `deleteTask(id)` reduces length by 1 and removes all tasks with that id
    - Use `fc.array(validTaskArb, { minLength: 1 })`
    - **Validates: Requirements 5.3**

- [ ] 8. Implement To-Do List edit and render
  - [ ] 8.1 Implement `loadTasks`, `saveTasks`, and `renderTasks`
    - `loadTasks()`: calls `loadFromStorage('tld_tasks', [])`, assigns to `tasks`, calls `renderTasks()`
    - `saveTasks()`: calls `saveToStorage('tld_tasks', tasks)`; if it returns `false`, show error message in `#todo-save-error`
    - `renderTasks()`: clear `#todo-items` innerHTML, rebuild one `<li>` per task with checkbox, text span, edit/save/cancel/delete buttons; toggle `#todo-empty-message` visibility based on `tasks.length`; apply `completed` class (strikethrough) to completed tasks
    - _Requirements: 3.4, 3.5, 6.1, 6.2, 6.3, 6.4_

  - [ ]* 8.2 Write property test for task render completeness (Property 8)
    - **Property 8: Task render has required elements** — for any non-empty `Task[]`, assert `renderTasks()` produces one `<li>` per task, each containing a checkbox, text element, edit button, and delete button
    - Use `fc.array(fc.record({ id: fc.uuid(), text: fc.string({ minLength: 1 }), completed: fc.boolean() }), { minLength: 1 })`
    - **Validates: Requirements 3.4**

  - [ ] 8.3 Implement `startEdit`, `confirmEdit`, and `cancelEdit`
    - `startEdit(id)`: if another task is in edit mode, cancel it first (implicit cancel, Req 4.5); replace task's text span with pre-filled `<input class="task-edit-input">`; show save/cancel buttons, hide edit button
    - `confirmEdit(id, newText)`: trim `newText`; reject empty (leave task unchanged, Req 4.3); update `tasks` entry text; call `saveTasks()` then `renderTasks()`
    - `cancelEdit(id)`: discard input; call `renderTasks()` without saving
    - Attach `keydown` handlers on `.task-edit-input`: Enter → `confirmEdit`, Escape → `cancelEdit`
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5_

  - [ ]* 8.4 Write property test for edit confirmation (Property 9)
    - **Property 9: Edit confirmation trims and saves** — for any valid non-empty `newText`, assert `confirmEdit` updates task `text` to trimmed value and does not modify other fields
    - Use `fc.string({ minLength: 1 }).filter(s => s.trim().length > 0)`
    - **Validates: Requirements 4.2**

  - [ ]* 8.5 Write property test for whitespace edit rejection (Property 10)
    - **Property 10: Whitespace edit rejected** — for any whitespace-only `newText`, assert `confirmEdit` leaves task `text` equal to original
    - Use `fc.stringOf(fc.constantFrom(' ', '\t', '\n'))`
    - **Validates: Requirements 4.3**

- [ ] 9. Checkpoint — To-Do List
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 10. Implement Quick Links
  - [ ] 10.1 Implement `addLink`, `deleteLink`, and link state
    - Define `links = []` in-memory array
    - `addLink(label, url)`: validate label (`isNonEmpty`, ≤ 100 chars) and url (`isValidUrl`); on failure populate `#link-label-error` / `#link-url-error` and return; on success create `{ id, label: trimmed, url: trimmed, valid: true }`, push, call `saveLinks()` then `renderLinks()`; clear error messages on successful submit
    - `deleteLink(id)`: filter from `links`, call `saveLinks()` then `renderLinks()`
    - _Requirements: 8.2, 8.3, 8.4, 8.5_

  - [ ]* 10.2 Write property test for valid link addition (Property 15)
    - **Property 15: Valid link addition** — for any valid label and valid URL string, assert `addLink` increases `links.length` by 1 and new link has trimmed label, trimmed URL, and `valid: true`
    - Use `fc.record({ label: nonEmptyStr(100), url: validUrlStr })`
    - **Validates: Requirements 8.2**

  - [ ]* 10.3 Write property test for invalid link rejection (Property 16)
    - **Property 16: Invalid link rejection** — for any `(label, url)` where label trims empty or `isValidUrl` returns `false`, assert `addLink` leaves `links` unchanged
    - Use `fc.oneof(emptyLabelCases, invalidUrlCases)`
    - **Validates: Requirements 8.3**

  - [ ]* 10.4 Write property test for link deletion (Property 17)
    - **Property 17: Link deletion removes exactly one link** — for any non-empty `Link[]`, calling `deleteLink(id)` reduces length by 1 and removes all links with that id
    - Use `fc.array(validLinkArb, { minLength: 1 })`
    - **Validates: Requirements 8.4**

  - [ ] 10.5 Implement `loadLinks`, `saveLinks`, and `renderLinks`
    - `loadLinks()`: calls `loadFromStorage('tld_links', [])`, assigns to `links`, calls `renderLinks()`
    - `saveLinks()`: calls `saveToStorage('tld_links', links)`; if it returns `false`, show error in `#links-save-error`
    - `renderLinks()`: clear `#links-grid` innerHTML, rebuild one `.link-item` per link; valid links get a `.link-btn` with `window.open(url, '_blank', 'noopener noreferrer')` handler; invalid links get `aria-disabled="true"` and a no-op click handler; toggle `#links-empty-message` visibility
    - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5_

- [ ] 11. Implement event wiring in `DOMContentLoaded`
  - [ ] 11.1 Wire all event listeners and bootstrap all panels
    - In the `DOMContentLoaded` callback: call `initGreeting()`, `initTimer()`, `loadTasks()`, `loadLinks()`
    - Attach `#todo-add-form` `submit` → `addTask`
    - Attach delegated listeners on `#todo-items` for `.edit-btn` (click → `startEdit`), `.save-btn` (click → `confirmEdit`), `.cancel-btn` (click → `cancelEdit`), `.task-edit-input` (keydown Enter/Escape), `input[type=checkbox]` (change → `toggleTask`), `.delete-btn` (click → `deleteTask`)
    - Attach `#link-add-form` `submit` → `addLink`
    - Attach delegated listeners on `#links-grid` for `.link-btn` (click → open URL) and `.link-delete-btn` (click → `deleteLink`)
    - Attach `#timer-start`, `#timer-stop`, `#timer-reset` click handlers
    - _Requirements: 2.2, 2.4, 2.5, 3.2, 4.1, 4.4, 5.1, 5.3, 7.2, 8.2, 8.4_

- [ ] 12. Implement CSS layout and visual design
  - [ ] 12.1 Write all styles in `css/style.css`
    - Define a responsive grid or flex layout that visually separates the four panels (borders or background contrast)
    - Set body text font size to at least `14px`
    - Add `.completed .task-text { text-decoration: line-through }` rule for completed tasks
    - Add CSS truncation (`overflow: hidden; text-overflow: ellipsis; white-space: nowrap`) for link labels exceeding 50 chars
    - Add responsive breakpoints so no content is clipped or overlapping between 320px and 1920px viewport widths
    - Style disabled link buttons (`.disabled` / `aria-disabled` selector) to appear visually inactive
    - _Requirements: 10.3, 10.4, 10.5, 5.1, 7.1_

- [ ] 13. Final checkpoint — full integration
  - Ensure all tests pass, ask the user if questions arise.

---

## Notes

- Tasks marked with `*` are optional and can be skipped for a faster MVP.
- Each task references specific requirements for traceability.
- Checkpoints ensure incremental validation before moving on.
- The design uses event delegation for all list panels to avoid re-attaching listeners after each render.
- Property tests use fast-check loaded via `<script>` tag in `tests/index.html` — no build step required.
- All property tests must run a minimum of 100 iterations.
- `crypto.randomUUID()` fallback must be implemented before any UUID is generated (task 7.1).

---

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["2.1", "3.1"] },
    { "id": 1, "tasks": ["2.2", "3.2", "4.1", "5.1"] },
    { "id": 2, "tasks": ["4.2", "4.3", "4.4", "5.2", "5.3", "5.4", "7.1"] },
    { "id": 3, "tasks": ["7.2", "7.3", "7.4", "7.5", "8.1"] },
    { "id": 4, "tasks": ["8.2", "8.3", "10.1", "10.5"] },
    { "id": 5, "tasks": ["8.4", "8.5", "10.2", "10.3", "10.4", "11.1"] },
    { "id": 6, "tasks": ["12.1"] }
  ]
}
```
