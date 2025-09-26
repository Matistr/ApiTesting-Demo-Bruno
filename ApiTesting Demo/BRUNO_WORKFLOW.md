# 🚀 Flujo de Trabajo con Variables en Bruno

## 📋 Orden de Ejecución de Endpoints

### 1. **Status** - Verificar API
```
GET /status
```
- **Propósito**: Verificar que la API esté funcionando
- **Variables**: Ninguna requerida
- **Variables generadas**: Ninguna

### 2. **Token** - Crear Autenticación
```
POST /api-clients
```
- **Propósito**: Generar token de autenticación
- **Variables requeridas**: Ninguna
- **Variables generadas**: `accessToken`
- **Configuración**:
  ```bruno
  vars:post-response {
    accessToken: res.body.accessToken
  }
  ```

### 3. **Products** - Obtener Productos
```
GET /products
```
- **Propósito**: Obtener lista de productos disponibles
- **Variables requeridas**: Ninguna
- **Variables generadas**: `productId`, `productId1`
- **Configuración**:
  ```bruno
  vars:post-response {
    productId: res.body[0].id
  }
  
  script:post-response {
    const randomIndex = Math.floor(Math.random() * res.body.length);
    bru.setVar("productId1", res.body[randomIndex].id);
  }
  ```

### 4. **Cart** - Crear Carrito
```
POST /carts
```
- **Propósito**: Crear un nuevo carrito de compras
- **Variables requeridas**: `accessToken`, `productId1`
- **Variables generadas**: `cartId`
- **Configuración**:
  ```bruno
  auth:bearer {
    token: {{accessToken}}
  }
  
  body:json {
    {
      "productId": {{productId1}}
    }
  }
  
  vars:post-response {
    cartId: res.body.cartId
  }
  
  script:post-response {
    bru.setVar('cartId', res.body.cartId);
    console.log('Cart ID guardado:', res.body.cartId);
  }
  ```

### 5. **Add Item** - Agregar Producto al Carrito
```
POST /carts/{{cartId}}/items
```
- **Propósito**: Agregar un producto al carrito
- **Variables requeridas**: `cartId`, `accessToken`, `productId1`
- **Variables generadas**: Ninguna
- **Configuración**:
  ```bruno
  url: https://simple-grocery-store-api.click/carts/{{cartId}}/items
  
  auth:bearer {
    token: {{accessToken}}
  }
  
  body:json {
    {
      "productId": {{productId1}}
    }
  }
  ```

### 6. **Order** - Crear Orden
```
POST /orders
```
- **Propósito**: Crear una orden basada en el carrito
- **Variables requeridas**: `cartId`, `accessToken`
- **Variables generadas**: `orderId`, `trackId`
- **Configuración**:
  ```bruno
  headers {
    trackid: {{trackId}}
  }
  
  auth:bearer {
    token: {{accessToken}}
  }
  
  body:json {
    {
      "cartId": "{{cartId}}",
      "customerName": "Tu Nombre",
      "comment": "Orden automatizada"
    }
  }
  
  vars:post-response {
    orderId: res.body.orderId
  }
  
  script:pre-request {
    const { v4: uuidv4 } = require('uuid');
    bru.setVar('trackId', uuidv4());
    
    const cartId = bru.getVar('cartId');
    console.log('Cart ID disponible para orden:', cartId);
    
    if (!cartId) {
      throw new Error('cartId no está disponible. Ejecuta primero POST_Create_Cart.');
    }
  }
  ```

### 7. **Get Order** - Verificar Orden
```
GET /orders/{{orderId}}
```
- **Propósito**: Verificar que la orden fue creada correctamente
- **Variables requeridas**: `orderId`, `accessToken`
- **Variables generadas**: Ninguna
- **Configuración**:
  ```bruno
  url: https://simple-grocery-store-api.click/orders/{{orderId}}
  
  auth:bearer {
    token: {{accessToken}}
  }
  ```

## 🔧 Configuración de Variables

### Variables a Nivel de Colección (collection.bru)
```bruno
vars:pre-request {
  accessToken: tu-token-aqui
}

vars:post-response {
  cartId: 
  productId: 
  productId1: 
  orderId: 
}
```

### Variables de Entorno (environments/TEST.bru)
```bruno
vars:secret [
  accessToken
]

vars {
  cartId: 
  productId: 
  productId1: 
  orderId: 
  trackId: 
}
```

## ⚠️ Solución de Problemas

### Error: "Invalid or missing cartId"
**Causa**: El cartId no se está persistiendo entre requests.

**Solución**:
1. Asegúrate de ejecutar POST_Create_Cart antes de cualquier operación de carrito
2. Verifica que el script post-response esté guardando el cartId tanto local como globalmente:
   ```javascript
   // Guardar en variables de colección
   bru.setVar('cartId', res.body.cartId);
   
   // Guardar como variable de entorno (global)
   bru.setEnvVar('cartId', res.body.cartId);
   ```
3. En requests subsecuentes, verifica la disponibilidad del cartId:
   ```javascript
   let cartId = bru.getVar('cartId');
   if (!cartId) {
     cartId = bru.getEnvVar('cartId');
   }
   ```
4. Verifica en la consola que el cartId se esté guardando correctamente

### Error: "The resource could not be found" al agregar segundo producto
**Causa**: El cartId se perdió entre el primer y segundo llamado.

**Solución**:
1. Usa el endpoint POST_Add_Item_2.bru que incluye validación mejorada
2. Asegúrate de que el cartId esté configurado como variable global
3. Verifica en la consola los logs de debugging

### Error: "Unauthorized"
**Causa**: El accessToken no está configurado o es inválido.

**Solución**:
1. Ejecuta POST /api-clients para generar un nuevo token
2. Verifica que el token se esté guardando en la variable accessToken
3. Asegúrate de usar `{{accessToken}}` en los headers de autenticación

## 📝 Notas Importantes

1. **Orden de Ejecución**: Es crucial ejecutar los endpoints en el orden especificado
2. **Variables Persistentes**: Las variables se mantienen durante toda la sesión de Bruno
3. **Debugging**: Usa `console.log()` en los scripts para verificar valores de variables
4. **Tokens**: Los tokens tienen una duración limitada, regenera si es necesario

## 🎯 Comandos Útiles en Scripts

```javascript
// Obtener variable
const cartId = bru.getVar('cartId');

// Establecer variable
bru.setVar('cartId', res.body.cartId);

// Establecer variable de entorno
bru.setEnvVar('cartId', res.body.cartId);

// Generar UUID
const { v4: uuidv4 } = require('uuid');
const trackId = uuidv4();

// Log para debugging
console.log('Variable value:', cartId);
