// 📅 Permisos específicos para CALENDARIO
function canViewCalendar() { return true; }           // 👑👤 Todos pueden ver
function canAddCalendar() { return true; }             // 👑👤 Todos pueden agendar  
function canDeleteCalendar() { return isAdmin(); }     // 👑 Solo admin elimina
function canEditCalendar() { return isAdmin(); }       // 👑 Solo admin editar