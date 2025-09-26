/**
 * Configuración de Jest para tests con supertest
 * API: Simple Grocery Store
 */

module.exports = {
  // Directorio de tests
  testMatch: ['**/tests/**/*.test.js'],
  
  // Entorno de testing
  testEnvironment: 'node',
  
  // Timeout para tests (30 segundos para tests de integración)
  testTimeout: 30000,
  
  // Configuración de cobertura
  collectCoverageFrom: [
    'tests/**/*.js',
    '!tests/setup.js',
    '!**/node_modules/**'
  ],
  
  // Directorio de reportes de cobertura
  coverageDirectory: 'coverage',
  
  // Formatos de reporte de cobertura
  coverageReporters: ['text', 'lcov', 'html'],
  
  // Configuración de reportes
  reporters: ['default'],
  
  // Configuración de módulos
  moduleFileExtensions: ['js', 'json'],
  
  // Configuración de transformación
  transform: {},
  
  // Configuración de verbose para más detalles
  verbose: true,
  
  // Configuración para tests en paralelo
  maxWorkers: 4,
  
  // Configuración de cache
  cache: true,
  cacheDirectory: '<rootDir>/.jest-cache'
};
