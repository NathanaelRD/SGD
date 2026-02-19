// Prueba de conexión (eliminar después)
async function testConnection() {
    try {
        const { data, error } = await _supabase
            .from('profiles')
            .select('count')
            .limit(1);
        
        if (error) throw error;
        console.log('✅ Conexión Supabase OK:', data);
    } catch (error) {
        console.error('❌ Error de conexión:', error);
    }
}
// Ejecutar después de initAuth()