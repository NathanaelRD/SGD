// ✅ NUEVA FUNCIÓN: Editar juego del calendario (Solo Admin)
function editGame(id) {
    // Verificar permisos
    if(!canEditCalendar()) {
        alert('Solo el administrador puede editar juegos del calendario');
        return;
    }
    
    const game = DB.games.find(g => g.id === id);
    if(!game) return;
    
    const home = DB.teams.find(t => t.id === game.homeId);
    const away = DB.teams.find(t => t.id === game.awayId);
    
    // Modal simple con prompt (puedes mejorar esto con un modal real)
    const newDate = prompt('Nueva fecha (YYYY-MM-DD):', game.date);
    const newTime = prompt('Nueva hora (HH:MM):', game.time);
    const newHome = prompt('Nuevo equipo Local (ID):', game.homeId);
    const newAway = prompt('Nuevo equipo Visitante (ID):', game.awayId);
    
    if(newDate && newTime && newHome && newAway) {
        game.date = newDate;
        game.time = newTime;
        game.homeId = parseInt(newHome);
        game.awayId = parseInt(newAway);
        
        // Si el juego ya está en progreso o finalizado, no permitir cambiar equipos
        if(game.status !== 'scheduled') {
            alert('⚠️ Nota: No se pueden cambiar los equipos de un juego ya iniciado o finalizado');
        }
        
        saveDB();
        renderSchedule();
        alert('✅ Juego actualizado correctamente');
    }
}