/* ===================================================
   TASK MANAGER — CRUD + LocalStorage + Search/Filter
   =================================================== */

(function () {
  "use strict";

  /* ---------- STATE ---------- */
  let tasks = [];
  let editingId = null;

  const STORAGE_KEY = "tm_tasks";

  /* ---------- DOM REFS ---------- */
  const taskForm      = document.getElementById("taskForm");
  const titleInput    = document.getElementById("taskTitle");
  const titleError    = document.getElementById("taskTitleError");
  const descInput     = document.getElementById("taskDesc");
  const priorityInput = document.getElementById("taskPriority");
  const dueInput      = document.getElementById("taskDue");
  const submitBtn     = document.getElementById("submitBtn");
  const cancelBtn     = document.getElementById("cancelEditBtn");
  const formTitle     = document.getElementById("formTitle");
  const formPanel     = document.querySelector(".task-form-panel");

  const searchBox     = document.getElementById("searchBox");
  const filterSelect  = document.getElementById("filterSelect");
  const sortSelect    = document.getElementById("sortSelect");

  const taskList      = document.getElementById("taskList");
  const taskEmpty     = document.getElementById("taskEmpty");
  const taskListFooter = document.getElementById("taskListFooter");
  const taskCountLabel = document.getElementById("taskCountLabel");
  const clearCompletedBtn = document.getElementById("clearCompletedBtn");

  const statTotal     = document.getElementById("statTotal");
  const statPending   = document.getElementById("statPending");
  const statCompleted = document.getElementById("statCompleted");
  const statProgress  = document.getElementById("statProgress");

  /* ---------- PERSISTENCE ---------- */
  function loadTasks() {
    try {
      tasks = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch {
      tasks = [];
    }
  }

  function saveTasks() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }

  /* ---------- HELPERS ---------- */
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function formatDate(iso) {
    if (!iso) return "";
    const [y, m, d] = iso.split("-");
    return `${d}/${m}/${y}`;
  }

  function isOverdue(iso) {
    if (!iso) return false;
    const due  = new Date(iso);
    const now  = new Date();
    now.setHours(0, 0, 0, 0);
    return due < now;
  }

  function priorityWeight(p) {
    return p === "high" ? 3 : p === "medium" ? 2 : 1;
  }

  /* ---------- STATS ---------- */
  function updateStats() {
    const total     = tasks.length;
    const completed = tasks.filter((t) => t.completed).length;
    const pending   = total - completed;
    const pct       = total === 0 ? 0 : Math.round((completed / total) * 100);

    statTotal.textContent     = total;
    statPending.textContent   = pending;
    statCompleted.textContent = completed;
    statProgress.textContent  = pct + "%";
  }

  /* ---------- RENDER ---------- */
  function getFiltered() {
    const query  = (searchBox.value || "").trim().toLowerCase();
    const filter = filterSelect.value;
    const sort   = sortSelect.value;

    let result = tasks.filter((t) => {
      const matchSearch = !query ||
        t.title.toLowerCase().includes(query) ||
        (t.desc && t.desc.toLowerCase().includes(query));

      const matchFilter =
        filter === "all" ||
        (filter === "completed" && t.completed) ||
        (filter === "pending"   && !t.completed);

      return matchSearch && matchFilter;
    });

    if (sort === "oldest")   result.sort((a, b) => a.id - b.id);
    else if (sort === "newest")  result.sort((a, b) => b.id - a.id);
    else if (sort === "priority") result.sort((a, b) => priorityWeight(b.priority) - priorityWeight(a.priority));
    else if (sort === "az")  result.sort((a, b) => a.title.localeCompare(b.title));

    return result;
  }

  function renderTasks() {
    const filtered = getFiltered();
    taskList.innerHTML = "";

    updateStats();

    if (filtered.length === 0) {
      taskEmpty.hidden = false;
      taskList.hidden  = true;
      taskListFooter.hidden = true;
      return;
    }

    taskEmpty.hidden = false; // keep in DOM for height
    taskEmpty.hidden = true;
    taskList.hidden  = false;

    filtered.forEach((task) => {
      const li = document.createElement("li");
      li.className = `task-item${task.completed ? " completed-task" : ""}`;
      li.dataset.id       = task.id;
      li.dataset.priority = task.priority;

      const dueHtml = task.due
        ? `<span class="task-due${isOverdue(task.due) && !task.completed ? " overdue" : ""}">
             <i class="fa-regular fa-calendar"></i>
             ${isOverdue(task.due) && !task.completed ? "Overdue · " : ""}${formatDate(task.due)}
           </span>`
        : "";

      li.innerHTML = `
        <div class="task-checkbox-wrap">
          <input
            type="checkbox"
            class="task-checkbox"
            aria-label="Mark '${escapeHtml(task.title)}' as ${task.completed ? "pending" : "completed"}"
            ${task.completed ? "checked" : ""}
            data-id="${task.id}"
          >
        </div>
        <div class="task-body">
          <div class="task-title">${escapeHtml(task.title)}</div>
          ${task.desc ? `<div class="task-desc">${escapeHtml(task.desc)}</div>` : ""}
          <div class="task-meta">
            <span class="priority-badge ${task.priority}">${task.priority}</span>
            <span class="status-badge ${task.completed ? "completed" : "pending"}">
              ${task.completed ? "Completed" : "Pending"}
            </span>
            ${dueHtml}
          </div>
        </div>
        <div class="task-actions">
          <button class="task-btn edit" data-id="${task.id}" type="button" aria-label="Edit task">
            <i class="fa-solid fa-pen"></i> <span>Edit</span>
          </button>
          <button class="task-btn delete" data-id="${task.id}" type="button" aria-label="Delete task">
            <i class="fa-solid fa-trash-can"></i> <span>Delete</span>
          </button>
        </div>
      `;
      taskList.appendChild(li);
    });

    // Footer
    const completedCount = tasks.filter((t) => t.completed).length;
    taskListFooter.hidden = tasks.length === 0;
    taskCountLabel.textContent =
      `${filtered.length} task${filtered.length !== 1 ? "s" : ""} shown`;
    clearCompletedBtn.disabled = completedCount === 0;
    clearCompletedBtn.style.opacity = completedCount === 0 ? "0.4" : "1";
  }

  /* ---------- CRUD ---------- */

  // CREATE / UPDATE
  function handleFormSubmit(e) {
    e.preventDefault();

    const title = titleInput.value.trim();
    if (!title) {
      titleInput.closest(".form-group").classList.add("invalid");
      titleError.textContent = "Task title is required.";
      titleInput.focus();
      return;
    }
    titleInput.closest(".form-group").classList.remove("invalid");
    titleError.textContent = "";

    if (editingId !== null) {
      // UPDATE
      const idx = tasks.findIndex((t) => t.id === editingId);
      if (idx !== -1) {
        tasks[idx].title    = title;
        tasks[idx].desc     = descInput.value.trim();
        tasks[idx].priority = priorityInput.value;
        tasks[idx].due      = dueInput.value;
        tasks[idx].updatedAt = Date.now();
      }
      exitEditMode();
    } else {
      // CREATE
      tasks.push({
        id:        Date.now(),
        title,
        desc:      descInput.value.trim(),
        priority:  priorityInput.value,
        due:       dueInput.value,
        completed: false,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      });
    }

    saveTasks();
    renderTasks();
    taskForm.reset();
    priorityInput.value = "medium";
    titleInput.focus();
  }

  // TOGGLE COMPLETE
  function toggleComplete(id) {
    const task = tasks.find((t) => t.id === id);
    if (task) {
      task.completed = !task.completed;
      task.updatedAt = Date.now();
      saveTasks();
      renderTasks();
    }
  }

  // EDIT — populate form
  function startEdit(id) {
    const task = tasks.find((t) => t.id === id);
    if (!task) return;

    editingId = id;
    titleInput.value    = task.title;
    descInput.value     = task.desc || "";
    priorityInput.value = task.priority;
    dueInput.value      = task.due || "";

    formTitle.textContent = "Edit Task";
    submitBtn.innerHTML   = '<i class="fa-solid fa-floppy-disk"></i> Save Changes';
    cancelBtn.hidden      = false;
    formPanel.classList.add("editing");

    // Smooth scroll to form on mobile
    if (window.innerWidth < 1025) {
      formPanel.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    titleInput.focus();
  }

  function exitEditMode() {
    editingId = null;
    taskForm.reset();
    priorityInput.value = "medium";
    formTitle.textContent = "Add New Task";
    submitBtn.innerHTML   = '<i class="fa-solid fa-plus"></i> Add Task';
    cancelBtn.hidden      = true;
    formPanel.classList.remove("editing");
    titleInput.closest(".form-group").classList.remove("invalid");
    titleError.textContent = "";
  }

  // DELETE
  function deleteTask(id) {
    if (!confirm("Delete this task? This cannot be undone.")) return;
    tasks = tasks.filter((t) => t.id !== id);
    if (editingId === id) exitEditMode();
    saveTasks();
    renderTasks();
  }

  // CLEAR COMPLETED
  function clearCompleted() {
    const count = tasks.filter((t) => t.completed).length;
    if (count === 0) return;
    if (!confirm(`Remove all ${count} completed task${count !== 1 ? "s" : ""}?`)) return;
    tasks = tasks.filter((t) => !t.completed);
    saveTasks();
    renderTasks();
  }

  /* ---------- EVENT DELEGATION ---------- */

  // Checkbox + Edit + Delete via event delegation on the list
  taskList.addEventListener("change", (e) => {
    if (e.target.classList.contains("task-checkbox")) {
      toggleComplete(Number(e.target.dataset.id));
    }
  });

  taskList.addEventListener("click", (e) => {
    const editBtn   = e.target.closest(".task-btn.edit");
    const deleteBtn = e.target.closest(".task-btn.delete");
    if (editBtn)   startEdit(Number(editBtn.dataset.id));
    if (deleteBtn) deleteTask(Number(deleteBtn.dataset.id));
  });

  /* ---------- FORM EVENTS ---------- */
  taskForm.addEventListener("submit", handleFormSubmit);
  cancelBtn.addEventListener("click", exitEditMode);

  // Live search / filter / sort
  searchBox.addEventListener("input", renderTasks);
  filterSelect.addEventListener("change", renderTasks);
  sortSelect.addEventListener("change", renderTasks);

  // Clear error on input
  titleInput.addEventListener("input", () => {
    titleInput.closest(".form-group").classList.remove("invalid");
    titleError.textContent = "";
  });

  clearCompletedBtn.addEventListener("click", clearCompleted);

  /* ---------- INIT ---------- */
  loadTasks();
  renderTasks();

})();
