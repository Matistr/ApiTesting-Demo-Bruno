/**
 * Configuración base para tests con supertest
 * API: Simple Grocery Store
 */

const request = require('supertest');
const { interpretHttpError, interpretValidationError } = require('./errorHandler');

// Configuración de la API
const API_CONFIG = {
    BASE_URL: 'https://simple-grocery-store-api.click',
    CLIENT_NAME: 'Supertest Client',
    CLIENT_EMAIL: 'supertest@demo.com',
    CUSTOMER_NAME: 'Cliente Test'
};

// Helper para crear un cliente supertest
function createApiClient() {
    return request(API_CONFIG.BASE_URL);
}

// Helper para generar email único
function generateUniqueEmail() {
    const timestamp = Date.now();
    return `supertest-${timestamp}@demo.com`;
}

// Helper para generar nombre de cliente único
function generateUniqueClientName() {
    const timestamp = Date.now();
    return `${API_CONFIG.CLIENT_NAME} - ${timestamp}`;
}

// Variables globales para compartir entre tests
const testData = {
    accessToken: null,
    cartId: null,
    productId: null,
    orderId: null,
    itemId: null
};

module.exports = {
    API_CONFIG,
    createApiClient,
    generateUniqueEmail,
    generateUniqueClientName,
    testData
};
