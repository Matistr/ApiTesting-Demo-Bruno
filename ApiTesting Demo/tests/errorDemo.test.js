/**
 * Tests de demostración de manejo de errores
 * Estos tests están diseñados para fallar y mostrar mensajes de error amigables
 */

const { createApiClient } = require('./setup');
const { makeRequestWithErrorHandling, validateProperty, createTestToken } = require('./testHelpers');

describe('Demostración de Manejo de Errores', () => {
    const api = createApiClient();

    test('Ejemplo: Error 404 - Endpoint inexistente', async () => {
        try {
            console.log('🔍 Intentando acceder a un endpoint que no existe...');
            
            await makeRequestWithErrorHandling(api, 'get', '/endpoint-que-no-existe', {
                expectedStatus: 200,
                description: 'Acceder a endpoint inexistente'
            });
            
        } catch (error) {
            console.log('📝 Este error es esperado para demostrar el manejo de errores 404');
            // Re-lanzar para que Jest lo capture como fallo esperado
            throw error;
        }
    });

    test('Ejemplo: Error 401 - Sin autorización', async () => {
        try {
            console.log('🔍 Intentando crear un carrito sin token de autorización...');
            
            await makeRequestWithErrorHandling(api, 'post', '/carts/fake-cart-id/items', {
                body: { productId: 1 },
                expectedStatus: 201,
                description: 'Agregar item sin autorización'
            });
            
        } catch (error) {
            console.log('📝 Este error es esperado para demostrar el manejo de errores 401');
            throw error;
        }
    });

    test('Ejemplo: Error 400 - Datos inválidos', async () => {
        try {
            console.log('🔍 Intentando crear un cliente con datos inválidos...');
            
            await makeRequestWithErrorHandling(api, 'post', '/api-clients', {
                body: { 
                    clientName: '', // Nombre vacío
                    clientEmail: 'email-invalido' // Email sin formato válido
                },
                expectedStatus: 201,
                description: 'Crear cliente con datos inválidos'
            });
            
        } catch (error) {
            console.log('📝 Este error es esperado para demostrar el manejo de errores 400');
            throw error;
        }
    });

    test('Ejemplo: Error de validación - Propiedad faltante', async () => {
        try {
            console.log('🔍 Validando una propiedad que no existe en la respuesta...');
            
            const response = await makeRequestWithErrorHandling(api, 'get', '/status', {
                expectedStatus: 200,
                description: 'Obtener status para validación'
            });

            // Intentar validar una propiedad que no existe
            validateProperty(response, 'propiedadInexistente', 'valor', 'debe existir');
            
        } catch (error) {
            console.log('📝 Este error es esperado para demostrar el manejo de errores de validación');
            throw error;
        }
    });

    test('Ejemplo: Error 409 - Conflicto (email duplicado)', async () => {
        try {
            console.log('🔍 Intentando crear dos clientes con el mismo email...');
            
            const clientData = {
                clientName: 'Cliente de Prueba',
                clientEmail: 'email-duplicado@test.com'
            };
            
            // Crear el primer cliente
            await makeRequestWithErrorHandling(api, 'post', '/api-clients', {
                body: clientData,
                expectedStatus: 201,
                description: 'Crear primer cliente'
            });
            
            // Intentar crear otro cliente con el mismo email
            await makeRequestWithErrorHandling(api, 'post', '/api-clients', {
                body: clientData,
                expectedStatus: 201, // Esto debería fallar con 409
                description: 'Crear cliente duplicado'
            });
            
        } catch (error) {
            console.log('📝 Este error es esperado para demostrar el manejo de errores 409');
            throw error;
        }
    });
});

// Test que SÍ debería pasar para mostrar mensajes de éxito
describe('Ejemplo de Tests Exitosos', () => {
    const api = createApiClient();

    test('Ejemplo exitoso: Verificar status de la API', async () => {
        console.log('🔍 Este test debería pasar y mostrar mensajes de éxito...');
        
        const response = await makeRequestWithErrorHandling(api, 'get', '/status', {
            expectedStatus: 200,
            description: 'Verificar que la API funciona'
        });

        validateProperty(response, 'status', 'UP', 'debe estar funcionando');
        
        console.log('🎉 Test completado exitosamente con mensajes amigables');
    });

    test('Ejemplo exitoso: Crear token de autenticación', async () => {
        console.log('🔍 Creando token de prueba...');
        
        const token = await createTestToken(api, 'token de demostración');
        
        expect(token).toBeTruthy();
        console.log('🎉 Token creado exitosamente con mensajes informativos');
    });
});
