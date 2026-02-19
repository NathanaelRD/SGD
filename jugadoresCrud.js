// === JUGADORES - CRUD CON SUPABASE ===

async function updateSelects() {
    const selects = ['p-team', 'g-home', 'g-away'];
    
    for (const id of selects) {
        const el = document.getElementById(id);
        if (!el) continue;
        
        el.innerHTML = '<option value="">Cargando...</option>';
        
        try {
            const { data: teams, error } = await _supabase
                .from('teams')
                .select('id, name, city')
                .order('name');
            
            if (error) throw error;
            
            el.innerHTML = '<option value="">Seleccionar...</option>';
            teams.forEach(team => {
                el.innerHTML += `<option value="${team.id}">${team.city} ${team.name}</option>`;
            });
            
        } catch (error) {
            console.error('Error cargando equipos:', error);
            el.innerHTML = '<option value="">Error</option>';
        }
    }
}

async function addPlayer() {
    // Obtener condiciones de salud
    const healthConditions = [];
    document.querySelectorAll('.health-option input[type="checkbox"]:checked').forEach(cb => {
        if (cb.value === 'Otro' && healthOtherValue) {
            healthConditions.push('Otro: ' + healthOtherValue);
        } else if (cb.value !== 'Otro') {
            healthConditions.push(cb.value);
        }
    });
    
    const player = {
        name: document.getElementById('p-name').value.trim(),
        number: parseInt(document.getElementById('p-number').value),
        team_id: document.getElementById('p-team').value,
        position: document.getElementById('p-position').value,
        date_of_birth: document.getElementById('p-dob').value || null,
        height_feet: document.getElementById('p-height-ft').value ? parseInt(document.getElementById('p-height-ft').value) : null,
        height_inches: document.getElementById('p-height-in').value ? parseInt(document.getElementById('p-height-in').value) : null,
        weight_lbs: document.getElementById('p-weight-lb').value ? parseInt(document.getElementById('p-weight-lb').value) : null,
        bats: document.getElementById('p-bats').value,
        throws: document.getElementById('p-throws').value,
        health_conditions: healthConditions,
        created_by: currentUser.id
    };
    
    if (!player.name || !player.team_id) {
        alert('Nombre y equipo son requeridos');
        return;
    }
    
    try {
        // Insertar jugador
        const { data, error: playerError } = await _supabase
            .from('players')
            .insert(player)
            .select()
            .single();
        
        if (playerError) throw playerError;
        
        // Crear registro de estadísticas
        await _supabase.from('player_stats').insert({
            player_id: data.id,
            games_played: 0,
            at_bats: 0,
            hits: 0,
            runs: 0,
            rbi: 0,
            walks: 0,
            strikeouts: 0
        });
        
        // Reset form
        document.getElementById('player-form').reset();
        healthOtherValue = '';
        document.getElementById('health-other').style.display = 'none';
        
        await renderPlayers();
        alert('✅ Jugador registrado');
        
    } catch (error) {
        console.error('Error creando jugador:', error);
        alert('Error: ' + error.message);
    }
}

async function renderPlayers() {
    const filter = document.getElementById('search-player').value.toLowerCase();
    const tbody = document.querySelector('#players-table tbody');
    tbody.innerHTML = '<tr><td colspan="6" style="text-align:center">Cargando...</td></tr>';
    
    try {
        let query = _supabase
            .from('players')
            .select('*, teams(name), profiles(full_name)');
        
        // Si no es admin, solo mostrar sus jugadores
        if (currentProfile?.role !== 'admin') {
            query = query.eq('created_by', currentUser.id);
        }
        
        const { data: players, error } = await query.order('name');
        
        if (error) throw error;
        
        tbody.innerHTML = '';
        
        const filtered = players.filter(p => p.name.toLowerCase().includes(filter));
        
        if (filtered.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;color:#666">No hay jugadores</td></tr>';
            return;
        }
        
        filtered.forEach(p => {
            const canEdit = currentProfile?.role === 'admin' || p.created_by === currentUser.id;
            const creatorName = p.profiles?.full_name?.split(' ')[0] || 'Desconocido';
            
            tbody.innerHTML += `
                <tr onclick="openPlayerDetail('${p.id}')" style="cursor:pointer">
                    <td>${p.number}</td>
                    <td><strong>${p.name}</strong></td>
                    <td>${p.teams?.name || '-'}</td>
                    <td>${p.position}</td>
                    <td class="created-by">${creatorName}</td>
                    <td>${canEdit ? `<button class="btn btn-danger btn-sm" style="padding:2px 6px;" onclick="event.stopPropagation(); deletePlayer('${p.id}')">X</button>` : ''}</td>
                </tr>
            `;
        });
        
    } catch (error) {
        console.error('Error cargando jugadores:', error);
        tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;color:#dc2626">Error al cargar</td></tr>';
    }
}

async function deletePlayer(id) {
    if (!confirm('¿Eliminar este jugador?')) return;
    
    try {
        const { error } = await _supabase
            .from('players')
            .delete()
            .eq('id', id);
        
        if (error) throw error;
        
        await renderPlayers();
        
    } catch (error) {
        console.error('Error eliminando jugador:', error);
        alert('Error: ' + error.message);
    }
}