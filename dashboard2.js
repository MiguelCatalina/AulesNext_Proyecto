// =========================================
// EXTENSIÓN DE MÉTODOS PARA AulesDashboard
// Añadir al final de dashboard.js
// =========================================

// === CALENDARIO ===
AulesDashboard.prototype.loadCalendar = function() {
    this.renderCalendar();
    this.renderUpcomingEvents();
    this.setupCalendarNavigation();
};

AulesDashboard.prototype.renderCalendar = function() {
    const grid = document.getElementById('calendarGrid');
    const monthTitle = document.getElementById('currentMonth');

    // Si el calendario no está en la página, salir silenciosamente
    if (!grid || !monthTitle) return;

    const year = this.currentMonth.getFullYear();
    const month = this.currentMonth.getMonth();

    // Actualizar título
    const monthNames = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
                        'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
    monthTitle.textContent = `${monthNames[month]} ${year}`;

    // Calcular días del mes
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const today = new Date();

    let html = '<div class="calendar-weekdays">';
    ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'].forEach(day => {
        html += `<div class="weekday">${day}</div>`;
    });
    html += '</div><div class="calendar-days">';

    // Días vacíos antes del primer día
    for (let i = 0; i < firstDay; i++) {
        html += '<div class="calendar-day empty"></div>';
    }

    // Días del mes
    for (let day = 1; day <= daysInMonth; day++) {
        const currentDate = new Date(year, month, day);
        const isToday = currentDate.toDateString() === today.toDateString();
        const dateStr = currentDate.toISOString().split('T')[0];
        
        const dayEvents = AppData.calendarEvents.filter(e => e.date === dateStr);
        const hasEvents = dayEvents.length > 0;

        html += `
            <div class="calendar-day ${isToday ? 'today' : ''} ${hasEvents ? 'has-events' : ''}" data-date="${dateStr}">
                <span class="day-number">${day}</span>
                ${hasEvents ? `<div class="event-dots">${dayEvents.map(e => `<span class="dot" style="background: ${e.color}"></span>`).join('')}</div>` : ''}
            </div>
        `;
    }

    html += '</div>';
    grid.innerHTML = html;

    // Event listeners
    const self = this;
    grid.querySelectorAll('.calendar-day:not(.empty)').forEach(day => {
        day.addEventListener('click', () => {
            const date = day.dataset.date;
            self.showDayEvents(date);
        });
    });
};

AulesDashboard.prototype.setupCalendarNavigation = function() {
    const self = this;
    
    const prevBtn = document.getElementById('prevMonth');
    const nextBtn = document.getElementById('nextMonth');
    
    // Si faltan botones, salir
    if (!prevBtn || !nextBtn) return;
    
    // Limpiar listeners anteriores (clonar nodos solo si existen padres)
    const newPrevBtn = prevBtn.cloneNode(true);
    const newNextBtn = nextBtn.cloneNode(true);
    if (prevBtn.parentNode) prevBtn.parentNode.replaceChild(newPrevBtn, prevBtn);
    if (nextBtn.parentNode) nextBtn.parentNode.replaceChild(newNextBtn, nextBtn);
    
    newPrevBtn.addEventListener('click', () => {
        self.currentMonth.setMonth(self.currentMonth.getMonth() - 1);
        self.renderCalendar();
    });

    newNextBtn.addEventListener('click', () => {
        self.currentMonth.setMonth(self.currentMonth.getMonth() + 1);
        self.renderCalendar();
    });
};

AulesDashboard.prototype.renderUpcomingEvents = function() {
    const container = document.getElementById('upcomingEvents');
    const events = (typeof DataHelpers !== 'undefined') ? DataHelpers.getUpcomingEvents() : [];

    if (!container) return;

    if (events.length === 0) {
        container.innerHTML = '<p style="color: var(--text-light); text-align: center; padding: 20px;">No hay eventos próximos</p>';
        return;
    }

    container.innerHTML = events.map(event => {
        const daysUntil = DataHelpers.daysUntil(event.date);
        const dateText = daysUntil === 0 ? 'Hoy' : daysUntil === 1 ? 'Mañana' : `En ${daysUntil} días`;

        return `
            <div class="event-item" style="border-left: 4px solid ${event.color}">
                <div class="event-header">
                    <strong>${event.title}</strong>
                    <span class="event-date">${dateText}</span>
                </div>
                <div class="event-details">
                    <span><i class="fa-solid fa-book"></i> ${event.course}</span>
                    <span><i class="fa-solid fa-clock"></i> ${event.time}</span>
                </div>
            </div>
        `;
    }).join('');
};

AulesDashboard.prototype.showDayEvents = function(date) {
    const events = (AppData.calendarEvents || []).filter(e => e.date === date);
    
    if (events.length === 0) {
        this.showToast('No hay eventos en esta fecha', 'info');
        return;
    }

    const formattedDate = (typeof DataHelpers !== 'undefined' && DataHelpers.formatDate) ? DataHelpers.formatDate(date) : date;
    const eventsList = events.map(e => `• ${e.title} (${e.time})`).join('<br>');
    this.showToast(`<strong>${formattedDate}</strong><br><br>${eventsList}`, 'info');
};

// === MENSAJES ===
AulesDashboard.prototype.loadMessages = function() {
    const container = document.getElementById('messagesList');
    const messages = AppData.messages || [];

    if (!container) return;

    if (messages.length === 0) {
        container.innerHTML = '<div class="empty-state"><i class="fa-regular fa-envelope"></i><p>No tienes mensajes</p></div>';
        return;
    }

    container.innerHTML = messages.map(msg => `
        <div class="message-item ${!msg.read ? 'unread' : ''}" data-id="${msg.id}">
            <img src="${msg.avatar}" alt="${msg.sender}">
            <div class="message-info">
                <div class="message-header">
                    <strong>${msg.sender}</strong>
                    <span class="message-date">${this.formatMessageDate(msg.date)}</span>
                </div>
                <div class="message-subject">${msg.subject}</div>
                <div class="message-preview">${msg.preview}</div>
            </div>
            ${!msg.read ? '<span class="unread-indicator"></span>' : ''}
        </div>
    `).join('');

    // Event listeners
    const self = this;
    container.querySelectorAll('.message-item').forEach(item => {
        item.addEventListener('click', () => {
            const id = parseInt(item.dataset.id);
            self.showMessage(id);
        });
    });
};

AulesDashboard.prototype.showMessage = function(id) {
    const message = AppData.messages.find(m => m.id === id);
    if (!message) return;

    const detailContainer = document.getElementById('messageDetail');
    if (!detailContainer) return;
    
    detailContainer.innerHTML = `
        <div class="message-full">
            <div class="message-full-header">
                <div class="sender-info">
                    <img src="${message.avatar}" alt="${message.sender}">
                    <div>
                        <strong>${message.sender}</strong>
                        <span>${message.senderRole} - ${message.course}</span>
                    </div>
                </div>
                <span class="message-full-date">${this.formatMessageDate(message.date)}</span>
            </div>
            <h3 class="message-subject">${message.subject}</h3>
            <div class="message-body">${message.fullMessage.replace(/\n/g, '<br>')}</div>
            <div class="message-actions">
                <button class="btn-primary"><i class="fa-solid fa-reply"></i> Responder</button>
                <button class="btn-secondary"><i class="fa-solid fa-trash"></i> Eliminar</button>
            </div>
        </div>
    `;

    message.read = true;
    this.loadMessages();
    // Actualizar badges cuando se lee un mensaje
    if (typeof this.updateMessagesBadge === 'function') this.updateMessagesBadge();
    if (typeof this.updateNotificationBadge === 'function') this.updateNotificationBadge();
};

AulesDashboard.prototype.formatMessageDate = function(dateString) {
    const date = new Date(dateString);
    const today = new Date();
    const diffDays = Math.floor((today - date) / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Hoy ' + date.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
    if (diffDays === 1) return 'Ayer ' + date.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
    return date.toLocaleDateString('es-ES');
};

// === CALIFICACIONES ===
AulesDashboard.prototype.loadGrades = function() {
    const container = document.getElementById('gradesContainer');
    const grades = AppData.grades || [];

    if (!container) return;

    if (grades.length === 0) {
        container.innerHTML = '<div class="empty-state"><i class="fa-solid fa-chart-line"></i><p>No hay calificaciones disponibles</p></div>';
        return;
    }

    // Vista resumen: mostrar nombre de asignatura y media
    container.innerHTML = grades.map(course => `
        <div class="grade-summary-card" data-course="${course.courseName}">
            <div class="grade-summary-left">
                <h3>${course.courseName}</h3>
                <div class="grade-meta">${(course.evaluations && course.evaluations.length) ? course.evaluations.length + ' evaluaciones' : 'Sin evaluaciones'}</div>
            </div>
            <div class="grade-summary-right">
                <div class="grade-average ${this.getGradeClass(course.average)}">
                    ${(typeof course.average === 'number') ? course.average.toFixed(1) : '—'}
                </div>
                <button class="btn-secondary view-grade-details" data-course="${course.courseName}">Ver detalles</button>
            </div>
        </div>
    `).join('');

    // Listeners para ver detalles
    const self = this;
    container.querySelectorAll('.view-grade-details').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const name = btn.dataset.course;
            self.showGradeDetails(name);
        });
    });
};

// Mostrar detalle de una asignatura concreta
AulesDashboard.prototype.showGradeDetails = function(courseName) {
    const container = document.getElementById('gradesContainer');
    const grades = AppData.grades || [];
    const course = grades.find(c => c.courseName === courseName);

    if (!container) return;
    if (!course) {
        this.showToast('No se encontró la asignatura', 'error');
        return;
    }

    container.innerHTML = `
        <div class="grade-card">
            <div class="grade-header">
                <h3>${course.courseName}</h3>
                <div>
                    <button class="btn-secondary" id="backToGrades">← Volver</button>
                </div>
                <div class="grade-average ${this.getGradeClass(course.average)}" style="margin-left:auto;">
                    Promedio: <strong>${(typeof course.average === 'number') ? course.average.toFixed(1) : '—'}</strong>
                </div>
            </div>

            <div class="grade-table">
                <table>
                    <thead>
                        <tr>
                            <th>Evaluación</th>
                            <th>Nota</th>
                            <th>Peso</th>
                            <th>Fecha</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${course.evaluations.map(evaluation => `
                            <tr>
                                <td>${evaluation.name}</td>
                                <td class="${(typeof evaluation.grade === 'number') ? this.getGradeClass(evaluation.grade) : ''}">
                                    ${
                                        (typeof evaluation.grade === 'number')
                                            ? `<strong>${evaluation.grade.toFixed(1)}</strong>`
                                            : `<em>Pendiente</em>`
                                    }
                                </td>
                                <td>${evaluation.weight}%</td>
                                <td>${evaluation.date}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        </div>
    `;

    // Back button
    const backBtn = document.getElementById('backToGrades');
    if (backBtn) backBtn.addEventListener('click', () => this.loadGrades());
};

AulesDashboard.prototype.getGradeClass = function(grade) {
    if (grade >= 9) return 'grade-excellent';
    if (grade >= 7) return 'grade-good';
    if (grade >= 5) return 'grade-pass';
    return 'grade-fail';
};

// === ARCHIVOS ===
AulesDashboard.prototype.loadFiles = function() {
    const container = document.getElementById('filesGrid');
    const files = AppData.files || [];

    if (!container) return;

    if (files.length === 0) {
        container.innerHTML = '<div class="empty-state"><i class="fa-solid fa-folder-open"></i><p>No tienes archivos guardados</p></div>';
        return;
    }

    const self = this;
    container.innerHTML = files.map(file => `
        <div class="file-card">
            <div class="file-icon" style="color: ${file.color}">
                <i class="fa-solid ${file.icon}"></i>
            </div>
            <div class="file-info">
                <h4>${file.name}</h4>
                <div class="file-meta">
                    <span><i class="fa-solid fa-book"></i> ${file.course}</span>
                    <span><i class="fa-solid fa-calendar"></i> ${file.uploadDate}</span>
                    <span><i class="fa-solid fa-file"></i> ${file.size}</span>
                </div>
            </div>
            <div class="file-actions">
                <button class="file-action download-btn" title="Descargar">
                    <i class="fa-solid fa-download"></i>
                </button>
                <button class="file-action share-btn" title="Compartir">
                    <i class="fa-solid fa-share"></i>
                </button>
                <button class="file-action delete-btn" title="Eliminar">
                    <i class="fa-solid fa-trash"></i>
                </button>
            </div>
        </div>
    `).join('');

    // Event listeners
    container.querySelectorAll('.download-btn').forEach(btn => {
        btn.addEventListener('click', () => self.showToast('Archivo descargado', 'success'));
    });
    
    container.querySelectorAll('.share-btn').forEach(btn => {
        btn.addEventListener('click', () => self.showToast('Archivo compartido', 'success'));
    });
    
    container.querySelectorAll('.delete-btn').forEach(btn => {
        btn.addEventListener('click', () => self.showToast('Archivo eliminado', 'success'));
    });
};

// === ESTILOS CSS ADICIONALES ===
const additionalStyles = document.createElement('style');
additionalStyles.textContent = `
    /* CALENDARIO */
    .calendar-container {
        background: var(--glass-bg);
        padding: 25px;
        border-radius: 16px;
        backdrop-filter: blur(10px);
        box-shadow: var(--card-shadow);
        border: 1px solid var(--glass-border);
    }

    .calendar-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 20px;
    }

    .calendar-header h3 {
        font-size: 1.6rem;
    }

    .calendar-nav {
        padding: 10px 15px;
        background: var(--primary);
        color: white;
        border-radius: 8px;
        transition: var(--transition);
        border: none;
        cursor: pointer;
    }

    .calendar-nav:hover {
        background: var(--primary-dark);
    }

    .calendar-weekdays {
        display: grid;
        grid-template-columns: repeat(7, 1fr);
        gap: 5px;
        margin-bottom: 10px;
    }

    .weekday {
        text-align: center;
        font-weight: 600;
        color: var(--text-light);
        padding: 10px;
        font-size: 0.95rem;
    }

    .calendar-grid { width: 100%; margin-top: 10px; }

    .calendar-days {
        display: grid;
        grid-template-columns: repeat(7, 1fr);
        gap: 14px; /* aumentado para permitir separación entre días */
        grid-auto-rows: 110px; /* filas más altas para calendario grande */
    }

    .calendar-day {
        aspect-ratio: 1.2;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: flex-start;
        padding: 14px;
        background: var(--card-bg);
        border-radius: 10px;
        cursor: pointer;
        transition: var(--transition);
        position: relative;
        min-height: 110px;
    }

    .calendar-day:not(.empty):hover {
        background: var(--glass-border);
        transform: scale(1.05);
    }

    .calendar-day.today {
        background: var(--primary);
        color: white;
        font-weight: 700;
    }

    .calendar-day.empty {
        background: transparent;
        cursor: default;
    }

    .day-number {
        font-size: 0.9rem;
    }

    .event-dots {
        display: flex;
        gap: 3px;
        margin-top: 5px;
    }

    .dot {
        width: 6px;
        height: 6px;
        border-radius: 50%;
    }

    .calendar-events {
        margin-top: 30px;
    }

    .calendar-events h4 {
        margin-bottom: 15px;
        color: var(--primary-dark);
    }

    .event-item {
        background: var(--card-bg);
        padding: 15px;
        border-radius: 8px;
        margin-bottom: 10px;
    }

    .event-header {
        display: flex;
        justify-content: space-between;
        margin-bottom: 10px;
    }

    .event-date {
        color: var(--text-light);
        font-size: 0.85rem;
    }

    .event-details {
        display: flex;
        gap: 20px;
        font-size: 0.85rem;
        color: var(--text-light);
    }

    /* MENSAJES */
    .messages-layout {
        display: grid;
        grid-template-columns: 420px 1fr; /* lista más ancha para mayor usabilidad */
        gap: 24px;
        min-height: 640px;
    }

    .messages-list {
        background: var(--glass-bg);
        border-radius: 16px;
        padding: 18px;
        overflow-y: auto;
        max-height: calc(100vh - 200px);
        border: 1px solid var(--glass-border);
    }

    .message-item {
        display: flex;
        gap: 15px;
        padding: 15px;
        border-radius: 8px;
        cursor: pointer;
        transition: var(--transition);
        position: relative;
        margin-bottom: 10px;
    }

    .message-item:hover {
        background: var(--glass-border);
    }

    .message-item.unread {
        background: rgba(74, 144, 226, 0.1);
    }

    .message-item img {
        width: 50px;
        height: 50px;
        border-radius: 50%;
        flex-shrink: 0;
    }

    .message-info {
        flex: 1;
        overflow: hidden;
    }

    .message-header {
        display: flex;
        justify-content: space-between;
        margin-bottom: 5px;
    }

    .message-date {
        font-size: 0.75rem;
        color: var(--text-light);
    }

    .message-subject {
        font-weight: 600;
        margin-bottom: 5px;
    }

    .message-preview {
        font-size: 0.85rem;
        color: var(--text-light);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .unread-indicator {
        position: absolute;
        right: 10px;
        top: 50%;
        transform: translateY(-50%);
        width: 10px;
        height: 10px;
        background: var(--primary);
        border-radius: 50%;
    }

    .message-detail {
        background: var(--glass-bg);
        border-radius: 16px;
        padding: 30px;
        overflow-y: auto;
        border: 1px solid var(--glass-border);
    }

    .message-full-header {
        display: flex;
        justify-content: space-between;
        margin-bottom: 20px;
        padding-bottom: 20px;
        border-bottom: 1px solid var(--glass-border);
    }

    .sender-info {
        display: flex;
        gap: 15px;
        align-items: center;
    }

    .sender-info img {
        width: 60px;
        height: 60px;
        border-radius: 50%;
    }

    .message-body {
        line-height: 1.8;
        margin: 30px 0;
        color: var(--text-main);
    }

    .message-actions {
        display: flex;
        gap: 15px;
        margin-top: 30px;
        padding-top: 20px;
        border-top: 1px solid var(--glass-border);
    }

    .btn-secondary {
        padding: 10px 20px;
        background: transparent;
        border: 2px solid var(--text-light);
        color: var(--text-light);
        border-radius: 8px;
        font-weight: 600;
        display: flex;
        align-items: center;
        gap: 8px;
        transition: var(--transition);
        cursor: pointer;
    }

    .btn-secondary:hover {
        border-color: var(--primary);
        color: var(--primary);
    }

    /* CALIFICACIONES */
    .grades-container {
        display: flex;
        flex-direction: column;
        gap: 25px;
    }

    .grade-card {
        background: var(--glass-bg);
        border-radius: 16px;
        padding: 32px;
        backdrop-filter: blur(10px);
        box-shadow: var(--card-shadow);
        border: 1px solid var(--glass-border);
        min-height: 240px;
    }

    .grade-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 20px;
        padding-bottom: 15px;
        border-bottom: 2px solid var(--glass-border);
    }

    .grade-average {
        padding: 10px 20px;
        border-radius: 20px;
        font-size: 1.1rem;
    }

    .grade-excellent { background: rgba(46, 204, 113, 0.2); color: #27ae60; }
    .grade-good { background: rgba(52, 152, 219, 0.2); color: #2980b9; }
    .grade-pass { background: rgba(241, 196, 15, 0.2); color: #f39c12; }
    .grade-fail { background: rgba(231, 76, 60, 0.2); color: #c0392b; }

    .grade-table table {
        width: 100%;
        border-collapse: collapse;
    }

    .grade-table th {
        text-align: left;
        padding: 12px;
        border-bottom: 2px solid var(--glass-border);
        color: var(--text-light);
        font-weight: 600;
        font-size: 0.9rem;
    }

    .grade-table td {
        padding: 15px 12px;
        border-bottom: 1px solid var(--glass-border);
    }

    .grade-table tr:hover {
        background: var(--glass-border);
    }

    /* ARCHIVOS */
    .files-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
        gap: 20px;
    }

    .file-card {
        background: var(--glass-bg);
        border-radius: 16px;
        padding: 20px;
        display: flex;
        gap: 15px;
        align-items: center;
        backdrop-filter: blur(10px);
        box-shadow: var(--card-shadow);
        border: 1px solid var(--glass-border);
        transition: var(--transition);
    }

    .file-card:hover {
        transform: translateY(-5px);
        box-shadow: 0 15px 30px rgba(0,0,0,0.2);
    }

    .file-icon {
        font-size: 2.5rem;
        flex-shrink: 0;
    }

    .file-info {
        flex: 1;
        overflow: hidden;
    }

    .file-info h4 {
        margin-bottom: 10px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .file-meta {
        display: flex;
        flex-direction: column;
        gap: 5px;
        font-size: 0.8rem;
        color: var(--text-light);
    }

    .file-actions {
        display: flex;
        flex-direction: column;
        gap: 10px;
    }

    .file-action {
        padding: 8px 12px;
        background: var(--glass-border);
        border-radius: 6px;
        transition: var(--transition);
        color: var(--text-main);
        border: none;
        cursor: pointer;
    }

    .file-action:hover {
        background: var(--primary);
        color: white;
    }

    /* RESPONSIVE */
    @media (max-width: 768px) {
        .messages-layout {
            grid-template-columns: 1fr;
        }

        .message-detail {
            display: none;
        }

        .calendar-days, .calendar-weekdays {
            gap: 10px;
        }

        .calendar-days { grid-auto-rows: 70px; }

        .calendar-day {
            padding: 8px;
            min-height: auto;
        }

        .day-number {
            font-size: 0.8rem;
        }

        .event-dots {
            display: none;
        }
    }
`;
document.head.appendChild(additionalStyles);