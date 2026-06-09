const API_URL = "https://script.google.com/macros/s/AKfycbwvAsJNrMOEr9weI5AGEbw3TJuAcJBg1kq3iRqzhLi9beejWK9vpACzSnw5aXNaGFxz/exec";

async function obtenerDatosEdificio() {
    try {
        const respuesta = await fetch(API_URL);
        if (!respuesta.ok) throw new Error(`Error: ${respuesta.status}`);
        
        const datosRaw = await respuesta.json();
        
        return datosRaw.map(fila => {
            return {
                // Mapeo directo respetando cómo Apps Script procesa los nombres:
                id: fila.departamento ? String(fila.departamento).trim() : "",
                inquilino: fila.inquilino ? String(fila.inquilino).trim() : "Sin Inquilino",
                carnet: fila.carnet ? String(fila.carnet).trim() : "",
                whatsapp: fila.whatsapp ? String(fila.whatsapp).trim() : "",
                alquiler: Number(fila.alquiler) || 0,
                mantenimiento: Number(fila.mantenimiento) || 0,
                limpieza: Number(fila.limpieza) || 0,
                seguridad: Number(fila.seguridad) || 0,
                agua: Number(fila.agua) || 0,
                electricidad: Number(fila.electricidad) || 0,
                total: Number(fila.total) || 0,
                baucher: fila.baucher ? String(fila.baucher).trim() : "",
                montoRecibido: Number(fila.montorecibido) || 0, // "Monto Recibido" -> montorecibido
                diferencia: Number(fila.diferencia) || 0,
                estado: fila.estado ? String(fila.estado).trim() : "Al día",
                urlWap: fila.urlwap ? String(fila.urlwap).trim() : "" // "URL WAP" -> urlwap
            };
        });
    } catch (error) {
        console.error("Error al conectar con Google Sheets:", error);
        return [];
    }
}