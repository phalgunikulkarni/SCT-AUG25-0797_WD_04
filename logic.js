let tasks = [];
let currentFilter = 'all';
let currentListFilter = 'all';
let lists = ['Personal', 'Work', 'Shopping'];
let editingTaskId = null;

function initializeApp() {
    updateStats();
    renderTasks();
    updateListSelectors();
}

function addTask() {
    const taskInput = document.getElementById('taskInput');
    const dueDateInput = document.getElementById('dueDateInput');
    const listSelect = document.getElementById('listSelect');
    
    const taskText = taskInput.value.trim();
    const dueDate = dueDateInput.value;
    const list = listSelect.value;
    
    if (taskText === '') {
        alert('Please enter a task!');
        return;
    }
    
    const task = {
        id: Date.now() + Math.random(),
        text: taskText,
        completed: false,
        dueDate: dueDate,
        list: list,
        createdAt: new Date().toISOString()
    };
    
    tasks.push(task);
    
    taskInput.value = '';
    dueDateInput.value = '';
    
    updateStats();
    renderTasks();
}

function createNewList() {
    const newListInput = document.getElementById('newListInput');
    const listName = newListInput.value.trim();
    
    if (listName === '') {
        alert('Please enter a list name!');
        return;
    }
    
    if (lists.includes(listName)) {
        alert('List already exists!');
        return;
    }
    
    lists.push(listName);
    newListInput.value = '';
    updateListSelectors();
}

function updateListSelectors() {
    const listSelect = document.getElementById('listSelect');
    const listFilter = document.getElementById('listFilter');
    
    listSelect.innerHTML = '';
    lists.forEach(list => {
        const option = document.createElement('option');
        option.value = list;
        option.textContent = list;
        listSelect.appendChild(option);
    });
    
    listFilter.innerHTML = '<option value="all">All Lists</option>';
    lists.forEach(list => {
        const option = document.createElement('option');
        option.value = list;
        option.textContent = list;
        listFilter.appendChild(option);
    });
}

function toggleTask(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.completed = !task.completed;
        updateStats();
        renderTasks();
    }
}

function deleteTask(id) {
    if (confirm('Are you sure you want to delete this task?')) {
        tasks = tasks.filter(t => t.id !== id);
        updateStats();
        renderTasks();
    }
}

function startEditTask(id) {
    editingTaskId = id;
    const task = tasks.find(t => t.id === id);
    if (task) {
        const editForm = document.getElementById(`edit-${id}`);
        const editInput = document.getElementById(`editInput-${id}`);
        const editDate = document.getElementById(`editDate-${id}`);
        const editList = document.getElementById(`editList-${id}`);
        
        editInput.value = task.text;
        editDate.value = task.dueDate;
        editList.value = task.list;
        editForm.classList.add('active');
    }
}

function saveEdit(id) {
    const task = tasks.find(t => t.id === id);
    const editInput = document.getElementById(`editInput-${id}`);
    const editDate = document.getElementById(`editDate-${id}`);
    const editList = document.getElementById(`editList-${id}`);
    
    if (task && editInput.value.trim() !== '') {
        task.text = editInput.value.trim();
        task.dueDate = editDate.value;
        task.list = editList.value;
        cancelEdit(id);
        renderTasks();
    }
}

function cancelEdit(id) {
    const editForm = document.getElementById(`edit-${id}`);
    editForm.classList.remove('active');
    editingTaskId = null;
}

function filterTasks(filter) {
    currentFilter = filter;
    
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');
    
    renderTasks();
}

function filterByList() {
    const listFilter = document.getElementById('listFilter');
    currentListFilter = listFilter.value;
    renderTasks();
}

function isOverdue(dueDate) {
    if (!dueDate) return false;
    return new Date(dueDate) < new Date();
}

function getFilteredTasks() {
    let filteredTasks = [...tasks];
    
    if (currentFilter === 'pending') {
        filteredTasks = filteredTasks.filter(task => !task.completed);
    } else if (currentFilter === 'completed') {
        filteredTasks = filteredTasks.filter(task => task.completed);
    } else if (currentFilter === 'overdue') {
        filteredTasks = filteredTasks.filter(task => 
            !task.completed && isOverdue(task.dueDate)
        );
    }
    
    
    if (currentListFilter !== 'all') {
        filteredTasks = filteredTasks.filter(task => task.list === currentListFilter);
    }
    
    return filteredTasks;
}

function renderTasks() {
    const tasksList = document.getElementById('tasksList');
    const filteredTasks = getFilteredTasks();
    
    if (filteredTasks.length === 0) {
        tasksList.innerHTML = `
            <div class="empty-state">
                <h3>No tasks found!</h3>
                <p>Try adjusting your filters or add some tasks.</p>
            </div>
        `;
        return;
    }
    
    
    const sortedTasks = filteredTasks.sort((a, b) => {
        if (a.completed !== b.completed) {
            return a.completed - b.completed;
        }
        if (!a.completed && isOverdue(a.dueDate) !== isOverdue(b.dueDate)) {
            return isOverdue(b.dueDate) - isOverdue(a.dueDate);
        }
        if (a.dueDate && b.dueDate) {
            return new Date(a.dueDate) - new Date(b.dueDate);
        }
        return new Date(b.createdAt) - new Date(a.createdAt);
    });
    
    tasksList.innerHTML = sortedTasks.map(task => {
        const overdue = !task.completed && isOverdue(task.dueDate);
        const dueDateFormatted = task.dueDate ? 
            new Date(task.dueDate).toLocaleDateString('en-US', {
                weekday: 'short',
                year: 'numeric',
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            }) : '';
        
        return `
            <div class="task-item ${task.completed ? 'completed' : ''}">
                <div class="task-content">${task.text}</div>
                <div class="task-meta">
                    <div style="display: flex; gap: 15px; align-items: center; flex-wrap: wrap;">
                        <span style="background: rgba(102, 126, 234, 0.1); padding: 4px 10px; border-radius: 15px; font-size: 12px; color: #667eea;">
                            📋 ${task.list}
                        </span>
                        ${dueDateFormatted ? `<span class="task-datetime ${overdue ? 'overdue' : ''}">
                            ${overdue ? '⚠️' : '📅'} ${dueDateFormatted}
                        </span>` : ''}
                    </div>
                    <div class="task-actions">
                        <input type="checkbox" class="checkbox" ${task.completed ? 'checked' : ''} 
                               onchange="toggleTask(${task.id})" title="Mark as ${task.completed ? 'pending' : 'completed'}">
                        <button class="btn btn-secondary" onclick="startEditTask(${task.id})" title="Edit task">✏️</button>
                        <button class="btn btn-danger" onclick="deleteTask(${task.id})" title="Delete task">🗑️</button>
                    </div>
                </div>
                <div class="edit-form" id="edit-${task.id}">
                    <input type="text" id="editInput-${task.id}" style="width: 100%; margin-bottom: 10px;">
                    <div style="display: flex; gap: 10px; margin-bottom: 10px; flex-wrap: wrap;">
                        <input type="datetime-local" id="editDate-${task.id}" style="flex: 1; min-width: 200px;">
                        <select id="editList-${task.id}" style="flex: 1; min-width: 150px;">
                            ${lists.map(list => `<option value="${list}" ${list === task.list ? 'selected' : ''}>${list}</option>`).join('')}
                        </select>
                    </div>
                    <div style="display: flex; gap: 10px;">
                        <button class="btn btn-primary" onclick="saveEdit(${task.id})">Save</button>
                        <button class="btn btn-secondary" onclick="cancelEdit(${task.id})">Cancel</button>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

function updateStats() {
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const pending = total - completed;
    
    document.getElementById('totalTasks').textContent = total;
    document.getElementById('completedTasks').textContent = completed;
    document.getElementById('pendingTasks').textContent = pending;
}

    
document.getElementById('taskInput').addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        addTask();
    }
});

document.getElementById('newListInput').addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        createNewList();
    }
});

    
initializeApp();