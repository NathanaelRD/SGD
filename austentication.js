// === AUTENTICACIÓN CON SUPABASE ===

async function initAuth() {
    // Verificar si hay sesión activa
    const { data: { session } } = await _supabase.auth.getSession();
    
    if (session?.user) {
        // Obtener perfil del usuario
        const { data: profile, error } = await _supabase
            .from('profiles')
            .select('*')
            .eq('id', session.user.id)
            .single();
        
        if (error) {
            console.error('Error cargando perfil:', error);
            showError('Error al cargar tu perfil');
            return;
        }
        
        // Verificar si está habilitado
        if (!profile.enabled) {
            showError('❌ Tu cuenta ha sido INHABILITADA. Contacta al administrador.');
            await _supabase.auth.signOut();
            return;
        }
        
        currentUser = session.user;
        currentProfile = profile;
        showApp();
    }
}

async function login() {
    document.getElementById('login-error').classList.add('hidden');
    
    const email = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-pass').value;
    
    if (!email || !password) {
        showError('Completa correo y contraseña');
        return;
    }
    
    try {
        const { data, error } = await _supabase.auth.signInWithPassword({
            email,
            password
        });
        
        if (error) throw error;
        
        // Obtener perfil
        const { data: profile, error: profileError } = await _supabase
            .from('profiles')
            .select('*')
            .eq('id', data.user.id)
            .single();
        
        if (profileError) throw profileError;
        
        // Verificar estado
        if (!profile.enabled) {
            await _supabase.auth.signOut();
            showError('❌ Esta cuenta ha sido INHABILITADA');
            return;
        }
        
        currentUser = data.user;
        currentProfile = profile;
        showApp();
        
    } catch (error) {
        console.error('Error login:', error);
        showError(error.message || 'Error al iniciar sesión');
    }
}

async function register() {
    const name = document.getElementById('reg-name').value.trim();
    const email = document.getElementById('reg-email').value.trim();
    const password = document.getElementById('reg-pass').value;
    
    if (!name || !email || !password) {
        alert('Completa todos los campos');
        return;
    }
    
    if (password.length < 6) {
        alert('La contraseña debe tener al menos 6 caracteres');
        return;
    }
    
    try {
        const { data, error } = await _supabase.auth.signUp({
            email,
            password,
            options: {
                data: {
                    full_name: name,
                    role: 'user'
                }
            }
        });
        
        if (error) throw error;
        
        alert('✅ Registro exitoso. Revisa tu correo para confirmar la cuenta.');
        showLogin();
        
    } catch (error) {
        console.error('Error registro:', error);
        alert(error.message || 'Error al registrar');
    }
}

async function logout() {
    await _supabase.auth.signOut();
    currentUser = null;
    currentProfile = null;
    document.getElementById('app-container').classList.remove('active');
    document.getElementById('login-screen').style.display = 'flex';
    document.getElementById('login-email').value = '';
    document.getElementById('login-pass').value = '';
}

function showError(msg) {
    const el = document.getElementById('login-error');
    el.innerText = msg;
    el.classList.remove('hidden');
    setTimeout(() => el.classList.add('hidden'), 5000);
}

function showApp() {
    document.getElementById('login-screen').style.display = 'none';
    document.getElementById('app-container').classList.add('active');
    
    // Actualizar UI con datos del usuario
    document.getElementById('current-user-name').innerText = 
        currentProfile?.full_name?.split(' ')[0] || 'Usuario';
    document.getElementById('current-user-role').innerHTML = 
        currentProfile?.role === 'admin' ? '<span class="admin-badge">ADMIN</span>' : 'Usuario';
    
    // Mostrar menú usuarios solo para admin
    document.getElementById('nav-users').style.display = 
        currentProfile?.role === 'admin' ? 'flex' : 'none';
    document.getElementById('admin-only-badge').style.display = 
        currentProfile?.role === 'admin' ? 'inline-block' : 'none';
    
    nav('dashboard');
}