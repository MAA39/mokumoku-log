# Mokumoku Log Extension Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a popup-only Chrome extension named "もくもくログ" for CRUD management of mokumoku study session logs.

**Architecture:** The extension is static HTML/CSS/JavaScript with jQuery and no build step. `popup.js` owns storage access, validation, CRUD operations, summary aggregation, and rendering. Data is stored in `chrome.storage.local` under `mokumokuLogs` as an array of JSON-serializable objects.

**Tech Stack:** Chrome Extension Manifest V3, HTML, CSS, JavaScript, jQuery, `chrome.storage.local`.

---

## File Structure

- Create: `mokumoku-log-extension/manifest.json`
  - Declares Manifest V3 extension metadata, popup entrypoint, icons, and `storage` permission.
- Create: `mokumoku-log-extension/popup.html`
  - Defines the popup UI: summary cards, form, message area, and log list.
- Create: `mokumoku-log-extension/popup.css`
  - Styles the compact extension popup with stable dimensions and readable log cards.
- Create: `mokumoku-log-extension/popup.js`
  - Implements jQuery event handling, storage adapter, validation, time calculations, CRUD, aggregation, and rendering.
- Create: `mokumoku-log-extension/vendor/jquery-3.7.1.min.js`
  - Provides local jQuery for the extension. Download from the official jQuery CDN before loading the extension.
- Create: `mokumoku-log-extension/icons/icon16.png`
- Create: `mokumoku-log-extension/icons/icon48.png`
- Create: `mokumoku-log-extension/icons/icon128.png`
  - Minimal generated icons for local development.

---

### Task 1: Create Extension Skeleton

**Files:**
- Create: `mokumoku-log-extension/manifest.json`
- Create: `mokumoku-log-extension/popup.html`
- Create: `mokumoku-log-extension/popup.css`
- Create: `mokumoku-log-extension/popup.js`
- Create directory: `mokumoku-log-extension/vendor`
- Create directory: `mokumoku-log-extension/icons`

- [ ] **Step 1: Create directories**

Run:

```bash
mkdir -p mokumoku-log-extension/vendor mokumoku-log-extension/icons
```

Expected: directories exist.

- [ ] **Step 2: Add `manifest.json`**

Create `mokumoku-log-extension/manifest.json`:

```json
{
  "manifest_version": 3,
  "name": "もくもくログ",
  "description": "もくもく勉強会の参加回数と学習時間を記録する小さなログアプリです。",
  "version": "0.1.0",
  "permissions": ["storage"],
  "action": {
    "default_title": "もくもくログ",
    "default_popup": "popup.html",
    "default_icon": {
      "16": "icons/icon16.png",
      "48": "icons/icon48.png",
      "128": "icons/icon128.png"
    }
  },
  "icons": {
    "16": "icons/icon16.png",
    "48": "icons/icon48.png",
    "128": "icons/icon128.png"
  }
}
```

- [ ] **Step 3: Add initial popup markup**

Create `mokumoku-log-extension/popup.html`:

```html
<!doctype html>
<html lang="ja">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>もくもくログ</title>
    <link rel="stylesheet" href="popup.css">
  </head>
  <body>
    <main class="app-shell">
      <header class="app-header">
        <div>
          <p class="eyebrow">Mokumoku Study</p>
          <h1>もくもくログ</h1>
        </div>
      </header>

      <section class="summary-grid" aria-label="集計">
        <div class="summary-card">
          <span class="summary-label">参加</span>
          <strong id="totalCount">0回</strong>
        </div>
        <div class="summary-card">
          <span class="summary-label">合計</span>
          <strong id="totalTime">0時間00分</strong>
        </div>
        <div class="summary-card">
          <span class="summary-label">今月</span>
          <strong id="monthlyCount">0回</strong>
        </div>
      </section>

      <form id="logForm" class="log-form">
        <input type="hidden" id="editingId">

        <label>
          日付
          <input type="date" id="dateInput" required>
        </label>

        <div class="time-row">
          <label>
            開始
            <input type="time" id="startInput" required>
          </label>
          <label>
            終了
            <input type="time" id="endInput" required>
          </label>
        </div>

        <label>
          勉強内容
          <input type="text" id="topicInput" placeholder="JavaScript / 課題制作など" required>
        </label>

        <label>
          メモ
          <textarea id="memoInput" rows="3" placeholder="今日やったことを短くメモ"></textarea>
        </label>

        <div class="form-actions">
          <button type="submit" id="submitButton">記録する</button>
          <button type="button" id="cancelEditButton" class="secondary-button" hidden>キャンセル</button>
        </div>
        <p id="message" class="message" role="status"></p>
      </form>

      <section class="log-section">
        <div class="section-heading">
          <h2>参加履歴</h2>
          <button type="button" id="clearAllButton" class="text-button">全削除</button>
        </div>
        <div id="logList" class="log-list"></div>
      </section>
    </main>

    <script src="vendor/jquery-3.7.1.min.js"></script>
    <script src="popup.js"></script>
  </body>
</html>
```

- [ ] **Step 4: Add placeholder CSS**

Create `mokumoku-log-extension/popup.css`:

```css
* {
  box-sizing: border-box;
}

body {
  width: 380px;
  min-height: 560px;
  margin: 0;
  background: #f6f2ea;
  color: #202124;
  font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
}

.app-shell {
  padding: 16px;
}
```

- [ ] **Step 5: Add placeholder JavaScript**

Create `mokumoku-log-extension/popup.js`:

```js
$(function () {
  $("#message").text("もくもくログを準備中です。");
});
```

- [ ] **Step 6: Download jQuery**

Run:

```bash
curl -L https://code.jquery.com/jquery-3.7.1.min.js -o mokumoku-log-extension/vendor/jquery-3.7.1.min.js
```

Expected: `mokumoku-log-extension/vendor/jquery-3.7.1.min.js` exists and starts with jQuery license text.

---

### Task 2: Implement Storage And Data Utilities

**Files:**
- Modify: `mokumoku-log-extension/popup.js`

- [ ] **Step 1: Replace placeholder JavaScript with storage and utility functions**

Replace `mokumoku-log-extension/popup.js`:

```js
const STORAGE_KEY = "mokumokuLogs";

let logs = [];

function getTodayString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const date = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${date}`;
}

function createId() {
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function calculateMinutes(startTime, endTime) {
  const [startHour, startMinute] = startTime.split(":").map(Number);
  const [endHour, endMinute] = endTime.split(":").map(Number);
  const startTotal = startHour * 60 + startMinute;
  const endTotal = endHour * 60 + endMinute;
  return endTotal - startTotal;
}

function formatMinutes(minutes) {
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  return `${hours}時間${String(remainingMinutes).padStart(2, "0")}分`;
}

function sortLogs(items) {
  return [...items].sort((a, b) => {
    const aKey = `${a.date}T${a.startTime}`;
    const bKey = `${b.date}T${b.startTime}`;
    return bKey.localeCompare(aKey);
  });
}

async function loadLogs() {
  const result = await chrome.storage.local.get([STORAGE_KEY]);
  logs = Array.isArray(result[STORAGE_KEY]) ? result[STORAGE_KEY] : [];
}

async function saveLogs() {
  await chrome.storage.local.set({ [STORAGE_KEY]: logs });
}

function showMessage(text, type) {
  $("#message")
    .text(text)
    .removeClass("is-error is-success")
    .addClass(type === "error" ? "is-error" : "is-success");
}

function clearMessage() {
  $("#message").text("").removeClass("is-error is-success");
}

$(async function () {
  $("#dateInput").val(getTodayString());
  await loadLogs();
  render();
});
```

- [ ] **Step 2: Syntax check**

Run:

```bash
node --check mokumoku-log-extension/popup.js
```

Expected: no syntax errors.

---

### Task 3: Implement Rendering And Aggregation

**Files:**
- Modify: `mokumoku-log-extension/popup.js`
- Modify: `mokumoku-log-extension/popup.css`

- [ ] **Step 1: Add render functions to `popup.js`**

Append before the final `$(async function () { ... })` block:

```js
function getMonthlyCount(items) {
  const currentMonth = getTodayString().slice(0, 7);
  return items.filter((log) => log.date.startsWith(currentMonth)).length;
}

function renderSummary() {
  const totalMinutes = logs.reduce((sum, log) => sum + log.minutes, 0);
  $("#totalCount").text(`${logs.length}回`);
  $("#totalTime").text(formatMinutes(totalMinutes));
  $("#monthlyCount").text(`${getMonthlyCount(logs)}回`);
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function renderLogs() {
  const sortedLogs = sortLogs(logs);
  const $list = $("#logList");
  $list.empty();

  if (sortedLogs.length === 0) {
    $list.html('<p class="empty-state">まだ記録がありません。</p>');
    return;
  }

  sortedLogs.forEach((log) => {
    const memoHtml = log.memo
      ? `<p class="log-memo">${escapeHtml(log.memo)}</p>`
      : "";

    $list.append(`
      <article class="log-item" data-id="${escapeHtml(log.id)}">
        <div class="log-main">
          <div>
            <p class="log-date">${escapeHtml(log.date)} ${escapeHtml(log.startTime)}-${escapeHtml(log.endTime)}</p>
            <h3>${escapeHtml(log.topic)}</h3>
            ${memoHtml}
          </div>
          <strong class="log-minutes">${formatMinutes(log.minutes)}</strong>
        </div>
        <div class="log-actions">
          <button type="button" class="edit-button" data-id="${escapeHtml(log.id)}">編集</button>
          <button type="button" class="delete-button" data-id="${escapeHtml(log.id)}">削除</button>
        </div>
      </article>
    `);
  });
}

function render() {
  renderSummary();
  renderLogs();
}
```

- [ ] **Step 2: Replace CSS with complete popup styles**

Replace `mokumoku-log-extension/popup.css`:

```css
* {
  box-sizing: border-box;
}

body {
  width: 380px;
  min-height: 560px;
  margin: 0;
  background: #f6f2ea;
  color: #202124;
  font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
}

button,
input,
textarea {
  font: inherit;
}

.app-shell {
  padding: 16px;
}

.app-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 14px;
}

.eyebrow {
  margin: 0 0 2px;
  color: #7a5f2a;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0;
  text-transform: uppercase;
}

h1,
h2,
h3,
p {
  margin: 0;
}

h1 {
  font-size: 22px;
}

.summary-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  margin-bottom: 14px;
}

.summary-card {
  min-height: 68px;
  padding: 10px;
  border: 1px solid #e0d7c8;
  border-radius: 8px;
  background: #fffaf2;
}

.summary-label {
  display: block;
  margin-bottom: 6px;
  color: #6b6257;
  font-size: 12px;
}

.summary-card strong {
  display: block;
  font-size: 17px;
  line-height: 1.2;
}

.log-form {
  display: grid;
  gap: 10px;
  margin-bottom: 16px;
  padding: 12px;
  border: 1px solid #e0d7c8;
  border-radius: 8px;
  background: #ffffff;
}

label {
  display: grid;
  gap: 5px;
  color: #4c443a;
  font-size: 12px;
  font-weight: 700;
}

input,
textarea {
  width: 100%;
  border: 1px solid #cfc7ba;
  border-radius: 6px;
  padding: 8px;
  background: #fffdf9;
  color: #202124;
  font-size: 14px;
}

textarea {
  resize: vertical;
}

.time-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}

.form-actions {
  display: flex;
  gap: 8px;
}

button {
  min-height: 36px;
  border: 0;
  border-radius: 6px;
  padding: 8px 12px;
  cursor: pointer;
  font-weight: 700;
}

#submitButton {
  flex: 1;
  background: #1f7a5a;
  color: #ffffff;
}

.secondary-button {
  background: #e9e2d8;
  color: #302a22;
}

.text-button {
  min-height: auto;
  padding: 4px 0;
  background: transparent;
  color: #9a3f32;
  font-size: 12px;
}

.message {
  min-height: 18px;
  font-size: 12px;
}

.message.is-error {
  color: #b42318;
}

.message.is-success {
  color: #1f7a5a;
}

.section-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
}

.section-heading h2 {
  font-size: 15px;
}

.log-list {
  display: grid;
  gap: 8px;
  max-height: 260px;
  overflow: auto;
  padding-right: 2px;
}

.empty-state {
  padding: 18px 10px;
  border: 1px dashed #d8cbbb;
  border-radius: 8px;
  color: #6b6257;
  text-align: center;
}

.log-item {
  padding: 10px;
  border: 1px solid #e0d7c8;
  border-radius: 8px;
  background: #fffdf9;
}

.log-main {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
}

.log-date {
  color: #74695d;
  font-size: 12px;
}

.log-item h3 {
  margin-top: 3px;
  font-size: 15px;
}

.log-memo {
  margin-top: 5px;
  color: #4c443a;
  font-size: 12px;
  line-height: 1.45;
}

.log-minutes {
  flex: 0 0 auto;
  color: #1f7a5a;
  font-size: 13px;
}

.log-actions {
  display: flex;
  gap: 8px;
  justify-content: flex-end;
  margin-top: 8px;
}

.edit-button {
  background: #e7f0ec;
  color: #1f6049;
}

.delete-button {
  background: #f5dfdb;
  color: #9a3f32;
}
```

- [ ] **Step 3: Syntax check**

Run:

```bash
node --check mokumoku-log-extension/popup.js
```

Expected: no syntax errors.

---

### Task 4: Implement Create And Update

**Files:**
- Modify: `mokumoku-log-extension/popup.js`

- [ ] **Step 1: Add form helpers**

Append before the final `$(async function () { ... })` block:

```js
function getFormData() {
  const date = $("#dateInput").val();
  const startTime = $("#startInput").val();
  const endTime = $("#endInput").val();
  const topic = $("#topicInput").val().trim();
  const memo = $("#memoInput").val().trim();
  const minutes = calculateMinutes(startTime, endTime);

  return {
    id: $("#editingId").val() || createId(),
    date,
    startTime,
    endTime,
    minutes,
    topic,
    memo,
    createdAt: new Date().toISOString()
  };
}

function validateLog(log) {
  if (!log.date || !log.startTime || !log.endTime || !log.topic) {
    return "日付、開始、終了、勉強内容を入力してください。";
  }

  if (!Number.isFinite(log.minutes) || log.minutes <= 0) {
    return "終了時刻は開始時刻より後にしてください。";
  }

  return "";
}

function resetForm() {
  $("#editingId").val("");
  $("#dateInput").val(getTodayString());
  $("#startInput").val("");
  $("#endInput").val("");
  $("#topicInput").val("");
  $("#memoInput").val("");
  $("#submitButton").text("記録する");
  $("#cancelEditButton").prop("hidden", true);
}

async function handleSubmit(event) {
  event.preventDefault();
  clearMessage();

  const nextLog = getFormData();
  const error = validateLog(nextLog);

  if (error) {
    showMessage(error, "error");
    return;
  }

  const editingId = $("#editingId").val();

  if (editingId) {
    const currentLog = logs.find((log) => log.id === editingId);
    nextLog.createdAt = currentLog ? currentLog.createdAt : nextLog.createdAt;
    logs = logs.map((log) => (log.id === editingId ? nextLog : log));
    showMessage("記録を更新しました。", "success");
  } else {
    logs = [...logs, nextLog];
    showMessage("記録を追加しました。", "success");
  }

  await saveLogs();
  resetForm();
  render();
}
```

- [ ] **Step 2: Register submit event**

Inside the final `$(async function () { ... })` block, add this line before `await loadLogs();`:

```js
$("#logForm").on("submit", handleSubmit);
```

The final block should be:

```js
$(async function () {
  $("#dateInput").val(getTodayString());
  $("#logForm").on("submit", handleSubmit);
  await loadLogs();
  render();
});
```

- [ ] **Step 3: Syntax check**

Run:

```bash
node --check mokumoku-log-extension/popup.js
```

Expected: no syntax errors.

---

### Task 5: Implement Edit, Delete, And Clear All

**Files:**
- Modify: `mokumoku-log-extension/popup.js`

- [ ] **Step 1: Add edit and delete handlers**

Append before the final `$(async function () { ... })` block:

```js
function startEdit(id) {
  const log = logs.find((item) => item.id === id);

  if (!log) {
    showMessage("編集する記録が見つかりません。", "error");
    return;
  }

  $("#editingId").val(log.id);
  $("#dateInput").val(log.date);
  $("#startInput").val(log.startTime);
  $("#endInput").val(log.endTime);
  $("#topicInput").val(log.topic);
  $("#memoInput").val(log.memo);
  $("#submitButton").text("更新する");
  $("#cancelEditButton").prop("hidden", false);
  clearMessage();
}

async function deleteLog(id) {
  const log = logs.find((item) => item.id === id);

  if (!log) {
    showMessage("削除する記録が見つかりません。", "error");
    return;
  }

  const confirmed = confirm(`「${log.topic}」の記録を削除しますか？`);

  if (!confirmed) {
    return;
  }

  logs = logs.filter((item) => item.id !== id);
  await saveLogs();
  resetForm();
  render();
  showMessage("記録を削除しました。", "success");
}

async function clearAllLogs() {
  if (logs.length === 0) {
    showMessage("削除する記録がありません。", "error");
    return;
  }

  const confirmed = confirm("すべての記録を削除しますか？");

  if (!confirmed) {
    return;
  }

  logs = [];
  await saveLogs();
  resetForm();
  render();
  showMessage("すべての記録を削除しました。", "success");
}
```

- [ ] **Step 2: Register delegated events**

Inside the final `$(async function () { ... })` block, add these lines after the form submit registration:

```js
$("#cancelEditButton").on("click", function () {
  resetForm();
  clearMessage();
});

$("#clearAllButton").on("click", clearAllLogs);

$("#logList").on("click", ".edit-button", function () {
  startEdit($(this).data("id"));
});

$("#logList").on("click", ".delete-button", function () {
  deleteLog($(this).data("id"));
});
```

The final block should be:

```js
$(async function () {
  $("#dateInput").val(getTodayString());
  $("#logForm").on("submit", handleSubmit);
  $("#cancelEditButton").on("click", function () {
    resetForm();
    clearMessage();
  });
  $("#clearAllButton").on("click", clearAllLogs);
  $("#logList").on("click", ".edit-button", function () {
    startEdit($(this).data("id"));
  });
  $("#logList").on("click", ".delete-button", function () {
    deleteLog($(this).data("id"));
  });
  await loadLogs();
  render();
});
```

- [ ] **Step 3: Syntax check**

Run:

```bash
node --check mokumoku-log-extension/popup.js
```

Expected: no syntax errors.

---

### Task 6: Add Icons And Local Verification

**Files:**
- Create: `mokumoku-log-extension/icons/icon16.png`
- Create: `mokumoku-log-extension/icons/icon48.png`
- Create: `mokumoku-log-extension/icons/icon128.png`

- [ ] **Step 1: Generate simple icons**

Run a local image generation command or create simple PNG icons with the letters "M" or "黙" in three sizes:

```bash
python3 - <<'PY'
from PIL import Image, ImageDraw, ImageFont

for size in (16, 48, 128):
    image = Image.new("RGB", (size, size), "#1f7a5a")
    draw = ImageDraw.Draw(image)
    text = "M"
    font = ImageFont.load_default()
    bbox = draw.textbbox((0, 0), text, font=font)
    x = (size - (bbox[2] - bbox[0])) / 2
    y = (size - (bbox[3] - bbox[1])) / 2
    draw.text((x, y), text, fill="#fffaf2", font=font)
    image.save(f"mokumoku-log-extension/icons/icon{size}.png")
PY
```

Expected: three PNG icon files exist.

- [ ] **Step 2: Verify extension files**

Run:

```bash
find mokumoku-log-extension -maxdepth 3 -type f | sort
```

Expected output includes:

```text
mokumoku-log-extension/icons/icon128.png
mokumoku-log-extension/icons/icon16.png
mokumoku-log-extension/icons/icon48.png
mokumoku-log-extension/manifest.json
mokumoku-log-extension/popup.css
mokumoku-log-extension/popup.html
mokumoku-log-extension/popup.js
mokumoku-log-extension/vendor/jquery-3.7.1.min.js
```

- [ ] **Step 3: Load extension in Chrome**

Manual steps:

1. Open `chrome://extensions`.
2. Turn on developer mode.
3. Click "Load unpacked".
4. Select `mokumoku-log-extension`.
5. Pin "もくもくログ" to the toolbar.
6. Open the popup.

Expected: popup opens with empty summary cards, form, and empty state.

- [ ] **Step 4: Verify CRUD manually**

Manual checks:

1. Add a log for today from `19:00` to `21:00` with topic `JavaScript`.
2. Confirm participation count is `1回`.
3. Confirm total time is `2時間00分`.
4. Confirm current month count is `1回`.
5. Close and reopen popup.
6. Confirm the log remains.
7. Edit the topic to `jQuery`.
8. Confirm the list updates.
9. Delete the log.
10. Confirm summary returns to zero and empty state appears.

---

### Task 7: Prepare Future `index.html` Port

**Files:**
- No immediate file changes required for the Chrome extension.

- [ ] **Step 1: Keep data model unchanged**

Confirm `popup.js` saves entries with these exact keys:

```js
{
  id: "string",
  date: "YYYY-MM-DD",
  startTime: "HH:mm",
  endTime: "HH:mm",
  minutes: 120,
  topic: "string",
  memo: "string",
  createdAt: "ISO date string"
}
```

- [ ] **Step 2: Note the future storage adapter replacement**

For the later `index.html` version, replace:

```js
async function loadLogs() {
  const result = await chrome.storage.local.get([STORAGE_KEY]);
  logs = Array.isArray(result[STORAGE_KEY]) ? result[STORAGE_KEY] : [];
}

async function saveLogs() {
  await chrome.storage.local.set({ [STORAGE_KEY]: logs });
}
```

with:

```js
async function loadLogs() {
  const rawLogs = localStorage.getItem(STORAGE_KEY);
  logs = rawLogs ? JSON.parse(rawLogs) : [];
}

async function saveLogs() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(logs));
}
```

Expected: the same CRUD and rendering code can be reused in the plain HTML version.

---

## Self-Review

- Spec coverage: The plan covers Chrome extension skeleton, jQuery loading, CRUD, storage, aggregation, manual verification, and future `index.html` storage swap.
- Placeholder scan: No unresolved `TBD`, `TODO`, or ambiguous "implement later" items remain.
- Type consistency: The data shape uses consistent keys across the design, implementation plan, and future `localStorage` adapter.
