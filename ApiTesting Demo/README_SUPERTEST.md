# Testing con Supertest - API Simple Grocery Store

Este proyecto incluye una suite completa de tests usando **Supertest** y **Jest** para testear la API de Simple Grocery Store.

## 🚀 Configuración

### Dependencias Instaladas

```bash
npm install --save-dev jest supertest
```

### Estructura de Tests

```
tests/
├── setup.js              # Configuración base y helpers
├── status.test.js         # Tests del endpoint de status
├── auth.test.js          # Tests de autenticación y tokens
├── cart.test.js          # Tests de funcionalidad del carrito
└── integration.test.js   # Tests de integración completos
```

## 📋 Scripts Disponibles

```bash
# Ejecutar todos los tests
npm test

# Ejecutar tests específicos
npm run test:status        # Solo tests de status
npm run test:auth         # Solo tests de autenticación
npm run test:cart         # Solo tests del carrito
npm run test:integration  # Solo tests de integración

# Ejecutar tests en modo watch
npm run test:watch

# Ejecutar tests con cobertura
npm run test:coverage
```

## 🧪 Tipos de Tests

### 1. Tests de Status (`status.test.js`)
- Verifica que la API esté funcionando
- Valida la estructura de respuesta
- Mide tiempo de respuesta

### 2. Tests de Autenticación (`auth.test.js`)
- Creación de tokens de acceso
- Validación de campos requeridos
- Manejo de errores (emails duplicados, campos faltantes)
- Validación de tokens para requests autenticados

### 3. Tests del Carrito (`cart.test.js`)
- Creación de carritos
- Agregar/modificar/eliminar productos
- Validación de autorización
- Manejo de errores

### 4. Tests de Integración (`integration.test.js`)
- Flujo completo: Status → Auth → Products → Cart → Order
- Flujo con múltiples productos
- Validación end-to-end

## 📊 Resultados de Ejemplo

```
Test Suites: 3 passed, 1 failed, 4 total
Tests:       19 passed, 2 failed, 21 total
Snapshots:   0 total
Time:        6.234 s
```

### Tests Exitosos ✅
- **Status Tests**: 3/3 pasaron
- **Auth Tests**: 6/6 pasaron  
- **Integration Tests**: 2/2 pasaron
- **Cart Tests**: 8/10 pasaron

## 🔧 Configuración de Jest

El archivo `jest.config.js` incluye:
- Timeout de 30 segundos para tests de integración
- Configuración de cobertura
- Entorno Node.js
- Tests en paralelo

## 🌟 Características Destacadas

### Helpers Útiles
- `generateUniqueEmail()`: Genera emails únicos para tests
- `generateUniqueClientName()`: Genera nombres únicos de cliente
- `createApiClient()`: Cliente Supertest configurado

### Validaciones Completas
- Status codes HTTP
- Estructura de respuestas JSON
- Headers de contenido
- Tiempos de respuesta
- Manejo de errores

### Flujos Realistas
- Autenticación real con tokens
- Productos reales de la API
- Carritos y órdenes funcionales
- Cleanup automático

## 🚀 Ventajas de Supertest

1. **Integración perfecta con Jest**
2. **Sintaxis clara y expresiva**
3. **Validaciones HTTP integradas**
4. **Soporte para async/await**
5. **Manejo automático de JSON**
6. **Assertions fluidas**

## 📝 Ejemplo de Test

```javascript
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
});
```

## 🔄 Comparación con Bruno

| Aspecto | Supertest + Jest | Bruno |
|---------|------------------|-------|
| **Automatización** | ✅ Completa | ⚠️ Manual/Semi-automática |
| **CI/CD** | ✅ Nativo | ⚠️ Requiere configuración |
| **Assertions** | ✅ Programáticas | ⚠️ Limitadas |
| **Reportes** | ✅ Detallados | ⚠️ Básicos |
| **Debugging** | ✅ Completo | ⚠️ Limitado |
| **Escalabilidad** | ✅ Excelente | ⚠️ Manual |

## 🎯 Próximos Pasos

1. **Agregar más tests de edge cases**
2. **Implementar tests de performance**
3. **Configurar CI/CD pipeline**
4. **Agregar tests de carga**
5. **Implementar mocks para tests unitarios**

---

¡Los tests con Supertest proporcionan una base sólida para el testing automatizado de APIs! 🚀
