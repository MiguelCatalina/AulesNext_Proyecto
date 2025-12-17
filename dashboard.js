// =========================================
// DASHBOARD.JS - Gestión principal del dashboard
// =========================================

class AulesDashboard {
    constructor() {
        this.currentView = 'dashboard';
        this.currentTheme = localStorage.getItem('theme') || 'light';
        this.currentFilter = 'all';
        this.currentMonth = new Date();
        this.init();
    }

    init() {
        this.checkAuth();
        this.setupTheme();
        this.setupNavigation();
        this.setupNotifications();
        this.setupUserDropdown();
        this.setupSidebar();
        this.loadDashboard();
        this.setupSearch();
        this.setupFilters();

        // Mostrar bienvenida si venimos de un login (docente o estudiante)
        setTimeout(() => { this.showTeacherWelcomeIfNeeded(); this.showStudentWelcomeIfNeeded(); }, 200);
    }

    // === AUTENTICACIÓN ===
    checkAuth() {
        const userData = sessionStorage.getItem('userData');
        if (!userData) {
            window.location.href = 'index.html';
            return;
        }

        const user = JSON.parse(userData);
        this.updateUserInfo(user);
    }

    updateUserInfo(user) {
        const userNameElements = document.querySelectorAll('.user-name');
        const userAvatars = document.querySelectorAll('.user-profile img');
        const greetingElement = document.querySelector('.dashboard-header h2');

        userNameElements.forEach(el => {
            el.textContent = (user.role === 'student') ? 'Estudiante' : user.name;
        });

        // Actualizar avatar para no filtrar el nombre del estudiante
        if (userAvatars && userAvatars.length) {
            userAvatars.forEach(img => {
                try {
                    const avatarName = user.role === 'student' ? 'Estudiante' : encodeURIComponent(user.name);
                    img.src = `https://ui-avatars.com/api/?name=${avatarName}&background=random`;
                    img.alt = user.role === 'student' ? 'Estudiante' : user.name;
                } catch (e) {}
            });
        }

        if (greetingElement) {
            if (user.role === 'student') {
                greetingElement.innerHTML = `Hola, estudiante 👋`;
            } else {
                greetingElement.innerHTML = `Hola, ${user.name.split(' ')[0]} 👋`;
            }
        }
    }

    // === TEMA ===
    setupTheme() {
        document.documentElement.setAttribute('data-theme', this.currentTheme);

        const themeToggle = document.getElementById('themeToggle') || document.querySelector('.theme-toggle');
        if (themeToggle) {
            this.updateThemeIcon(themeToggle);
            themeToggle.addEventListener('click', () => {
                this.toggleTheme();
            });
        }
    }

    toggleTheme() {
        this.currentTheme = this.currentTheme === 'light' ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', this.currentTheme);
        localStorage.setItem('theme', this.currentTheme);

        const themeToggle = document.getElementById('themeToggle');
        this.updateThemeIcon(themeToggle);

        // Animación de transición suave
        document.body.style.transition = 'background-color 0.3s ease';
    }

    updateThemeIcon(button) {
        if (!button) return;
        const icon = button.querySelector('i');
        if (icon) icon.className = this.currentTheme === 'light' ? 'fa-solid fa-moon' : 'fa-solid fa-sun';
        // ARIA and title for accessibility
        try {
            button.setAttribute('aria-pressed', (this.currentTheme === 'dark').toString());
            button.title = this.currentTheme === 'light' ? 'Cambiar a tema oscuro' : 'Cambiar a tema claro';
        } catch (e) {}
    }

    // === NAVEGACIÓN ===
    setupNavigation() {
        const sidebarItems = document.querySelectorAll('.sidebar-item');

        sidebarItems.forEach(item => {
            item.addEventListener('click', () => {
                const view = item.dataset.view;
                if (view) {
                    this.switchView(view);
                }
            });
        });
    }

    switchView(viewName) {
        // Actualizar sidebar
        document.querySelectorAll('.sidebar-item').forEach(item => {
            item.classList.remove('active');
            if (item.dataset.view === viewName) {
                item.classList.add('active');
            }
        });

        // Ocultar todas las vistas
        document.querySelectorAll('.view-container').forEach(view => {
            view.classList.remove('active');
        });

        // Mostrar vista seleccionada
        const targetView = document.getElementById(`view${this.capitalize(viewName)}`);
        if (targetView) {
            targetView.classList.add('active');
            this.currentView = viewName;

            // Cargar contenido específico de la vista
            this.loadViewContent(viewName);

            // Desplazamiento suave hasta la vista y pequeño resaltado para indicar navegación
            try {
                targetView.scrollIntoView({ behavior: 'smooth', block: 'start' });
                targetView.classList.add('jump-highlight');
                setTimeout(() => targetView.classList.remove('jump-highlight'), 900);
            } catch (e) {}
        }

        // Cerrar sidebar en móvil
        if (window.innerWidth <= 1024) {
            document.getElementById('sidebar').classList.remove('active');
        }
    }

    loadViewContent(viewName) {
        switch(viewName) {
            case 'calendar':
                this.loadCalendar();
                break;
            case 'messages':
                this.loadMessages();
                break;
            case 'grades':
                this.loadGrades();
                break;
            case 'files':
                this.loadFiles();
                break;
        }
    }

    capitalize(str) {
        return str.charAt(0).toUpperCase() + str.slice(1);
    }

    // === NOTIFICACIONES ===
    setupNotifications() {
        const bell = document.getElementById('notificationBell') || document.querySelector('.notification-bell');
        const dropdown = document.getElementById('notificationsDropdown') || document.querySelector('.notifications-dropdown');
        let badge = document.getElementById('notificationBadge');
        if (!badge && bell) badge = bell.querySelector('.badge');

        // Actualizar badge (si existe)
        const unreadCount = (typeof DataHelpers !== 'undefined') ? DataHelpers.getUnreadNotifications().length : 0;
        if (badge) {
            badge.textContent = unreadCount;
            badge.style.display = unreadCount > 0 ? 'flex' : 'none';
        }

        // Toggle dropdown (si existe)
        if (bell) {
            bell.addEventListener('click', (e) => {
                e.stopPropagation();
                if (dropdown) {
                    const isActive = dropdown.classList.toggle('active');
                    dropdown.setAttribute('aria-hidden', (!isActive).toString());
                    bell.setAttribute('aria-expanded', isActive.toString());
                }
                const userDd = document.getElementById('userDropdown') || document.querySelector('.user-dropdown');
                if (userDd) {
                    userDd.classList.remove('active');
                    userDd.setAttribute('aria-hidden', 'true');
                }
                this.loadNotifications();
            });
        }

        // Marcar todas como leídas (si existe el botón)
        const markAll = document.getElementById('markAllRead') || document.querySelector('.mark-all-read');
        if (markAll) {
            markAll.addEventListener('click', () => {
                this.markAllNotificationsRead();
            });
        }

        // Cerrar al hacer click fuera
        document.addEventListener('click', (e) => {
            if (dropdown && bell) {
                if (!dropdown.contains(e.target) && !bell.contains(e.target)) {
                    dropdown.classList.remove('active');
                    dropdown.setAttribute('aria-hidden', 'true');
                    if (bell) bell.setAttribute('aria-expanded', 'false');
                }
            }
        });

        // Actualizar badges iniciales
        this.updateNotificationBadge();
    }

    loadNotifications() {
        const container = document.getElementById('notificationsList') || document.querySelector('.notifications-list');
        const notifications = AppData.notifications;

        if (!container) return;

        if (notifications.length === 0) {
            container.innerHTML = '<div class="empty-state"><p>No tienes notificaciones</p></div>';
            return;
        }

        container.innerHTML = notifications.map(notif => `
            <div class="notification-item ${!notif.read ? 'unread' : ''}" data-id="${notif.id}">
                <div class="notification-icon ${notif.type}">
                    <i class="fa-solid ${notif.icon}"></i>
                </div>
                <div class="notification-content">
                    <h4>${notif.title}</h4>
                    <p>${notif.message}</p>
                    <span class="notification-time">${notif.time}</span>
                </div>
            </div>
        `).join('');

        // Event listeners para cada notificación
        container.querySelectorAll('.notification-item').forEach(item => {
            item.addEventListener('click', () => {
                const id = parseInt(item.dataset.id);
                this.markNotificationRead(id);
            });
        });
    }

    markNotificationRead(id) {
        const notification = AppData.notifications.find(n => n.id === id);
        if (notification) {
            notification.read = true;
            this.updateNotificationBadge();
            this.loadNotifications();
        }
    }

    markAllNotificationsRead() {
        AppData.notifications.forEach(n => n.read = true);
        this.updateNotificationBadge();
        this.loadNotifications();
        this.showToast('Todas las notificaciones marcadas como leídas', 'success');
    }

    updateNotificationBadge() {
        const badge = document.getElementById('notificationBadge');
        const unreadNotifications = (typeof DataHelpers !== 'undefined') ? DataHelpers.getUnreadNotifications().length : 0;
        const unreadMessages = (typeof DataHelpers !== 'undefined') ? DataHelpers.getUnreadMessages().length : 0;
        const totalUnread = unreadNotifications + unreadMessages;
        if (badge) {
            badge.textContent = totalUnread;
            badge.style.display = totalUnread > 0 ? 'flex' : 'none';
        }

        // También actualizamos el badge de Mensajes en la barra lateral
        this.updateMessagesBadge();
    }

    updateMessagesBadge() {
        const count = (typeof DataHelpers !== 'undefined') ? DataHelpers.getUnreadMessages().length : 0;
        const el = document.querySelector('.sidebar-item[data-view="messages"] .badge-mini');
        if (el) {
            el.textContent = count;
            el.style.display = count > 0 ? 'inline-block' : 'none';
        }
    }

    // === DROPDOWN USUARIO ===
    setupUserDropdown() {
        const userProfile = document.getElementById('userProfile') || document.querySelector('.user-profile');
        const dropdown = document.getElementById('userDropdown') || document.querySelector('.user-dropdown');

        if (userProfile) {
            userProfile.addEventListener('click', (e) => {
                e.stopPropagation();
                if (dropdown) dropdown.classList.toggle('active');
                const notDd = document.getElementById('notificationsDropdown') || document.querySelector('.notifications-dropdown');
                if (notDd) notDd.classList.remove('active');
            });
        }

        // Botones de perfil y ajustes (icons)
        const profileBtn = document.getElementById('profileBtn');
        const settingsBtn = document.getElementById('settingsBtn');
        const profileLink = document.getElementById('profileLink');
        const settingsLink = document.getElementById('settingsLink');

        if (profileBtn) {
            profileBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                // Abrir dropdown o navegar a perfil
                if (dropdown) {
                    const isActive = dropdown.classList.toggle('active');
                    dropdown.setAttribute('aria-hidden', (!isActive).toString());
                }
                if (profileLink && profileLink.getAttribute('href') === '#') {
                    // evitar navegación si es placeholder
                    return;
                }
            });
        }

        if (settingsBtn) {
            settingsBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                if (settingsLink && settingsLink.getAttribute('href') !== '#') {
                    window.location.href = settingsLink.getAttribute('href');
                } else {
                    // si es placeholder, abrir dropdown también
                    if (dropdown) {
                        const isActive = dropdown.classList.toggle('active');
                        dropdown.setAttribute('aria-hidden', (!isActive).toString());
                    }
                }
            });
        }

        // Cerrar al hacer click fuera
        document.addEventListener('click', (e) => {
            if (dropdown && userProfile) {
                if (!dropdown.contains(e.target) && !userProfile.contains(e.target)) {
                    dropdown.classList.remove('active');
                }
            }
        });

        // Logout
        const logoutLink = document.getElementById('logoutLink') || document.querySelector('.logout-link');
        if (logoutLink) {
            logoutLink.addEventListener('click', (e) => {
                e.preventDefault();
                this.logout();
            });
        }
    }

    logout() {
        sessionStorage.removeItem('userData');
        // Revocar autenticación docente en la sesión y restablecer rol cliente
        sessionStorage.removeItem('teacherAuthenticated');
        try { localStorage.setItem('aulesRole', 'student'); } catch (e) {}
        this.showToast('Sesión cerrada correctamente', 'success');
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1000);
    }

    // === SIDEBAR ===
    setupSidebar() {
        const menuToggle = document.getElementById('menuToggle') || document.querySelector('.menu-toggle');
        const sidebar = document.getElementById('sidebar');

        if (menuToggle && sidebar) {
            menuToggle.addEventListener('click', () => {
                sidebar.classList.toggle('active');
            });
        }

        // Cerrar sidebar al hacer click fuera en móvil
        document.addEventListener('click', (e) => {
            if (window.innerWidth <= 1024) {
                if (sidebar && menuToggle) {
                    if (!sidebar.contains(e.target) && !menuToggle.contains(e.target)) {
                        sidebar.classList.remove('active');
                    }
                }
            }
        });
    }

    // === DASHBOARD ===
    loadDashboard() {
        this.renderCourses(AppData.courses);
        this.updatePendingTasks();
        // rellenar pequeños resúmenes en la vista principal (calendario, mensajes, notas)
        this.renderDashboardSummaries();
    }

    renderDashboardSummaries() {
        // Calendario - eventos próximos
        const upContainer = document.getElementById('dashboardUpcomingEvents');
        if (upContainer) {
            const events = (typeof DataHelpers !== 'undefined' && typeof DataHelpers.getUpcomingEvents === 'function') ? DataHelpers.getUpcomingEvents(3) : (AppData.events || []).slice(0,3);
            if (!events || events.length === 0) {
                upContainer.innerHTML = '<div class="empty-state"><p>No hay eventos próximos</p></div>';
            } else {
                upContainer.innerHTML = events.map(ev => `
                    <div class="event-item">
                        <div class="event-info"><strong>${ev.title}</strong><span class="event-time">${ev.date}</span></div>
                        <p class="event-loc">${ev.location || ''}</p>
                    </div>
                `).join('');
            }
        }

        // Mensajes - preview 3
        const msgsContainer = document.getElementById('dashboardMessagesList');
        if (msgsContainer) {
            const messages = AppData.messages ? AppData.messages.slice(0,3) : [];
            if (!messages || messages.length === 0) {
                msgsContainer.innerHTML = '<div class="empty-state"><p>No hay mensajes</p></div>';
            } else {
                msgsContainer.innerHTML = messages.map(m => `
                    <div class="mini-message ${!m.read ? 'unread' : ''}" data-id="${m.id}">
                        <div class="mini-message-header"><strong>${m.sender}</strong><span class="mini-time">${m.date || ''}</span></div>
                        <p class="mini-body">${m.preview || (m.fullMessage ? m.fullMessage.slice(0,80) : '')}</p>
                        <div class="mini-actions"><button class="open-message" data-id="${m.id}">Abrir</button></div>
                    </div>
                `).join('');

                msgsContainer.querySelectorAll('.open-message').forEach(btn => {
                    btn.addEventListener('click', (e) => {
                        e.stopPropagation();
                        const id = parseInt(btn.dataset.id);
                        this.switchView('messages');
                        setTimeout(() => {
                            if (typeof this.showMessage === 'function') this.showMessage(id);
                        }, 250);
                    });
                });
            }
        }

        // Notas - preview
        const gradesContainer = document.getElementById('dashboardGradesList');
        if (gradesContainer) {
            const grades = AppData.grades ? AppData.grades.slice(0,3) : [];
            if (!grades || grades.length === 0) {
                gradesContainer.innerHTML = '<div class="empty-state"><p>No hay notas</p></div>';
            } else {
                gradesContainer.innerHTML = grades.map(g => `
                    <div class="grade-item"><strong>${g.courseName}</strong><span class="grade-value">${(typeof g.average === 'number') ? g.average.toFixed(1) : '—'}</span></div>
                `).join('');
            }
        }

        // enlaces 'Ver todos' dentro de las tarjetas
        document.querySelectorAll('.dashboard-summaries .view-all').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const view = link.dataset.view;
                if (view) this.switchView(view);
            });
        });

        // Actualizar badges visuales por si hubiesen cambiado
        this.updateMessagesBadge();
        this.updateNotificationBadge();
    }

    renderCourses(courses) {
        const container = document.getElementById('coursesGrid');
        if (!container) return;

        if (!courses || courses.length === 0) {
            container.innerHTML = '<div class="empty-state"><i class="fa-solid fa-inbox"></i><p>No se encontraron módulos</p></div>';
            return;
        }

        container.innerHTML = courses.map(course => {
            const hasTasks = course.tasks.length > 0;
            const progressColor = course.progress >= 70 ? '#2ecc71' : course.progress >= 40 ? '#f1c40f' : '#e74c3c';

            return `
                <div class="course-card" data-course="${course.id}">
                    <div class="course-img" style="background-image: url('${course.image}');">
                        <span class="course-badge">${course.badge}</span>
                    </div>
                    <div class="course-content">
                        <h3>${course.name}</h3>
                        <p class="prof-name">${course.teacher}</p>
                        
                        <div class="progress-container">
                            <div class="progress-info">
                                <span>Progreso</span>
                                <span>${course.progress}%</span>
                            </div>
                            <div class="progress-bar">
                                <div class="fill" style="width: ${course.progress}%; background: ${progressColor};"></div>
                            </div>
                        </div>

                        <div class="card-footer">
                            ${hasTasks ? 
                                `<span class="task-alert"><i class="fa-solid fa-circle-exclamation"></i> ${course.tasks.length} Tarea${course.tasks.length > 1 ? 's' : ''}</span>` :
                                `<span class="status-ok"><i class="fa-solid fa-check"></i> Al día</span>`
                            }
                            <button class="btn-course">Entrar</button>
                        </div>
                    </div>
                </div>
            `;
        }).join('');

        // Event listeners
        container.querySelectorAll('.course-card').forEach(card => {
            card.addEventListener('click', (e) => {
                if (!e.target.classList.contains('btn-course')) {
                    const courseId = card.dataset.course;
                    this.openCourse(courseId);
                }
            });

            card.querySelector('.btn-course').addEventListener('click', (e) => {
                e.stopPropagation();
                const courseId = card.dataset.course;
                this.openCourse(courseId);
            });
        });
    }

    openCourse(courseId) {
        const course = DataHelpers.getCourseById(courseId);
        this.showToast(`Abriendo ${course.name}...`, 'info');
        // Aquí iría la navegación a la página del curso
    }

    updatePendingTasks() {
        const pendingTasks = DataHelpers.getPendingTasks();
        const countElement = document.getElementById('pendingTasksCount');
        if (countElement) {
            countElement.textContent = `${pendingTasks.length} tarea${pendingTasks.length !== 1 ? 's' : ''} pendiente${pendingTasks.length !== 1 ? 's' : ''}`;
        }
    }

    // === BÚSQUEDA ===
    setupSearch() {
        const searchInput = document.getElementById('searchCourses');
        if (!searchInput) return;
        let searchTimeout;

        searchInput.addEventListener('input', (e) => {
            clearTimeout(searchTimeout);
            searchTimeout = setTimeout(() => {
                const query = e.target.value.trim();
                if (query.length > 0) {
                    const results = DataHelpers.searchCourses(query);
                    this.renderCourses(results);
                } else {
                    this.renderCourses(DataHelpers.filterCourses(this.currentFilter));
                }
            }, 300);
        });
    }

    // === FILTROS ===
    setupFilters() {
        const filterBtns = document.querySelectorAll('.filter-btn');
        if (!filterBtns || filterBtns.length === 0) return;

        filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                filterBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');

                const filter = btn.dataset.filter;
                this.currentFilter = filter;

                const searchInput = document.getElementById('searchCourses');
                if (searchInput) searchInput.value = '';

                const courses = DataHelpers.filterCourses(filter);
                this.renderCourses(courses);
            });
        });
    }

    // === UTILIDADES ===
    showToast(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        
        const icons = {
            success: 'fa-circle-check',
            error: 'fa-circle-exclamation',
            warning: 'fa-triangle-exclamation',
            info: 'fa-circle-info'
        };

        const colors = {
            success: '#2ecc71',
            error: '#e74c3c',
            warning: '#f1c40f',
            info: '#3498db'
        };

        toast.innerHTML = `
            <i class="fa-solid ${icons[type]}"></i>
            <span>${message}</span>
        `;

        toast.style.cssText = `
            position: fixed;
            bottom: 30px;
            right: 30px;
            background: ${colors[type]};
            color: white;
            padding: 15px 20px;
            border-radius: 8px;
            box-shadow: 0 5px 15px rgba(0,0,0,0.3);
            z-index: 10000;
            display: flex;
            align-items: center;
            gap: 10px;
            animation: slideInUp 0.3s ease;
            font-weight: 500;
        `;

        document.body.appendChild(toast);

        setTimeout(() => {
            toast.style.animation = 'slideOutDown 0.3s ease';
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }

    // === DOCENTE: Bienvenida y creación de curso ===
    showTeacherWelcomeIfNeeded() {
        try {
            const show = sessionStorage.getItem('showTeacherWelcome');
            if (!show) return;
            // Solo mostrar si el usuario actual es docente
            const ud = sessionStorage.getItem('userData');
            const user = ud ? JSON.parse(ud) : null;
            if (!user || user.role !== 'teacher') return;

            // Crear banner + modal con opciones
            const backdrop = document.createElement('div');
            backdrop.className = 'modal-backdrop';

            const modal = document.createElement('div');
            modal.className = 'modal';
            modal.innerHTML = `
                <div class="modal-header">
                    <div class="modal-title">Bienvenido, ${user.name.split(' ')[0]}</div>
                    <button class="btn-secondary" id="closeTeacherWelcome">Cerrar</button>
                </div>
                <div class="modal-body">
                    <div class="teacher-welcome-banner">
                        <i class="fa-solid fa-chalkboard fa-2x" style="color:#7b4397"></i>
                        <div>
                            <strong>Modo Docente activado</strong>
                            <div style="font-size:0.95rem; color:var(--text-light);">¿Quieres crear un curso ahora o gestionar tus recursos?</div>
                        </div>
                    </div>
                </div>
                <div class="modal-actions">
                    <button class="btn-secondary" id="dismissWelcome">Ahora no</button>
                    <button class="btn-teacher" id="startCreateCourse"><i class="fa-solid fa-plus"></i> Crear curso</button>
                </div>
            `;

            backdrop.appendChild(modal);
            document.body.appendChild(backdrop);

            // Listeners
            document.getElementById('closeTeacherWelcome').addEventListener('click', () => { backdrop.remove(); sessionStorage.removeItem('showTeacherWelcome'); });
            document.getElementById('dismissWelcome').addEventListener('click', () => { backdrop.remove(); sessionStorage.removeItem('showTeacherWelcome'); });
            document.getElementById('startCreateCourse').addEventListener('click', () => { backdrop.remove(); sessionStorage.removeItem('showTeacherWelcome'); this.openCreateCourseModal(); });

        } catch (e) { /* no break */ }
    }

    showStudentWelcomeIfNeeded() {
        try {
            const show = sessionStorage.getItem('showStudentWelcome');
            if (!show) return;
            // Solo mostrar si el usuario actual es estudiante
            const ud = sessionStorage.getItem('userData');
            const user = ud ? JSON.parse(ud) : null;
            if (!user || user.role !== 'student') return;

            const backdrop = document.createElement('div');
            backdrop.className = 'modal-backdrop';

            const modal = document.createElement('div');
            modal.className = 'modal';
            modal.innerHTML = `
                <div class="modal-header">
                    <div class="modal-title">Hola, estudiante</div>
                    <button class="btn-secondary" id="closeStudentWelcome">Cerrar</button>
                </div>
                <div class="modal-body">
                    <div class="teacher-welcome-banner" style="background: linear-gradient(90deg, rgba(43,155,216,0.08), rgba(74,144,226,0.04)); border:1px solid rgba(43,155,216,0.06);">
                        <i class="fa-solid fa-user-graduate fa-2x" style="color:#2b9bd8"></i>
                        <div>
                            <strong>Hola, estudiante</strong>
                            <div style="font-size:0.95rem; color:var(--text-light);">Bienvenido/a — aquí tienes un resumen rápido de tus tareas y mensajes.</div>
                        </div>
                    </div>
                </div>
                <div class="modal-actions">
                    <button class="btn-secondary" id="dismissStudentWelcome">Ahora no</button>
                    <button class="btn-primary" id="goToTasks">Ver mis tareas</button>
                </div>
            `;

            backdrop.appendChild(modal);
            document.body.appendChild(backdrop);

            document.getElementById('closeStudentWelcome').addEventListener('click', () => { backdrop.remove(); sessionStorage.removeItem('showStudentWelcome'); });
            document.getElementById('dismissStudentWelcome').addEventListener('click', () => { backdrop.remove(); sessionStorage.removeItem('showStudentWelcome'); });
            document.getElementById('goToTasks').addEventListener('click', () => { backdrop.remove(); sessionStorage.removeItem('showStudentWelcome'); this.switchView('courses'); });
        } catch (e) { /* no break */ }
    }

    openCreateCourseModal() {
        // Modal para crear curso
        const backdrop = document.createElement('div');
        backdrop.className = 'modal-backdrop';

        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.innerHTML = `
            <div class="modal-header">
                <div class="modal-title">Crear nuevo curso</div>
                <button class="btn-secondary" id="closeCreateCourse">×</button>
            </div>
            <div class="modal-body">
                <label>Nombre del curso</label>
                <input id="newCourseName" type="text" placeholder="Nombre del curso" />
                <label style="margin-top:8px;">Descripción</label>
                <textarea id="newCourseDesc" placeholder="Descripción breve..."></textarea>
            </div>
            <div class="modal-actions">
                <button class="btn-secondary" id="cancelCreateCourse">Cancelar</button>
                <button class="btn-teacher" id="confirmCreateCourse"><i class="fa-solid fa-circle-plus"></i> Crear</button>
            </div>
        `;

        backdrop.appendChild(modal);
        document.body.appendChild(backdrop);

        document.getElementById('closeCreateCourse').addEventListener('click', () => backdrop.remove());
        document.getElementById('cancelCreateCourse').addEventListener('click', () => backdrop.remove());

        document.getElementById('confirmCreateCourse').addEventListener('click', () => {
            const name = document.getElementById('newCourseName').value.trim();
            const desc = document.getElementById('newCourseDesc').value.trim();
            if (!name) {
                this.showToast('El nombre del curso es obligatorio', 'error');
                return;
            }

            // Crear curso simulado y añadir a AppData
            const newCourse = {
                id: 'custom-' + Date.now(),
                name: name,
                code: name.split(' ').map(w=>w[0]).join('').toUpperCase(),
                badge: 'Nuevo',
                teacher: (JSON.parse(sessionStorage.getItem('userData')) || {}).name || 'Docente',
                image: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=600&q=80',
                progress: 0,
                status: 'active',
                tasks: [],
                lastActivity: new Date().toISOString(),
                description: desc
            };

            AppData.courses.unshift(newCourse);
            this.renderCourses(AppData.courses);
            backdrop.remove();
            this.showToast('Curso creado correctamente', 'success');
        });
    }
}

// Añadir animaciones para toast
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInUp {
        from {
            transform: translateY(100px);
            opacity: 0;
        }
        to {
            transform: translateY(0);
            opacity: 1;
        }
    }

    @keyframes slideOutDown {
        from {
            transform: translateY(0);
            opacity: 1;
        }
        to {
            transform: translateY(100px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// Inicializar cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    window.dashboard = new AulesDashboard();
});