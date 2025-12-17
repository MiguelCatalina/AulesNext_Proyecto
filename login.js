// =========================================
// LOGIN.JS - Gestión de la página de login
// =========================================

class LoginManager {
    constructor() {
        this.selectedStage = null;
        this.init();
    }

    init() {
        this.setupStageSelection();
        this.setupFormValidation();
        this.setupPasswordToggle();
        this.loadRememberedUser();
        // Intentar leer la etapa guardada con claves históricas
        this.selectedStage = localStorage.getItem('selectedStage') || localStorage.getItem('aulesStage');

    }

    // Selección de etapa educativa
    setupStageSelection() {
        const stageOptions = document.querySelectorAll('.stage-option');
        
        stageOptions.forEach(option => {
            option.addEventListener('click', () => {
                this.selectStage(option);
            });

            // Accesibilidad: permitir selección con Enter/Space
            option.addEventListener('keypress', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    this.selectStage(option);
                }
            });
        });
    }

    selectStage(element) {
        // Quitar clase active de todos
        document.querySelectorAll('.stage-option').forEach(el => {
            el.classList.remove('active');
        });

        // Añadir al seleccionado
        element.classList.add('active');
        this.selectedStage = element.dataset.stage;

        // Guardar en localStorage
        localStorage.setItem('selectedStage', this.selectedStage);

        // Feedback visual
        element.style.transform = 'scale(0.95)';
        setTimeout(() => {
            element.style.transform = '';
        }, 150);
    }

    // Validación del formulario
    setupFormValidation() {
        const form = document.getElementById('loginForm');
        const usernameInput = document.getElementById('username');
        const passwordInput = document.getElementById('password');
        // Botón de envío: si no tiene id, buscar el button[type=submit]
        let loginBtn = document.getElementById('loginBtn');
        if (!loginBtn && form) loginBtn = form.querySelector('button[type="submit"]');

        // Spinner opcional: si no existe, lo creamos y lo ocultamos
        let loadingSpinner = document.getElementById('loadingSpinner');
        if (!loadingSpinner) {
            loadingSpinner = document.createElement('span');
            loadingSpinner.id = 'loadingSpinner';
            loadingSpinner.style.display = 'none';
            loadingSpinner.style.marginLeft = '8px';
            if (loginBtn) loginBtn.appendChild(loadingSpinner);
        }

        // Errores de campo: si no existen, los creamos debajo de los inputs
        if (!document.getElementById('usernameError') && usernameInput) {
            const ue = document.createElement('div');
            ue.id = 'usernameError';
            ue.style.display = 'none';
            ue.className = 'field-error';
            usernameInput.parentNode && usernameInput.parentNode.appendChild(ue);
        }
        if (!document.getElementById('passwordError') && passwordInput) {
            const pe = document.createElement('div');
            pe.id = 'passwordError';
            pe.style.display = 'none';
            pe.className = 'field-error';
            passwordInput.parentNode && passwordInput.parentNode.appendChild(pe);
        }

        // Validación en tiempo real
        usernameInput.addEventListener('input', () => {
            this.validateUsername(usernameInput);
        });

        passwordInput.addEventListener('input', () => {
            this.validatePassword(passwordInput);
        });

        // Submit del formulario
        form.addEventListener('submit', async (e) => {
            e.preventDefault();

            // Validar campos
            const isUsernameValid = this.validateUsername(usernameInput);
            const isPasswordValid = this.validatePassword(passwordInput);

            if (!isUsernameValid || !isPasswordValid) {
                this.showError('Por favor, corrige los errores antes de continuar');
                return;
            }

            // Simular proceso de login
            await this.performLogin(usernameInput.value, passwordInput.value, loginBtn, loadingSpinner, form);
        });
    }

    validateUsername(input) {
        const value = input.value.trim();
        const errorElement = document.getElementById('usernameError');

        if (value.length === 0) {
            this.showFieldError(errorElement, 'El usuario es obligatorio');
            return false;
        }

        if (value.length < 3) {
            this.showFieldError(errorElement, 'El usuario debe tener al menos 3 caracteres');
            return false;
        }

        this.hideFieldError(errorElement);
        return true;
    }

    validatePassword(input) {
        const value = input.value;
        const errorElement = document.getElementById('passwordError');

        if (value.length === 0) {
            this.showFieldError(errorElement, 'La contraseña es obligatoria');
            return false;
        }

        if (value.length < 6) {
            this.showFieldError(errorElement, 'La contraseña debe tener al menos 6 caracteres');
            return false;
        }

        this.hideFieldError(errorElement);
        return true;
    }

    showFieldError(element, message) {
        element.textContent = message;
        element.style.display = 'block';
    }

    hideFieldError(element) {
        element.textContent = '';
        element.style.display = 'none';
    }

    showError(message) {
        // Crear notificación temporal
        const notification = document.createElement('div');
        notification.className = 'login-notification error';
        notification.innerHTML = `
            <i class="fa-solid fa-circle-exclamation"></i>
            <span>${message}</span>
        `;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #e74c3c;
            color: white;
            padding: 15px 20px;
            border-radius: 8px;
            box-shadow: 0 5px 15px rgba(0,0,0,0.3);
            z-index: 10000;
            display: flex;
            align-items: center;
            gap: 10px;
            animation: slideInRight 0.3s ease;
        `;

        document.body.appendChild(notification);

        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }

    async performLogin(username, password, button, spinner) {
        // Deshabilitar botón
        if (button) {
            button.disabled = true;
            // Guardar texto original para restaurar en error
            button._originalText = button._originalText || button.textContent;
            button.textContent = 'Accediendo...';
        }
        if (spinner) spinner.style.display = 'inline-block';

        try {
            // Simular llamada a API (en producción sería una llamada real)
            await this.simulateAPICall();

            // Guardar datos de sesión
            // Determinar rol: si en localStorage está 'teacher', solo aceptarlo si hay autenticación en sesión.
            let resolvedRole = 'student';
            if (localStorage.getItem('aulesRole') === 'teacher') {
                if (sessionStorage.getItem('teacherAuthenticated') === 'true') {
                    resolvedRole = 'teacher';
                } else {
                    // no autenticado en sesión: no permitir cambiar a docente
                    this.showError('Se requiere autenticación docente desde la portada antes de acceder como docente');
                    resolvedRole = 'student';
                }
            }

            const userData = {
                username: username,
                name: resolvedRole === 'teacher' ? 'Profesor/a' : 'Alex Estudiante',
                email: `${username}@edu.gva.es`,
                stage: this.selectedStage,

                role: resolvedRole,

                loginTime: new Date().toISOString()
            };

            sessionStorage.setItem('userData', JSON.stringify(userData));

            // Guardar "Recuérdame"
            try {
                const rememberCheckbox = document.getElementById('rememberMe') || document.querySelector('#loginForm input[type="checkbox"]');
                if (rememberCheckbox && rememberCheckbox.checked) {
                    localStorage.setItem('rememberedUser', username);
                } else {
                    localStorage.removeItem('rememberedUser');
                }
            } catch (e) {}

            // Mostrar notificación de éxito
            if (userData.role === 'teacher') {
                this.showSuccess('¡Bienvenido, Docente! Preparando tu espacio...');
                // Marcar para mostrar bienvenida docente en el dashboard
                sessionStorage.setItem('showTeacherWelcome', 'true');
            } else {
                this.showSuccess('¡Bienvenido! Redirigiendo...');

                // Marcar para mostrar bienvenida de estudiante en el dashboard (modal corto)
                sessionStorage.setItem('showStudentWelcome', 'true');
            }

            // Redireccionar después de un breve delay
            setTimeout(() => {
                document.body.classList.add("fade-out");

            setTimeout(() => {
                window.location.href = "dashboard.html";
            }, 500);

            }, 600);


        } catch (error) {
            this.showError('Error al iniciar sesión. Por favor, inténtalo de nuevo.');
            
            // Rehabilitar botón
            if (button) {
                button.disabled = false;
                button.textContent = button._originalText || 'Acceder';
            }
            if (spinner) spinner.style.display = 'none';
        }
    }

    simulateAPICall() {
        return new Promise((resolve) => {
            setTimeout(resolve, 1500);
        });
    }

    showSuccess(message) {
        const notification = document.createElement('div');
        notification.className = 'login-notification success';
        notification.innerHTML = `
            <i class="fa-solid fa-circle-check"></i>
            <span>${message}</span>
        `;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #2ecc71;
            color: white;
            padding: 15px 20px;
            border-radius: 8px;
            box-shadow: 0 5px 15px rgba(0,0,0,0.3);
            z-index: 10000;
            display: flex;
            align-items: center;
            gap: 10px;
            animation: slideInRight 0.3s ease;
        `;

        document.body.appendChild(notification);
    }

    // Toggle de visibilidad de contraseña
    setupPasswordToggle() {
        const toggleBtn = document.getElementById('togglePassword');
        const passwordInput = document.getElementById('password');

        if (toggleBtn && passwordInput) {
            toggleBtn.addEventListener('click', () => {
                const isHidden = passwordInput.type === 'password';
                passwordInput.type = isHidden ? 'text' : 'password';

                // Accesibilidad: aria-pressed y texto legible
                try { toggleBtn.setAttribute('aria-pressed', isHidden ? 'true' : 'false'); } catch (e) {}
                toggleBtn.textContent = isHidden ? 'Ocultar' : 'Mostrar';

                // Cambiar icono si hay font-awesome disponible
                toggleBtn.classList.toggle('fa-eye');
                toggleBtn.classList.toggle('fa-eye-slash');
            });
        }
    }

    // Cargar usuario recordado
    loadRememberedUser() {
        const rememberedUser = localStorage.getItem('rememberedUser');

        if (rememberedUser) {
            const usernameInput = document.getElementById('username');
            const rememberCheckbox = document.getElementById('rememberMe') || document.querySelector('#loginForm input[type="checkbox"]');
            if (usernameInput) usernameInput.value = rememberedUser;
            if (rememberCheckbox) rememberCheckbox.checked = true;

            // Focus en contraseña
            const pwd = document.getElementById('password');
            if (pwd) pwd.focus();
        }

        // Cargar etapa guardada (compatibilidad con claves antiguas)
        const savedStage = localStorage.getItem('selectedStage') || localStorage.getItem('aulesStage');
        if (savedStage) {
            const stageElement = document.querySelector(`[data-stage="${savedStage}"]`);
            if (stageElement) {
                this.selectStage(stageElement);
            }
        }
    }
}

// Añadir estilos para animaciones de notificaciones
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }

    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// Inicializar cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    new LoginManager();
});