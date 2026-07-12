const API_URL = '/api';

// UI: Toast Notification System
function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    
    container.appendChild(toast);
    
    // Trigger animation
    requestAnimationFrame(() => {
        toast.classList.add('show');
    });

    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// UI: Tab Switching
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
}

// Auth Flow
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
            showToast('¡Bienvenido de vuelta!', 'success');
            initDashboard();
        } else {
            showToast(data.message, 'error');
        }
    } catch (err) {
        showToast('Error de conexión', 'error');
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
            showToast('Registro exitoso. Por favor, inicia sesión.', 'success');
            document.getElementById('register-form').reset();
            switchTab('login');
        } else {
            showToast(data.message, 'error');
        }
    } catch (err) {
        showToast('Error de conexión', 'error');
    }
});

document.getElementById('btn-logout').addEventListener('click', () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    document.getElementById('dashboard-section').classList.add('hidden');
    document.getElementById('auth-section').classList.remove('hidden');
    showToast('Sesión cerrada correctamente', 'info');
});

// Dashboard Initialization
async function initDashboard() {
    const token = localStorage.getItem('token');
    if (!token) return;

    // Reset UI
    document.getElementById('login-form').reset();
    document.getElementById('auth-section').classList.add('hidden');
    document.getElementById('dashboard-section').classList.remove('hidden');
    
    const user = JSON.parse(localStorage.getItem('user'));
    document.getElementById('user-name').textContent = user.name;

    // Load Skeleton in Weather
    document.getElementById('weather-data').innerHTML = `
        <div class="skeleton skeleton-icon"></div>
        <div class="skeleton skeleton-text"></div>
        <div class="skeleton skeleton-text-small"></div>
    `;

    fetchTasks(token);
    initGeolocation(token);
}

// Geolocation Logic
function initGeolocation(token) {
    const locStatus = document.getElementById('loc-status');
    if ("geolocation" in navigator) {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                locStatus.textContent = '(Tu ubicación)';
                fetchWeather(token, position.coords.latitude, position.coords.longitude);
            },
            (error) => {
                showToast('Permiso de ubicación denegado. Mostrando clima por defecto.', 'error');
                locStatus.textContent = '(Por defecto)';
                fetchWeather(token, -34.61, -58.38); // Buenos Aires fallback
            },
            { timeout: 10000 }
        );
    } else {
        locStatus.textContent = '(Por defecto)';
        fetchWeather(token, -34.61, -58.38);
    }
}

// Weather Integration with WMO Codes Mapping
const wmoCodes = {
    0: { icon: '☀️', desc: 'Despejado' },
    1: { icon: '🌤️', desc: 'Mayormente Despejado' },
    2: { icon: '⛅', desc: 'Parcialmente Nublado' },
    3: { icon: '☁️', desc: 'Nublado' },
    45: { icon: '🌫️', desc: 'Niebla' },
    48: { icon: '🌫️', desc: 'Niebla Escarcha' },
    51: { icon: '🌧️', desc: 'Llovizna Ligera' },
    53: { icon: '🌧️', desc: 'Llovizna Moderada' },
    55: { icon: '🌧️', desc: 'Llovizna Densa' },
    61: { icon: '🌧️', desc: 'Lluvia Ligera' },
    63: { icon: '🌧️', desc: 'Lluvia Moderada' },
    65: { icon: '🌧️', desc: 'Lluvia Fuerte' },
    71: { icon: '❄️', desc: 'Nieve Ligera' },
    73: { icon: '❄️', desc: 'Nieve Moderada' },
    75: { icon: '❄️', desc: 'Nieve Fuerte' },
    80: { icon: '🌦️', desc: 'Chubascos Ligeros' },
    81: { icon: '🌧️', desc: 'Chubascos Moderados' },
    82: { icon: '⛈️', desc: 'Chubascos Violentos' },
    95: { icon: '🌩️', desc: 'Tormenta' },
    96: { icon: '⛈️', desc: 'Tormenta con Granizo Ligero' },
    99: { icon: '⛈️', desc: 'Tormenta con Granizo Fuerte' }
};

async function fetchWeather(token, lat, lon) {
    const weatherContainer = document.getElementById('weather-data');
    try {
        const res = await fetch(`${API_URL}/weather?lat=${lat}&lon=${lon}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await res.json();
        
        if (res.ok && data.data) {
            const current = data.data;
            const weatherInfo = wmoCodes[current.weathercode] || { icon: '🌡️', desc: 'Desconocido' };
            
            weatherContainer.style.opacity = 0;
            setTimeout(() => {
                weatherContainer.innerHTML = `
                    <div class="weather-icon">${weatherInfo.icon}</div>
                    <div class="temp">${current.temperature}°C</div>
                    <p class="weather-desc">${weatherInfo.desc} • Viento: ${current.windspeed} km/h</p>
                `;
                weatherContainer.style.transition = 'opacity 0.5s';
                weatherContainer.style.opacity = 1;
            }, 300);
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
        showToast('Error cargando tareas', 'error');
    }
}

function renderTasks(tasks) {
    const list = document.getElementById('task-list');
    list.innerHTML = '';
    
    if (tasks.length === 0) {
        list.innerHTML = '<p style="text-align:center; color:var(--text-muted); margin-top:2rem;">No tienes tareas pendientes. ¡Excelente!</p>';
        return;
    }

    tasks.forEach((task, index) => {
        const isCompleted = task.status === 'completed';
        const li = document.createElement('li');
        li.className = 'task-item entering';
        li.style.animationDelay = `${index * 0.1}s`;
        li.id = `task-${task.id}`;
        li.innerHTML = `
            <div class="task-info">
                <input type="checkbox" class="task-checkbox" ${isCompleted ? 'checked' : ''} onchange="toggleTask(${task.id}, this.checked)">
                <span class="task-title ${isCompleted ? 'completed' : ''}">${task.title}</span>
            </div>
            <button class="btn-delete" onclick="deleteTask(${task.id})" title="Eliminar tarea">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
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
            showToast('Tarea agregada', 'success');
            fetchTasks(token);
        } else {
            showToast('Error al agregar tarea', 'error');
        }
    } catch (e) {
        showToast('Error de conexión', 'error');
    }
});

async function toggleTask(id, isChecked) {
    const token = localStorage.getItem('token');
    
    // Optimistic UI update
    const titleEl = document.querySelector(`#task-${id} .task-title`);
    if(isChecked) {
        titleEl.classList.add('completed');
    } else {
        titleEl.classList.remove('completed');
    }

    try {
        const res = await fetch(`${API_URL}/tasks/${id}`, {
            method: 'PUT',
            headers: { 
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ status: isChecked ? 'completed' : 'pending' })
        });
        if(!res.ok) fetchTasks(token); // Revert if failed
    } catch(e) {
        fetchTasks(token);
    }
}

async function deleteTask(id) {
    const token = localStorage.getItem('token');
    
    // UI Animation Exit
    const li = document.getElementById(`task-${id}`);
    li.classList.add('exiting');
    
    setTimeout(async () => {
        try {
            const res = await fetch(`${API_URL}/tasks/${id}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                fetchTasks(token);
                showToast('Tarea eliminada', 'info');
            } else {
                li.classList.remove('exiting');
                showToast('Error al eliminar', 'error');
            }
        } catch(e) {
            li.classList.remove('exiting');
            showToast('Error de conexión', 'error');
        }
    }, 300); // Wait for CSS animation
}

// Theme Toggle Logic
const themeToggleBtn = document.getElementById('theme-toggle');
const currentTheme = localStorage.getItem('theme') || 'light';

const moonSvg = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>';
const sunSvg = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>';

if (currentTheme === 'dark') {
    document.documentElement.setAttribute('data-theme', 'dark');
    themeToggleBtn.innerHTML = sunSvg;
}

themeToggleBtn.addEventListener('click', () => {
    let theme = document.documentElement.getAttribute('data-theme');
    if (theme === 'dark') {
        document.documentElement.removeAttribute('data-theme');
        localStorage.setItem('theme', 'light');
        themeToggleBtn.innerHTML = moonSvg;
    } else {
        document.documentElement.setAttribute('data-theme', 'dark');
        localStorage.setItem('theme', 'dark');
        themeToggleBtn.innerHTML = sunSvg;
    }
});

// Check on load
window.addEventListener('DOMContentLoaded', () => {
    if (localStorage.getItem('token')) {
        initDashboard();
    }
});
