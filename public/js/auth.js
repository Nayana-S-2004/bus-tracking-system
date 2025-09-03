// Authentication functionality
document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
    
    if (registerForm) {
        registerForm.addEventListener('submit', handleRegister);
    }
});

async function handleLogin(e) {
    e.preventDefault();
    
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const errorDiv = document.getElementById('error');
    const loginBtn = document.getElementById('loginBtn');
    
    try {
        loginBtn.textContent = 'Logging in...';
        loginBtn.disabled = true;
        errorDiv.style.display = 'none';
        
        const response = await api.login(email, password);
        setAuth(response.user, response.token);
        
        window.location.href = 'index.html';
    } catch (error) {
        errorDiv.textContent = error.message;
        errorDiv.style.display = 'block';
    } finally {
        loginBtn.textContent = 'Login';
        loginBtn.disabled = false;
    }
}

async function handleRegister(e) {
    e.preventDefault();
    
    const name = document.getElementById('name').value;
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const role = document.getElementById('role').value;
    const errorDiv = document.getElementById('error');
    const registerBtn = document.getElementById('registerBtn');
    
    try {
        registerBtn.textContent = 'Registering...';
        registerBtn.disabled = true;
        errorDiv.style.display = 'none';
        
        const response = await api.register(name, email, password, role);
        setAuth(response.user, response.token);
        
        window.location.href = 'index.html';
    } catch (error) {
        errorDiv.textContent = error.message;
        errorDiv.style.display = 'block';
    } finally {
        registerBtn.textContent = 'Register';
        registerBtn.disabled = false;
    }
}