const API_URL = '/api';

// UI State Management
function switchTab(tab) {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    document.getElementById(`tab-${tab}`).classList.add('active');
    
    if (tab === 'login') {
        document.getElementById('login-form').classList.replace('form-hidden', 'form-active');
        document.getElementById('register-form').classList.replace('form-active', 'form-hidden');
    } else {
        document.getElementById('register-form').classList.replace('form-hidden', 'form-active');
        document.getElementById('login-form').classList.replace('form-active', 'form-hidden');
    }
    clearMessage();
}

function showMessage(msg, type = 'error') {
    const msgEl = document.getElementById('auth-message');
    msgEl.textContent = msg;
    msgEl.className = `message ${type}-msg`;
}
function clearMessage() {
    document.getElementById('auth-message').textContent = '';
}

// Authentication Flow
document.getElementById('login-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;

    try {
        const res = await fetch(`${API_URL}/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
        const data = await res.json();
        if (res.ok) {
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));
            initDashboard();
        } else {
            showMessage(data.message);
        }
    } catch (err) {
        showMessage('Error de conexión');
    }
});

document.getElementById('register-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('register-name').value;
    const email = document.getElementById('register-email').value;
    const password = document.getElementById('register-password').value;

    try {
        const res = await fetch(`${API_URL}/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email, password })
        });
        const data = await res.json();
        if (res.ok) {
            showMessage('Registro exitoso. Por favor, inicia sesión.', 'success');
            switchTab('login');
        } else {
            showMessage(data.message);
        }
    } catch (err) {
        showMessage('Error de conexión');
    }
});

document.getElementById('btn-logout').addEventListener('click', () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    document.getElementById('dashboard-section').classList.add('hidden');
    document.getElementById('auth-section').classList.remove('hidden');
});

// Dashboard Initialization
async function initDashboard() {
    const token = localStorage.getItem('token');
    if (!token) return;

    document.getElementById('auth-section').classList.add('hidden');
    document.getElementById('dashboard-section').classList.remove('hidden');
    
    const user = JSON.parse(localStorage.getItem('user'));
    document.getElementById('user-name').textContent = user.name;

    fetchWeather(token);
    fetchTasks(token);
}

// Weather Integration
async function fetchWeather(token) {
    const weatherContainer = document.getElementById('weather-data');
    try {
        // Obteniendo clima de Buenos Aires como ejemplo, idealmente usar geolocalización
        const res = await fetch(`${API_URL}/weather`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await res.json();
        
        if (res.ok && data.data) {
            const temp = data.data.temperature;
            const wind = data.data.windspeed;
            weatherContainer.innerHTML = `
                <div class="temp">${temp}°C</div>
                <p>Viento: ${wind} km/h</p>
            `;
        } else {
            weatherContainer.innerHTML = `<p>No disponible</p>`;
        }
    } catch (e) {
        weatherContainer.innerHTML = `<p>Error de conexión</p>`;
    }
}

// Tasks CRUD
async function fetchTasks(token) {
    try {
        const res = await fetch(`${API_URL}/tasks`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const tasks = await res.json();
        renderTasks(tasks);
    } catch (e) {
        console.error('Error fetching tasks', e);
    }
}

function renderTasks(tasks) {
    const list = document.getElementById('task-list');
    list.innerHTML = '';
    
    tasks.forEach(task => {
        const isCompleted = task.status === 'completed';
        const li = document.createElement('li');
        li.className = 'task-item';
        li.innerHTML = `
            <div class="task-info">
                <input type="checkbox" class="task-checkbox" ${isCompleted ? 'checked' : ''} onchange="toggleTask(${task.id}, this.checked)">
                <span class="task-title ${isCompleted ? 'completed' : ''}">${task.title}</span>
            </div>
            <button class="btn-delete" onclick="deleteTask(${task.id})">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
            </button>
        `;
        list.appendChild(li);
    });
}

document.getElementById('task-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const titleInput = document.getElementById('task-title');
    const title = titleInput.value;
    const token = localStorage.getItem('token');
    
    if(!title || !token) return;

    try {
        const res = await fetch(`${API_URL}/tasks`, {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ title })
        });
        if (res.ok) {
            titleInput.value = '';
            fetchTasks(token);
        }
    } catch (e) {}
});

async function toggleTask(id, isChecked) {
    const token = localStorage.getItem('token');
    try {
        await fetch(`${API_URL}/tasks/${id}`, {
            method: 'PUT',
            headers: { 
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ status: isChecked ? 'completed' : 'pending' })
        });
        fetchTasks(token);
    } catch(e) {}
}

async function deleteTask(id) {
    const token = localStorage.getItem('token');
    if(!confirm('¿Eliminar tarea?')) return;
    try {
        await fetch(`${API_URL}/tasks/${id}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
        });
        fetchTasks(token);
    } catch(e) {}
}

// Check if already logged in on load
window.addEventListener('DOMContentLoaded', () => {
    if (localStorage.getItem('token')) {
        initDashboard();
    }
});
