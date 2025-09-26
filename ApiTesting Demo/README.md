# 🚀 Automatización de Flujo API - Simple Grocery Store

Este proyecto automatiza el flujo completo de la API Simple Grocery Store, ejecutando secuencialmente todas las operaciones desde la verificación del estado hasta la creación de órdenes.

## 📋 Descripción del Flujo

El script automatiza los siguientes pasos:

1. **🔍 Verificar Status** - Confirma que la API esté funcionando
2. **🔑 Crear Token** - Genera un token de autenticación
3. **🛒 Obtener Productos** - Lista productos disponibles y selecciona uno aleatorio
4. **🛍️ Crear Carrito** - Crea un nuevo carrito de compras
5. **➕ Agregar Producto** - Añade el producto seleccionado al carrito
6. **📋 Verificar Carrito** - Confirma el contenido del carrito
7. **📝 Crear Orden** - Genera una orden basada en el carrito
8. **🔍 Verificar Orden** - Confirma que la orden fue creada correctamente

## 🛠️ Instalación

### Prerrequisitos
- Node.js versión 14 o superior
- npm (incluido con Node.js)

### Pasos de instalación

1. **Instalar dependencias:**
   ```bash
   npm install
   ```

2. **Verificar instalación:**
   ```bash
   node --version
   npm --version
   ```

## 🚀 Uso

### Ejecutar el flujo automatizado

Puedes ejecutar el script de varias maneras:

```bash
# Opción 1: Usando npm start
npm start

# Opción 2: Usando npm run flow
npm run flow

# Opción 3: Ejecutando directamente
node automated_flow.js
```

### Ejemplo de salida

```
🚀 Iniciando flujo automatizado de la API Simple Grocery Store
============================================================

🔍 Paso 1: Verificando status de la API...
GET https://simple-grocery-store-api.click/status - Status: 200
✅ API está funcionando correctamente

🔑 Paso 2: Creando token de autenticación...
POST https://simple-grocery-store-api.click/api-clients - Status: 201
✅ Token creado exitosamente
🔑 Access Token: 9db26b536fd08264e985...

🛒 Paso 3: Obteniendo productos disponibles...
GET https://simple-grocery-store-api.click/products?results=20&category=meat-seafood - Status: 200
✅ 20 productos encontrados
🎯 Producto seleccionado: Fresh Salmon Fillet (ID: 1225)

🛍️ Paso 4: Creando carrito...
POST https://simple-grocery-store-api.click/carts - Status: 201
✅ Carrito creado exitosamente
🛍️ Cart ID: dDokWsiukctDHWwTU9b6Y

➕ Paso 5: Agregando producto al carrito...
POST https://simple-grocery-store-api.click/carts/dDokWsiukctDHWwTU9b6Y/items - Status: 201
✅ Producto agregado al carrito exitosamente
📦 Item ID: 404742709

📋 Paso 6: Verificando contenido del carrito...
GET https://simple-grocery-store-api.click/carts/dDokWsiukctDHWwTU9b6Y/items - Status: 200
✅ Carrito contiene 1 item(s)
   1. Fresh Salmon Fillet - Cantidad: 1 - Precio: $15.99

📝 Paso 7: Creando orden...
POST https://simple-grocery-store-api.click/orders - Status: 201
✅ Orden creada exitosamente
📝 Order ID: tR8XGZsXaj6pHcIEvKO52

🔍 Paso 8: Verificando orden creada...
GET https://simple-grocery-store-api.click/orders/tR8XGZsXaj6pHcIEvKO52 - Status: 200
✅ Orden verificada exitosamente
👤 Cliente: Cliente Automatizado
💰 Total: $15.99
📅 Fecha: 2024-09-24T17:34:50.123Z

============================================================
🎉 ¡Flujo automatizado completado exitosamente!

📊 Resumen del flujo:
   🔑 Token: 9db26b536fd08264e985...
   🛍️ Cart ID: dDokWsiukctDHWwTU9b6Y
   📦 Product ID: 1225
   📝 Order ID: tR8XGZsXaj6pHcIEvKO52
```

## ⚙️ Configuración

Puedes modificar la configuración editando las constantes al inicio del archivo `automated_flow.js`:

```javascript
// Configuración
const BASE_URL = 'https://simple-grocery-store-api.click';
const CLIENT_NAME = 'Automated Flow Client';
const CLIENT_EMAIL = 'automation@demo.com';
const CUSTOMER_NAME = 'Cliente Automatizado';
```

## 🔧 Funcionalidades Avanzadas

### Manejo de Errores
- El script incluye manejo robusto de errores
- Si algún paso falla, se muestra información detallada del error
- El proceso se detiene automáticamente en caso de error

### Limpieza de Recursos
- Presiona `Ctrl+C` para interrumpir el proceso
- El script intentará limpiar recursos automáticamente
- Las órdenes creadas pueden ser eliminadas automáticamente

### Logging Detallado
- Cada request HTTP muestra el método, URL y código de estado
- Información detallada de cada paso del proceso
- Resumen final con todos los IDs generados

## 📁 Estructura del Proyecto

```
ApiTesting Demo/
├── automated_flow.js      # Script principal de automatización
├── package.json          # Configuración de dependencias
├── README.md            # Este archivo
├── bruno.json           # Configuración de Bruno
├── collection.bru       # Variables de colección
├── Cart/               # Endpoints de carrito
├── Orders/             # Endpoints de órdenes
├── Products/           # Endpoints de productos
├── Status/             # Endpoint de status
├── Tokens/             # Endpoint de tokens
└── environments/       # Configuración de entornos
```

## 🐛 Solución de Problemas

### Error: "Cannot find module 'node-fetch'"
```bash
npm install node-fetch
```

### Error: "API no está disponible"
- Verifica tu conexión a internet
- Confirma que la URL de la API esté correcta
- Intenta acceder manualmente a: https://simple-grocery-store-api.click/status

### Error de autenticación
- El token se genera automáticamente en cada ejecución
- Si persiste el error, verifica que el email sea único

## 🤝 Contribución

Para contribuir al proyecto:

1. Haz un fork del repositorio
2. Crea una rama para tu feature (`git checkout -b feature/nueva-funcionalidad`)
3. Commit tus cambios (`git commit -am 'Agregar nueva funcionalidad'`)
4. Push a la rama (`git push origin feature/nueva-funcionalidad`)
5. Crea un Pull Request

## 📄 Licencia

Este proyecto está bajo la Licencia MIT. Ver el archivo `LICENSE` para más detalles.

## 🔗 Enlaces Útiles

- [API Documentation](https://simple-grocery-store-api.click)
- [Bruno API Client](https://www.usebruno.com/)
- [Node.js Documentation](https://nodejs.org/docs/)

---

**¡Disfruta automatizando tus pruebas de API! 🎉**
