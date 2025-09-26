/**
 * Tests de integración - Flujo completo
 * Ejecuta el flujo completo de la API: Status -> Auth -> Products -> Cart -> Order
 */

const { createApiClient, generateUniqueEmail, generateUniqueClientName, API_CONFIG } = require('./setup');

describe('Integration Tests - Flujo Completo', () => {
    const api = createApiClient();
    let accessToken;
    let cartId;
    let productId;
    let orderId;
    let itemId;

    test('Flujo completo: Status -> Auth -> Products -> Cart -> Order', async () => {
        // 1. Verificar status de la API
        console.log('🔍 Verificando status de la API...');
        const statusResponse = await api
            .get('/status')
            .expect(200);

        expect(statusResponse.body.status).toBe('UP');
        console.log('✅ API está funcionando');

        // 2. Crear token de autenticación
        console.log('🔑 Creando token de autenticación...');
        const clientData = {
            clientName: generateUniqueClientName(),
            clientEmail: generateUniqueEmail()
        };

        const authResponse = await api
            .post('/api-clients')
            .send(clientData)
            .expect(201);

        accessToken = authResponse.body.accessToken;
        expect(accessToken).toBeTruthy();
        console.log(`✅ Token creado: ${accessToken.substring(0, 20)}...`);

        // 3. Obtener productos disponibles
        console.log('🛒 Obteniendo productos...');
        const productsResponse = await api
            .get('/products?results=10&category=meat-seafood')
            .expect(200);

        expect(productsResponse.body.length).toBeGreaterThan(0);
        productId = productsResponse.body[0].id;
        console.log(`✅ Producto seleccionado: ${productsResponse.body[0].name} (ID: ${productId})`);

        // 4. Crear carrito
        console.log('🛍️ Creando carrito...');
        const cartResponse = await api
            .post('/carts')
            .expect(201);

        cartId = cartResponse.body.cartId;
        expect(cartId).toBeTruthy();
        console.log(`✅ Carrito creado: ${cartId}`);

        // 5. Agregar producto al carrito
        console.log('➕ Agregando producto al carrito...');
        const addItemResponse = await api
            .post(`/carts/${cartId}/items`)
            .set('Authorization', `Bearer ${accessToken}`)
            .send({ productId: productId })
            .expect(201);

        itemId = addItemResponse.body.itemId;
        expect(itemId).toBeTruthy();
        console.log(`✅ Producto agregado: ${itemId}`);

        // 6. Verificar contenido del carrito
        console.log('📋 Verificando carrito...');
        const cartItemsResponse = await api
            .get(`/carts/${cartId}/items`)
            .set('Authorization', `Bearer ${accessToken}`)
            .expect(200);

        expect(cartItemsResponse.body.length).toBe(1);
        expect(cartItemsResponse.body[0].productId).toBe(productId);
        console.log(`✅ Carrito contiene ${cartItemsResponse.body.length} item(s)`);

        // 7. Crear orden
        console.log('📝 Creando orden...');
        const orderData = {
            cartId: cartId,
            customerName: API_CONFIG.CUSTOMER_NAME,
            comment: 'Orden creada por test de integración con supertest'
        };

        const orderResponse = await api
            .post('/orders')
            .set('Authorization', `Bearer ${accessToken}`)
            .send(orderData)
            .expect(201);

        orderId = orderResponse.body.orderId;
        expect(orderId).toBeTruthy();
        console.log(`✅ Orden creada: ${orderId}`);

        // 8. Verificar orden creada
        console.log('🔍 Verificando orden...');
        const getOrderResponse = await api
            .get(`/orders/${orderId}`)
            .set('Authorization', `Bearer ${accessToken}`)
            .expect(200);

        expect(getOrderResponse.body.id).toBe(orderId);
        expect(getOrderResponse.body.customerName).toBe(API_CONFIG.CUSTOMER_NAME);
        expect(getOrderResponse.body).toHaveProperty('created');
        expect(getOrderResponse.body).toHaveProperty('items');
        expect(getOrderResponse.body.items.length).toBeGreaterThan(0);
        console.log(`✅ Orden verificada - Items: ${getOrderResponse.body.items.length}`);

        console.log('🎉 ¡Flujo completo ejecutado exitosamente!');
    }, 30000); // Timeout de 30 segundos para el test completo

    test('Flujo con múltiples productos en el carrito', async () => {
        // Setup inicial
        const clientData = {
            clientName: generateUniqueClientName(),
            clientEmail: generateUniqueEmail()
        };

        const authResponse = await api
            .post('/api-clients')
            .send(clientData)
            .expect(201);

        const token = authResponse.body.accessToken;

        // Obtener múltiples productos
        const productsResponse = await api
            .get('/products?results=5')
            .expect(200);

        expect(productsResponse.body.length).toBeGreaterThanOrEqual(2);

        // Crear carrito
        const cartResponse = await api
            .post('/carts')
            .expect(201);

        const newCartId = cartResponse.body.cartId;

        // Agregar múltiples productos
        for (let i = 0; i < Math.min(3, productsResponse.body.length); i++) {
            await api
                .post(`/carts/${newCartId}/items`)
                .set('Authorization', `Bearer ${token}`)
                .send({ productId: productsResponse.body[i].id })
                .expect(201);
        }

        // Verificar carrito con múltiples items
        const cartItemsResponse = await api
            .get(`/carts/${newCartId}/items`)
            .set('Authorization', `Bearer ${token}`)
            .expect(200);

        expect(cartItemsResponse.body.length).toBeGreaterThanOrEqual(2);

        // Crear orden con múltiples productos
        const orderResponse = await api
            .post('/orders')
            .set('Authorization', `Bearer ${token}`)
            .send({
                cartId: newCartId,
                customerName: 'Cliente Multi-Producto',
                comment: 'Orden con múltiples productos'
            })
            .expect(201);

        expect(orderResponse.body.orderId).toBeTruthy();
        console.log(`✅ Orden con múltiples productos creada: ${orderResponse.body.orderId}`);
    }, 20000);
});
