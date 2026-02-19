// Si NO es admin, filtrar solo sus jugadores
if(currentUser.role !== 'admin') {
    availablePlayers = availablePlayers.filter(p => p.createdBy === currentUser.id);
}