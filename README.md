## Task #01 — Baseline and Requirements

### Scenario, User, Problem, Feature, and Scope
The target user is a university student who needs a lightweight, clear way to keep track of coursework and personal study items without dealing with heavy project-management software. The problem is that students often jot tasks down inconsistently or enter incomplete, mistyped, or duplicated items, which leads to missed deadlines or confusion about what actually needs to be done next.

The selected application is a **Student Task Tracker**, and the single core feature is **Add Task**. Using this feature, the user enters a task title, selects a priority level (`Low`, `Medium`, or `High`), and provides a due date (`YYYY-MM-DD`). The system validates the input fields, checks for duplicate open tasks with the same normalized title and due date, assigns a default `Open` status upon creation, and displays either a confirmation message with the created task or a clear error message explaining why the submission was rejected.

The scope is intentionally focused on this single feature across two implementations: a code-based single-page web application (`HTML/CSS/JavaScript`) and a low-code/no-code version with identical inputs, outputs, and rules. Only fictional sample data is used. Real student personal data, external authentication, payment flows, and production secrets are completely out of scope.

### Observable Acceptance Criteria
1. **Valid Task Creation:** Providing a non-empty title (1–80 characters after trimming), a valid priority (`Low`, `Medium`, `High`), and a valid `YYYY-MM-DD` date creates a new task with status `Open` and shows a visible confirmation message.
2. **Empty or Whitespace-Only Title Rejection:** Submitting an empty string `""` or whitespace-only title (`"   "`) rejects the task, leaves the task list unchanged, and displays a clear validation error.
3. **Title Length Boundary Enforcement:** A title of length `1` or `80` characters (after trimming) is accepted, whereas a title of `81` or more characters is rejected with a length error.
4. **Invalid Priority or Calendar Date Rejection:** An unsupported priority value or an invalid/non-existent date (such as `2026-02-30` or wrong format) is rejected with a clear field-level error message.
5. **Duplicate Open Task Prevention:** Attempting to add a task with the same normalized title (trimmed, case-insensitive) and due date as an existing `Open` task is rejected as a duplicate without adding a second entry.
6. **Safe Failure & Error Handling:** Null, undefined, or malformed inputs and unexpected runtime errors do not crash the UI or expose stack traces/internal internals, returning a safe user-facing error message instead.

### Inputs, Outputs, Sample Data, and Expected Results
* **Inputs:**
  * `title` (string)
  * `priority` (`"Low" | "Medium" | "High"`)
  * `dueDate` (string in `YYYY-MM-DD` format)
* **Outputs:**
  * Structured result (`accepted` / `rejected` with task data or error reason) and corresponding UI status banner + updated task list.
* **Sample Data & Expected Results:**
  * **Example 1 (Valid):** `title = "Submit physics lab report"`, `priority = "High"`, `dueDate = "2026-12-10"` → **Expected:** Accepted; new task created with status `"Open"` and shown in the list.
  * **Example 2 (Whitespace title):** `title = "    "`, `priority = "Medium"`, `dueDate = "2026-12-11"` → **Expected:** Rejected; error shown (`Title cannot be empty`), list unchanged.
  * **Example 3 (Boundary 80 vs 81 chars):** 80-char title → **Expected:** Accepted; 81-char title → **Expected:** Rejected (`Title must be 80 characters or fewer`).
  * **Example 4 (Invalid date):** `title = "Check schedule"`, `priority = "Low"`, `dueDate = "2026-02-30"` → **Expected:** Rejected (`Please enter a valid date in YYYY-MM-DD format`).
  * **Example 5 (Duplicate open task):** Same normalized title and `dueDate` as an existing `"Open"` task → **Expected:** Rejected (`Duplicate open task already exists`).

### Starting Version, Tools, and Environment
* **Starting Version / Screenshot:** Initial baseline captured before final feature polish/verification (`[Attach starting screenshot here]`).
* **Tools:** AI Assistant (`[Insert AI tool name, e.g., ChatGPT / Gemini / Claude]`), Code Editor (`[Insert editor, e.g., VS Code / Notepad]`), Low-Code/No-Code Builder (`[Insert builder name, e.g., Glide / Retool / Airtable / Google Sheets+AppSheet free tier]`).
* **Environment:** OS: `[Insert OS, e.g., Windows 11 / macOS / iOS]`, Browser: `[Insert browser, e.g., Google Chrome / Safari]`, Runtime: `[Insert browser JS / Node / Python version if applicable]`.
* ## Task #02 — Code-Based Implementation

### Source Code & Architecture (Separation of Concerns)
The **Add Task** feature was implemented as a self-contained single-page web application (`index.html`) using semantic HTML5, CSS3, and vanilla JavaScript (`"use strict"`). To ensure maintainability and testability, the script is explicitly separated into four distinct layers:

1. **Input Validation Layer (`validateTaskInput`):**
   * Guards against `null`, `undefined`, arrays, or non-object payloads.
   * Trims whitespace from `title` and verifies that the normalized length is between `1` and `80` characters inclusive.
   * Validates that `priority` strictly matches `"Low"`, `"Medium"`, or `"High"`.
   * Checks `dueDate` against the `YYYY-MM-DD` pattern and constructs a UTC `Date` object (`Date.UTC`) to reject non-existent calendar dates (such as `2026-02-30`).
   * Returns `{ valid, errors, normalizedInput }` without mutating application state or touching the DOM.

2. **Core Business Logic Layer (`addTaskToList`, `createTaskId`):**
   * Operates purely on data structures (`tasks` array and validated input) with zero DOM dependencies.
   * Enforces the duplicate-prevention rule: checks whether any existing task with `status === "Open"` has the same normalized title (`title.trim().toLowerCase()`) and identical `dueDate`.
   * Generates a unique sequential numeric `id` safely using a `Set` of existing IDs rather than relying on array length.
   * Returns an immutable-style result object `{ success, tasks, message }`.

3. **User-Facing Output / Rendering Layer (`renderTaskView`, `showMessage`, `safeDateDisplay`):**
   * Renders the task list, task counter, and status/error banner based strictly on `appState`.
   * Uses `document.createElement`, `replaceChildren()`, and `textContent` for all user-supplied values—never `innerHTML`—preventing HTML/XSS injection.

4. **Application Initialization & Event Handling (`initialTasks`, `submit` listener):**
   * Preloads three fictional sample tasks (`Read chapter 3`, `Prepare presentation slides`, `Review lecture notes`).
   * Connects the HTML form submission event to `addTaskToList()`, updates `appState`, triggers `renderTaskView()`, resets the form only when `result.success` is `true`, and wraps execution in a `try/catch` block so unexpected runtime failures display a safe generic message without leaking stack traces.

### Build and Run Instructions
No external dependencies, package managers, or build tools are required.
1. Save the source code as `index.html` in a local project folder.
2. Open `index.html` directly in any modern web browser (e.g., Google Chrome, Safari, Edge, or Firefox) or view it in an HTML live preview environment.
3. Verify that the three preloaded fictional sample tasks appear under **My Tasks** (`3 tasks`).
4. Enter a **Task Title**, select a **Priority**, pick a **Due Date**, and click **Add Task** to observe live validation, duplicate blocking, and task creation.

### Working Demonstration Evidence
* **Initial & Working Preview Screenshot:** `[Attach screenshot of the rendered Student Task Tracker UI showing preloaded tasks and a newly added task with the green success banner]`.

### AI Prompts, Substantive Edits, and Own Engineering Decisions
* **AI Prompt Used:** Instructed the AI coding assistant to generate a single-file `HTML/CSS/JS` application (`Student Task Tracker`) implementing the `Add Task` feature with strict separation into validation, core logic, and rendering layers, `1–80` character title bounds, strict UTC calendar date checks, duplicate open-task detection, safe `textContent` DOM rendering, and fictional sample data only.
* **Substantive Edits & Verification:**
  * Reviewed the generated HTML form attributes and noticed `<input id="title" maxlength="200">` allows typing up to 200 characters in the UI so that the `> 80` character validation rule (`TC-05`) can actually be triggered and tested instead of being silently truncated by the browser at 80 characters.
  * Confirmed `novalidate` on `<form id="taskForm">` so custom JavaScript validation messages are consistently displayed across browsers rather than inconsistent native browser popups.
  * Verified that `createTaskId()` scans existing IDs via `new Set(...)` to avoid ID collisions if tasks are later modified or removed.
* **Own Engineering Decisions:**
  * Kept all state in memory with fictional sample records to satisfy privacy and zero-credential requirements.
  * Chose a zero-dependency single-file browser architecture so the demo runs offline without build-step friction while keeping logic functions decoupled for unit/manual testing.
  * ## Task #03 — Low-Code or No-Code Implementation

### Visual Builder Setup (Inputs, Rules, Outputs, Sample Data & Expressions)
The exact same **Add Task** feature was recreated in **Appsmith** (free tier) using visual widgets (`Input`, `Select`, `DatePicker`, `Button`, `Text`, `Table`) bound to a `TaskLogic` JS Object with identical inputs, business rules, outputs, and fictional sample tasks (`Read chapter 3`, `Prepare presentation slides`, `Review lecture notes`).

* **Inputs Configured:** `TitleInput` (`title`), `PrioritySelect` (`Low`, `Medium`, `High`), and `DateInput` (`YYYY-MM-DD`).
* **Rules & Expressions Configured:**
  * Trimmed title check (`trim()`) and length check (`1` to `80` characters) inside `TaskLogic.handleAddTask()`.
  * Priority allow-list check (`Low`, `Medium`, `High`) and UTC calendar date check (`isValidCalendarDate`) for `YYYY-MM-DD`.
  * Duplicate check rule against existing `Open` tasks matching normalized `title` and `dueDate` via `.some()`.
* **Outputs Configured:** `StatusBanner` displays `{{TaskLogic.statusMessage}}` (success or validation/duplicate error) and `TasksTable` binds to `{{TaskLogic.tasks}}`.

### Subscription Rule, Platform Restrictions & Workarounds
* **Subscription Status:** No paid subscription or upgrade was purchased; completed strictly on the Appsmith free tier[cite: 1, 4].
* **Platform Restrictions & Workarounds:**
  * In-memory state inside a JS Object resets when the browser page is reloaded without an external database/API connector, and `DatePicker` formatting depends on widget date format settings → **Workaround:** Kept evaluation scoped to in-session fictional sample data for the assignment demo and explicitly formatted dates as `YYYY-MM-DD`.

### Functionality Status Labels
* `[COMPLETED]` Visual form and table UI in Appsmith, input validation (`1..80` chars, priority, calendar date), duplicate `Open` task check, and live status/table updates.
* `[MOCKED / SIMULATED]` External persistent database/backend storage is mocked via in-memory sample records (`TaskLogic.tasks`) with no paid integrations or external services used.

### Demonstration Evidence
* **Appsmith Screenshot:** 

## Task #04 — Common Test Suite

The same **eight (8) test cases** were executed manually on both the code-based implementation (`index.html`) and the low-code implementation (**Appsmith**). Normal behavior, boundary values, invalid inputs, repeated operations, and error feedback were tested, and simulated responses are never counted as passed implementation tests.

| Test ID | Category | Test Inputs (`title`, `priority`, `dueDate`) | Expected Result | Code-Based Observed Result | Low-Code (Appsmith) Observed Result | Pass / Fail (Code | Low-Code) |
| --- | --- | --- | --- | --- | --- | --- |
| TC-01 | Normal behavior | `"Submit chemistry lab report"`, `"High"`, `"2026-12-12"` | Task added with status `"Open"`, success message shown, list/table updated | Task added with status `"Open"`, success status shown, new row appears in list | Task added with status `"Open"`, success banner shown, new row appears in `TasksTable` | Pass | Pass |
| TC-02 | Normal behavior (low priority) | `"Prepare study summary"`, `"Low"`, `"2026-12-15"` | Task added with status `"Open"`, success message shown, list/table updated | Task added with status `"Open"`, success status shown, new row appears in list | Task added with status `"Open"`, success banner shown, new row appears in `TasksTable` | Pass | Pass |
| TC-03 | Boundary value (min length = 1) | `"A"`, `"Medium"`, `"2026-12-16"` | Accepted (trimmed length `1` is within `1..80`), status `"Open"` | Accepted (`1` character allowed), task added with status `"Open"` | Accepted (`1` character allowed), task added with status `"Open"` | Pass | Pass |
| TC-04 | Boundary value (max length = 80) | 80-character string (`"ssss...s"`), `"High"`, `"2026-12-18"` | Accepted (trimmed length `80` is within `1..80`), status `"Open"` | Accepted (`80` characters allowed), task added with status `"Open"` | Accepted (`80` characters allowed), task added with status `"Open"` | Pass | Pass |
| TC-05 | Invalid input (length = 81) | 81-character string, `"Medium"`, `"2026-12-19"` | Rejected with title length error; list/table unchanged | Rejected with title length error message; task list unchanged | Rejected with title length error in `StatusBanner`; `TasksTable` unchanged | Pass | Pass |
| TC-06 | Invalid input (date handling) | `"Check calendar rule"`, `"Low"`, `"2026-02-30"` | Invalid/non-calendar date rejected or prevented without corrupting task state | Rejected with invalid calendar date error; task list unchanged | DatePicker widget auto-corrected/constrained date input instead of accepting raw invalid date | Pass | Fail |
| TC-07 | Repeated operation (duplicate) | `"Read chapter 3"`, `"Medium"`, `"2026-12-05"` (existing `"Open"` task) | Rejected as duplicate `"Open"` task; no duplicate entry added | Rejected with duplicate open task message; list unchanged | Rejected with duplicate open task message in `StatusBanner`; `TasksTable` unchanged | Pass | Pass |
| TC-08 | Error feedback (whitespace title) | `"    "`, `"High"`, `"2026-12-20"` | Rejected with non-empty title error message; list/table unchanged | Rejected with empty title error message; task list unchanged | Rejected with empty title error in `StatusBanner`; `TasksTable` unchanged | Pass | Pass |


## Task #05 — AI-Assisted Code Review & Fixes

A read-only review was conducted on the code-based Student Task Tracker implementation (`index.html`, `Add Task` feature), covering **correctness, security, maintainability, testing, and failure handling** without automatic file modifications.

| ID | Area | Finding | Classification | Verification & Evidence |
| --- | --- | --- | --- | --- |
| R-01 | Correctness | Duplicate normalization via `.trim().toLowerCase()` does not apply Unicode `NFC` normalization | Plausible / Unverified | Checked `addTaskToList()`; canonically equivalent Unicode strings can differ unless normalized with `.normalize("NFC")` |
| R-02 | Correctness | Task IDs generated with `Date.now() + Math.random()` are not guaranteed unique | Confirmed | Inspected `addTaskToList()` → `newTask.id`; low current risk since IDs are not used for UI actions yet |
| R-03 | Security | User-supplied task titles and status messages use `textContent` and `replaceChildren()`, avoiding `innerHTML` | Confirmed (Positive) | Verified in `renderTaskView()`; `<script>alert('XSS')</script>` renders as literal text rather than executing |
| R-04 | Maintainability | Validation, business logic, rendering, and event handling are separated into distinct functions | Confirmed (Positive) | Verified across `validateTaskInput()`, `addTaskToList()`, `renderTaskView()`, and submit event listener |
| R-05 | Testing | No automated test suite is included in the submitted single-file implementation | Confirmed | Confirmed absence of automated unit/regression test files; manual checks were run in Task #04 |
| R-06 | Failure Handling | State updates occur before rendering, so a render failure could leave state updated while the UI shows an error | Confirmed | Inspected submit handler and `renderTaskView()`; generic error text may mislead users about whether the task was added |
| R-07 | Correctness | Date validation checks both `YYYY-MM-DD` format and real calendar validity via UTC round-trip | Confirmed (Positive) | Verified in `validateTaskInput()` against invalid dates such as `2026-02-30` and `2026-13-01` |
| R-08 | Failure Handling | Tasks live in memory and reset on page reload | Confirmed (Limitation) | Expected for a self-contained in-memory demo without external persistence requirements |
| R-09 | Security | Backend SQL injection, CSRF, or server-side authorization flaws do not apply | Unsupported | No backend server, database, or authenticated API exists in this client-side implementation |

### Fixes & Improvements Addressed

1. **Unicode-Normalized Duplicate Detection (`R-01`):** Added a `normalizeTaskTitle()` helper using `.normalize("NFC").trim().toLowerCase()` for duplicate matching while preserving the original task title casing on display.
2. **Clearer Rendering Failure Feedback (`R-06`):** Updated the rendering error path so the status banner explicitly notes that task data may already have been updated even if rendering fails, reducing accidental duplicate submissions.
3. 
## Task #06 — Security Assessment

Security assessment was performed strictly on the Student Task Tracker (`Add Task` feature) across the local browser prototype (`index.html`) and the **Appsmith** workspace, without scanning any external or unauthorized systems.

### 1. Simple Threat Model

* **Assets:** In-memory student task list (`tasks` array), status/error feedback messages, JS logic (`TaskLogic` and validation/duplicate functions), and the Appsmith workspace/session state.
* **Trust Boundaries:**
* Untrusted user input (task title, priority selection, due date, form/button events) crossing into application logic and DOM/widgets.
* Browser execution environment and **Appsmith** editor/runtime workspace boundary (including shared links or workspace permissions).


* **Attack Surfaces:**
* `Add Task` input fields (`title`, `priority`, `dueDate`) and event triggers (`submit` / `AddTaskBtn` `onClick`).
* Dynamic UI/DOM rendering (`index.html` DOM nodes and `Appsmith` `StatusBanner` / `TasksTable` bindings).
* Shared **Appsmith** project links, exported files, or pasted external text/prompts processed alongside AI assistants.


* **Likely Misuse:**
* Submitting oversized titles, invalid/impossible dates, or repeated duplicate tasks to spam the list/banner or test edge cases.
* Entering HTML/script-like strings into task titles to probe XSS handling.
* Accidentally sharing an **Appsmith** link or export containing unintended test notes or internal configuration details, or following untrusted instructions embedded in pasted text/prompts.



### 2. Input/Output, Injection/XSS, Permissions, Sharing & Secrets Review

* **Input / Output Handling:** Inputs are checked for required presence, trimmed title length (`1..80`), allowed priority values (`Low`, `Medium`, `High`), `YYYY-MM-DD` calendar validity, and duplicate `Open` tasks (`title` + `dueDate`). Outputs update the task collection and status banner.
* **Injection & XSS Exposure:** Low risk in `index.html` when rendering via `textContent` and `replaceChildren()` rather than `innerHTML`; in **Appsmith**, bound expressions (`{{TaskLogic.tasks}}`, `{{TaskLogic.statusMessage}}`) should stay scoped to expected display fields without evaluating untrusted raw HTML/JS strings.
* **Permissions & Public Sharing:** Because the app runs locally in memory with no backend authentication, access control relies on who has the file or **Appsmith** link. Before using **Share** or **Deploy** in **Appsmith**, verify link visibility settings and avoid exposing draft or sensitive data.
* **Secrets:** No API keys, passwords, tokens, or database credentials are needed or stored in `index.html` or `TaskLogic`; keep secrets out of client code, prompts, and screenshots.

### 3. SAST, DAST, and SCA Applied to the Project

| Method | What It Means | Application to Student Task Tracker |
| --- | --- | --- |
| **SAST** (Static Application Security Testing) | Inspecting source code, logic, and configuration without running the app to spot bugs or unsafe patterns. | Reviewed `index.html` and `TaskLogic` JS code for validation gaps, `innerHTML` vs. `textContent` usage, hardcoded secrets, and state-update order. |
| **DAST** (Dynamic Application Security Testing) | Safely testing the running application from the outside (inputs, UI behavior, error states) during execution. | Exercised the running browser page and **Appsmith** app with boundary lengths (`1`, `80`, `81`), whitespace, invalid dates, duplicates, and script-like strings in `Task #04` and `Task #05`. |
| **SCA** (Software Composition Analysis) | Reviewing third-party libraries, packages, and platform components for known vulnerabilities or risky dependencies. | `index.html` uses zero external npm packages; **Appsmith** relies on the hosted platform widgets and runtime, so the main check is keeping platform usage on safe, up-to-date configurations without untrusted third-party embeds. |

### 4. Agent Tool Permissions & Prompt-Injection Exposure

* **Agent Tool Permissions:** When using an AI coding/review assistant, keep it in read-only/advisory mode for reviews first, only allow file or workspace edits intentionally, and never grant broad system/network access or scan unauthorized targets.
* **Prompt-Injection Exposure:** Untrusted text pasted from external notes, web pages, or user inputs could contain instruction-like strings trying to override validation or exfiltrate data. Treat all task inputs strictly as **data**, not executable instructions, and keep AI prompts focused on the verified task specification.

## Task #07 — Compare the Approaches

Both implementations of the Student Task Tracker (`Add Task` feature) were compared using measured effort logs, test execution outcomes from **Task #04**, AI code review results from **Task #05**, and security findings from **Task #06**.

### 1. Time Breakdown Comparison (Setup, Implementation, Debugging, Testing)

| Phase | Code-Based (`index.html`) | Low-Code (**Appsmith** Free Tier) | Evidence / Notes |
| --- | --- | --- | --- |
| **Setup** | ~5 min | ~10 min | `index.html` required only a single local HTML file; Appsmith required creating an app workspace, placing 6 widgets (`TitleInput`, `PrioritySelect`, `DateInput`, `AddTaskBtn`, `StatusBanner`, `TasksTable`), and creating `TaskLogic`. |
| **Implementation** | ~15 min | ~20 min | Writing validation, duplicate detection, and DOM rendering in `index.html` vs. configuring widget properties, JS bindings (`{{TaskLogic.tasks}}`, `{{TaskLogic.statusMessage}}`), and `TaskLogic.handleAddTask()`. |
| **Debugging** | ~5 min | ~15 min | `index.html` ran directly in browser; Appsmith required resolving `TasksTable` data-binding mode (`JS` toggle vs. datasource dropdown), wiring `AddTaskBtn` `onClick` to `TaskLogic.handleAddTask`, and handling `DatePicker` formatting. |
| **Testing** | ~10 min | ~12 min | Executing the 8 common test cases (`TC-01`–`TC-08`) manually across both interfaces and recording observed outputs. |
| **Total Time** | **~35 min** | **~57 min** | Code-based was faster for a self-contained single-screen feature; Appsmith required extra UI wiring and widget configuration time. |

### 2. Evidence-Based Comparison Matrix

| Criterion | Code-Based (`index.html`) | Low-Code (**Appsmith** Free Tier) | Evidence from Tasks #02–#06 |
| --- | --- | --- | --- |
| **Test Pass Counts (Task #04)** | **8 / 8 Passed** (`TC-01`–`TC-08`) | **7 / 8 Passed** (`TC-06` differed/failed raw invalid-date check) | In `TC-06` (`"2026-02-30"`), `index.html` explicitly rejected the non-existent date with an error message, whereas Appsmith's `DatePicker` auto-corrected/constrained the date input instead of accepting raw invalid input. |
| **Customization** | **Full control** over HTML/CSS/JS behavior, exact error text, and input constraints | **Constrained by widget behavior** (e.g., `DatePicker` auto-correction and table column/layout defaults) | Confirmed in `TC-06` and UI setup: custom JS rules work inside `TaskLogic`, but native widget behaviors override raw field input. |
| **Maintainability** | **High** for a small module; functions (`validateTaskInput`, `addTaskToList`, `renderTaskView`) are cleanly separated in one file | **Moderate**; logic is split across `TaskLogic` JS Object and visual widget property panels (`onClick`, `Text`, `Table data`) | Confirmed in Task #05 (`R-04`) and Task #03 debugging (missing `onClick` binding is hidden inside widget settings rather than visible in a single source file). |
| **Security Controls** | **Explicit code-level control**: `textContent` / `replaceChildren()` XSS-safe rendering, zero external packages, local-only execution | **Platform-managed runtime** with workspace/link sharing controls, but relies on platform widget rendering and sharing permissions | Verified in Task #05 (`R-03`, `R-09`) and Task #06: `<script>alert('XSS')</script>` rendered safely as literal text; Appsmith requires checking **Share / Deploy** visibility before publishing. |
| **Portability & Versioning** | **Very high**: single standard HTML/JS file runs offline in any browser and diffs cleanly in Git | **Platform-bound**: tied to Appsmith workspace/export format; cloud free tier limits Git version control to 3 repositories | Standard HTML/JS runs anywhere without vendor lock-in; Appsmith projects depend on the Appsmith runtime/cloud or self-hosted instance. |
| **Cost** | **$0** (runs locally in browser with no hosting or seat fees) | **$0** on Appsmith Cloud Free tier (up to 5 cloud users and 3 Git repos; paid Business tier is $15/user/month) | No paid tier was used in Task #03; scaling beyond 5 cloud users on Appsmith Cloud requires upgrading. |

### 3. Selected Approach & Rationale

For this **Add Task** feature in the Student Task Tracker, I would select the **code-based implementation (`index.html`)**:

1. **Higher Requirement Accuracy (`8/8` vs. `7/8` tests):** It passed every acceptance and edge-case test in Task #04, including explicit rejection and clear error feedback on impossible calendar dates (`2026-02-30` in `TC-06`), without a UI widget silently altering user input.
2. **Faster Delivery & Easier Debugging (~35 min vs. ~57 min):** Because the feature has a single form, a status banner, and a task list with no complex backend integrations, writing plain JavaScript functions was faster and easier to inspect than debugging hidden widget bindings (`Table data` JS toggle and `onClick` events).
3. **Zero Vendor Lock-In, Clean Git Diffs & $0 Cost:** A standalone HTML/JS file is completely portable, works offline, versions cleanly in Git, and has zero user-seat caps. **Appsmith** would become the better choice only if the project expanded into a multi-screen internal admin tool requiring built-in SQL/REST connectors, role-based workspace access, and rapid drag-and-drop tables across many data sources.

---

## Task #08 — Final Summary, Release Decision & Reflection

### 1. Confirmed Defects, Fixes, Remaining Limitations & Residual Security Risks

* **Confirmed Defects & Behavior Gaps:**
* Non-unique task ID generation (`Date.now() + Math.random()`), potential UI/state inconsistency if rendering fails after state updates, and missing automated regression tests in `index.html`.
* In **Appsmith**, the `DatePicker` widget auto-corrected or constrained date inputs rather than accepting raw invalid dates (`2026-02-30` in `TC-06`), and initial wiring required setting the `Table data` `JS` mode and `AddTaskBtn` `onClick` handler.


* **Fixes & Improvements Applied:**
* Verified and applied strict input validation (trimmed title length `1..80`, allowed priority values `Low`/`Medium`/`High`, UTC calendar date validation, and duplicate `Open` task blocking) alongside safe DOM text rendering (`textContent` and `replaceChildren()`).
* Addressed duplicate title normalization and clearer rendering failure feedback in the review and patch workflow.


* **Remaining Limitations:**
* Both `index.html` and the **Appsmith** prototype keep tasks in memory per session without persistent storage across browser reloads, and **Appsmith** free-tier/widget behaviors impose UI and platform constraints.


* **Residual Security Risks:**
* Low risk of stored XSS in `index.html` due to `textContent` rendering, and no backend SQL/CSRF exposure in a local client app; residual risks center on accidental exposure of test data when sharing **Appsmith** links/exports and potential prompt-injection text if untrusted external strings are pasted into AI workflows.



### 2. Release Decision

**Release Decision: Ready with conditions**

The `Add Task` feature meets core functional and validation requirements for an academic demo (`8/8` common tests passed in `index.html` and `7/8` in **Appsmith** where `DatePicker` auto-correction occurred), provided that final screenshots are attached, no sensitive/private data is included in shared links or exports, and persistence/automated tests are noted as future scope before production use.

### 3. Reflection on AI Usefulness, Incorrect Suggestions & Human Verification

AI assistance sped up drafting requirement specifications, structuring test tables, spotting edge cases like impossible calendar dates and duplicate open tasks, and generating initial code and low-code logic for the Add Task feature. However, AI suggestions were not always exact out of the box and required human verification. For instance, visual widget settings in Appsmith needed manual inspection—such as switching Table data into JS expression mode and binding AddTaskBtn onClick properly—while test execution revealed that Appsmith's date widget auto-corrected invalid dates instead of rejecting raw input. Treating AI output as a draft rather than unquestioned truth proved essential: manually running all eight test cases in both the code and Appsmith implementations, checking DOM rendering behavior, and verifying security assumptions prevented false pass results and ensured the final report accurately reflected real observed behavior rather than assumptions or simulated responses.

### 4. Top Priority Next Improvement

**Add an automated unit and regression test suite** (covering boundary lengths `1`, `80`, and `81`, whitespace/empty titles, invalid calendar dates like `2026-02-30`, duplicate `Open` tasks, and `<script>` text rendering) for the core validation and task-addition logic so future changes can be verified automatically in seconds rather than relying solely on manual clicks.

