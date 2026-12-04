
document.addEventListener('DOMContentLoaded', () => {
    const screen = document.getElementById('auth-screen');
    const ui = document.querySelector('.auth-ui');
    const form = document.getElementById('auth-form');
    const registerTab = document.getElementById('register-tab');
    const loginTab = document.getElementById('login-tab');
    const usernameInput = document.getElementById('username');
    const passwordInput = document.getElementById('password');
    const confirmInput = document.getElementById('password-confirm');
    const confirmField = document.getElementById('confirm-field');
    const forgotButton = document.getElementById('forgot-password');
    const submitButton = document.getElementById('submit-button');
    const submitLabel = document.getElementById('submit-label');
    const message = document.getElementById('form-message');
    const recoveryOverlay = document.getElementById('recovery-overlay');
    const closeRecovery = document.getElementById('close-recovery');

    let mode = 'register';
    let isSubmitting = false;
    let modeGlitchTimer;

    function showMessage(text = '', success = false) {
        message.textContent = text;
        message.classList.toggle('success', success);
    }

    function clearInvalid() {
        [usernameInput, passwordInput, confirmInput].forEach((input) => {
            input.removeAttribute('aria-invalid');
        });
    }

    function setMode(nextMode) {
        if (isSubmitting || nextMode === mode) return;

        mode = nextMode;
        const isRegister = mode === 'register';

        document.body.classList.toggle('mode-register', isRegister);
        document.body.classList.toggle('mode-login', !isRegister);

        registerTab.classList.toggle('active', isRegister);
        loginTab.classList.toggle('active', !isRegister);

        registerTab.setAttribute('aria-selected', String(isRegister));
        loginTab.setAttribute('aria-selected', String(!isRegister));

        confirmField.hidden = !isRegister;
        confirmInput.required = isRegister;
        confirmInput.disabled = !isRegister;

        forgotButton.hidden = isRegister;

        passwordInput.autocomplete = isRegister
            ? 'new-password'
            : 'current-password';

        confirmInput.autocomplete = 'new-password';

        submitLabel.textContent = 'CONTINUE';

        showMessage('');
        clearInvalid();

        // Glitch effect when switching between registration and login.
        ui.classList.remove('mode-glitch');
        void ui.offsetWidth;
        ui.classList.add('mode-glitch');

        window.clearTimeout(modeGlitchTimer);

        modeGlitchTimer = window.setTimeout(() => {
            ui.classList.remove('mode-glitch');
        }, 360);
    }

    registerTab.addEventListener('click', () => {
        setMode('register');
    });

    loginTab.addEventListener('click', () => {
        setMode('login');
    });

    // PASSWORD RECOVERY WINDOW

    function openRecovery() {
        recoveryOverlay.hidden = false;
        closeRecovery.focus();
    }

    function closeRecoveryDialog() {
        recoveryOverlay.hidden = true;
        forgotButton.focus();
    }

    // Open the recovery window.
    forgotButton.addEventListener('click', openRecovery);

    // Close it using the X button.
    closeRecovery.addEventListener('click', closeRecoveryDialog);

    // Close it by clicking the darkened area outside the window.
    recoveryOverlay.addEventListener('click', (event) => {
        if (event.target === recoveryOverlay) {
            closeRecoveryDialog();
        }
    });

    // Close it using Escape.
    document.addEventListener('keydown', (event) => {
        if (
            event.key === 'Escape' &&
            !recoveryOverlay.hidden
        ) {
            closeRecoveryDialog();
        }
    });

    // FORM VALIDATION

    function validateForm(username, password, passwordConfirm) {
        clearInvalid();

        if (!/^[\p{L}\p{N}_.-]{3,20}$/u.test(username)) {
            showMessage(
                'Username must be 3–20 characters: letters, numbers, dot, dash or underscore.'
            );

            usernameInput.setAttribute('aria-invalid', 'true');
            usernameInput.focus();

            return false;
        }

        if (password.length < 8 || password.length > 128) {
            showMessage(
                'Password must contain 8–128 characters.'
            );

            passwordInput.setAttribute('aria-invalid', 'true');
            passwordInput.focus();

            return false;
        }

        if (mode === 'register' && password !== passwordConfirm) {
            showMessage('Passwords do not match.');

            confirmInput.setAttribute('aria-invalid', 'true');
            confirmInput.focus();

            return false;
        }

        return true;
    }

    // REGISTRATION AND LOGIN

    form.addEventListener('submit', async (event) => {
        event.preventDefault();

        if (isSubmitting) return;

        const username = usernameInput.value.trim();
        const password = passwordInput.value;
        const passwordConfirm = confirmInput.value;

        if (!validateForm(username, password, passwordConfirm)) {
            return;
        }

        isSubmitting = true;

        submitButton.disabled = true;
        registerTab.disabled = true;
        loginTab.disabled = true;

        showMessage(
            mode === 'register'
                ? 'Creating account…'
                : 'Checking credentials…'
        );

        try {
            const response = await fetch(
                mode === 'register'
                    ? '/api/register'
                    : '/api/login',
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    credentials: 'same-origin',
                    body: JSON.stringify({
                        username,
                        password,
                        password_confirm:
                            mode === 'register'
                                ? passwordConfirm
                                : ''
                    })
                }
            );

            let result;

            try {
                result = await response.json();
            } catch {
                throw new Error(
                    'The server returned an unreadable response.'
                );
            }

            if (!response.ok || !result.success) {
                showMessage(
                    result.message ||
                    'Unable to continue. Please try again.'
                );

                if (
                    response.status === 409 ||
                    /already|занят|exists/i.test(result.message || '')
                ) {
                    usernameInput.setAttribute(
                        'aria-invalid',
                        'true'
                    );

                    usernameInput.focus();
                }

                return;
            }

            showMessage(
                'Access granted. Loading DENIAL OS…',
                true
            );

            screen.classList.add('submit-glitch');

            // Glitch transition before opening the menu.
            window.setTimeout(() => {
                window.location.assign(result.redirect || '/menu');
            }, 680);

        } catch (error) {
            console.error('Auth request failed:', error);

            showMessage(
                'Could not reach the server. Make sure the Flask app is running.'
            );

            isSubmitting = false;
            submitButton.disabled = false;
            registerTab.disabled = false;
            loginTab.disabled = false;

        } finally {
            // Restore controls if the request failed validation.
            if (!screen.classList.contains('submit-glitch')) {
                isSubmitting = false;
                submitButton.disabled = false;
                registerTab.disabled = false;
                loginTab.disabled = false;
            }
        }
    });

    // INITIAL STATE: REGISTER

    confirmField.hidden = false;
    confirmInput.disabled = false;
    confirmInput.required = true;

    forgotButton.hidden = true;

    passwordInput.autocomplete = 'new-password';
});
