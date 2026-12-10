# Guía del examen – U.T.2 Sprint 2 (Second Life Energy)

Guía paso a paso para resolver el examen (basada en el *Ejemplo de examen* del 25/11/2026).
Todo lo que aparece aquí **está hecho y probado** en este proyecto.

**Decisión tomada:**

| | |
|---|---|
| Épica | **Catálogo y stock** |
| Entidad elegida | **`Article`** (`/api/articles`) |
| Permiso que se da a EXAMINER | **`article:read`** (id 53 en `seed-permissions`) y nada más |
| Endpoint nuevo (apartado 8) | `GET /api/articles/updated-after/:date` |

> ¿Por qué `Article`? Ya tiene el permiso `article:read` creado, sus rutas tienen `bearerAuth` + `authorize(...)` y la tabla tiene `updated_at`, que es lo que necesita el apartado 8.

---

## Índice

0. [Preparación: rama y fichero de entorno](#0-preparación-rama-y-fichero-de-entorno)
1. [Apartado 1 – Tabla RBAC con EXAMINER (10%)](#apartado-1--tabla-rbac-con-examiner-10)
2. [Apartado 2 – Seeders nuevos (20%)](#apartado-2--seeders-nuevos-20)
3. [Apartado 3 – Registrar examen@examen.es en Bruno (10%)](#apartado-3--registrar-examenexamenes-en-bruno-10)
4. [Entre el 3 y el 4 – Asignar el rol EXAMINER en la BD](#entre-el-3-y-el-4--asignar-el-rol-examiner-en-la-bd)
5. [Apartado 4 – GET con EXAMINER (10%)](#apartado-4--get-con-examiner-10)
6. [Apartado 5 – POST con EXAMINER → 403 (10%)](#apartado-5--post-con-examiner--403-forbidden-10)
7. [Apartado 6 – POST con ADMIN → 201 (10%)](#apartado-6--post-con-admin--201-10)
8. [Apartado 7 – Login con examen@examen.es (10%)](#apartado-7--login-con-examenexamenes-10)
9. [Apartado 8 – Consulta por fecha (20%)](#apartado-8--consulta-por-fecha-modificados-después-de-20)
10. [Problemas típicos y cómo resolverlos](#problemas-típicos-y-cómo-resolverlos)
11. [Resumen de ficheros tocados](#resumen-de-ficheros-tocados)

---

## 0. Preparación: rama y fichero de entorno

### 0.1 Clonar y crear la rama

```bash
git clone https://github.com/isaacnausetbordongarcia-alt/Proyecto-SecondLifeEnergy.git
cd Proyecto-SecondLifeEnergy
git checkout sprint-2
git checkout -b examen-sergio
git branch                            # comprobar que estás en examen-sergio (la que se corrige)
```

### 0.2 Ficheros de entorno (¡OJO, hay DOS!)

En este proyecto **la app y sequelize-cli leen ficheros distintos**:

| Quién | Fichero que lee | Dónde se ve |
|---|---|---|
| La API (`npm run dev`) | `backend/.env.develop.example` | `src/config/env.ts` |
| Migraciones y seeders (`sequelize-cli`) | `backend/.env.develop` | `database/config.js` |

Por eso hay que poner **lo mismo en los dos**:

```env
NODE_ENV = development

JWT_SECRET=large_and_secure_ramdom_secret_for_developmet
JWT_EXPIRES_IN=1h

PORT= 3000
API_URL = http://localhost:3000

DB_DIALECT = postgres
DB_HOST = localhost
DB_PORT = 5432
DB_NAME = examen
DB_USER = postgres
DB_PASSWORD = examen
```

> ⚠️ No olvides `JWT_SECRET`: sin él el login/registro falla con `JWT_SECRET not configured`.
> ⚠️ En el `.env.develop` original el puerto era `3001`; ponlo a `3000` (Bruno usa 3000).

### 0.3 Instalar, migrar, sembrar y arrancar

```bash
cd backend
npm install
npm run db:migrate
npm run db:seed          # ejecuta TODOS los seeders, incluidos los 2 nuevos del examen
npm run dev
```

Debe salir:

```
Connection to postgres established (examen).
Server working on http://localhost:3000
```

### 0.4 ⚠️ Bug del proyecto que hay que corregir (si no, `GET /api/articles` da 500)

Algunos modelos tenían `tableName` en PascalCase (`"Articles"`), pero las migraciones crean la tabla en minúsculas (`articles`). En PostgreSQL los nombres entre comillas distinguen mayúsculas, así que daba:

```
relation "Articles" does not exist   →  500 Internal server error
```

**Arreglo** (ya aplicado aquí) – cambiar `tableName` para que coincida con la migración:

| Fichero | Antes | Después |
|---|---|---|
| `src/modules/articles/article.model.ts` | `"Articles"` | `"articles"` |
| `src/modules/resources/resource.model.ts` | `"Resources"` | `"resources"` |
| `src/modules/simulations/simulation.model.ts` | `"Simulations"` | `"simulations"` |
| `src/modules/article-resource/article-resource.model.ts` | `"ArticleResources"` | `"article_resources"` |
| `src/modules/audit-log/audit-log.model.ts` | `"AuditLogs"` | `"audit_logs"` |
| `src/modules/request-item/request-item.model.ts` | `"RequestItems"` | `"request_items"` |
| `src/modules/resource-tag/resource-tag.model.ts` | `"ResourceTags"` | `"resource_tags"` |
| `src/modules/simulation-articles/simulation-article.model.ts` | `"SimulationArticles"` | `"simulation_articles"` |

Ejemplo en `article.model.ts`:

```ts
    {
        sequelize,
        tableName: "articles",   // antes: "Articles"
        timestamps: true,
    }
```

---

## Apartado 1 – Tabla RBAC con EXAMINER (10%)

**Qué piden:** en la tabla RBAC de la épica elegida del `README.md`, añadir la columna `EXAMINER` con permiso de **lectura** solo sobre una entidad.

**Qué se ha hecho:** en `README.md` → sección *Roles y permisos* → *Catálogo y stock* se añade la columna **Examiner**: ✅ solo en `Article | read`, ❌ en todo lo demás.

```markdown
| Recurso | Operación | Admin | Teacher | Client | Guest | Student | **Examiner** |
|---|---|:-:|:-:|:-:|:-:|:-:|:-:|
| `Article` | read | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| `Article` | create | ✅ | ✅ | ✅ | ❌ | — | ❌ |
| `Article` | update / delete | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ |
| `ArticleImage` | read | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ |
...  (resto de filas con ❌ en Examiner)
```

También se añadió `EXAMINER` (id 6) a la tabla de *Roles*.

**📸 Pantallazo:** abre `README.md` en VS Code con la vista previa (`Ctrl+Shift+V`), ve a la tabla *Catálogo y stock* y haz captura.
Guárdalo como `backend/docs/screenshots/01-rbac-examiner.png`.

---

## Apartado 2 – Seeders nuevos (20%)

**Qué piden:** que la información de la tabla RBAC quede en la BD mediante seeders (no vale tocar la BD a mano para esta nota).

Hacen falta **2 cosas** en la BD:
1. Un **rol** nuevo `EXAMINER` en `roles`.
2. Una fila en `role_permissions` que una `EXAMINER` con `article:read`.

### 2.1 Seeder del rol – `backend/database/seeders/20261125100000-seed-examiner-role.js`

```js
"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    await queryInterface.bulkInsert("roles", [
      { name: "EXAMINER", description: "Exam role: read-only access to articles" },
    ]);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete("roles", { name: "EXAMINER" }, {});
  },
};
```

> No se pone `id`: lo genera la secuencia (el seeder de roles ya la dejó en 6).

### 2.2 Seeder del permiso – `backend/database/seeders/20261125100100-seed-examiner-role-permission.js`

```js
"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    const [roles] = await queryInterface.sequelize.query(
      `SELECT id FROM roles WHERE name = 'EXAMINER'`
    );
    const [permissions] = await queryInterface.sequelize.query(
      `SELECT id FROM permissions WHERE code = 'article:read'`
    );

    if (roles.length === 0 || permissions.length === 0) {
      throw new Error("Falta el rol EXAMINER o el permiso article:read.");
    }

    await queryInterface.bulkInsert("role_permissions", [
      { role_id: roles[0].id, permission_id: permissions[0].id },
    ]);
  },

  async down(queryInterface) {
    await queryInterface.sequelize.query(
      `DELETE FROM role_permissions
       WHERE role_id = (SELECT id FROM roles WHERE name = 'EXAMINER')`
    );
  },
};
```

> **Importante:** el nombre del fichero empieza por una fecha **posterior** a todos los seeders existentes, así se ejecuta después de `seed-roles` y `seed-permissions`.
>
> **Versión rápida (ids fijos)** si te quedas sin tiempo: `{ role_id: 6, permission_id: 53 }` (53 = `article:read`). Compruébalo antes en `seed-permissions`.

### 2.3 Ejecutarlos

Si la BD está vacía:

```bash
cd backend
npm run db:migrate
npm run db:seed
```

Si ya tenías los demás seeders ejecutados, lanza **solo los nuevos** (desde `backend/database`):

```bash
cd backend/database
npx sequelize-cli db:seed --seed 20261125100000-seed-examiner-role.js
npx sequelize-cli db:seed --seed 20261125100100-seed-examiner-role-permission.js
```

Salida esperada:

```
== 20261125100000-seed-examiner-role: migrating =======
== 20261125100000-seed-examiner-role: migrated (0.003s)

== 20261125100100-seed-examiner-role-permission: migrating =======
== 20261125100100-seed-examiner-role-permission: migrated (0.004s)
```

### 2.4 Comprobarlo (pgAdmin → Query Tool sobre la BD `examen`)

```sql
SELECT r.id, r.name, p.code
FROM role_permissions rp
JOIN roles r       ON r.id = rp.role_id
JOIN permissions p ON p.id = rp.permission_id
WHERE r.name = 'EXAMINER';
```

Resultado esperado:

| id | name | code |
|---|---|---|
| 6 | EXAMINER | article:read |

**📸 Pantallazo:** la terminal con los `migrated` de los dos seeders **y** el resultado de la consulta en pgAdmin.
Guárdalo como `backend/docs/screenshots/02-seeders.png`.

---

## Apartado 3 – Registrar examen@examen.es en Bruno (10%)

En este proyecto el registro usa **Basic Auth** para email/contraseña y el `name` va en el body.

| Campo en Bruno | Valor |
|---|---|
| Método | `POST` |
| URL | `http://localhost:3000/api/auth/register` |
| Pestaña **Auth** | `Basic Auth` → Username `examen@examen.es` · Password `examen` |
| Pestaña **Body** | `JSON` → `{ "name": "Examen" }` |

Respuesta esperada (**200**):

```json
{
  "message": "Auth OK",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9....",
  "tokenType": "Bearer",
  "expiresIn": 3600
}
```

> La petición ya está creada en Bruno: carpeta **Examen → "3 - Register examen@examen.es"**.
> Si el usuario ya existe da 500 (`USERNAME_ALREADY_EXISTS`): bórralo en la BD o usa directamente el login.

**📸 Pantallazo:** Bruno con la petición a la izquierda y la respuesta con el `token` a la derecha.
`backend/docs/screenshots/03-register-examen.png`

---

## Entre el 3 y el 4 – Asignar el rol EXAMINER en la BD

El registro le da al usuario el rol **STUDENT** (ver `auth.service.ts`). El enunciado dice que se lo cambies **directamente en la BD**. En pgAdmin → Query Tool sobre `examen`:

```sql
UPDATE user_roles
SET role_id = (SELECT id FROM roles WHERE name = 'EXAMINER')
WHERE user_id = (SELECT id FROM users WHERE email = 'examen@examen.es');
```

Comprobación:

```sql
SELECT u.email, r.name AS rol
FROM users u
JOIN user_roles ur ON ur.user_id = u.id
JOIN roles r       ON r.id = ur.role_id;
```

Debe salir `examen@examen.es | EXAMINER`.

> Los permisos se leen de la BD **en cada petición** (`authorize.middleware.ts` → `RbacService.getUserPermissions`), así que el token que ya tenías sigue valiendo, no hace falta reiniciar el servidor.

---

## Apartado 4 – GET con EXAMINER (10%)

| Campo en Bruno | Valor |
|---|---|
| Método | `GET` |
| URL | `http://localhost:3000/api/articles` |
| Pestaña **Auth** | `Bearer Token` → pega el token de examen@examen.es |

Respuesta esperada: **200 OK** con la lista de artículos:

```json
[
  { "id": 1, "categoryId": 1, "createdById": 1, "name": "Módulo de batería 2ª vida Nissan Leaf 24 kWh", ... },
  ...
]
```

Por qué funciona: la ruta es `router.get("/", authorize("article:read"), ...)` y EXAMINER tiene `article:read`.

**📸** `backend/docs/screenshots/04-get-articles-examiner.png`

---

## Apartado 5 – POST con EXAMINER → 403 FORBIDDEN (10%)

| Campo en Bruno | Valor |
|---|---|
| Método | `POST` |
| URL | `http://localhost:3000/api/articles` |
| **Auth** | `Bearer Token` → token de examen@examen.es |
| **Body** (JSON) | ver abajo |

```json
{
  "categoryId": 1,
  "createdById": 1,
  "name": "Articulo de examen",
  "type": "battery",
  "specifications": "{}",
  "stock": 3,
  "status": "available"
}
```

Respuesta esperada: **403 Forbidden**

```json
{ "message": "Forbidden: insufficient permissions" }
```

Por qué: la ruta exige `authorize("article:create")` y EXAMINER solo tiene `article:read`.

**📸** `backend/docs/screenshots/05-post-article-examiner-403.png`

---

## Apartado 6 – POST con ADMIN → 201 (10%)

1. Login de admin (Bruno → **Examen → "Login ADMIN"**):
   - `POST http://localhost:3000/api/auth/login`
   - Auth `Basic Auth`: `admin@secondlifeenergy.com` / `mysecret`
   - Copia el `token` de la respuesta.
2. Repite **el mismo POST** del apartado 5 pero con el **token de ADMIN** en Bearer.

Respuesta esperada: **201 Created**

```json
{
  "id": 13,
  "categoryId": 1,
  "createdById": 1,
  "name": "Articulo de examen",
  "type": "battery",
  "specifications": "{}",
  "stock": 3,
  "status": "available",
  "updatedAt": "2026-...",
  "createdAt": "2026-..."
}
```

**📸** `backend/docs/screenshots/06-post-article-admin-201.png`

---

## Apartado 7 – Login con examen@examen.es (10%)

| Campo en Bruno | Valor |
|---|---|
| Método | `POST` |
| URL | `http://localhost:3000/api/auth/login` |
| **Auth** | `Basic Auth` → `examen@examen.es` / `examen` |
| Body | ninguno |

Respuesta esperada (**200**):

```json
{
  "message": "Auth OK",
  "token": "eyJhbGciOi....",
  "tokenType": "Bearer",
  "expiresIn": 3600
}
```

**📸** `backend/docs/screenshots/07-login-examen.png`

---

## Apartado 8 – Consulta por fecha: modificados después de (20%)

**Qué piden:** un endpoint nuevo sobre la entidad elegida que devuelva los registros **modificados después de una fecha** pasada **como parámetro en la ruta**, usable por EXAMINER.

### 8.1 Servicio – `backend/src/modules/articles/article.service.ts`

```ts
import { Op } from "sequelize";          // ← añadir import
import { Article } from "./article.model.js";

export class ArticleService {
    // ...

    // EXAMEN: artículos modificados (updated_at) después de una fecha dada
    static async findUpdatedAfter(date: Date) {
        return Article.findAll({
            where: {
                updatedAt: { [Op.gt]: date },   // updated_at > fecha
            },
            order: [["updatedAt", "ASC"]],
        });
    }
}
```

### 8.2 Controlador – `backend/src/modules/articles/article.controller.ts`

```ts
    // EXAMEN: GET /api/articles/updated-after/:date
    static async getUpdatedAfter(req: Request, res: Response, next: NextFunction) {
        try {
            const date = new Date(String(req.params.date));

            if (Number.isNaN(date.getTime())) {
                res.status(400).json({
                    message: "Invalid date. Use ISO format, e.g. 2026-11-25 or 2026-11-25T10:00:00Z",
                });
                return;
            }

            const articles = await ArticleService.findUpdatedAfter(date);
            res.json(articles);
        } catch (error) {
            next(error);
        }
    }
```

### 8.3 Ruta – `backend/src/modules/articles/article.routes.ts`

```ts
router.use(bearerAuth);   // ← NO quitarlo: lo exige el examen

router.get("/", authorize("article:read"), ArticleController.getAll);

// EXAMEN: debe ir ANTES de "/:id" para que Express no confunda "updated-after" con un id
router.get("/updated-after/:date", authorize("article:read"), ArticleController.getUpdatedAfter);

router.get("/:id", authorize("article:read"), ArticleController.getById);
```

> ⚠️ **Pon las rutas fijas antes de `/:id`.** Aquí no chocaría (`/updated-after/2026-11-25` tiene 2 segmentos y `/:id` solo 1), pero si hicieras una ruta de un solo segmento (p. ej. `/recent`), detrás de `/:id` Express la trataría como `id = "recent"`.
> Se usa `article:read` para que **EXAMINER** (que solo tiene lectura) pueda usarla.

### 8.4 Probar en Bruno

| Campo | Valor |
|---|---|
| Método | `GET` |
| URL | `http://localhost:3000/api/articles/updated-after/2026-11-25` |
| **Auth** | `Bearer Token` → token de examen@examen.es |

Respuesta: **200** con los artículos cuyo `updatedAt` es posterior a esa fecha.

Truco para que se vea bien que filtra:
- Usa como fecha un momento justo **antes** del POST del apartado 6 (ej. `2026-11-26T09:00:00Z`): sale **solo** el artículo creado por ADMIN.
- Con una fecha futura (`/updated-after/2030-01-01`) devuelve `[]`.
- Con una fecha no válida (`/updated-after/hola`) devuelve **400**.

Resultados reales obtenidos al probarlo:

```
GET /api/articles/updated-after/<hace 1 min>  → 200  [ { "id": 13, "name": "Articulo examen", ... } ]
GET /api/articles/updated-after/2030-01-01    → 200  []
GET /api/articles/updated-after/hola          → 400  {"message":"Invalid date. ..."}
```

**📸** `backend/docs/screenshots/08-articles-updated-after.png`

---

## Problemas típicos y cómo resolverlos

| Síntoma | Causa | Solución |
|---|---|---|
| `500` y en consola `relation "Articles" does not exist` | `tableName` en mayúsculas | Ver [0.4](#04-️-bug-del-proyecto-que-hay-que-corregir-si-no-get-apiarticles-da-500) |
| `JWT_SECRET not configured` / 500 en login | Falta `JWT_SECRET` en `.env.develop.example` | Añadirlo (ver 0.2) |
| Seeders van contra otra BD | `sequelize-cli` lee `.env.develop`, no el `.example` | Poner `DB_NAME=examen` en **los dos** ficheros |
| `401 Token Bearer required` | No pusiste Auth → Bearer en Bruno | Pestaña Auth → Bearer Token |
| `401 Invalid or expired token` | El token caduca en 1 h | Haz login otra vez y pega el nuevo |
| GET con EXAMINER da `403` | El usuario sigue con rol STUDENT o falta el seeder 2 | Ejecuta el `UPDATE user_roles` y comprueba la consulta del 2.4 |
| POST con EXAMINER da `201` | EXAMINER tiene permisos de más | `SELECT` del 2.4 debe dar **una sola** fila (`article:read`) |
| Register da `500` | El email ya existe | Usa login, o `DELETE FROM user_roles ...; DELETE FROM users WHERE email='examen@examen.es';` |
| `npm run db:seed` falla con *duplicate key* | Los seeders ya se ejecutaron | Lanza solo los nuevos con `--seed` (2.3) o `npm run db:seed:undo` y repetir |
| Bruno devuelve una página HTML 404 | Otro programa ocupa el puerto 3000 | Cierra ese programa o cambia `PORT` |
| Puerto 3001 en vez de 3000 | El `.env.develop` original tenía 3001 | Pon `PORT=3000` |

### Recordatorios de los criterios

- **No quitar** `bearerAuth` ni `authorize(...)` de las rutas: el examen lo exige.
- **Cada apartado necesita su pantallazo** en `backend/docs/screenshots` (la carpeta ya existe).
- Se corrige en la máquina IsardVDI, **no hace falta subir a GitHub** (pero haz commit en tu rama por si acaso):

```bash
git add .
git commit -m "Examen: rol EXAMINER, seeders y endpoint updated-after"
```

---

## Resumen de ficheros tocados

| Fichero | Cambio |
|---|---|
| `README.md` | Columna **Examiner** en la tabla RBAC de *Catálogo y stock*; rol 6 en tabla de roles; seeders y endpoint nuevos |
| `backend/.env.develop` y `backend/.env.develop.example` | BD `examen`, usuario `postgres`, contraseña `examen`, puerto 3000 |
| `backend/database/seeders/20261125100000-seed-examiner-role.js` | **Nuevo** – crea el rol EXAMINER |
| `backend/database/seeders/20261125100100-seed-examiner-role-permission.js` | **Nuevo** – EXAMINER → `article:read` |
| `backend/src/modules/articles/article.service.ts` | `findUpdatedAfter(date)` |
| `backend/src/modules/articles/article.controller.ts` | `getUpdatedAfter` |
| `backend/src/modules/articles/article.routes.ts` | `GET /updated-after/:date` con `authorize("article:read")` |
| 8 ficheros `*.model.ts` | `tableName` corregido a minúsculas (bug de Postgres) |
| `backend/docs/bruno/Examen/` | **Nuevo** – peticiones de Bruno de todos los apartados |
| `backend/docs/screenshots/` | **Nuevo** – carpeta para los pantallazos |

### Pantallazos a entregar

| Apartado | Fichero |
|---|---|
| 1 | `01-rbac-examiner.png` |
| 2 | `02-seeders.png` |
| 3 | `03-register-examen.png` |
| 4 | `04-get-articles-examiner.png` |
| 5 | `05-post-article-examiner-403.png` |
| 6 | `06-post-article-admin-201.png` |
| 7 | `07-login-examen.png` |
| 8 | `08-articles-updated-after.png` |

### Peticiones de Bruno ya preparadas (carpeta `Examen`)

Abre Bruno → *Open Collection* → `backend/docs/bruno`. En las peticiones con Bearer verás `PEGA_AQUI_EL_TOKEN_DE_EXAMEN` / `PEGA_AQUI_EL_TOKEN_DE_ADMIN`: sustitúyelo por el token que te devuelva el login (pestaña **Auth**).

| Petición | Apartado |
|---|---|
| 3 - Register examen@examen.es | 3 |
| 4 - GET articles (EXAMINER) | 4 |
| 5 - POST article (EXAMINER -> 403) | 5 |
| Login ADMIN (para el apartado 6) | 6 |
| 6 - POST article (ADMIN -> 201) | 6 |
| 7 - Login examen@examen.es | 7 |
| 8 - GET articles updated-after fecha (EXAMINER) | 8 |

---

## Si mañana te toca otra entidad (plantilla rápida)

1. Mira el código de permiso que usa su ruta: `grep -n authorize backend/src/modules/<modulo>/*.routes.ts` → p. ej. `question:read`.
2. **Comprueba que ese código existe igual** en `seed-permissions` (en este proyecto muchas entidades tienen nombres distintos: p. ej. la ruta usa `article-category:read` y el seeder `article_category:read`, o la ruta `user:read` y el seeder `users.read`; con esas **nadie** puede acceder, ni ADMIN, hasta que se igualen). Comprobado: **coinciden** `article`, `resource`, `question`, `answer`, `moderation`, `request-item`, `audit-log`, `article-resource`, `resource-tag`, `simulation-article`. **No coinciden** todas las demás (`user`, `role`, `permission`, `tag`, `simulation`, `invitation`, `request`, `article-category`, `article-review`, `article-image`, `kit-component`, `stock-movement`, `forum-category`, `simulation-resource`, `user-role`, `role-permission`).
3. En el seeder 2.2 cambia `'article:read'` por ese código.
4. Para el apartado 8 copia `findUpdatedAfter` / `getUpdatedAfter` / la ruta en ese módulo. Si la tabla no tiene `updated_at` (p. ej. `questions` solo tiene `created_at`), filtra por `createdAt` y dilo en el README.



## Consulta de respuestas entre dos fechas con control de rol (BRUNO)

### 1. Objetivo

El objetivo de esta actividad es crear una nueva consulta en el backend que permita obtener los registros de la tabla `answers` cuya fecha de creación (`createdAt`) se encuentre comprendida entre dos fechas indicadas por el usuario.

La consulta se realiza mediante una petición GET, pasando ambas fechas como parámetros directamente en la ruta del endpoint.

Además, la consulta debe estar protegida mediante el rol correspondiente, de forma que solamente los usuarios autorizados puedan ejecutarla.

### 2. Implementación en el controller

En el archivo `answers.controller.ts` se añade un nuevo método llamado `getAnswersBetweenDates`.

Este método obtiene las dos fechas mediante `req.params` y utiliza el operador `Op.between` de Sequelize para buscar las respuestas creadas dentro del intervalo indicado.

```typescript
import { Op } from 'sequelize';
import Answer from '../models/answer.model';

// Obtener respuestas creadas entre dos fechas
export const getAnswersBetweenDates = async (req, res) => {
    try {
        const { startDate, endDate } = req.params;

        const answers = await Answer.findAll({
            where: {
                createdAt: {
                    [Op.between]: [
                        new Date(startDate),
                        new Date(endDate)
                    ]
                }
            }
        });

        res.status(200).json(answers);

    } catch (error) {
        res.status(500).json({
            message: 'Error al obtener las respuestas',
            error
        });
    }
};
```

**Explicación del código:**

- `req.params`: permite obtener las fechas que se reciben desde la URL.
- `startDate`: representa la fecha inicial.
- `endDate`: representa la fecha final.
- `Op.between`: operador de Sequelize que permite buscar registros dentro de un intervalo.
- `createdAt`: campo de la tabla que almacena la fecha de creación de cada respuesta.
- `findAll()`: obtiene todos los registros que cumplen las condiciones.
- `res.status(200)`: devuelve los resultados correctamente.
- `res.status(500)`: informa de un error interno si la consulta falla.

### 3. Implementación de la ruta

En el archivo `answers.routes.ts` se añade el nuevo endpoint.

```typescript
import { getAnswersBetweenDates } from '../controllers/answers.controller';

router.get(
    '/created-between/:startDate/:endDate',
    getAnswersBetweenDates
);
```

La ruta recibe dos parámetros:

- `:startDate`: fecha desde la que comienza la búsqueda.
- `:endDate`: fecha hasta la que se realiza la búsqueda.

**Importante:** se debe aplicar el middleware de autenticación y autorización del rol correspondiente, siguiendo el mismo procedimiento que utilizan las demás rutas protegidas del proyecto.

### 4. Prueba del endpoint con Bruno

Para comprobar que funciona correctamente, se realiza una petición GET desde Bruno.

**Ejemplo de petición:**

```http
GET http://localhost:3000/api/answers/created-between/2026-01-01/2026-12-01
```

En este ejemplo se solicitan todas las respuestas creadas entre el 1 de enero de 2026 y el 1 de diciembre de 2026.

**Pasos para realizar la prueba:**

1. Abrir Bruno.
2. Seleccionar el método GET.
3. Introducir la URL del endpoint con las dos fechas.
4. Configurar la autenticación y el rol necesario.
5. Ejecutar la petición.
6. Comprobar que la respuesta contiene los registros correspondientes al intervalo seleccionado.

### 5. Posibles errores

Durante la implementación o las pruebas pueden aparecer algunos problemas:

| Error | Posible solución |
|---|---|
| Error 404 Not Found | Comprobar que la ruta está correctamente declarada y que el router está registrado en el backend. |
| Error 401 Unauthorized | Comprobar que se ha enviado correctamente el token de autenticación. |
| Error 403 Forbidden | Comprobar que el usuario tiene el rol necesario para ejecutar la consulta. |
| Error 500 Internal Server Error | Revisar el controller, el modelo y la conexión con la base de datos. |
| No devuelve registros | Comprobar que existen respuestas dentro del intervalo de fechas seleccionado. |
| Error al importar `Op` | Verificar que Sequelize está correctamente instalado y que el import es correcto. |
| Resultados inesperados | Revisar el formato de las fechas y la zona horaria utilizada por la base de datos. |

### 6. Ejemplos de uso

**Ejemplo 1: Consultar respuestas durante enero.**

```http
GET /api/answers/created-between/2026-01-01/2026-01-31
```

Devuelve las respuestas creadas dentro del intervalo indicado.

**Ejemplo 2: Consultar respuestas durante varios meses.**

```http
GET /api/answers/created-between/2026-03-01/2026-06-30
```

Devuelve las respuestas creadas entre marzo y junio.

**Ejemplo 3: Consultar respuestas de un día concreto.**

```http
GET /api/answers/created-between/2026-05-15/2026-05-15
```

Permite consultar las respuestas creadas durante ese día, aunque para cubrir el día completo es necesario tener en cuenta las horas y la zona horaria.

### 7. Captura de pantalla

Una vez comprobado el funcionamiento del endpoint en Bruno, se guarda una captura de pantalla donde se pueda observar la petición GET, los parámetros de fecha y la respuesta obtenida.

La captura debe guardarse en el siguiente directorio:

```text
backend/
└── docs/
    └── screenshots/
        └── consulta-answers-fechas.png
```

Esta captura sirve como evidencia de que la consulta se ha implementado y probado correctamente.

### 8. Resultado esperado

Al finalizar la actividad, el backend dispone de un nuevo endpoint que permite consultar las respuestas de la tabla `answers` según su fecha de creación.

La consulta recibe las fechas mediante parámetros de ruta, utiliza `Op.between` de Sequelize para filtrar los registros y mantiene el control de acceso mediante el rol correspondiente.
