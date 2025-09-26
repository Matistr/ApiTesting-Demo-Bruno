/**
 * Tests para autenticación y manejo de tokens
 * Verifica la creación y validación de tokens de acceso
 */

const { createApiClient, generateUniqueEmail, generateUniqueClientName, testData } = require('./setup');

describe('Authentication Tests', () => {
    const api = createApiClient();

    test('POST /api-clients - debería crear un token de acceso válido', async () => {
        const clientData = {
            clientName: generateUniqueClientName(),
            clientEmail: generateUniqueEmail()
        };

        const response = await api
            .post('/api-clients')
            .send(clientData)
            .expect(201)
            .expect('Content-Type', /json/);

        expect(response.body).toHaveProperty('accessToken');
        expect(response.body.accessToken).toBeTruthy();
        expect(typeof response.body.accessToken).toBe('string');
        expect(response.body.accessToken.length).toBeGreaterThan(10);

        // Guardar el token para otros tests
        testData.accessToken = response.body.accessToken;
    });

    test('POST /api-clients - debería fallar con email duplicado', async () => {
        const clientData = {
            clientName: 'Test Client',
            clientEmail: 'duplicate@test.com'
        };

        // Crear el primer cliente
        await api
            .post('/api-clients')
            .send(clientData)
            .expect(201);

        // Intentar crear otro cliente con el mismo email
        const response = await api
            .post('/api-clients')
            .send(clientData)
            .expect(409);

        expect(response.body).toHaveProperty('error');
    });

    test('POST /api-clients - debería fallar sin clientName', async () => {
        const clientData = {
            clientEmail: generateUniqueEmail()
        };

        const response = await api
            .post('/api-clients')
            .send(clientData)
            .expect(400);

        expect(response.body).toHaveProperty('error');
    });

    test('POST /api-clients - debería fallar sin clientEmail', async () => {
        const clientData = {
            clientName: generateUniqueClientName()
        };

        const response = await api
            .post('/api-clients')
            .send(clientData)
            .expect(400);

        expect(response.body).toHaveProperty('error');
    });

    test('POST /api-clients - debería fallar con email inválido', async () => {
        const clientData = {
            clientName: generateUniqueClientName(),
            clientEmail: 'email-invalido'
        };

        const response = await api
            .post('/api-clients')
            .send(clientData)
            .expect(400);

        expect(response.body).toHaveProperty('error');
    });

    test('Token creado debería ser válido para requests autenticados', async () => {
        // Primero crear un token si no existe
        if (!testData.accessToken) {
            const clientData = {
                clientName: generateUniqueClientName(),
                clientEmail: generateUniqueEmail()
            };

            const authResponse = await api
                .post('/api-clients')
                .send(clientData)
                .expect(201);

            testData.accessToken = authResponse.body.accessToken;
        }

        // Crear un carrito para probar que el token funciona
        const response = await api
            .post('/carts')
            .set('Authorization', `Bearer ${testData.accessToken}`)
            .expect(201);

        expect(response.body).toHaveProperty('cartId');
        testData.cartId = response.body.cartId;
    });
});
