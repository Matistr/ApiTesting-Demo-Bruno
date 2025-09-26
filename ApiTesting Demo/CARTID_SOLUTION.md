# 🛠️ Solución para el Problema del cartId

## 🚨 Problema
Al intentar agregar un segundo producto al carrito, aparece el error:
```json
{
  "error": "The resource could not be found. Check your endpoint and request method."
}
```

## 🔍 Causa
El `cartId` se pierde entre requests porque no está configurado como variable global/persistente.

## ✅ Solución Implementada

### 1. **Variables Globales Configuradas**

#### En `environments/TEST.bru`:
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
  itemId: 
  itemId2: 
}
```

#### En `collection.bru`:
```bruno
vars:pre-request {
  accessToken: 9db26b536fd08264e985bb6c1412dba2ccb2be27591de720a43e3d2f4b47a625
}

vars:post-response {
  cartId: 
  productId: 
  productId1: 
  orderId: 
}
```

### 2. **Scripts Mejorados**

#### En `POST_Create_Cart.bru`:
```javascript
script:post-response {
  // Asegurar que el cartId se guarde a nivel de colección y como variable global
  const cartId = res.body.cartId;
  
  // Guardar en variables de colección
  bru.setVar('cartId', cartId);
  
  // Guardar como variable de entorno (global)
  bru.setEnvVar('cartId', cartId);
  
  console.log('Cart ID guardado globalmente:', cartId);
  console.log('Cart creado exitosamente con ID:', cartId);
}
```

#### En `POST_Add_Item.bru`:
```javascript
script:pre-request {
  // Verificar que el cartId esté disponible
  const cartId = bru.getVar('cartId');
  console.log('Cart ID disponible para agregar item:', cartId);
  
  if (!cartId) {
    throw new Error('cartId no está disponible. Ejecuta primero POST_Create_Cart.');
  }
  
  // Asegurar que el cartId esté disponible globalmente
  bru.setEnvVar('cartId', cartId);
}
```

#### En `POST_Add_Item_2.bru` (nuevo endpoint):
```javascript
script:pre-request {
  // Verificar que el cartId esté disponible
  let cartId = bru.getVar('cartId');
  
  // Si no está en variables de colección, intentar obtenerlo del entorno
  if (!cartId) {
    cartId = bru.getEnvVar('cartId');
  }
  
  console.log('Cart ID disponible para agregar segundo item:', cartId);
  
  if (!cartId) {
    throw new Error('cartId no está disponible. Ejecuta primero POST_Create_Cart.');
  }
  
  // Asegurar que el cartId esté disponible en ambos lugares
  bru.setVar('cartId', cartId);
  bru.setEnvVar('cartId', cartId);
  
  console.log('Agregando producto 1710 al carrito:', cartId);
}
```

## 📋 Flujo de Ejecución Correcto

### Para agregar múltiples productos:

1. **Crear Carrito**:
   ```
   POST_Create_Cart.bru
   ```
   - Crea el carrito con el primer producto
   - Guarda cartId globalmente

2. **Agregar Segundo Producto**:
   ```
   POST_Add_Item_2.bru
   ```
   - Usa el cartId guardado
   - Agrega producto con ID 1710

3. **Agregar Más Productos** (opcional):
   - Duplica POST_Add_Item_2.bru
   - Cambia el productId en el body
   - Mantiene la misma lógica de validación

## 🎯 Comandos de Debugging

### Para verificar variables en scripts:
```javascript
// Verificar cartId en variables de colección
console.log('Collection cartId:', bru.getVar('cartId'));

// Verificar cartId en variables de entorno
console.log('Environment cartId:', bru.getEnvVar('cartId'));

// Verificar todas las variables disponibles
console.log('All vars:', bru.getVars());
```

## 🔄 Alternativas de Configuración

### Opción 1: Solo Variables de Entorno
```javascript
// En POST_Create_Cart.bru
script:post-response {
  bru.setEnvVar('cartId', res.body.cartId);
}

// En otros endpoints
script:pre-request {
  const cartId = bru.getEnvVar('cartId');
  if (!cartId) {
    throw new Error('cartId no disponible');
  }
}
```

### Opción 2: Solo Variables de Colección
```javascript
// En POST_Create_Cart.bru
script:post-response {
  bru.setVar('cartId', res.body.cartId);
}

// En otros endpoints
script:pre-request {
  const cartId = bru.getVar('cartId');
  if (!cartId) {
    throw new Error('cartId no disponible');
  }
}
```

### Opción 3: Híbrida (Recomendada)
```javascript
// Guardar en ambos lugares para máxima persistencia
script:post-response {
  const cartId = res.body.cartId;
  bru.setVar('cartId', cartId);
  bru.setEnvVar('cartId', cartId);
}

// Verificar en ambos lugares
script:pre-request {
  let cartId = bru.getVar('cartId') || bru.getEnvVar('cartId');
  if (!cartId) {
    throw new Error('cartId no disponible');
  }
  // Sincronizar ambas variables
  bru.setVar('cartId', cartId);
  bru.setEnvVar('cartId', cartId);
}
```

## ✅ Verificación

Para confirmar que la solución funciona:

1. Ejecuta `POST_Create_Cart.bru`
2. Verifica en la consola: "Cart ID guardado globalmente: [ID]"
3. Ejecuta `POST_Add_Item_2.bru`
4. Verifica en la consola: "Cart ID disponible para agregar segundo item: [ID]"
5. Confirma que no aparece el error "resource could not be found"

## 🎉 Resultado Esperado

Ahora puedes agregar múltiples productos al mismo carrito sin perder el `cartId` entre requests.
