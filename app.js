const STORAGE_KEY = "orbitdesk-demo-state";

const TASK_COLUMNS = [
  { key: "new", label: "New", color: "#6bc0ff" },
  { key: "progress", label: "In Progress", color: "#ffd37a" },
  { key: "review", label: "Review", color: "#9a8cff" },
  { key: "done", label: "Done", color: "#7cf7d4" },
];

const PRIORITY_WEIGHT = {
  high: 3,
  medium: 2,
  low: 1,
};

function createId() {
  return `id-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

const createSeedState = () => ({
  tasks: [
    {
      id: createId(),
      title: "Launch handoff board",
      client: "Stellar Labs",
      dueDate: offsetDate(0),
      priority: "high",
      value: 18,
      status: "progress",
      notes: "Prepare final delivery notes, rollout checklist, and contact handoff.",
      createdAt: Date.now() - 1000 * 60 * 60 * 6,
    },
    {
      id: createId(),
      title: "Refine onboarding flow",
      client: "Northstar Studio",
      dueDate: offsetDate(1),
      priority: "medium",
      value: 12,
      status: "review",
      notes: "Polish welcome states, empty screens, and microcopy before sign-off.",
      createdAt: Date.now() - 1000 * 60 * 60 * 16,
    },
    {
      id: createId(),
      title: "Campaign reporting kit",
      client: "Halo Creative",
      dueDate: offsetDate(2),
      priority: "high",
      value: 22,
      status: "new",
      notes: "Create a reusable report template with highlights, metrics, and next steps.",
      createdAt: Date.now() - 1000 * 60 * 60 * 30,
    },
    {
      id: createId(),
      title: "Payment follow-up pack",
      client: "Meridian Co",
      dueDate: offsetDate(4),
      priority: "low",
      value: 8,
      status: "done",
      notes: "Send receipt summary and archive the completed invoice trail.",
      createdAt: Date.now() - 1000 * 60 * 60 * 46,
    },
    {
      id: createId(),
      title: "Website QA sweep",
      client: "Astera Homes",
      dueDate: offsetDate(3),
      priority: "medium",
      value: 15,
      status: "progress",
      notes: "Run responsive QA and gather final fixes from the launch board.",
      createdAt: Date.now() - 1000 * 60 * 60 * 52,
    },
    {
      id: createId(),
      title: "Retention strategy deck",
      client: "NovaWorks",
      dueDate: offsetDate(5),
      priority: "high",
      value: 24,
      status: "new",
      notes: "Turn audit insights into a concise strategy presentation with visuals.",
      createdAt: Date.now() - 1000 * 60 * 60 * 65,
    },
  ],
  activities: [
    {
      id: createId(),
      label: "Stellar Labs moved to delivery planning",
      time: "12 min ago",
    },
    {
      id: createId(),
      label: "Northstar Studio requested a final review pass",
      time: "44 min ago",
    },
    {
      id: createId(),
      label: "Meridian Co invoice package marked complete",
      time: "2 hr ago",
    },
    {
      id: createId(),
      label: "Halo Creative briefing notes added to queue",
      time: "Today",
    },
  ],
});

const state = {
  data: loadState(),
  filters: {
    search: "",
    status: "all",
    priority: "all",
  },
};

const elements = {
  boardColumns: document.querySelector("#boardColumns"),
  clientsList: document.querySelector("#clientsList"),
  activityList: document.querySelector("#activityList"),
  searchInput: document.querySelector("#searchInput"),
  statusFilter: document.querySelector("#statusFilter"),
  priorityFilter: document.querySelector("#priorityFilter"),
  taskModalBackdrop: document.querySelector("#taskModalBackdrop"),
  taskForm: document.querySelector("#taskForm"),
  taskTitleInput: document.querySelector("#taskTitleInput"),
  taskClientInput: document.querySelector("#taskClientInput"),
  taskDueDateInput: document.querySelector("#taskDueDateInput"),
  taskPriorityInput: document.querySelector("#taskPriorityInput"),
  taskValueInput: document.querySelector("#taskValueInput"),
  taskNotesInput: document.querySelector("#taskNotesInput"),
  openModalButton: document.querySelector("#openModalButton"),
  closeModalButton: document.querySelector("#closeModalButton"),
  cancelModalButton: document.querySelector("#cancelModalButton"),
  quickAddBoardButton: document.querySelector("#quickAddBoardButton"),
  resetDemoButton: document.querySelector("#resetDemoButton"),
  openTasksCount: document.querySelector("#openTasksCount"),
  onTimeScore: document.querySelector("#onTimeScore"),
  revenueValue: document.querySelector("#revenueValue"),
  nextMilestoneValue: document.querySelector("#nextMilestoneValue"),
  velocityValue: document.querySelector("#velocityValue"),
  velocityBar: document.querySelector("#velocityBar"),
  activeClientsValue: document.querySelector("#activeClientsValue"),
  completionValue: document.querySelector("#completionValue"),
  focusTaskTitle: document.querySelector("#focusTaskTitle"),
  focusTaskMeta: document.querySelector("#focusTaskMeta"),
};

wireEvents();
hydrateControls();
render();
setupReveal();

function wireEvents() {
  elements.searchInput.addEventListener("input", (event) => {
    state.filters.search = event.target.value.trim().toLowerCase();
    render();
  });

  elements.statusFilter.addEventListener("change", (event) => {
    state.filters.status = event.target.value;
    render();
  });

  elements.priorityFilter.addEventListener("change", (event) => {
    state.filters.priority = event.target.value;
    render();
  });

  elements.openModalButton.addEventListener("click", openModal);
  elements.quickAddBoardButton.addEventListener("click", openModal);
  elements.closeModalButton.addEventListener("click", closeModal);
  elements.cancelModalButton.addEventListener("click", closeModal);
  elements.taskModalBackdrop.addEventListener("click", (event) => {
    if (event.target === elements.taskModalBackdrop) {
      closeModal();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeModal();
    }
  });

  elements.taskForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const task = {
      id: createId(),
      title: elements.taskTitleInput.value.trim(),
      client: elements.taskClientInput.value.trim(),
      dueDate: elements.taskDueDateInput.value,
      priority: elements.taskPriorityInput.value,
      value: Number(elements.taskValueInput.value),
      status: "new",
      notes: elements.taskNotesInput.value.trim() || "Fresh task added to the queue.",
      createdAt: Date.now(),
    };

    state.data.tasks.unshift(task);
    pushActivity(`New task created for ${task.client}`, "Just now");
    persistState();
    render();
    elements.taskForm.reset();
    elements.taskPriorityInput.value = "medium";
    elements.taskDueDateInput.value = offsetDate(1);
    closeModal();
  });

  elements.resetDemoButton.addEventListener("click", () => {
    state.data = createSeedState();
    persistState();
    render();
  });
}

function hydrateControls() {
  elements.taskDueDateInput.value = offsetDate(1);
}

function render() {
  const filteredTasks = getFilteredTasks();
  renderBoard(filteredTasks);
  renderClients();
  renderActivity();
  renderMetrics(filteredTasks);
}

function renderBoard(filteredTasks) {
  const markup = TASK_COLUMNS.map((column) => {
    const tasks = filteredTasks
      .filter((task) => task.status === column.key)
      .sort((first, second) => PRIORITY_WEIGHT[second.priority] - PRIORITY_WEIGHT[first.priority]);

    return `
      <section class="column">
        <div class="column-header">
          <div class="column-title">
            <span class="dot" style="background:${column.color}"></span>
            <strong>${column.label}</strong>
          </div>
          <span class="badge">${tasks.length}</span>
        </div>
        <div class="task-list">
          ${
            tasks.length
              ? tasks.map(renderTaskCard).join("")
              : '<div class="empty-state">No tasks match this view.</div>'
          }
        </div>
      </section>
    `;
  }).join("");

  elements.boardColumns.innerHTML = markup;

  elements.boardColumns.querySelectorAll("[data-action='advance']").forEach((button) => {
    button.addEventListener("click", () => {
      advanceTask(button.dataset.id);
    });
  });
}

function renderTaskCard(task) {
  const nextLabel = getNextStatusLabel(task.status);
  const dueText = formatDueDate(task.dueDate);
  const actionMarkup = nextLabel
    ? `<button class="ghost-action" type="button" data-action="advance" data-id="${task.id}">
          ${nextLabel}
        </button>`
    : '<span class="status-chip">Completed</span>';

  return `
    <article class="task-card">
      <div class="task-top">
        <h3>${escapeHtml(task.title)}</h3>
        <span class="pill ${task.priority}">${task.priority}</span>
      </div>
      <p class="task-client">${escapeHtml(task.client)}</p>
      <p class="task-notes">${escapeHtml(task.notes)}</p>
      <div class="task-meta">
        <span>${dueText}</span>
        <span>$${task.value}k</span>
      </div>
      <div class="task-footer">
        <span class="tiny-label">Stage: ${getColumnLabel(task.status)}</span>
        ${actionMarkup}
      </div>
    </article>
  `;
}

function renderClients() {
  const groupedClients = [...groupTasksByClient().entries()]
    .map(([name, tasks]) => ({
      name,
      totalValue: tasks.reduce((sum, task) => sum + task.value, 0),
      progress: calculateClientProgress(tasks),
      activeCount: tasks.filter((task) => task.status !== "done").length,
    }))
    .sort((first, second) => second.totalValue - first.totalValue);

  elements.clientsList.innerHTML = groupedClients
    .map(
      (client) => `
        <article class="client-card">
          <div class="client-head">
            <div>
              <h3>${escapeHtml(client.name)}</h3>
              <p class="client-meta">${client.activeCount} active tasks</p>
            </div>
            <span class="client-value">$${client.totalValue}k</span>
          </div>
          <div class="progress-track">
            <span style="width:${client.progress}%"></span>
          </div>
        </article>
      `
    )
    .join("");
}

function renderActivity() {
  elements.activityList.innerHTML = state.data.activities
    .slice(0, 6)
    .map(
      (item) => `
        <article class="activity-item">
          <p>${escapeHtml(item.label)}</p>
          <span class="activity-time">${escapeHtml(item.time)}</span>
        </article>
      `
    )
    .join("");
}

function renderMetrics(filteredTasks) {
  const openTasks = state.data.tasks.filter((task) => task.status !== "done");
  const doneTasks = state.data.tasks.filter((task) => task.status === "done");
  const totalValue = openTasks.reduce((sum, task) => sum + task.value, 0);
  const closestTask = [...openTasks].sort((first, second) => first.dueDate.localeCompare(second.dueDate))[0];
  const activeClients = groupTasksByClient().size;
  const onTimeScore = Math.min(
    99,
    Math.round(
      62 +
        doneTasks.length * 5 +
        state.data.tasks.filter((task) => task.priority === "high" && task.status === "done").length * 2
    )
  );
  const velocity = Math.min(96, Math.round(54 + doneTasks.length * 8 + activeClients * 2));
  const focusTask = [...openTasks].sort(
    (first, second) =>
      PRIORITY_WEIGHT[second.priority] - PRIORITY_WEIGHT[first.priority] ||
      first.dueDate.localeCompare(second.dueDate)
  )[0];

  elements.openTasksCount.textContent = String(openTasks.length);
  elements.onTimeScore.textContent = `${onTimeScore}%`;
  elements.revenueValue.textContent = `$${totalValue}k`;
  elements.nextMilestoneValue.textContent = closestTask ? formatShortDate(closestTask.dueDate) : "No active work";
  elements.velocityValue.textContent = `${velocity}%`;
  elements.velocityBar.style.width = `${velocity}%`;
  elements.activeClientsValue.textContent = String(activeClients);
  elements.completionValue.textContent = String(doneTasks.length);

  if (focusTask) {
    elements.focusTaskTitle.textContent = focusTask.title;
    elements.focusTaskMeta.textContent = `${formatDueDate(focusTask.dueDate)} | ${capitalize(focusTask.priority)} priority | ${focusTask.client}`;
  }

  if (filteredTasks.length === 0 && state.data.tasks.length > 0) {
    elements.focusTaskTitle.textContent = "No tasks match current filters";
    elements.focusTaskMeta.textContent = "Try broadening your search or clearing filters.";
  }
}

function getFilteredTasks() {
  return state.data.tasks.filter((task) => {
    const searchText = `${task.title} ${task.client} ${task.notes}`.toLowerCase();
    const matchesSearch = !state.filters.search || searchText.includes(state.filters.search);
    const matchesStatus = state.filters.status === "all" || task.status === state.filters.status;
    const matchesPriority = state.filters.priority === "all" || task.priority === state.filters.priority;

    return matchesSearch && matchesStatus && matchesPriority;
  });
}

function groupTasksByClient() {
  return state.data.tasks.reduce((map, task) => {
    if (!map.has(task.client)) {
      map.set(task.client, []);
    }

    map.get(task.client).push(task);
    return map;
  }, new Map());
}

function calculateClientProgress(tasks) {
  const score = tasks.reduce((sum, task) => {
    const statusValue =
      task.status === "done" ? 100 : task.status === "review" ? 78 : task.status === "progress" ? 54 : 22;

    return sum + statusValue;
  }, 0);

  return Math.round(score / Math.max(tasks.length, 1));
}

function advanceTask(taskId) {
  const task = state.data.tasks.find((item) => item.id === taskId);

  if (!task) {
    return;
  }

  const currentIndex = TASK_COLUMNS.findIndex((column) => column.key === task.status);
  const nextColumn = TASK_COLUMNS[Math.min(currentIndex + 1, TASK_COLUMNS.length - 1)];

  if (nextColumn.key === task.status) {
    return;
  }

  task.status = nextColumn.key;
  pushActivity(`${task.client}: "${task.title}" moved to ${nextColumn.label}`, "Just now");
  persistState();
  render();
}

function getNextStatusLabel(status) {
  const currentIndex = TASK_COLUMNS.findIndex((column) => column.key === status);
  const nextColumn = TASK_COLUMNS[currentIndex + 1];

  return nextColumn ? `Move to ${nextColumn.label}` : "";
}

function getColumnLabel(status) {
  return TASK_COLUMNS.find((column) => column.key === status)?.label ?? status;
}

function pushActivity(label, time) {
  state.data.activities.unshift({
      id: createId(),
    label,
    time,
  });

  state.data.activities = state.data.activities.slice(0, 10);
}

function openModal() {
  elements.taskModalBackdrop.classList.remove("is-hidden");
  window.setTimeout(() => elements.taskTitleInput.focus(), 40);
}

function closeModal() {
  elements.taskModalBackdrop.classList.add("is-hidden");
}

function persistState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.data));
}

function loadState() {
  const stored = localStorage.getItem(STORAGE_KEY);

  if (!stored) {
    const seedState = createSeedState();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seedState));
    return seedState;
  }

  try {
    return JSON.parse(stored);
  } catch (error) {
    const seedState = createSeedState();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seedState));
    return seedState;
  }
}

function setupReveal() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.2,
    }
  );

  document.querySelectorAll(".reveal").forEach((element) => observer.observe(element));
}

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function formatDueDate(dateString) {
  const date = new Date(`${dateString}T00:00:00`);
  const today = new Date();
  const diff = Math.round((date.setHours(0, 0, 0, 0) - today.setHours(0, 0, 0, 0)) / 86400000);

  if (diff === 0) {
    return "Due today";
  }

  if (diff === 1) {
    return "Due tomorrow";
  }

  if (diff > 1) {
    return `Due in ${diff} days`;
  }

  return `${Math.abs(diff)} days overdue`;
}

function formatShortDate(dateString) {
  const date = new Date(`${dateString}T00:00:00`);

  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
  }).format(date);
}

function offsetDate(offset) {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return date.toISOString().slice(0, 10);
}

function capitalize(value) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}
