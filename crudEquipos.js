// === EQUIPOS - CRUD CON SUPABASE ===

async function addTeam() {
    const name = document.getElementById('team-name').value.trim();
    const city = document.getElementById('team-city').value.trim();
    
    if (!name) {
        alert('Nombre del equipo requerido');
        return;
    }
    
    try {
        const { data, error } = await _supabase
            .from('teams')
            .insert({
                name: name,
                city: city,
                created_by: currentUser.id
            })
            .select()
            .single();
        
        if (error) throw error;
        
        document.getElementById('team-name').value = '';
        document.getElementById('team-city').value = '';
        await renderTeams();
        
    } catch (error) {
        console.error('Error creando equipo:', error);
        alert('Error: ' + error.message);
    }
}

async function renderTeams() {
    const tbody = document.querySelector('#teams-table tbody');
    tbody.innerHTML = '<tr><td colspan="4" style="text-align:center">Cargando...</td></tr>';
    
    try {
        let query = _supabase.from('teams').select('*, profiles(full_name)');
        
        // Si no es admin, solo mostrar sus equipos
        if (currentProfile?.role !== 'admin') {
            query = query.eq('created_by', currentUser.id);
        }
        
        const { data: teams, error } = await query.order('created_at', { ascending: false });
        
        if (error) throw error;
        
        tbody.innerHTML = '';
        
        if (teams.length === 0) {
            tbody.innerHTML = '<tr><td colspan="4" style="text-align:center;color:#666">No hay equipos</td></tr>';
            return;
        }
        
        teams.forEach(team => {
            const canEdit = currentProfile?.role === 'admin' || team.created_by === currentUser.id;
            const creatorName = team.profiles?.full_name?.split(' ')[0] || 'Desconocido';
            
            tbody.innerHTML += `
                <tr>
                    <td>${team.city}</td>
                    <td>${team.name}</td>
                    <td class="created-by">${creatorName}</td>
                    <td>${canEdit ? `<button class="btn btn-danger btn-sm" onclick="deleteTeam('${team.id}')">Eliminar</button>` : ''}</td>
                </tr>
            `;
        });
        
    } catch (error) {
        console.error('Error cargando equipos:', error);
        tbody.innerHTML = '<tr><td colspan="4" style="text-align:center;color:#dc2626">Error al cargar</td></tr>';
    }
}

async function deleteTeam(id) {
    if (!confirm('¿Eliminar este equipo?')) return;
    
    try {
        // Primero eliminar jugadores asociados (por CASCADE en la BD)
        const { error } = await _supabase
            .from('teams')
            .delete()
            .eq('id', id);
        
        if (error) throw error;
        
        await renderTeams();
        
    } catch (error) {
        console.error('Error eliminando equipo:', error);
        alert('Error: ' + error.message);
    }
}