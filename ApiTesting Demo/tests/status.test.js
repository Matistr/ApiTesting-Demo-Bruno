/**
 * Tests para el endpoint de Status
 * Verifica que la API esté funcionando correctamente
 */

const { createApiClient } = require('./setup');
const { makeRequestWithErrorHandling, validateProperty, validateResponseStructure } = require('./testHelpers');

describe('API Status Tests', () => {
    const api = createApiClient();

    test('GET /status - debería retornar status UP', async () => {
        try {
            console.log('🔍 Verificando que la API esté funcionando...');
            
            const response = await makeRequestWithErrorHandling(api, 'get', '/status', {
                expectedStatus: 200,
                description: 'Verificar status de la API'
            });

            // Validar que tenga la propiedad status
            validateProperty(response, 'status', 'UP', 'debe ser "UP"');
            
            console.log('✅ La API está funcionando correctamente');
            
        } catch (error) {
            console.error('❌ Error al verificar el status de la API:');
            console.error('   💡 Posibles causas:');
            console.error('      - La API está caída o no disponible');
            console.error('      - Problemas de conectividad');
            console.error('      - URL incorrecta en la configuración');
            throw error;
        }
    });

    test('GET /status - debería tener la estructura correcta', async () => {
        try {
            console.log('🔍 Validando estructura de respuesta del status...');
            
            const response = await makeRequestWithErrorHandling(api, 'get', '/status', {
                expectedStatus: 200,
                description: 'Validar estructura de respuesta'
            });

            // Validar estructura esperada
            validateResponseStructure(response, {
                status: 'string'
            }, 'respuesta del endpoint /status');
            
            console.log('✅ La estructura de respuesta es correcta');
            
        } catch (error) {
            console.error('❌ Error en la estructura de respuesta:');
            console.error('   💡 La API no devuelve la estructura esperada');
            console.error('   📋 Se esperaba: { status: "string" }');
            throw error;
        }
    });

    test('GET /status - debería responder rápidamente', async () => {
        try {
            console.log('⏱️ Midiendo tiempo de respuesta...');
            
            const startTime = Date.now();
            
            await makeRequestWithErrorHandling(api, 'get', '/status', {
                expectedStatus: 200,
                description: 'Medir tiempo de respuesta'
            });
            
            const responseTime = Date.now() - startTime;
            
            console.log(`📊 Tiempo de respuesta: ${responseTime}ms`);
            
            if (responseTime >= 5000) {
                console.error('❌ La API está respondiendo muy lentamente:');
                console.error(`   ⏱️ Tiempo actual: ${responseTime}ms`);
                console.error('   ⚠️ Tiempo máximo esperado: 5000ms');
                console.error('   💡 Posibles causas:');
                console.error('      - Servidor sobrecargado');
                console.error('      - Problemas de red');
                console.error('      - API con problemas de rendimiento');
                throw new Error(`Response time too slow: ${responseTime}ms`);
            }
            
            console.log('✅ El tiempo de respuesta es aceptable');
            
        } catch (error) {
            if (!error.message.includes('Response time')) {
                console.error('❌ Error al medir tiempo de respuesta:');
                console.error('   💡 No se pudo completar la medición');
            }
            throw error;
        }
    });
});
