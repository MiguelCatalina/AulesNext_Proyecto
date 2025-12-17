class AuthManager {
    constructor() {
        this.user = null;
    }

    checkAuth() {
        const userData = sessionStorage.getItem('userData');
        if (!userData) {
            window.location.href = 'login.html';
            return false;
        }
        
        this.user = JSON.parse(userData);
        this.updateUI();
        return true;
    }

    updateUI() {
        // Actualizar nombre de usuario en toda la página
        const userNameElements = document.querySelectorAll('#userName');
        userNameElements.forEach(el => {
            if (el) el.textContent = this.user.name;
        });

        // Actualizar mensaje de bienvenida
        const welcomeMsg = document.getElementById('welcomeMessage');
        if (welcomeMsg) {
            welcomeMsg.textContent = `Bienvenido, ${this.user.name.split(' ')[0]}`;
        }
    }

    logout() {
        sessionStorage.removeItem('userData');
        window.location.href = 'login.html';
    }
}