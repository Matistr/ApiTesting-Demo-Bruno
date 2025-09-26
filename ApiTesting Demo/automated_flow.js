#!/usr/bin/env node

/**
 * Script de automatización para el flujo completo de la API de Simple Grocery Store
 * Ejecuta secuencialmente: Status -> Token -> Products -> Cart -> Order
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

// Configuración
const BASE_URL = 'https://simple-grocery-store-api.click';
const CLIENT_NAME = 'Automated Flow Client';
const CLIENT_EMAIL = 'automation@demo.com';
const CUSTOMER_NAME = 'Cliente Automatizado';

// Variables globales para el flujo
let accessToken = '';
let cartId = '';
let productId = '';
let orderId = '';

// Función para ejecutar requests HTTP
async function makeRequest(method, url, headers = {}, body = null) {
    const fetch = (await import('node-fetch')).default;
    
    const options = {
        method: method,
        headers: {
            'Content-Type': 'application/json',
            ...headers
        }
    };
    
    if (body) {
        options.body = JSON.stringify(body);
    }
    
    try {
        const response = await fetch(url, options);
        const data = await response.json();
        
        console.log(`${method} ${url} - Status: ${response.status}`);
        
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${JSON.stringify(data)}`);
        }
        
        return { status: response.status, data };
    } catch (error) {
        console.error(`Error en ${method} ${url}:`, error.message);
        throw error;
    }
}

// Paso 1: Verificar status de la API
async function checkApiStatus() {
    console.log('\n🔍 Paso 1: Verificando status de la API...');
    
    const response = await makeRequest('GET', `${BASE_URL}/status`);
    
    if (response.data.status === 'UP') {
        console.log('✅ API está funcionando correctamente');
        return true;
    } else {
        throw new Error('❌ API no está disponible');
    }
}

// Paso 2: Crear token de autenticación
async function createAuthToken() {
    console.log('\n🔑 Paso 2: Creando token de autenticación...');
    
    // Generar un email único usando timestamp
    const timestamp = Date.now();
    const uniqueEmail = `automation-${timestamp}@demo.com`;
    
    const body = {
        clientName: `${CLIENT_NAME} - ${timestamp}`,
        clientEmail: uniqueEmail
    };
    
    const response = await makeRequest('POST', `${BASE_URL}/api-clients`, {}, body);
    
    accessToken = response.data.accessToken;
    console.log('✅ Token creado exitosamente');
    console.log(`🔑 Access Token: ${accessToken.substring(0, 20)}...`);
    console.log(`📧 Email usado: ${uniqueEmail}`);
    
    return accessToken;
}

// Paso 3: Obtener productos disponibles
async function getProducts() {
    console.log('\n🛒 Paso 3: Obteniendo productos disponibles...');
    
    const response = await makeRequest('GET', `${BASE_URL}/products?results=20&category=meat-seafood`);
    
    const products = response.data;
    if (products.length === 0) {
        throw new Error('❌ No hay productos disponibles');
    }
    
    // Seleccionar un producto aleatorio
    const randomIndex = Math.floor(Math.random() * products.length);
    const selectedProduct = products[randomIndex];
    productId = selectedProduct.id;
    
    console.log(`✅ ${products.length} productos encontrados`);
    console.log(`🎯 Producto seleccionado: ${selectedProduct.name} (ID: ${productId})`);
    
    return selectedProduct;
}

// Paso 4: Crear carrito
async function createCart() {
    console.log('\n🛍️ Paso 4: Creando carrito...');
    
    const response = await makeRequest('POST', `${BASE_URL}/carts`);
    
    cartId = response.data.cartId;
    console.log('✅ Carrito creado exitosamente');
    console.log(`🛍️ Cart ID: ${cartId}`);
    
    return cartId;
}

// Paso 5: Agregar producto al carrito
async function addItemToCart() {
    console.log('\n➕ Paso 5: Agregando producto al carrito...');
    
    const body = {
        productId: productId
    };
    
    const headers = {
        'Authorization': `Bearer ${accessToken}`
    };
    
    const response = await makeRequest('POST', `${BASE_URL}/carts/${cartId}/items`, headers, body);
    
    console.log('✅ Producto agregado al carrito exitosamente');
    console.log(`📦 Item ID: ${response.data.itemId}`);
    
    return response.data;
}

// Paso 6: Verificar contenido del carrito
async function getCartItems() {
    console.log('\n📋 Paso 6: Verificando contenido del carrito...');
    
    const headers = {
        'Authorization': `Bearer ${accessToken}`
    };
    
    const response = await makeRequest('GET', `${BASE_URL}/carts/${cartId}/items`, headers);
    
    console.log(`✅ Carrito contiene ${response.data.length} item(s)`);
    
    if (response.data.length > 0) {
        response.data.forEach((item, index) => {
            // Verificar si el item tiene la estructura esperada
            if (item && item.product) {
                console.log(`   ${index + 1}. ${item.product.name} - Cantidad: ${item.quantity} - Precio: $${item.product.price}`);
            } else {
                console.log(`   ${index + 1}. Producto ID: ${item.productId} - Cantidad: ${item.quantity}`);
            }
        });
    } else {
        console.log('   El carrito está vacío');
    }
    
    return response.data;
}

// Paso 7: Crear orden
async function createOrder() {
    console.log('\n📝 Paso 7: Creando orden...');
    
    const body = {
        cartId: cartId,
        customerName: CUSTOMER_NAME,
        comment: 'Orden creada automáticamente por el script de automatización'
    };
    
    const headers = {
        'Authorization': `Bearer ${accessToken}`
    };
    
    const response = await makeRequest('POST', `${BASE_URL}/orders`, headers, body);
    
    orderId = response.data.orderId;
    console.log('✅ Orden creada exitosamente');
    console.log(`📝 Order ID: ${orderId}`);
    
    return response.data;
}

// Paso 8: Verificar orden creada
async function getOrder() {
    console.log('\n🔍 Paso 8: Verificando orden creada...');
    
    const headers = {
        'Authorization': `Bearer ${accessToken}`
    };
    
    const response = await makeRequest('GET', `${BASE_URL}/orders/${orderId}`, headers);
    
    console.log('✅ Orden verificada exitosamente');
    console.log(`👤 Cliente: ${response.data.customerName}`);
    console.log(`💰 Total: $${response.data.totalPrice}`);
    console.log(`📅 Fecha: ${response.data.created}`);
    
    return response.data;
}

// Función principal que ejecuta todo el flujo
async function runAutomatedFlow() {
    console.log('🚀 Iniciando flujo automatizado de la API Simple Grocery Store');
    console.log('=' .repeat(60));
    
    try {
        // Ejecutar todos los pasos secuencialmente
        await checkApiStatus();
        await createAuthToken();
        await getProducts();
        await createCart();
        await addItemToCart();
        await getCartItems();
        await createOrder();
        await getOrder();
        
        console.log('\n' + '=' .repeat(60));
        console.log('🎉 ¡Flujo automatizado completado exitosamente!');
        console.log('\n📊 Resumen del flujo:');
        console.log(`   🔑 Token: ${accessToken.substring(0, 20)}...`);
        console.log(`   🛍️ Cart ID: ${cartId}`);
        console.log(`   📦 Product ID: ${productId}`);
        console.log(`   📝 Order ID: ${orderId}`);
        
    } catch (error) {
        console.error('\n❌ Error en el flujo automatizado:', error.message);
        process.exit(1);
    }
}

// Función para limpiar recursos (opcional)
async function cleanup() {
    console.log('\n🧹 Limpiando recursos...');
    
    if (orderId && accessToken) {
        try {
            const headers = {
                'Authorization': `Bearer ${accessToken}`
            };
            
            await makeRequest('DELETE', `${BASE_URL}/orders/${orderId}`, headers);
            console.log('✅ Orden eliminada');
        } catch (error) {
            console.log('⚠️ No se pudo eliminar la orden:', error.message);
        }
    }
}

// Manejar señales de interrupción
process.on('SIGINT', async () => {
    console.log('\n\n⚠️ Proceso interrumpido por el usuario');
    await cleanup();
    process.exit(0);
});

// Ejecutar el flujo si el script se ejecuta directamente
if (require.main === module) {
    runAutomatedFlow();
}

module.exports = {
    runAutomatedFlow,
    checkApiStatus,
    createAuthToken,
    getProducts,
    createCart,
    addItemToCart,
    getCartItems,
    createOrder,
    getOrder,
    cleanup
};
