function deleteGame(id) {
    if(confirm('¿Eliminar este juego del calendario?')) {
        DB.games = DB.games.filter(g => g.id !== id);
        saveDB();
        renderSchedule();
    }
}