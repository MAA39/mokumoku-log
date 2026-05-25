# Mokumoku Log Extension Design

## Intent

Build a small Chrome extension for logging participation in mokumoku study sessions. The first version should be fun to use from the Chrome toolbar, while keeping the data model simple enough to reuse later in a plain `index.html` submission that demonstrates `localStorage`, JSON, jQuery, and CRUD.

## User Requirements

- The first deliverable is a Chrome extension.
- A later deliverable will be a plain `index.html` version for class submission.
- The app should use jQuery for DOM events and rendering.
- The app must support CRUD-like behavior.
- Study session records should be stored as objects in an array.
- The saved data should be serializable as JSON.
- The UI should show participation count and total study time.
- The scope should stay small enough to complete comfortably within four days.

## Product Scope

The app is named "もくもくログ". It records each mokumoku study session with:

- Date
- Start time
- End time
- Study topic
- Optional memo

The popup displays:

- Total participation count
- Total study time
- Current month participation count
- A form for adding or editing a log
- A list of saved logs with edit and delete actions

## Data Model

Each log entry uses this shape:

```js
{
  id: "20260525193000",
  date: "2026-05-25",
  startTime: "19:30",
  endTime: "21:30",
  minutes: 120,
  topic: "JavaScript",
  memo: "CRUD and storage practice",
  createdAt: "2026-05-25T12:30:00.000Z"
}
```

The extension stores an array of these objects under the key `mokumokuLogs`.

## Storage Strategy

The Chrome extension version uses `chrome.storage.local` with the `storage` permission in `manifest.json`. This is the Chrome extension-native storage API and works well for popup-based extensions.

The later class-submission version should reuse the same data shape and rendering logic, but replace the storage adapter with `localStorage.getItem`, `localStorage.setItem`, `JSON.parse`, and `JSON.stringify`.

## Architecture

The extension is popup-only for the first version. It does not need a background service worker, content script, network API, or external build step.

Files:

- `mokumoku-log-extension/manifest.json`: Chrome extension metadata and permissions.
- `mokumoku-log-extension/popup.html`: Popup markup and script/style loading.
- `mokumoku-log-extension/popup.css`: Compact popup UI.
- `mokumoku-log-extension/popup.js`: jQuery event handling, validation, CRUD, storage, rendering, and aggregation.
- `mokumoku-log-extension/vendor/jquery-3.7.1.min.js`: Local jQuery file.
- `mokumoku-log-extension/icons/`: Simple extension icons.

## Behavior

When the popup opens, it loads `mokumokuLogs` from storage. If no data exists, it uses an empty array. Logs are sorted by date and start time descending.

When a user submits the form, the app validates the required fields, calculates `minutes` from `startTime` and `endTime`, saves the updated array, and re-renders the summary and list.

Editing a log fills the form with the selected record and switches the submit button to update mode. Deleting a log removes it after confirmation.

## Validation

- Date is required.
- Start time is required.
- End time is required.
- Topic is required.
- End time must be later than start time.
- A session cannot be zero minutes or negative minutes.

## Testing And Verification

Manual verification is enough for the Chrome extension prototype:

- Load the unpacked extension in Chrome.
- Add a session.
- Confirm participation count, total time, and monthly count update.
- Close and reopen the popup.
- Confirm the saved session remains.
- Edit the session.
- Delete the session.
- Confirm empty state appears.

For the later `index.html` version, browser testing should confirm that the same CRUD flow works after page reload with `localStorage`.

## Out Of Scope

- Login or cloud sync
- Calendar integration
- Automatic timer tracking
- Content scripts
- Background notifications
- Graphs or charts
- Publishing to the Chrome Web Store
