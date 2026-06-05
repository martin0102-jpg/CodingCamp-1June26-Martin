# Requirements Document

## Introduction

The **To Do List Life Dashboard** is a lightweight, client-side web application that serves as a personal productivity hub. It combines a real-time greeting, a Pomodoro-style focus timer, a persistent to-do list, and a quick-access links panel — all in a single HTML page with no backend or external dependencies.

The application is built with plain HTML, CSS, and Vanilla JavaScript. All user data (tasks and quick links) is persisted using the browser's Local Storage API. It can be opened as a standalone web page or packaged as a browser extension.

---

## Glossary

- **Dashboard**: The single-page web application described in this document.
- **Greeting_Panel**: The UI section that displays the current time, date, and a time-based greeting message.
- **Focus_Timer**: The UI section that provides a 25-minute countdown timer.
- **Todo_List**: The UI section that manages the collection of user tasks.
- **Task**: A single to-do item composed of a text description and a completion status.
- **Quick_Links**: The UI section that displays user-defined shortcut buttons to external URLs.
- **Link**: A saved entry consisting of a label and a URL.
- **Local_Storage**: The browser's built-in `localStorage` API used for client-side data persistence.
- **Modern_Browser**: Chrome, Firefox, Edge, or Safari in a current or recent version.

---

## Requirements

### Requirement 1: Greeting Panel

**User Story:** As a user, I want to see the current time, date, and a personalised greeting when I open the Dashboard, so that I immediately have useful context about the moment.

#### Acceptance Criteria

1. THE Greeting_Panel SHALL display the current time in HH:MM format, updated at the start of each new minute (when seconds roll over to 00).
2. THE Greeting_Panel SHALL display the current date in the format "Weekday, DD Month YYYY" (e.g., Monday, 26 June 2025).
3. WHEN the Dashboard loads, THE Greeting_Panel SHALL immediately display the correct time, date, and greeting based on the current local time without waiting for the first minute boundary.
4. IF the local time is between 05:00 and 11:59, THEN THE Greeting_Panel SHALL display the message "Good Morning".
5. IF the local time is between 12:00 and 17:59, THEN THE Greeting_Panel SHALL display the message "Good Afternoon".
6. IF the local time is between 18:00 and 21:59, THEN THE Greeting_Panel SHALL display the message "Good Evening".
7. IF the local time is between 22:00 and 23:59 or between 00:00 and 04:59, THEN THE Greeting_Panel SHALL display the message "Good Night".

---

### Requirement 2: Focus Timer

**User Story:** As a user, I want a 25-minute countdown timer with start, stop, and reset controls, so that I can use the Pomodoro technique to manage my focus sessions.

#### Acceptance Criteria

1. THE Focus_Timer SHALL initialise with a countdown value of 25 minutes and 00 seconds (25:00).
2. WHEN the user activates the Start button, THE Focus_Timer SHALL begin counting down one second at a time.
3. WHILE the Focus_Timer is running, THE Focus_Timer SHALL update the displayed time every second.
4. WHEN the user activates the Stop button, THE Focus_Timer SHALL pause the countdown and retain the remaining time.
5. WHEN the user activates the Reset button, THE Focus_Timer SHALL stop the countdown and restore the displayed time to 25:00.
6. WHEN the countdown reaches 00:00, THE Focus_Timer SHALL stop automatically and display a session-ended indicator that becomes visible and remains visible until the timer is reset.
7. WHILE the Focus_Timer is running, THE Focus_Timer SHALL disable the Start button and enable the Stop and Reset buttons.
8. WHILE the Focus_Timer is stopped or paused, THE Focus_Timer SHALL enable the Start button and disable the Stop button.
9. WHEN the countdown reaches 00:00, THE Focus_Timer SHALL enable the Start button, disable the Stop button, and enable the Reset button.

---

### Requirement 3: To-Do List — Add and Display Tasks

**User Story:** As a user, I want to add new tasks to my to-do list and see them displayed, so that I can track what I need to accomplish.

#### Acceptance Criteria

1. THE Todo_List SHALL provide a text input field and an Add button for entering new tasks.
2. WHEN the user submits a non-empty task description (up to 500 characters) via the Add button or the Enter key, THE Todo_List SHALL append the new Task to the list and clear the input field.
3. IF the user attempts to submit an empty or whitespace-only task description, THEN THE Todo_List SHALL not add the Task and SHALL retain focus on the input field.
4. THE Todo_List SHALL display each Task with its description text, a completion toggle control, an edit control, and a delete control.
5. IF no Tasks exist in the list, THEN THE Todo_List SHALL display an empty-state message indicating there are no tasks.

---

### Requirement 4: To-Do List — Edit Tasks

**User Story:** As a user, I want to edit an existing task's text, so that I can correct mistakes or refine what I wrote.

#### Acceptance Criteria

1. WHEN the user activates the edit control for a Task, THE Todo_List SHALL replace the Task's display text with an editable input field pre-filled with the current description.
2. WHEN the user confirms the edit (via a save button or the Enter key), THE Todo_List SHALL trim whitespace from the input, update the Task description to the trimmed non-empty text (up to 500 characters), and return to the display view.
3. IF the user confirms an edit with empty or whitespace-only text, THEN THE Todo_List SHALL not save the change and SHALL retain the original Task description.
4. WHEN the user cancels an edit (via an Escape key or cancel button), THE Todo_List SHALL discard the change and return to the display view without modifying the Task.
5. WHEN the user activates the edit control for a second Task while a first Task is already in edit mode, THE Todo_List SHALL implicitly cancel the first edit (discarding unsaved changes) and open the edit input for the second Task.

---

### Requirement 5: To-Do List — Complete and Delete Tasks

**User Story:** As a user, I want to mark tasks as done and remove tasks I no longer need, so that I can keep my list current and meaningful.

#### Acceptance Criteria

1. WHEN the user activates the completion toggle for a Task, THE Todo_List SHALL mark the Task as completed and apply strikethrough styling to the Task's description text.
2. WHEN the user activates the completion toggle for an already-completed Task, THE Todo_List SHALL mark the Task as incomplete and remove the strikethrough styling from the Task's description text.
3. WHEN the user activates the delete control for a Task, THE Todo_List SHALL immediately and permanently remove the Task from the list so it is no longer rendered.

---

### Requirement 6: To-Do List — Data Persistence

**User Story:** As a user, I want my tasks to be saved automatically, so that they are still present when I reopen the Dashboard.

#### Acceptance Criteria

1. WHEN a Task is added, or when a Task edit is confirmed, or when a Task's completion status changes, or when a Task is deleted, THE Todo_List SHALL write the full current task collection (including each Task's description and completion status) to Local_Storage.
2. WHEN the Dashboard loads, THE Todo_List SHALL read the task collection from Local_Storage and render all previously saved Tasks in their saved order with their saved completion states.
3. IF no task data exists in Local_Storage, or if the stored data is corrupt or malformed, THEN THE Todo_List SHALL render an empty list with no errors.
4. IF a Local_Storage write operation fails, THEN THE Todo_List SHALL display a non-blocking error message informing the user that the save failed.

---

### Requirement 7: Quick Links — Display and Open

**User Story:** As a user, I want to see my saved website shortcuts as clickable buttons, so that I can navigate to my favourite sites quickly.

#### Acceptance Criteria

1. THE Quick_Links SHALL display each saved Link as a labelled button showing the Link's saved name, truncated with an ellipsis if it exceeds 50 characters.
2. WHEN the user activates a Link button for a valid URL, THE Quick_Links SHALL open the associated URL in a new browser tab.
3. IF the stored URL for a Link is malformed or invalid, THEN THE Quick_Links SHALL render the Link button in a visually disabled state and SHALL NOT navigate on activation.
4. WHEN the Dashboard loads, THE Quick_Links SHALL read the link collection from Local_Storage and render all previously saved Links.
5. IF no link data exists in Local_Storage, THEN THE Quick_Links SHALL render an empty state with no errors.

---

### Requirement 8: Quick Links — Add and Delete

**User Story:** As a user, I want to add new quick-link shortcuts and remove ones I no longer need, so that my links panel stays relevant.

#### Acceptance Criteria

1. THE Quick_Links SHALL provide input fields for a link label and a URL, and an Add button.
2. WHEN the user submits a non-empty, non-whitespace label (up to 100 characters) and a non-empty, non-whitespace URL (up to 2000 characters) that contains at least one dot and no spaces, THE Quick_Links SHALL add the new Link to the collection and render a new button.
3. IF the user attempts to submit with an empty or whitespace-only label, or an empty or whitespace-only URL, or a URL that does not pass basic structural validation, THEN THE Quick_Links SHALL not add the Link and SHALL display an inline error message identifying which field is invalid.
4. WHEN the user activates the delete control for a Link, THE Quick_Links SHALL permanently remove the Link from the collection and from Local_Storage.
5. WHEN a Link is added or deleted, THE Quick_Links SHALL write the full current link collection to Local_Storage.

---

### Requirement 9: Technology Constraints

**User Story:** As a developer, I want the Dashboard to be built with plain web technologies and no build step, so that it can be opened directly in any Modern_Browser without installation.

#### Acceptance Criteria

1. THE Dashboard SHALL be implemented using only HTML, CSS, and Vanilla JavaScript with no external frameworks, libraries, or CDN-hosted dependencies.
2. THE Dashboard SHALL use exactly one CSS file (inside a `css/` folder) and that file shall contain all styles for the application.
3. THE Dashboard SHALL use exactly one JavaScript file (inside a `js/` folder) and that file shall contain all application logic.
4. IF the Dashboard is opened in Chrome, Firefox, Edge, or Safari without a backend server, THEN all features SHALL load, render, and respond to user interaction correctly.
5. THE Dashboard SHALL require no build tools, package managers, or server-side setup to run.
6. THE Dashboard SHALL make no external network requests at runtime; all assets and logic SHALL be self-contained within the project files.

---

### Requirement 10: Performance and Visual Design

**User Story:** As a user, I want the Dashboard to load quickly and look clean and readable, so that using it every day is pleasant and effortless.

#### Acceptance Criteria

1. THE Dashboard SHALL render and become interactive (all controls responding to user input) within 2 seconds when opened from a local file on a machine with at least a dual-core processor and 4 GB RAM.
2. WHEN the user interacts with any control (button, input, toggle), THE Dashboard SHALL produce a visible UI state update within 100 milliseconds.
3. THE Dashboard SHALL visually distinguish the four main panels (Greeting_Panel, Focus_Timer, Todo_List, Quick_Links) through observable layout separation such as distinct sections, borders, or background contrast.
4. THE Dashboard SHALL use a legible font size of at least 14px for body text and task descriptions.
5. THE Dashboard SHALL remain usable at viewport widths between 320px and 1920px, such that no content is clipped, no controls overlap, and all interactive elements remain reachable without horizontal scrolling.
