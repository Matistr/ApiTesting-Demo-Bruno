/**
 * Tests para funcionalidad del carrito
 * Verifica creación, modificación y gestión del carrito
 */

const { createApiClient, generateUniqueEmail, generateUniqueClientName, testData } = require('./setup');

describe('Cart Tests', () => {
    const api = createApiClient();
    let localCartId;
    let localAccessToken;
    let productId;

    // Setup: crear token y obtener un producto antes de los tests
    beforeAll(async () => {
        // Crear token de acceso
        const clientData = {
            clientName: generateUniqueClientName(),
            clientEmail: generateUniqueEmail()
        };

        const authResponse = await api
            .post('/api-clients')
            .send(clientData)
            .expect(201);

        localAccessToken = authResponse.body.accessToken;

        // Obtener un producto para usar en los tests
        const productsResponse = await api
            .get('/products?results=5&category=meat-seafood')
            .expect(200);

        expect(productsResponse.body.length).toBeGreaterThan(0);
        productId = productsResponse.body[0].id;
    });

    test('POST /carts - debería crear un carrito nuevo', async () => {
        const response = await api
            .post('/carts')
            .expect(201)
            .expect('Content-Type', /json/);

        expect(response.body).toHaveProperty('cartId');
        expect(response.body.cartId).toBeTruthy();
        expect(typeof response.body.cartId).toBe('string');

        localCartId = response.body.cartId;
        testData.cartId = response.body.cartId;
    });

    test('GET /carts/:cartId/items - carrito nuevo debería estar vacío', async () => {
        const response = await api
            .get(`/carts/${localCartId}/items`)
            .set('Authorization', `Bearer ${localAccessToken}`)
            .expect(200);

        expect(Array.isArray(response.body)).toBe(true);
        expect(response.body.length).toBe(0);
    });

    test('POST /carts/:cartId/items - debería agregar un producto al carrito', async () => {
        const itemData = {
            productId: productId
        };

        const response = await api
            .post(`/carts/${localCartId}/items`)
            .set('Authorization', `Bearer ${localAccessToken}`)
            .send(itemData)
            .expect(201);

        expect(response.body).toHaveProperty('itemId');
        expect(response.body.itemId).toBeTruthy();

        testData.itemId = response.body.itemId;
    });

    test('GET /carts/:cartId/items - debería mostrar el producto agregado', async () => {
        const response = await api
            .get(`/carts/${localCartId}/items`)
            .set('Authorization', `Bearer ${localAccessToken}`)
            .expect(200);

        expect(Array.isArray(response.body)).toBe(true);
        expect(response.body.length).toBe(1);
        expect(response.body[0]).toHaveProperty('id');
        expect(response.body[0]).toHaveProperty('productId');
        expect(response.body[0]).toHaveProperty('quantity');
        expect(response.body[0].productId).toBe(productId);
        expect(response.body[0].quantity).toBe(1);
    });

    test('POST /carts/:cartId/items - debería incrementar cantidad si se agrega el mismo producto', async () => {
        const itemData = {
            productId: productId
        };

        await api
            .post(`/carts/${localCartId}/items`)
            .set('Authorization', `Bearer ${localAccessToken}`)
            .send(itemData)
            .expect(201);

        // Verificar que la cantidad se incrementó
        const response = await api
            .get(`/carts/${localCartId}/items`)
            .set('Authorization', `Bearer ${localAccessToken}`)
            .expect(200);

        expect(response.body.length).toBe(1);
        expect(response.body[0].quantity).toBe(2);
    });

    test('PATCH /carts/:cartId/items/:itemId - debería actualizar la cantidad', async () => {
        const updateData = {
            quantity: 5
        };

        await api
            .patch(`/carts/${localCartId}/items/${testData.itemId}`)
            .set('Authorization', `Bearer ${localAccessToken}`)
            .send(updateData)
            .expect(204);

        // Verificar que la cantidad se actualizó
        const response = await api
            .get(`/carts/${localCartId}/items`)
            .set('Authorization', `Bearer ${localAccessToken}`)
            .expect(200);

        expect(response.body[0].quantity).toBe(5);
    });

    test('PUT /carts/:cartId/items/:itemId - debería reemplazar el producto', async () => {
        const replaceData = {
            productId: productId,
            quantity: 3
        };

        await api
            .put(`/carts/${localCartId}/items/${testData.itemId}`)
            .set('Authorization', `Bearer ${localAccessToken}`)
            .send(replaceData)
            .expect(204);

        // Verificar que se reemplazó correctamente
        const response = await api
            .get(`/carts/${localCartId}/items`)
            .set('Authorization', `Bearer ${localAccessToken}`)
            .expect(200);

        expect(response.body[0].quantity).toBe(3);
        expect(response.body[0].productId).toBe(productId);
    });

    test('DELETE /carts/:cartId/items/:itemId - debería eliminar el producto del carrito', async () => {
        await api
            .delete(`/carts/${localCartId}/items/${testData.itemId}`)
            .set('Authorization', `Bearer ${localAccessToken}`)
            .expect(204);

        // Verificar que el carrito está vacío
        const response = await api
            .get(`/carts/${localCartId}/items`)
            .set('Authorization', `Bearer ${localAccessToken}`)
            .expect(200);

        expect(response.body.length).toBe(0);
    });

    test('POST /carts/:cartId/items - debería fallar sin token de autorización', async () => {
        const itemData = {
            productId: productId
        };

        await api
            .post(`/carts/${localCartId}/items`)
            .send(itemData)
            .expect(401);
    });

    test('POST /carts/:cartId/items - debería fallar con productId inválido', async () => {
        const itemData = {
            productId: 99999
        };

        const response = await api
            .post(`/carts/${localCartId}/items`)
            .set('Authorization', `Bearer ${localAccessToken}`)
            .send(itemData)
            .expect(400);

        expect(response.body).toHaveProperty('error');
    });
});
