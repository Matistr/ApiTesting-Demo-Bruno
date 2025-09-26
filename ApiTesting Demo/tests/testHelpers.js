/**
 * Helpers para tests con manejo de errores mejorado
 */

const { interpretHttpError, interpretValidationError, interpretConnectionError } = require('./errorHandler');

// Wrapper para requests HTTP con manejo de errores amigable
async function makeRequestWithErrorHandling(api, method, path, options = {}) {
    const { 
        headers = {}, 
        body = null, 
        expectedStatus = 200,
        description = `${method.toUpperCase()} ${path}`
    } = options;

    try {
        let request = api[method.toLowerCase()](path);
        
        // Agregar headers si existen
        Object.keys(headers).forEach(key => {
            request = request.set(key, headers[key]);
        });
        
        // Agregar body si existe
        if (body) {
            request = request.send(body);
        }
        
        // Ejecutar request y validar status
        const response = await request.expect(expectedStatus);
        
        console.log(`✅ ${description} - Exitoso (${response.status})`);
        return response;
        
    } catch (error) {
        // Generar mensaje de error amigable
        let friendlyMessage = `❌ Falló: ${description}\n`;
        
        if (error.response) {
            // Error HTTP con respuesta del servidor
            friendlyMessage += interpretHttpError(
                error.response, 
                expectedStatus, 
                error.response.status
            );
            
            // Agregar información adicional si está disponible
            if (error.response.body) {
                friendlyMessage += `   📄 Respuesta del servidor: ${JSON.stringify(error.response.body, null, 2)}\n`;
            }
        } else if (error.code) {
            // Error de conexión
            friendlyMessage += interpretConnectionError(error);
        } else {
            // Error genérico
            friendlyMessage += `   💡 Error: ${error.message}\n`;
        }
        
        console.error(friendlyMessage);
        throw error;
    }
}

// Helper para validar propiedades con mensajes amigables
function validateProperty(response, propertyPath, expectedValue = null, description = '') {
    try {
        const keys = propertyPath.split('.');
        let current = response.body;
        
        for (const key of keys) {
            if (current === null || current === undefined || !current.hasOwnProperty(key)) {
                throw new Error(`Property ${propertyPath} not found`);
            }
            current = current[key];
        }
        
        if (expectedValue !== null && current !== expectedValue) {
            throw new Error(`Property ${propertyPath} has wrong value`);
        }
        
        console.log(`✅ Validación exitosa: ${propertyPath} ${description}`);
        return current;
        
    } catch (error) {
        const friendlyMessage = interpretValidationError(
            propertyPath,
            expectedValue || 'propiedad presente',
            'propiedad ausente o valor incorrecto'
        );
        console.error(friendlyMessage);
        throw error;
    }
}

// Helper para validar estructura de respuesta
function validateResponseStructure(response, expectedStructure, description = 'estructura de respuesta') {
    try {
        for (const [key, type] of Object.entries(expectedStructure)) {
            if (!response.body.hasOwnProperty(key)) {
                throw new Error(`Missing property: ${key}`);
            }
            
            const actualType = typeof response.body[key];
            if (actualType !== type) {
                throw new Error(`Wrong type for ${key}: expected ${type}, got ${actualType}`);
            }
        }
        
        console.log(`✅ Validación de estructura exitosa: ${description}`);
        return true;
        
    } catch (error) {
        const friendlyMessage = `❌ Error de validación de estructura:\n`;
        friendlyMessage += `   📍 ${description}\n`;
        friendlyMessage += `   💡 La respuesta no tiene la estructura esperada\n`;
        friendlyMessage += `   📄 Estructura recibida: ${JSON.stringify(response.body, null, 2)}\n`;
        
        console.error(friendlyMessage);
        throw error;
    }
}

// Helper para tests de autenticación
async function createTestToken(api, description = 'token de prueba') {
    try {
        const timestamp = Date.now();
        const clientData = {
            clientName: `Test Client ${timestamp}`,
            clientEmail: `test-${timestamp}@demo.com`
        };
        
        const response = await makeRequestWithErrorHandling(api, 'post', '/api-clients', {
            body: clientData,
            expectedStatus: 201,
            description: `Crear ${description}`
        });
        
        const token = response.body.accessToken;
        console.log(`🔑 Token creado exitosamente: ${token.substring(0, 20)}...`);
        return token;
        
    } catch (error) {
        console.error(`❌ No se pudo crear ${description}:`);
        console.error(`   💡 Verifica que la API esté funcionando correctamente`);
        throw error;
    }
}

// Helper para crear carrito de prueba
async function createTestCart(api, token, description = 'carrito de prueba') {
    try {
        const response = await makeRequestWithErrorHandling(api, 'post', '/carts', {
            headers: token ? { 'Authorization': `Bearer ${token}` } : {},
            expectedStatus: 201,
            description: `Crear ${description}`
        });
        
        const cartId = response.body.cartId;
        console.log(`🛍️ Carrito creado exitosamente: ${cartId}`);
        return cartId;
        
    } catch (error) {
        console.error(`❌ No se pudo crear ${description}:`);
        if (error.response && error.response.status === 401) {
            console.error(`   💡 Verifica que el token de autenticación sea válido`);
        }
        throw error;
    }
}

module.exports = {
    makeRequestWithErrorHandling,
    validateProperty,
    validateResponseStructure,
    createTestToken,
    createTestCart
};
