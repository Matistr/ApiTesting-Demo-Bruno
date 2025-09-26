/**
 * Helper para manejar errores de tests con mensajes en lenguaje natural
 */

// Función para interpretar errores HTTP y convertirlos a mensajes amigables
function interpretHttpError(response, expectedStatus, actualStatus) {
    const errorMessages = {
        400: "La solicitud tiene datos incorreos o faltantes",
        401: "Se requiere autenticación para acceder a este recurso",
        403: "No tienes permisos para realizar esta acción",
        404: "El recurso solicitado no existe",
        409: "Ya existe un recurso con estos datos (conflicto)",
        422: "Los datos enviados no son válidos",
        500: "Error interno del servidor",
        502: "El servidor no está disponible",
        503: "El servicio está temporalmente no disponible"
    };

    let message = `❌ Error en la prueba:\n`;
    message += `   📍 Se esperaba: ${expectedStatus} pero se recibió: ${actualStatus}\n`;
    
    if (errorMessages[actualStatus]) {
        message += `   💡 Significado: ${errorMessages[actualStatus]}\n`;
    }

    if (response && response.body && response.body.error) {
        message += `   📝 Detalle del servidor: ${response.body.error}\n`;
    }

    return message;
}

// Función para interpretar errores de validación
function interpretValidationError(field, expected, received) {
    let message = `❌ Error de validación:\n`;
    message += `   📍 Campo: ${field}\n`;
    message += `   ✅ Se esperaba: ${expected}\n`;
    message += `   ❌ Se recibió: ${received}\n`;
    message += `   💡 La respuesta de la API no tiene la estructura esperada\n`;
    
    return message;
}

// Función para interpretar errores de timeout
function interpretTimeoutError(timeout) {
    let message = `❌ Error de tiempo de espera:\n`;
    message += `   ⏱️ La prueba tardó más de ${timeout}ms en completarse\n`;
    message += `   💡 Posibles causas:\n`;
    message += `      - La API está lenta\n`;
    message += `      - Problemas de conectividad\n`;
    message += `      - El servidor está sobrecargado\n`;
    
    return message;
}

// Función para interpretar errores de conexión
function interpretConnectionError(error) {
    let message = `❌ Error de conexión:\n`;
    message += `   🌐 No se pudo conectar con la API\n`;
    message += `   💡 Posibles causas:\n`;
    message += `      - La API está caída\n`;
    message += `      - URL incorrecta\n`;
    message += `      - Problemas de red\n`;
    
    if (error.code) {
        message += `   🔧 Código de error: ${error.code}\n`;
    }
    
    return message;
}

// Wrapper para tests con manejo de errores mejorado
async function runTestWithErrorHandling(testName, testFunction) {
    try {
        await testFunction();
        console.log(`✅ ${testName} - Completado exitosamente`);
    } catch (error) {
        let friendlyMessage = `❌ Falló: ${testName}\n`;
        
        // Detectar tipo de error y generar mensaje apropiado
        if (error.message && error.message.includes('expected')) {
            // Error de status HTTP
            const statusMatch = error.message.match(/expected (\d+) ".*?", got (\d+) ".*?"/);
            if (statusMatch) {
                const expected = statusMatch[1];
                const actual = statusMatch[2];
                friendlyMessage += interpretHttpError(error.response, expected, actual);
            }
        } else if (error.message && error.message.includes('toHaveProperty')) {
            // Error de validación de propiedades
            const propertyMatch = error.message.match(/Expected path: "(.*?)"/);
            if (propertyMatch) {
                friendlyMessage += interpretValidationError(propertyMatch[1], 'propiedad presente', 'propiedad ausente');
            }
        } else if (error.message && error.message.includes('timeout')) {
            // Error de timeout
            friendlyMessage += interpretTimeoutError(30000);
        } else if (error.code && (error.code === 'ECONNREFUSED' || error.code === 'ENOTFOUND')) {
            // Error de conexión
            friendlyMessage += interpretConnectionError(error);
        } else {
            // Error genérico
            friendlyMessage += `   💡 Error técnico: ${error.message}\n`;
        }
        
        console.error(friendlyMessage);
        throw error; // Re-lanzar para que Jest lo capture
    }
}

// Función para validar respuesta con mensajes amigables
function validateResponse(response, validations) {
    for (const validation of validations) {
        try {
            validation.check(response);
        } catch (error) {
            const friendlyMessage = interpretValidationError(
                validation.field || 'respuesta',
                validation.expected || 'valor válido',
                validation.actual || 'valor incorrecto'
            );
            console.error(friendlyMessage);
            throw error;
        }
    }
}

module.exports = {
    interpretHttpError,
    interpretValidationError,
    interpretTimeoutError,
    interpretConnectionError,
    runTestWithErrorHandling,
    validateResponse
};
