# Design Document: To Do List Life Dashboard

## Overview

The To Do List Life Dashboard is a self-contained, client-side productivity application delivered as a set of three files: `index.html`, `css/style.css`, and `js/app.js`. It requires no build step, no server, and no external dependencies — opening `index.html` in any modern browser is sufficient to run the full application.

The app is composed of four independent panels arranged on a single page:

1. **Greeting Panel** — displays the current time, date, and a time-of-day greeting.
2. **Focus Timer** — a 25-minute (Pomodoro) countdown with start/stop/reset controls.
3. **To-Do List** — a full CRUD task list persisted to `localStorage`.
4. **Quick Links** — a panel of user-defined URL shortcuts persisted to `localStorage`.

Because there is no build pipeline, the design favours simplicity: one plain JavaScript file with clearly separated concerns (no modules, no bundling). State lives in memory during a session and is written to `localStorage` on every mutation.

---

## Architecture

The application follows a **reactive state → DOM render** pattern without a virtual DOM or framework. The pattern is:

1. **User interaction** triggers an event handler.
2. The handler **mutates in-memory state** (plain JavaScript objects/arrays).
3. The handler calls `persist(key, value)` to write the new state to `localStorage`.
4. The handler calls a **render function** that fully re-draws the relevant panel's DOM from current state.

This "re-render on change" approach keeps the logic simple and correct. The DOM is always a pure function of the current state, so there are no stale-reference bugs.

```
User Event
    │
    ▼
Event Handler
    │
    ├──▶ mutate in-memory state
    │
    ├──▶ persist(key, value) → localStorage
    │
    └──▶ render(state) → DOM update
```

The Greeting Panel and Focus Timer do not use `localStorage`; they manage purely ephemeral state (the current time and the remaining seconds respectively).

### Module Organisation (single-file JS)

`app.js` is divided into clearly commented sections:

| Section | Responsibility |
|---|---|
| Constants | Magic numbers, localStorage keys, time-range maps |
| State | In-memory state objects |
| Storage helpers | `loadFromStorage`, `saveToStorage` |
| Greeting Panel | `initGreeting`, `updateGreeting` |
| Focus Timer | `initTimer`, `startTimer`, `stopTimer`, `resetTimer`, `tickTimer` |
| To-Do List | `loadTasks`, `saveTasks`, `renderTasks`, task CRUD functions |
| Quick Links | `loadLinks`, `saveLinks`, `renderLinks`, link CRUD functions |
| Validation | `isValidUrl`, `isNonEmpty`, `trimmed` |
| Bootstrap | `DOMContentLoaded` listener — wires everything together |

---

## Components and Interfaces

### 1. Greeting Panel

**DOM Structure**
```
<section id="greeting-panel">
  <div id="greeting-time">     <!-- HH:MM -->
  <div id="greeting-date">     <!-- Weekday, DD Month YYYY -->
  <div id="greeting-message">  <!-- Good Morning / Afternoon / Evening / Night -->
</section>
```

**Behaviour**
- On load: call `updateGreeting()` immediately (Req 1.3).
- Schedule a `setInterval` that fires every second. On each tick, re-evaluate the greeting and update the time display. When seconds roll to `:00`, also update the time element (Req 1.1).
- `getGreetingMessage(hour)` — pure function returning the greeting string based on hour (Reqs 1.4–1.7).

**Interface**
```js
function initGreeting()          // sets up interval, calls updateGreeting once
function updateGreeting()        // reads Date(), updates all three DOM nodes
function getGreetingMessage(hour) // pure: returns greeting string for a given hour
function formatTime(date)        // pure: returns "HH:MM"
function formatDate(date)        // pure: returns "Weekday, DD Month YYYY"
```

---

### 2. Focus Timer

**DOM Structure**
```
<section id="focus-timer">
  <div id="timer-display">        <!-- MM:SS -->
  <div id="timer-done-indicator"> <!-- hidden until countdown reaches 00:00 -->
  <button id="timer-start">
  <button id="timer-stop">
  <button id="timer-reset">
</section>
```

**State**
```js
const timerState = {
  remaining: 1500,    // seconds (25 * 60)
  intervalId: null,   // setInterval handle, null when stopped
  finished: false     // true when countdown hit 00:00
};
```

**Behaviour**
- `startTimer()` — sets interval calling `tickTimer` every 1 000 ms. Disables Start, enables Stop and Reset (Req 2.7).
- `stopTimer()` — clears interval, retains `remaining`. Enables Start, disables Stop (Req 2.8).
- `resetTimer()` — clears interval, sets `remaining = 1500`, `finished = false`, hides done indicator, updates display (Req 2.5).
- `tickTimer()` — decrements `remaining` by 1, updates display. When `remaining === 0`, calls `onTimerFinished()` (Req 2.6).
- `onTimerFinished()` — clears interval, shows done indicator, sets button states per Req 2.9.
- `renderTimerDisplay()` — formats `remaining` as `MM:SS` and writes to DOM.
- `setTimerButtonState(running, finished)` — pure function of running/finished state; applies disabled attributes.

**Interface**
```js
function initTimer()
function startTimer()
function stopTimer()
function resetTimer()
function tickTimer()
function renderTimerDisplay()
function formatTimerDisplay(seconds) // pure: 1500 → "25:00"
```

---

### 3. To-Do List

**DOM Structure**
```
<section id="todo-list">
  <form id="todo-add-form">
    <input id="todo-input" maxlength="500">
    <button type="submit">Add</button>
  </form>
  <p id="todo-empty-message">No tasks yet.</p>   <!-- shown only when list empty -->
  <ul id="todo-items">
    <!-- per task: -->
    <li data-id="{id}">
      <input type="checkbox">
      <span class="task-text">          <!-- display mode -->
      <input class="task-edit-input">   <!-- edit mode, hidden by default -->
      <button class="edit-btn">
      <button class="save-btn">         <!-- shown only in edit mode -->
      <button class="cancel-btn">       <!-- shown only in edit mode -->
      <button class="delete-btn">
    </li>
  </ul>
  <p id="todo-save-error" class="error-message"></p>  <!-- localStorage failure -->
</section>
```

**State**
```js
let tasks = [];
// each task: { id: string, text: string, completed: boolean }
```

**Key Behaviours**
- On submit: validate non-empty/non-whitespace, max 500 chars; create task with `crypto.randomUUID()` ID; push to `tasks`; save; render (Req 3.2–3.3).
- Edit mode: one task at a time. Activating a second task's edit implicitly cancels the first (Req 4.5). Edit input is pre-filled; Enter confirms; Escape cancels.
- Confirm edit: trim → reject empty → update task text → save → render (Req 4.2–4.3).
- Toggle complete: flip `completed` boolean → save → render (Req 5.1–5.2).
- Delete: filter task from array → save → render (Req 5.3).
- `renderTasks()` — tears down `#todo-items` inner HTML and rebuilds from `tasks` array. Toggles `#todo-empty-message` visibility.

**Interface**
```js
function loadTasks()
function saveTasks()
function renderTasks()
function addTask(text)
function deleteTask(id)
function toggleTask(id)
function startEdit(id)
function confirmEdit(id, newText)
function cancelEdit(id)
```

---

### 4. Quick Links

**DOM Structure**
```
<section id="quick-links">
  <form id="link-add-form">
    <input id="link-label-input" maxlength="100">
    <input id="link-url-input" maxlength="2000">
    <button type="submit">Add</button>
    <p id="link-label-error" class="error-message"></p>
    <p id="link-url-error" class="error-message"></p>
  </form>
  <p id="links-empty-message">No links saved.</p>
  <div id="links-grid">
    <!-- per link: -->
    <div class="link-item" data-id="{id}">
      <button class="link-btn" data-url="{url}">  <!-- label text, truncated by CSS -->
      <button class="link-delete-btn">
    </div>
  </div>
  <p id="links-save-error" class="error-message"></p>
</section>
```

**State**
```js
let links = [];
// each link: { id: string, label: string, url: string, valid: boolean }
```

**Key Behaviours**
- On submit: validate label (non-empty, ≤ 100 chars), validate URL via `isValidUrl()` (non-empty, contains `.`, no spaces); create link with UUID; mark `valid` flag; save; render (Req 8.2–8.3).
- `isValidUrl(url)` — returns `true` if the URL passes basic structural validation: non-empty, trimmed, contains at least one `.`, no spaces (Req 8.2).
- Render: invalid links get a `disabled` class and `aria-disabled="true"`, click handler does nothing (Req 7.3).
- Valid link click: `window.open(url, '_blank', 'noopener noreferrer')` (Req 7.2).
- Delete: filter from array → save → render (Req 8.4).
- `renderLinks()` — tears down `#links-grid` inner HTML and rebuilds.

**Interface**
```js
function loadLinks()
function saveLinks()
function renderLinks()
function addLink(label, url)
function deleteLink(id)
function isValidUrl(url)  // pure validator
```

---

### 5. Storage Helpers

```js
function saveToStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (e) {
    return false;  // caller responsible for showing error
  }
}

function loadFromStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (e) {
    return fallback;  // corrupt data treated as empty (Req 6.3)
  }
}
```

---

## Data Models

### Task
```js
{
  id:        string,   // crypto.randomUUID() — unique, stable
  text:      string,   // 1–500 characters, trimmed
  completed: boolean   // false = pending, true = done
}
```

### Link
```js
{
  id:    string,   // crypto.randomUUID()
  label: string,   // 1–100 characters, trimmed
  url:   string,   // 1–2000 characters, trimmed
  valid: boolean   // result of isValidUrl() at time of creation
}
```

### localStorage Keys

| Key | Value type | Description |
|---|---|---|
| `tld_tasks` | `Task[]` | Full task array |
| `tld_links` | `Link[]` | Full link array |

Both values are stored as JSON strings. On load, `JSON.parse` failure falls back to `[]`.

---

### DOM Event Map

| Element | Event | Handler |
|---|---|---|
| `#todo-add-form` | `submit` | `addTask` |
| `#todo-items` (delegated) | `click` on `.edit-btn` | `startEdit` |
| `#todo-items` (delegated) | `click` on `.save-btn` | `confirmEdit` |
| `#todo-items` (delegated) | `click` on `.cancel-btn` | `cancelEdit` |
| `#todo-items` (delegated) | `keydown Enter` on `.task-edit-input` | `confirmEdit` |
| `#todo-items` (delegated) | `keydown Escape` on `.task-edit-input` | `cancelEdit` |
| `#todo-items` (delegated) | `change` on `input[type=checkbox]` | `toggleTask` |
| `#todo-items` (delegated) | `click` on `.delete-btn` | `deleteTask` |
| `#link-add-form` | `submit` | `addLink` |
| `#links-grid` (delegated) | `click` on `.link-btn` | open URL |
| `#links-grid` (delegated) | `click` on `.link-delete-btn` | `deleteLink` |
| `#timer-start` | `click` | `startTimer` |
| `#timer-stop` | `click` | `stopTimer` |
| `#timer-reset` | `click` | `resetTimer` |

Event delegation is used for list items to avoid re-attaching listeners after every render.

---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

---

### Property 1: Greeting message correctness

*For any* integer hour value in the range [0, 23], `getGreetingMessage(hour)` SHALL return exactly one of `"Good Morning"`, `"Good Afternoon"`, `"Good Evening"`, or `"Good Night"`, according to the time-range rules: Morning for 5–11, Afternoon for 12–17, Evening for 18–21, Night for 22–23 and 0–4.

**Validates: Requirements 1.4, 1.5, 1.6, 1.7**

---

### Property 2: Time formatting

*For any* `Date` object, `formatTime(date)` SHALL return a string of exactly 5 characters matching the pattern `HH:MM`, where HH is the zero-padded hours (00–23) and MM is the zero-padded minutes (00–59) of the given date.

**Validates: Requirements 1.1**

---

### Property 3: Date formatting

*For any* `Date` object, `formatDate(date)` SHALL return a string of the form `"Weekday, DD Month YYYY"` where Weekday is a full English weekday name, DD is the one- or two-digit day, Month is a full English month name, and YYYY is the four-digit year matching the given date.

**Validates: Requirements 1.2**

---

### Property 4: Timer display formatting

*For any* integer `seconds` in the range [0, 1500], `formatTimerDisplay(seconds)` SHALL return a string of exactly 5 characters matching `MM:SS`, where the numeric value equals the input seconds, MM is zero-padded minutes, and SS is zero-padded remaining seconds.

**Validates: Requirements 2.3**

---

### Property 5: Timer button state

*For any* combination of `running` (boolean) and `finished` (boolean), `setTimerButtonState(running, finished)` SHALL apply the correct `disabled` attribute to each button:
- When `running` is true: Start disabled, Stop enabled, Reset enabled.
- When `running` is false and `finished` is false: Start enabled, Stop disabled, Reset enabled.
- When `finished` is true: Start enabled, Stop disabled, Reset enabled.

**Validates: Requirements 2.7, 2.8, 2.9**

---

### Property 6: Task addition grows the list

*For any* non-empty, non-whitespace string up to 500 characters, calling `addTask(text)` SHALL increase the `tasks` array length by exactly 1, and the newly added task SHALL have a `text` field equal to the trimmed input and a `completed` field of `false`.

**Validates: Requirements 3.2**

---

### Property 7: Whitespace task rejection

*For any* string whose trimmed value is empty (i.e., the empty string or any string composed entirely of whitespace characters), calling `addTask(text)` SHALL leave the `tasks` array unchanged.

**Validates: Requirements 3.3**

---

### Property 8: Task render completeness

*For any* non-empty array of `Task` objects, calling `renderTasks()` SHALL produce a DOM `<ul>` containing one `<li>` per task, and each `<li>` SHALL contain a checkbox input, a text element showing the task description, an edit button, and a delete button.

**Validates: Requirements 3.4**

---

### Property 9: Edit confirmation trims and saves

*For any* task and any non-empty, non-whitespace string `newText` (up to 500 characters), calling `confirmEdit(id, newText)` SHALL update the task's `text` field to `newText.trim()` and SHALL NOT modify any other field of that task.

**Validates: Requirements 4.2**

---

### Property 10: Whitespace edit rejection

*For any* task with existing text `originalText`, and any string `newText` whose trimmed value is empty, calling `confirmEdit(id, newText)` SHALL leave the task's `text` field equal to `originalText`.

**Validates: Requirements 4.3**

---

### Property 11: Task toggle round-trip

*For any* task, calling `toggleTask(id)` twice in succession SHALL leave the task's `completed` field equal to its original value (i.e., double-toggle is identity). Equivalently, one call to `toggleTask(id)` SHALL flip the `completed` boolean.

**Validates: Requirements 5.1, 5.2**

---

### Property 12: Task deletion removes exactly one task

*For any* tasks array containing at least one task with a given `id`, calling `deleteTask(id)` SHALL reduce the `tasks` array length by exactly 1 and the resulting array SHALL contain no task with that `id`.

**Validates: Requirements 5.3**

---

### Property 13: Tasks persistence round-trip

*For any* array of `Task` objects, serializing via `saveToStorage('tld_tasks', tasks)` then deserializing via `loadFromStorage('tld_tasks', [])` SHALL return an array structurally equal to the original, preserving each task's `id`, `text`, and `completed` fields in the same order.

**Validates: Requirements 6.1, 6.2**

---

### Property 14: URL structural validation

*For any* string `url`, `isValidUrl(url)` SHALL return `true` if and only if `url` is non-empty after trimming, contains at least one `.`, and contains no whitespace characters.

**Validates: Requirements 7.3, 8.2, 8.3**

---

### Property 15: Valid link addition

*For any* non-empty, non-whitespace label (up to 100 characters) and any URL string where `isValidUrl(url)` returns `true`, calling `addLink(label, url)` SHALL increase the `links` array length by exactly 1 and the new link SHALL have the trimmed label, the trimmed URL, and `valid: true`.

**Validates: Requirements 8.2**

---

### Property 16: Invalid link rejection

*For any* input pair `(label, url)` where the label trims to empty, or the url trims to empty, or `isValidUrl(url)` returns `false`, calling `addLink(label, url)` SHALL leave the `links` array unchanged.

**Validates: Requirements 8.3**

---

### Property 17: Link deletion removes exactly one link

*For any* links array containing at least one link with a given `id`, calling `deleteLink(id)` SHALL reduce the `links` array length by exactly 1 and the resulting array SHALL contain no link with that `id`.

**Validates: Requirements 8.4**

---

### Property 18: Links persistence round-trip

*For any* array of `Link` objects, serializing via `saveToStorage('tld_links', links)` then deserializing via `loadFromStorage('tld_links', [])` SHALL return an array structurally equal to the original, preserving each link's `id`, `label`, `url`, and `valid` fields in the same order.

**Validates: Requirements 7.4, 8.5**

---

## Error Handling

| Scenario | Handling |
|---|---|
| `localStorage.setItem` throws (quota exceeded or private browsing) | `saveToStorage` catches and returns `false`. Caller (`saveTasks` / `saveLinks`) checks return value and shows the `#todo-save-error` / `#links-save-error` paragraph with a message. The in-memory state still reflects the change; only persistence failed. |
| `localStorage.getItem` + `JSON.parse` throws (corrupt data) | `loadFromStorage` catches and returns the fallback value (`[]`). The app starts with an empty list. No error is surfaced to the user (Req 6.3). |
| Task input empty or whitespace-only | `addTask` returns early without mutation. Focus is retained on the input (Req 3.3). |
| Task input exceeds 500 characters | The HTML `maxlength="500"` attribute prevents input at the DOM level; `addTask` also validates before pushing. |
| Edit confirmed with empty/whitespace | `confirmEdit` returns early, leaving the task unchanged (Req 4.3). |
| Link label or URL fails validation | `addLink` returns early; the inline error `<p>` elements (`#link-label-error`, `#link-url-error`) are populated with messages and cleared on next successful submission (Req 8.3). |
| Malformed stored URL clicked | The link button renders with `aria-disabled="true"` and a click handler that is a no-op (Req 7.3). |
| `crypto.randomUUID()` unavailable (very old browser) | Fallback: `Date.now().toString(36) + Math.random().toString(36).slice(2)` — sufficient uniqueness for local use. |

---

## Testing Strategy

### Overall Approach

Because the app is pure HTML/CSS/Vanilla JS with no build step, tests are written with **[fast-check](https://github.com/dubzzz/fast-check)** (a property-based testing library) loaded via a `<script>` tag in a dedicated `tests/index.html` test runner. No Jest, no Webpack.

Unit and property tests run directly in the browser or in Node.js via `node --experimental-vm-modules` if a minimal CommonJS wrapper is used.

**Recommended test setup:** a `tests/` directory with `tests/index.html` loading fast-check and the test files. Run by opening `tests/index.html` in a browser, or with a lightweight runner like `vitest --run` after wrapping the pure functions in an ES module export.

---

### Test Categories

#### Property-Based Tests (fast-check)

Each property-based test runs a minimum of **100 iterations** with randomly generated inputs. Tag format in test comments: `Feature: todo-life-dashboard, Property {N}: {property_text}`.

| Test | Property | fast-check Arbitraries |
|---|---|---|
| Greeting message covers all hours | P1 | `fc.integer({ min: 0, max: 23 })` |
| Time format always HH:MM | P2 | `fc.date()` |
| Date format always correct | P3 | `fc.date()` |
| Timer display always MM:SS | P4 | `fc.integer({ min: 0, max: 1500 })` |
| Timer button state correct | P5 | `fc.record({ running: fc.boolean(), finished: fc.boolean() })` |
| Adding valid task grows list | P6 | `fc.string({ minLength: 1, maxLength: 500 }).filter(s => s.trim().length > 0)` |
| Whitespace task rejected | P7 | `fc.stringOf(fc.constantFrom(' ', '\t', '\n'))` |
| Task render has required elements | P8 | `fc.array(fc.record({ id: fc.uuid(), text: fc.string({ minLength:1 }), completed: fc.boolean() }), { minLength: 1 })` |
| Edit confirm trims | P9 | `fc.string({ minLength: 1 }).filter(s => s.trim().length > 0)` |
| Whitespace edit rejected | P10 | `fc.stringOf(fc.constantFrom(' ', '\t', '\n'))` |
| Toggle round-trip | P11 | `fc.record({ id: fc.uuid(), text: fc.string({ minLength:1 }), completed: fc.boolean() })` |
| Task delete removes exactly one | P12 | `fc.array(validTaskArb, { minLength: 1 })` with random index |
| Tasks localStorage round-trip | P13 | `fc.array(validTaskArb)` |
| URL validator consistent | P14 | `fc.string()` — check both valid and invalid patterns |
| Valid link addition | P15 | `fc.record({ label: nonEmptyStr(100), url: validUrlStr })` |
| Invalid link rejected | P16 | `fc.oneof(emptyLabelCases, invalidUrlCases)` |
| Link delete removes exactly one | P17 | `fc.array(validLinkArb, { minLength: 1 })` |
| Links localStorage round-trip | P18 | `fc.array(validLinkArb)` |

#### Unit / Example-Based Tests

| Test | Covers |
|---|---|
| `initGreeting` populates all three DOM nodes on load | Req 1.3 |
| Timer initialises at 25:00 | Req 2.1 |
| `startTimer` sets intervalId | Req 2.2 |
| `stopTimer` clears intervalId and retains remaining | Req 2.4 |
| `resetTimer` restores to 1500 and clears finished | Req 2.5 |
| `tickTimer` with remaining=1 transitions to finished state | Req 2.6 (edge case) |
| Empty tasks array shows empty-state message | Req 3.5 (edge case) |
| `startEdit` shows pre-filled input | Req 4.1 |
| `cancelEdit` discards change | Req 4.4 |
| Starting edit on task B cancels task A edit | Req 4.5 |
| `saveToStorage` failure shows error message | Req 6.4 |
| `loadFromStorage` with corrupt JSON returns `[]` | Req 6.3 (edge case) |
| Valid link button calls `window.open` with correct args | Req 7.2 |
| Disabled link button does not navigate | Req 7.3 |
| Empty links array shows empty-state message | Req 7.5 (edge case) |
| DOM contains link label/URL inputs and Add button | Req 8.1 |

#### Smoke / Manual Tests

The following requirements are verified through manual inspection and cannot be property-tested:

- Technology constraints (no CDN, no frameworks, no build step) — code review (Req 9.1–9.6)
- Load time under 2 seconds — Lighthouse / manual timing (Req 10.1)
- UI updates within 100ms of interaction — manual testing (Req 10.2)
- Visual panel separation — visual inspection (Req 10.3)
- Font size ≥ 14px — computed style check in DevTools (Req 10.4)
- Responsive layout 320px–1920px — browser resize / responsive design tool (Req 10.5)
