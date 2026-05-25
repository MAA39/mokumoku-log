const STORAGE_KEY = "mokumokuLogs";
const {
  getTodayString,
  createId,
  calculateMinutes,
  formatMinutes,
  getMonthlyCount,
  sortLogs,
  escapeHtml
} = window.MokumokuUtils;

let logs = [];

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

function renderSummary() {
  const totalMinutes = logs.reduce((sum, log) => sum + log.minutes, 0);
  $("#totalCount").text(`${logs.length}回`);
  $("#totalTime").text(formatMinutes(totalMinutes));
  $("#monthlyCount").text(`${getMonthlyCount(logs)}回`);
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
