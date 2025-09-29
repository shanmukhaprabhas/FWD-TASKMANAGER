const titleInput = document.getElementById('titleInput');
const descInput = document.getElementById('descInput');
const dueInput = document.getElementById('dueInput');
const prioSelect = document.getElementById('prioSelect');
const addButton = document.getElementById('addButton');
const tasksList = document.getElementById('tasksList');
const totalSpan = document.getElementById('totalSpan');
const doneSpan = document.getElementById('doneSpan');
const pendingSpan = document.getElementById('pendingSpan');
const filterButtons = document.querySelectorAll('.filter-btn');
const clearAllBtn = document.getElementById('clearAll');

let tasks = JSON.parse(localStorage.getItem('tm_tasks') || '[]');
let activeFilter = 'all';

function persist(){
  localStorage.setItem('tm_tasks', JSON.stringify(tasks));
}

function counts(){
  totalSpan.textContent = tasks.length;
  doneSpan.textContent = tasks.filter(t=>t.done).length;
  pendingSpan.textContent = tasks.filter(t=>!t.done).length;
}

function isPast(dateStr){
  if(!dateStr) return false;
  const d = new Date(dateStr);
  const today = new Date();
  today.setHours(0,0,0,0);
  return d < today;
}

function render(){
  tasksList.innerHTML = '';
  tasks.forEach((task, idx) => {
    if(activeFilter === 'completed' && !task.done) return;
    if(activeFilter === 'pending' && task.done) return;

    const li = document.createElement('li');
    li.className = 'task';
    if(task.done) li.classList.add('completed');
    if(!task.done && isPast(task.date)) li.classList.add('overdue');

    const info = document.createElement('div');
    info.className = 'task-info';
    const title = document.createElement('b');
    title.textContent = `${task.title} (${task.priority})`;
    const desc = document.createElement('p');
    desc.textContent = task.desc;
    const meta = document.createElement('div');
    meta.className = 'task-meta';
    meta.textContent = `Due: ${task.date || '—'}`;

    info.appendChild(title);
    info.appendChild(desc);
    info.appendChild(meta);

    const actions = document.createElement('div');
    actions.className = 'task-actions';

    const toggleBtn = document.createElement('button');
    toggleBtn.className = 'btn-toggle';
    toggleBtn.textContent = task.done ? 'Undo' : 'Complete';
    toggleBtn.addEventListener('click', () => {
      task.done = !task.done;
      persist();
      render();
    });

    const editBtn = document.createElement('button');
    editBtn.className = 'btn-edit';
    editBtn.textContent = 'Edit';
    editBtn.addEventListener('click', () => {
      titleInput.value = task.title;
      descInput.value = task.desc;
      dueInput.value = task.date;
      prioSelect.value = task.priority || 'Low';
      tasks.splice(idx, 1);
      persist();
      render();
    });

    const delBtn = document.createElement('button');
    delBtn.className = 'btn-delete';
    delBtn.textContent = 'Delete';
    delBtn.addEventListener('click', () => {
      tasks.splice(idx, 1);
      persist();
      render();
    });

    actions.appendChild(toggleBtn);
    actions.appendChild(editBtn);
    actions.appendChild(delBtn);

    li.appendChild(info);
    li.appendChild(actions);
    tasksList.appendChild(li);
  });

  counts();
}

addButton.addEventListener('click', () => {
  const title = titleInput.value.trim();
  const desc = descInput.value.trim();
  const date = dueInput.value;
  const priority = prioSelect.value;
  if(!title || !desc || !date) return;
  tasks.push({ title, desc, date, priority, done:false });
  persist();
  render();
  titleInput.value = descInput.value = dueInput.value = '';
  prioSelect.value = 'Medium';
});

filterButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    activeFilter = btn.dataset.filter;
    render();
  });
});

clearAllBtn.addEventListener('click', () => {
  if(confirm('Clear all tasks?')) {
    tasks = [];
    persist();
    render();
  }
});

render();
