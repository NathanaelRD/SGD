function renderSchedule() {
    const tbody = document.querySelector('#schedule-table tbody'); 
    tbody.innerHTML = '';
    
    // 📅 Todos los usuarios ven TODOS los juegos del calendario
    const gamesToShow = DB.games;
    
    gamesToShow.forEach(g => {
        const h = DB.teams.find(t => t.id === g.homeId);
        const a = DB.teams.find(t => t.id === g.awayId);
        
        // 📅 Botones condicionales según permisos
        const editBtn = canEditCalendar() ? 
            `<button class="btn btn-primary btn-sm" onclick="editGame(${g.id})">Editar</button>` : '';
        const deleteBtn = canDeleteCalendar() ? 
            `<button class="btn btn-danger btn-sm" onclick="deleteGame(${g.id})">Eliminar</button>` : '';
        
        tbody.innerHTML += '<tr>' +
            '<td>'+g.date+'</td>' +
            '<td>'+g.time+'</td>' +
            '<td>'+(h?h.name:'?')+'</td>' +
            '<td>'+(a?a.name:'?')+'</td>' +
            '<td>'+g.status+'</td>' +
            '<td class="created-by">'+getCreatorName(g.createdBy)+'</td>' +
            '<td>' + (editBtn + ' ' + deleteBtn).trim() + '</td>' +
        '</tr>';
    });
}