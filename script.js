// Initialize tasks array
let tasks = JSON.parse(localStorage.getItem('tasks')) || [];

// DOM Elements
const taskForm = document.getElementById('add-task-form');
const tasksContainer = document.getElementById('tasks-container');
const emptyState = document.getElementById('empty-state');
const filterStatus = document.getElementById('filter-status');
const sortBy = document.getElementById('sort-by');
const clearCompletedBtn = document.getElementById('clear-completed');

// Update date and time
function updateDateTime() {
    const now = new Date();
    document.getElementById('date-display').textContent = now.toLocaleDateString('en-US', { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    });
    document.getElementById('time-display').textContent = now.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit'
    });
}

// Update statistics
function updateStats() {
    const total = tasks.length;
    const completed = tasks.filter(task => task.completed).length;
    const pending = total - completed;
    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

    document.getElementById('total-tasks').textContent = total;
    document.getElementById('completed-tasks').textContent = completed;
    document.getElementById('pending-tasks').textContent = pending;
    document.getElementById('completion-rate').textContent = completionRate + '%';
    document.getElementById('progress-percent').textContent = completionRate + '%';
    document.querySelector('.progress-bar').style.width = completionRate + '%';
}

// Get priority class and icon
function getPriorityInfo(priority) {
    const info = {
        high: { class: 'high-priority', icon: '🔴', color: 'bg-red-100 text-red-800' },
        medium: { class: 'medium-priority', icon: '🟡', color: 'bg-yellow-100 text-yellow-800' },
        low: { class: 'low-priority', icon: '🔵', color: 'bg-blue-100 text-blue-800' }
    };
    return info[priority] || info.medium;
}

// Get category class
function getCategoryInfo(category) {
    const info = {
        work: { color: 'bg-purple-100 text-purple-800', icon: '💼' },
        personal: { color: 'bg-blue-100 text-blue-800', icon: '🏠' },
        study: { color: 'bg-green-100 text-green-800', icon: '📚' },
        shopping: { color: 'bg-orange-100 text-orange-800', icon: '🛒' },
        health: { color: 'bg-red-100 text-red-800', icon: '❤️' }
    };
    return info[category] || { color: 'bg-gray-100 text-gray-800', icon: '📋' };
}

// Render tasks
function renderTasks() {
    const filterValue = filterStatus.value;
    const sortValue = sortBy.value;

    let filteredTasks = tasks;

    // Apply filter
    if (filterValue === 'active') {
        filteredTasks = tasks.filter(task => !task.completed);
    } else if (filterValue === 'completed') {
        filteredTasks = tasks.filter(task => task.completed);
    }

    // Apply sorting
    filteredTasks.sort((a, b) => {
        if (sortValue === 'priority') {
            const priorityOrder = { high: 3, medium: 2, low: 1 };
            return priorityOrder[b.priority] - priorityOrder[a.priority];
        } else if (sortValue === 'due-date') {
            return new Date(a.dueDate || '9999-12-31') - new Date(b.dueDate || '9999-12-31');
        }
        return new Date(b.createdAt) - new Date(a.createdAt); // Default: newest first
    });

    // Clear container
    tasksContainer.innerHTML = '';

    // Show empty state if no tasks
    if (filteredTasks.length === 0) {
        emptyState.style.display = 'block';
        return;
    }

    emptyState.style.display = 'none';

    // Render each task
    filteredTasks.forEach((task, index) => {
        const priorityInfo = getPriorityInfo(task.priority);
        const categoryInfo = getCategoryInfo(task.category);
        const dueDate = task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No due date';

        const taskElement = document.createElement('div');
        taskElement.className = `task-item bg-white p-4 rounded-lg shadow-sm border animate-in ${task.completed ? 'completed' : ''} ${priorityInfo.class}`;
        taskElement.innerHTML = `
            <div class="flex items-center justify-between">
                <div class="flex items-center space-x-3 flex-1">
                    <button onclick="toggleTask(${index})" class="w-6 h-6 rounded-full border-2 ${task.completed ? 'bg-green-500 border-green-500 text-white' : 'border-gray-300'} flex items-center justify-center transition-colors">
                        ${task.completed ? '<i class="fas fa-check text-xs"></i>' : ''}
                    </button>
                    <div class="flex-1 min-w-0">
                        <div class="flex items-center space-x-2 mb-1">
                            <span class="font-medium ${task.completed ? 'line-through text-gray-500' : 'text-gray-800'}">${task.title}</span>
                            <span class="category-badge ${categoryInfo.color} text-xs">${categoryInfo.icon} ${task.category}</span>
                        </div>
                        <div class="text-sm text-gray-500 flex items-center space-x-4">
                            <span>${priorityInfo.icon} ${task.priority}</span>
                            <span><i class="far fa-calendar-alt mr-1"></i>${dueDate}</span>
                            <span><i class="far fa-clock mr-1"></i>${new Date(task.createdAt).toLocaleDateString()}</span>
                        </div>
                    </div>
                </div>
                <div class="flex items-center space-x-2 ml-4">
                    <button onclick="editTask(${index})" class="w-8 h-8 rounded-full bg-blue-100 text-blue-600 hover:bg-blue-200 flex items-center justify-center transition-colors">
                        <i class="fas fa-edit text-sm"></i>
                    </button>
                    <button onclick="deleteTask(${index})" class="w-8 h-8 rounded-full bg-red-100 text-red-600 hover:bg-red-200 flex items-center justify-center transition-colors">
                        <i class="fas fa-trash text-sm"></i>
                    </button>
                </div>
            </div>
        `;
        tasksContainer.appendChild(taskElement);
    });
}

// Add new task
function addTask(event) {
    event.preventDefault();

    const title = document.getElementById('task-title').value.trim();
    const category = document.getElementById('task-category').value;
    const priority = document.getElementById('task-priority').value;
    const dueDate = document.getElementById('task-due-date').value;

    if (!title) {
        alert('Please enter a task title');
        return;
    }

    const newTask = {
        id: Date.now(),
        title,
        category,
        priority,
        dueDate: dueDate || null,
        completed: false,
        createdAt: new Date().toISOString()
    };

    tasks.unshift(newTask);
    saveTasks();
    renderTasks();
    updateStats();

    // Reset form
    taskForm.reset();
    document.getElementById('task-title').focus();
}

// Toggle task completion
function toggleTask(index) {
    tasks[index].completed = !tasks[index].completed;
    saveTasks();
    renderTasks();
    updateStats();
}

// Edit task
function editTask(index) {
    const task = tasks[index];
    const newTitle = prompt('Edit task title:', task.title);

    if (newTitle !== null && newTitle.trim() !== '') {
        tasks[index].title = newTitle.trim();
        saveTasks();
        renderTasks();
    }
}

// Delete task
function deleteTask(index) {
    if (confirm('Are you sure you want to delete this task?')) {
        const taskElement = tasksContainer.children[index];
        taskElement.classList.add('animate-out');

        setTimeout(() => {
            tasks.splice(index, 1);
            saveTasks();
            renderTasks();
            updateStats();
        }, 300);
    }
}

// Clear completed tasks
function clearCompletedTasks() {
    if (confirm('Are you sure you want to delete all completed tasks?')) {
        tasks = tasks.filter(task => !task.completed);
        saveTasks();
        renderTasks();
        updateStats();
    }
}

// Save tasks to localStorage
function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

// Event listeners
taskForm.addEventListener('submit', addTask);
filterStatus.addEventListener('change', renderTasks);
sortBy.addEventListener('change', renderTasks);
clearCompletedBtn.addEventListener('click', clearCompletedTasks);

// Initialize
updateDateTime();
setInterval(updateDateTime, 60000);
renderTasks();
updateStats();