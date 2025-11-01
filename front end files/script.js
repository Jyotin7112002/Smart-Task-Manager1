// Smart Task Manager - frontend-only using localStorage
const $ = (id) => document.getElementById(id);
const addBtn = $('add-btn');
const titleInput = $('task-title');
const dueInput = $('task-due');
const prioritySelect = $('task-priority');
const listEl = $('task-list');
const searchInput = $('search');
let tasks = JSON.parse(localStorage.getItem('stm_tasks') || '[]');
let currentFilter = 'all';

function save(){ localStorage.setItem('stm_tasks', JSON.stringify(tasks)); }

function render(){
  listEl.innerHTML = '';
  const filtered = tasks.filter(t => {
    if(currentFilter==='pending') return !t.completed;
    if(currentFilter==='completed') return t.completed;
    return true;
  }).filter(t => {
    const q = searchInput.value.trim().toLowerCase();
    if(!q) return true;
    return t.title.toLowerCase().includes(q) || (t.desc || '').toLowerCase().includes(q);
  });

  if(filtered.length===0){
    listEl.innerHTML = '<div class="empty">No tasks. Add your first task!</div>';
    return;
  }

  filtered.sort((a,b)=> new Date(a.due || '2100-01-01') - new Date(b.due || '2100-01-01'));

  filtered.forEach(task => {
    const div = document.createElement('div');
    div.className = 'task ' + (task.completed ? 'completed ' : '') + (task.priority ? 'priority-' + task.priority.toLowerCase() : '');
    div.innerHTML = `
      <div class="title">${escapeHtml(task.title)}</div>
      <div class="meta">${task.due ? 'Due: ' + task.due : ''} ${task.priority ? ' • ' + task.priority : ''}</div>
      <div class="actions">
        <button class="toggle">${task.completed ? 'Undo' : 'Done'}</button>
        <button class="edit">Edit</button>
        <button class="delete">Delete</button>
      </div>
    `;
    // actions
    div.querySelector('.toggle').addEventListener('click', ()=>{
      task.completed = !task.completed; save(); render();
    });
    div.querySelector('.delete').addEventListener('click', ()=>{
      if(confirm('Delete this task?')) {
        tasks = tasks.filter(t=>t.id !== task.id); save(); render();
      }
    });
    div.querySelector('.edit').addEventListener('click', ()=>{
      const newTitle = prompt('Edit title', task.title);
      if(newTitle===null) return;
      task.title = newTitle.trim() || task.title;
      const newDue = prompt('Edit due date (YYYY-MM-DD)', task.due || '');
      if(newDue!==null) task.due = newDue.trim();
      save(); render();
    });

    listEl.appendChild(div);
  });
}

function escapeHtml(str){ return (str+'').replace(/[&<>"']/g, m=>({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[m])); }

addBtn.addEventListener('click', ()=>{
  const title = titleInput.value.trim();
  if(!title){ alert('Please enter a task title'); return; }
  const task = {
    id: Date.now().toString(),
    title,
    desc: '',
    due: dueInput.value || '',
    priority: prioritySelect.value || 'Medium',
    completed: false
  };
  tasks.push(task);
  titleInput.value=''; dueInput.value=''; prioritySelect.value='Medium';
  save(); render();
});

document.querySelectorAll('.filters button').forEach(b=>{
  b.addEventListener('click', ()=> {
    document.querySelectorAll('.filters button').forEach(x=>x.classList.remove('active'));
    b.classList.add('active');
    currentFilter = b.getAttribute('data-filter');
    render();
  });
});

searchInput.addEventListener('input', ()=> render());

// initial render
render();
