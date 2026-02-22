async function login() {
    const user = document.getElementById("username").value;
    const pass = document.getElementById("password").value;

    const response = await fetch('api/login.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: user, password: pass })
    });

    const result = await response.json();

    if (result.success) {
        document.getElementById("loginPage").style.display = "none";
        document.getElementById("appContainer").style.display = "flex";
        if (typeof loadDashboard === 'function') loadDashboard();
        if (typeof updateSidebarClock === 'function') updateSidebarClock();
    } else {
        alert("Invalid Login!");
    }
}

function logout() {
    document.getElementById("loginPage").style.display = "flex";
    document.getElementById("appContainer").style.display = "none";
}

function showForgotPassword() {
    document.getElementById('forgotPasswordModal').classList.add('active');
    document.getElementById('forgotStep1').style.display = 'block';
    document.getElementById('forgotStep2').style.display = 'none';
    document.getElementById('forgotUsername').value = '';
}

function closeForgotPassword() {
    document.getElementById('forgotPasswordModal').classList.remove('active');
}

let forgotUsername = '';

async function requestResetToken() {
    const username = document.getElementById('forgotUsername').value.trim();
    if (!username) {
        alert('Please enter your username');
        return;
    }
    const res = await fetch('api/forgot_password.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username })
    });
    const result = await res.json();
    if (result.success) {
        forgotUsername = username;
        document.getElementById('resetTokenDisplay').textContent = result.token;
        document.getElementById('resetToken').value = result.token;
        document.getElementById('forgotStep1').style.display = 'none';
        document.getElementById('forgotStep2').style.display = 'block';
    } else {
        alert(result.message || 'Failed to get reset token');
    }
}

async function resetPassword() {
    const token = document.getElementById('resetToken').value.trim();
    const newPassword = document.getElementById('newPassword').value;
    const username = forgotUsername || document.getElementById('forgotUsername').value.trim();
    if (!username || !token || !newPassword) {
        alert('Please fill in username, token and new password');
        return;
    }
    if (newPassword.length < 4) {
        alert('Password must be at least 4 characters');
        return;
    }
    const res = await fetch('api/reset_password.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, token, new_password: newPassword })
    });
    const result = await res.json();
    if (result.success) {
        alert('Password reset successfully! You can now login.');
        closeForgotPassword();
    } else {
        alert(result.message || 'Failed to reset password');
    }
}