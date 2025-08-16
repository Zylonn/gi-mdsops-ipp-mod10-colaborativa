# README.md — JWT Token Analysis Mini-Lab (Node.js)

Este repositorio contiene un laboratorio para la práctica colaborativa sobre **“Análisis de tokens y modificación de firmas en peticiones web”**.

## Introducción

El mini‑lab es una API sencilla en Node.js/Express que trabaja en dos modos:

- **Seguro**: valida correctamente la firma HS256.
- **Vulnerable**: no valida la firma (o acepta `alg=none`), permitiendo manipular el payload.

El objetivo es demostrar los riesgos de no verificar la firma de un JWT y cómo un atacante puede escalar privilegios.

---

## Instalación y ejecución

1. Clona el proyecto o copia los ficheros `package.json`, `.env` y `server.js`.
2. Instala las dependencias:
   ```
   npm install
   ```
3. Copia el archivo de entorno y ajusta variables:
   - `VULNERABLE=1` → modo inseguro.
   - `VULNERABLE=0` → modo seguro.
4. Ejecuta:
   ```
   npm run dev
   ```

La API quedará disponible en `http://localhost:3000`.

---

## Endpoints disponibles

- **POST /login**

  - Genera un token válido.
  - Cuerpo esperado:
    ```json
    { "username": "user", "password": "password" }
    ```
    o
    ```json
    { "username": "admin", "password": "admin" }
    ```

- **GET /whoami**

  - Ruta protegida que devuelve el contenido del token.

- **GET /admin**

  - Ruta protegida solo para usuarios con `role: admin`.

- **GET /token/inspect?token=...**

  - Decodifica un JWT sin validarlo para ver header y payload.

---

## Ejemplo de uso

1. **Obtener un token válido**

   ```
   curl -s -X POST http://localhost:3000/login \
     -H 'Content-Type: application/json' \
     -d '{"username":"user","password":"password"}'
   ```
    POSTMAN
    ![Obtener token rol usuario](images/postman_user.png)

   Copia el campo `token` de la respuesta.


2. **Analizar el token**

   - Pega el token en [jwt.io](https://jwt.io) para ver header/payload.
   - O usa el endpoint:
     ```
     curl "http://localhost:3000/token/inspect?token=<TOKEN>"
     ```
    POSTMAN
    ![Analizar token](images/postman_inspect-token.png)


3. **Modificar el payload**

   - Cambia `role` de `user` a `admin` en jwt.io.
   - No vuelvas a firmar (firma inválida) o selecciona `alg=none`.

    ![Ejemplo de payload modificado](images/modificar_payload.png)


4. **Probar el token manipulado**

   - En modo vulnerable (`VULNERABLE=1`):
     ```
     curl -H "Authorization: Bearer <TOKEN_MODIFICADO>" http://localhost:3000/admin
     ```
     → Acceso concedido.

    ![Acceso condedido](images/admin-token-modified-VUL1.png)


   - En modo seguro (`VULNERABLE=0`): → Acceso denegado (firma inválida).

    ![Acceso condedido](images/admin-token-modified-VUL0.png)
---


## Conclusiones

- Decodificar un JWT no es suficiente; **la firma debe verificarse siempre**.
- Aceptar `alg=none` o ignorar la firma permite escaladas de privilegios.
- El laboratorio muestra cómo un atacante puede convertirse en administrador si la aplicación es insegura.

---

## Buenas prácticas

- Usar siempre `jwt.verify` con el algoritmo esperado.
- Restringir los algoritmos admitidos (ejemplo: solo HS256 o RS256 según el caso).
- Rechazar tokens con `alg=none`.
- Emplear secretos fuertes y rotación periódica de claves.

