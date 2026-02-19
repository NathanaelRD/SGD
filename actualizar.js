function deleteGame(id) {
    // 📅 Verificar que solo admin pueda eliminar
    if(!canDeleteCalendar()) {
        alert('Solo el administrador puede eliminar juegos del calendario');
        return;
    }
    if(confirm('¿Eliminar este juego del calendario?')) {
        DB.games = DB.games.filter(g => g.id !== id);
        saveDB(); 
        renderSchedule();
    }
}