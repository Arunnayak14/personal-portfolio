const input = document.getElementById("task-input");
const addBtn = document.getElementById("add-btn");
const list = document.getElementById("task-list");
const statusText = document.getElementById("status");
const STORAGE_KEY = "todo-tasks";

// State: an array of { text, done }
let tasks = loadTasks();

function loadTasks() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

// DOM manipulation: rebuild the list from the state
function render() {
  list.innerHTML = "";

  tasks.forEach((task, index) => {
    const li = document.createElement("li");
    if (task.done) li.classList.add("done");

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.done;
    checkbox.setAttribute("aria-label", "Mark complete: " + task.text);
    checkbox.addEventListener("change", () => {
      task.done = checkbox.checked;
      update();
    });

    const span = document.createElement("span");
    span.textContent = task.text; // textContent is safe from HTML injection

    const del = document.createElement("button");
    del.className = "delete";
    del.textContent = "Delete";
    del.addEventListener("click", () => {
      tasks.splice(index, 1);
      update();
    });

    li.append(checkbox, span, del);
    list.appendChild(li);
  });

  const left = tasks.filter(task => !task.done).length;
  statusText.textContent = tasks.length ? left + " left to do" : "No tasks yet. Add your first one.";
}

function update() {
  saveTasks();
  render();
}

function addTask() {
  const text = input.value.trim();
  if (!text) return;
  tasks.push({ text, done: false });
  input.value = "";
  input.focus();
  update();
}

// Event listeners: click and Enter key
addBtn.addEventListener("click", addTask);
input.addEventListener("keydown", event => {
  if (event.key === "Enter") addTask();
});

render();
