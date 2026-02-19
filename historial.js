function toggleHealthOptions(checkbox) {
    if(checkbox.checked) {
        // Desmarcar todas las demás opciones
        document.querySelectorAll('.health-option input[type="checkbox"]').forEach(cb => {
            if(cb !== checkbox) cb.checked = false;
        });
    }
}

function toggleHealthyUncheck() {
    // Si se marca cualquier condición, desmarcar "Saludable"
    const healthyCheckbox = document.querySelector('.health-option.healthy input');
    healthyCheckbox.checked = false;
}