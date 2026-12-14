# RBAC en la Bicycle Shop API
### Autorización por roles y permisos con TypeScript + Express + Sequelize

> Guía paso a paso basada en el PDF de UT2 (RBAC) del profe. Cada tema explica **qué hacemos, por qué lo hacemos y qué errores suelen salir** (con su solución).
> Los ejemplos de BD usan **PostgreSQL** como el PDF; donde cambia algo para **MySQL** te lo aviso.

---

## Índice

0. [Conceptos: qué estamos construyendo y por qué](#0-conceptos)
1. [Preparación del proyecto](#1-preparación-del-proyecto)
2. [Diseño: roles, permisos y diagrama E/R](#2-diseño-roles-permisos-y-diagrama-er)
3. [Quitar el campo `role` de `User`](#3-quitar-el-campo-role-de-user)
4. [Migraciones de las 4 tablas RBAC](#4-migraciones-de-las-4-tablas-rbac)
5. [Seeders (datos iniciales)](#5-seeders-datos-iniciales)
6. [Ejecutar migraciones y seeders](#6-ejecutar-migraciones-y-seeders)
7. [Modelos de Sequelize](#7-modelos-de-sequelize)
8. [Asociaciones N:M](#8-asociaciones-nm)
9. [Adaptar la autenticación (register, token, controlador)](#9-adaptar-la-autenticación)
10. [El middleware `bearerAuth` y el servicio RBAC](#10-bearerauth-y-servicio-rbac)
11. [El middleware `authorize()`](#11-el-middleware-authorize)
12. [Proteger las rutas](#12-proteger-las-rutas)
13. [Probar con Bruno](#13-probar-con-bruno)
14. [Extra: que CUSTOMER solo vea SUS pedidos](#14-extra-customer-solo-ve-sus-pedidos)
15. [Checklist final y cómo depurar cuando nada funciona](#15-checklist-final)

---

## 0. Conceptos

### Autenticación vs. autorización

| | Autenticación | Autorización |
|---|---|---|
| Pregunta | ¿Quién eres? | ¿Qué puedes hacer? |
| Ejemplo | Usuario + contraseña → token | "¿Este usuario puede borrar bicicletas?" |
| Error si falla | **401 Unauthorized** | **403 Forbidden** |
| En nuestro código | `bearerAuth` | `authorize("bicycles:delete")` |

**Regla para no liarte con los códigos:**
- **401** = "no sé quién eres" (sin token, token inválido, token caducado).
- **403** = "sé perfectamente quién eres, pero no tienes permiso".

### Qué es RBAC

**R**ole-**B**ased **A**ccess **C**ontrol: en vez de dar permisos a cada usuario uno a uno, damos permisos a **roles** y asignamos roles a usuarios.

```
User ──< UserRole >── Role ──< RolePermission >── Permission
```

- **Role**: `ADMIN`, `MANAGER`, `CUSTOMER`.
- **Permission**: acciones concretas con formato `recurso:acción` → `bicycles:read`, `bicycles:create`...
- **UserRole**: tabla intermedia (un usuario puede tener varios roles).
- **RolePermission**: tabla intermedia (un rol agrupa varios permisos).

**¿Por qué cuatro tablas y no un campo `role` en `User`?** Con un campo `role` cada usuario solo puede tener un rol y los permisos acaban escritos en el código (`if (user.role === "ADMIN")` por todas partes). Con tablas, si mañana MANAGER puede borrar bicicletas, **solo insertas una fila** en `role_permissions`. Cero cambios de código.

### Qué ocurre en una petición

```
GET /api/bicycles
   │
   ▼
bearerAuth ──(token malo)──────────► 401
   │ guarda el usuario en res.locals.authUser
   ▼
authorize("bicycles:read") ──(sin permiso)──► 403
   │ consulta en BD los permisos de los roles del usuario
   ▼
Controlador (hace el trabajo)
```

### Decisión de diseño importante: ¿permisos en el token o en la BD?

El PDF eligió **no meter roles/permisos en el token** y consultarlos en la BD en cada petición.

| | Permisos en el token | Permisos en la BD (lo que haremos) |
|---|---|---|
| Velocidad | Rápido (no hay consulta) | Una consulta extra por petición |
| Cambios de permisos | **No se reflejan** hasta que el token caduque | Efecto inmediato |

### Errores comunes (conceptuales)

| Error | Por qué pasa | Solución |
|---|---|---|
| Devolver 401 cuando falta un permiso | Confundir autenticación con autorización | Usuario identificado sin permiso → **403** |
| "Ya oculté el botón en React, ya está protegido" | El frontend NO es seguridad, cualquiera puede lanzar la petición con Bruno/curl | La seguridad real va **siempre en el backend**. El frontend solo oculta cosas por comodidad |
| Meter `if (role === "ADMIN")` en controladores | Se pierde la gracia de RBAC | Los controladores no saben de roles; solo las rutas declaran `authorize("permiso")` |

---

## 1. Preparación del proyecto

### Pasos

1. **Crea una rama** para no romper lo que ya funciona:
   ```bash
   git checkout develop
   git checkout -b feature/rbac
   ```
2. **Estructura de carpetas** que vamos a conseguir (lo nuevo en `rbac/`):
   ```
   backend/
   ├── database/
   │   ├── migrations/
   │   ├── seeders/
   │   ├── .sequelizerc
   │   ├── config.js
   │   └── package.json
   └── src/
       ├── config/database.ts
       ├── middlewares/bearer-auth.middleware.ts
       ├── models/associations.ts
       └── modules/
           ├── auth/        (autenticación: user.model, auth.service, auth.controller...)
           ├── bicycles/
           └── rbac/        ← NUEVO (autorización)
               ├── role.model.ts
               ├── permission.model.ts
               ├── role-permission.model.ts
               ├── user-role.model.ts
               ├── rbac.service.ts
               └── authorize.middleware.ts
   ```
   `auth` = "quién eres", `rbac` = "qué puedes hacer". Separarlos mantiene el código ordenado.
3. **Comprueba `underscored: true`** en `src/config/database.ts`. Es **clave**: en los modelos usamos camelCase (`passwordHash`) y en las tablas snake_case (`password_hash`). Sequelize los traduce solo si está activado:
   ```ts
   export const sequelize = new Sequelize(/* ...tus datos... */, {
     dialect: "postgres",              // o "mysql"
     define: { underscored: true },    // ← esto
   });
   ```
4. Comprueba que en `backend/package.json` existen los scripts `db:migrate` y `db:seed` (el PDF los usa):
   ```json
   "db:migrate": "cd database && sequelize-cli db:migrate",
   "db:seed": "cd database && sequelize-cli db:seed:all"
   ```

### Errores comunes

| Error | Causa | Solución |
|---|---|---|
| `column "passwordHash" does not exist` (o `Unknown column 'passwordHash'` en MySQL) | Falta `underscored: true` | Añádelo en `define` de la instancia de Sequelize |
| `Cannot find module '.../config.js'` o "Can not find config" al usar sequelize-cli | Ejecutas el comando fuera de `backend/database` | Los comandos `npx sequelize-cli ...` se lanzan **dentro de `backend/database`** (ahí está `.sequelizerc`). Los `npm run db:*` se lanzan en `backend` |
| La migración se crea en `backend/migrations` en vez de `backend/database/migrations` | Mismo motivo: sin `.sequelizerc` cerca, usa rutas por defecto | Borra esa carpeta, muévete a `backend/database` y repite el comando |
| `module is not defined in ES module scope` al migrar | El proyecto es ESM y las migraciones usan `module.exports` | Por eso `database/` tiene su **propio `package.json`** (sin `"type": "module"`). No lo borres |

---

## 2. Diseño: roles, permisos y diagrama E/R

### Roles

| Rol | Responsabilidad |
|---|---|
| ADMIN | Administración completa |
| MANAGER | Gestiona catálogo, stock y pedidos |
| CUSTOMER | Consulta catálogo y crea pedidos |

### Matriz de permisos

| Permiso | ADMIN | MANAGER | CUSTOMER |
|---|:-:|:-:|:-:|
| `bicycles:read` | ✅ | ✅ | ✅ |
| `bicycles:create` | ✅ | ✅ | ❌ |
| `bicycles:update` | ✅ | ✅ | ❌ |
| `bicycles:delete` | ✅ | ❌ | ❌ |
| `orders:read` | ✅ | ✅ | ✅ (*) |
| `orders:create` | ✅ | ✅ | ✅ |
| `orders:update` | ✅ | ✅ | ❌ |
| `users:manage` | ✅ | ❌ | ❌ |
| `roles:manage` | ✅ | ❌ | ❌ |

(*) CUSTOMER solo debe ver **sus** pedidos. RBAC por sí solo no distingue "mis pedidos" de "pedidos ajenos" → hace falta una comprobación extra de propiedad (tema 14).

### Diagrama E/R (Mermaid)

```mermaid
erDiagram
    User ||--o{ UserRole : has
    Role ||--o{ UserRole : has
    Role ||--o{ RolePermission : has
    Permission ||--o{ RolePermission : has

    User {
        number id PK
        string username
        string passwordHash
    }
    Role {
        number id PK
        string name
    }
    Permission {
        number id PK
        string name
    }
    UserRole {
        number userId FK
        number roleId FK
    }
    RolePermission {
        number roleId FK
        number permissionId FK
    }
```

Fíjate en que `User` **ya no tiene `role`**.

### Errores comunes

| Error | Causa | Solución |
|---|---|---|
| Dibujar `User → Role` directo (1:N) | Se olvida que un usuario puede tener varios roles | Es **N:M**, y las N:M siempre se resuelven con una tabla intermedia |
| Nombres de permisos inconsistentes (`bicycle:read` vs `bicycles:read`) | Escribirlos a mano en varios sitios | Convención única `recurso_en_plural:acción`. Y mira el truco de constantes en el tema 12 |

---

## 3. Quitar el campo `role` de `User`

Hay que tocar **5 sitios**: modelo, migración, seeder, `generateToken` y controlador.

### 3.1 Modelo `modules/auth/user.model.ts`

Quitamos `role` y añadimos una propiedad **solo de TypeScript** para poder escribir `user.roles` cuando carguemos la asociación:

```ts
import {
  Model, DataTypes, InferAttributes, InferCreationAttributes,
  CreationOptional, NonAttribute,
} from "sequelize";
import { sequelize } from "../../config/database.js";
import type { Role } from "../rbac/role.model.js";

export class User extends Model<InferAttributes<User>, InferCreationAttributes<User>> {
  declare id: CreationOptional<number>;
  declare username: string;
  declare passwordHash: string;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;

  // No es una columna: es lo que rellena Sequelize cuando haces include: Role
  declare roles?: NonAttribute<Role[]>;
}

User.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true, allowNull: false },
    username: { type: DataTypes.STRING(100), allowNull: false, unique: true },
    passwordHash: { type: DataTypes.STRING(255), allowNull: false },
    createdAt: DataTypes.DATE,
    updatedAt: DataTypes.DATE,
  },
  { sequelize, tableName: "users", timestamps: true }
);
```

Por qué cada cosa:
- **`declare`**: le dice a TypeScript "este campo existe" **sin crearlo como campo de clase**. Sin `declare`, TypeScript genera un campo que *pisa* los getters/setters de Sequelize y todos tus valores salen `undefined`.
- **`CreationOptional`**: campos que no hace falta pasar en `create()` (los rellena la BD).
- **`NonAttribute<Role[]>`**: le dice a `InferAttributes` "esto no es una columna". Con el `?` y esto, `User.create({ username, passwordHash })` no pide `roles`.
- **`import type`**: solo importamos el tipo, así evitamos imports circulares en tiempo de ejecución (User ↔ Role).

### 3.2 Migración de `users`

Quita el campo `role` de `createTable`. Ojo, hay **dos formas**:

**Forma rápida (la del PDF)**: editas la migración original `create-users.js`, borras todas las tablas y vuelves a migrar. Vale en desarrollo/clase.

**Forma correcta (producción)**: nunca se edita una migración ya ejecutada; se crea una nueva:
```bash
cd backend/database
npx sequelize-cli migration:generate --name remove-role-from-users
```
```js
'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    await queryInterface.removeColumn('users', 'role');
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.addColumn('users', 'role', {
      type: Sequelize.STRING(50), allowNull: false, defaultValue: 'CUSTOMER',
    });
  },
};
```
> ⚠️ Con la forma correcta, **antes de borrar la columna** copia los roles viejos a `user_roles` (ver errores abajo).

### 3.3 Seeder de `users`

Quita `role` del `bulkInsert`:
```js
await queryInterface.bulkInsert('users', [{
  id: 1,
  username: "tiburcio",
  password_hash: await bcrypt.hash("mysecret", 12),
  created_at: now,
  updated_at: now,
}], {});
```

### 3.4 `generateToken()` sin role

```ts
static async generateToken(userId: number): Promise<string | null> {
  const secret = env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET not configured");

  return jwt.sign({}, secret, {
    algorithm: "HS256",
    subject: String(userId),   // "sub": quién es el usuario
    expiresIn: "1h",
    issuer: "bicycle-shop-api",
    audience: "bicycle-shop-client",
  });
}
```
El payload va **vacío** (`{}`): lo único que viaja es `sub` = id del usuario. Los permisos se consultan en la BD.

### 3.5 Controlador `auth.controller.ts`

Las dos llamadas pasan a recibir solo el id:
```ts
const token = await AuthService.generateToken(user.id);
```

### Errores comunes

| Error | Causa | Solución |
|---|---|---|
| `null value in column "role" violates not-null constraint` | La tabla `users` aún tiene `role` NOT NULL pero el modelo ya no lo manda | Migra/recrea la tabla sin `role` (3.2) |
| TypeScript: `Expected 1 arguments, but got 2` en `generateToken` | Quedó el segundo parámetro `role` en alguna llamada | Busca `generateToken(` en todo el proyecto y deja solo `user.id` |
| Tras el cambio, **todos los usuarios antiguos dan 403** | Tienen su rol viejo en `users.role`, pero ahora el rol vive en `user_roles` | Antes de borrar la columna: `INSERT INTO user_roles (user_id, role_id, created_at, updated_at) SELECT u.id, r.id, NOW(), NOW() FROM users u JOIN roles r ON r.name = u.role;` |
| Un token viejo sigue "con role" | Se generó antes del cambio | Haz login de nuevo para obtener un token nuevo |
| `Property 'roles' is missing in type ... CreationAttributes` al hacer `User.create` | Usaste `roles?: Role[]` sin `NonAttribute` | Cámbialo a `NonAttribute<Role[]>` |

---

## 4. Migraciones de las 4 tablas RBAC

### Cómo se genera una migración

Desde `backend/database`:
```bash
npx sequelize-cli migration:generate --name create-roles
npx sequelize-cli migration:generate --name create-permissions
npx sequelize-cli migration:generate --name create-user-roles
npx sequelize-cli migration:generate --name create-role-permissions
```
Esto crea ficheros con **fecha-hora en el nombre** (`20261028105841-create-roles.js`). Sequelize ejecuta las migraciones **por orden de nombre**, así que el orden importa:

```
users  →  roles  →  permissions  →  user_roles  →  role_permissions
(las tablas con FK van DESPUÉS de las tablas a las que apuntan)
```

> Si las generas seguidas, los timestamps ya salen en orden correcto. Si las creas en otro orden, renombra los ficheros.

### 4.1 `create-roles`

```js
'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('roles', {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true, allowNull: false },
      name: { type: Sequelize.STRING(100), allowNull: false, unique: true },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
    });
  },
  async down(queryInterface) {
    await queryInterface.dropTable('roles');
  },
};
```
- `up()` = **hace** el cambio. `down()` = lo **deshace**. Siempre escribe ambos.
- Las columnas van en `snake_case` (`created_at`) porque es la tabla real.
- `name` es `unique`: no puede haber dos roles `ADMIN`.

### 4.2 `create-permissions`

Igual que roles, cambiando el nombre de la tabla:
```js
await queryInterface.createTable('permissions', {
  id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true, allowNull: false },
  name: { type: Sequelize.STRING(100), allowNull: false, unique: true },
  created_at: { type: Sequelize.DATE, allowNull: false },
  updated_at: { type: Sequelize.DATE, allowNull: false },
});
```
`down`: `dropTable('permissions')`.

### 4.3 `create-user-roles`

```js
async up(queryInterface, Sequelize) {
  await queryInterface.createTable('user_roles', {
    id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true, allowNull: false },
    user_id: {
      type: Sequelize.INTEGER, allowNull: false,
      references: { model: 'users', key: 'id' },
      onUpdate: 'CASCADE', onDelete: 'CASCADE',
    },
    role_id: {
      type: Sequelize.INTEGER, allowNull: false,
      references: { model: 'roles', key: 'id' },
      onUpdate: 'CASCADE', onDelete: 'CASCADE',
    },
    created_at: { type: Sequelize.DATE, allowNull: false },
    updated_at: { type: Sequelize.DATE, allowNull: false },
  });

  // Evita asignar dos veces el mismo rol al mismo usuario
  await queryInterface.addConstraint('user_roles', {
    fields: ['user_id', 'role_id'],
    type: 'unique',
    name: 'uq_user_roles_user_role',
  });
},
async down(queryInterface) {
  await queryInterface.dropTable('user_roles');
},
```
- `references`: crea la **clave foránea** (FK).
- `onDelete: 'CASCADE'`: si borras un usuario, se borran sus filas en `user_roles` (si no, la BD no te dejaría borrarlo).
- La restricción **unique compuesta** evita duplicados.

### 4.4 `create-role-permissions`

Idéntico, con `role_id` → `roles` y `permission_id` → `permissions`, tabla `role_permissions`, y la unique sobre `['role_id', 'permission_id']`.

> 💡 Regla del PDF: el contenido de `up()` es lo mismo que el `init()` del modelo, pero con nombres snake_case.

### Errores comunes

| Error | Causa | Solución |
|---|---|---|
| `relation "roles" does not exist` (MySQL: `Table 'roles' doesn't exist` / errno 150) | La migración de `user_roles` se ejecuta antes que la de `roles` | Renombra los ficheros para que `roles` tenga un timestamp menor |
| MySQL: `Referencing column 'role_id' and referenced column 'id' in foreign key constraint are incompatible` | Tipos distintos: una es `INTEGER` y la otra `INTEGER.UNSIGNED` | Usa **el mismo tipo en ambos lados**. En la guía todo es `INTEGER` |
| `relation "roles" already exists` | La tabla ya está creada (migración repetida a medias, o `sync()` previo) | `npx sequelize-cli db:migrate:undo:all` o, en desarrollo, Drop (Cascade) de las tablas y migrar de nuevo |
| `Unknown column` / `column ... does not exist` al migrar | Escribiste `userId` en la migración | En migraciones **siempre snake_case** (`user_id`) |
| Migración "ejecutada" pero no aparece la tabla | Miraste otra BD/entorno | Mira el `Using environment "development"` que imprime el CLI y revisa `config.js` y `.env` |
| `down()` falla con FK | Intentas borrar `roles` teniendo `user_roles` apuntando | Deshaz en orden inverso (`db:migrate:undo:all` ya lo hace) |

---

## 5. Seeders (datos iniciales)

Los seeders insertan los datos que el sistema necesita para funcionar: los 3 roles, los permisos y sus asignaciones.

```bash
cd backend/database
npx sequelize-cli seed:generate --name seed-roles
npx sequelize-cli seed:generate --name seed-permissions
npx sequelize-cli seed:generate --name seed-user-roles
npx sequelize-cli seed:generate --name seed-role-permissions
```
Orden necesario (por nombre): `users` → `roles` → `user-roles` → `permissions` → `role-permissions`.

### 5.1 `seed-roles`

```js
'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    const now = new Date();
    await queryInterface.bulkInsert('roles', [
      { id: 1, name: 'ADMIN',    created_at: now, updated_at: now },
      { id: 2, name: 'MANAGER',  created_at: now, updated_at: now },
      { id: 3, name: 'CUSTOMER', created_at: now, updated_at: now },
    ], {});

    // Solo PostgreSQL: sincronizar el contador del autoincremental
    if (queryInterface.sequelize.getDialect() === 'postgres') {
      await queryInterface.sequelize.query(`
        SELECT setval(
          pg_get_serial_sequence('public.roles', 'id'),
          COALESCE((SELECT MAX(id) FROM public.roles), 0) + 1,
          false
        );
      `);
    }
  },
  async down(queryInterface) {
    await queryInterface.bulkDelete('roles', { id: [1, 2, 3] });
  },
};
```

**¿Por qué el `setval`?** En PostgreSQL, el `id` autoincremental usa una *secuencia* (un contador). Si tú insertas ids **a mano** (1, 2, 3), el contador no se entera y sigue en 1. El primer `INSERT` normal intentará usar el id 1 → *duplicate key*. El `setval` coloca el contador en `MAX(id) + 1`. En **MySQL no hace falta** (el `if` lo salta).

Usamos ids fijos en `roles` y `permissions` porque las otras tablas los referencian y así sabemos qué id es cada cosa.

### 5.2 `seed-permissions`

```js
const names = [
  'bicycles:read',   // id 1
  'bicycles:create', // id 2
  'bicycles:update', // id 3
  'bicycles:delete', // id 4
  'orders:read',     // id 5
  'orders:create',   // id 6
  'orders:update',   // id 7
  'users:manage',    // id 8
  'roles:manage',    // id 9
];

async up(queryInterface) {
  const now = new Date();
  await queryInterface.bulkInsert(
    'permissions',
    names.map((name, i) => ({ id: i + 1, name, created_at: now, updated_at: now })),
    {}
  );
  // + el mismo bloque setval de arriba, cambiando 'public.roles' por 'public.permissions'
},
async down(queryInterface) {
  await queryInterface.bulkDelete('permissions', { id: [1,2,3,4,5,6,7,8,9] });
},
```

### 5.3 `seed-user-roles`

Damos el rol ADMIN al usuario `tiburcio` (id 1):
```js
async up(queryInterface) {
  const now = new Date();
  await queryInterface.bulkInsert('user_roles', [
    { user_id: 1, role_id: 1, created_at: now, updated_at: now },
  ], {});
},
async down(queryInterface) {
  await queryInterface.bulkDelete('user_roles', { user_id: 1, role_id: 1 });
},
```
No ponemos `id`: lo genera la BD, así que aquí **no hace falta `setval`**.

### 5.4 `seed-role-permissions`

En vez de escribir 18 filas a mano, definimos la matriz y la convertimos en filas:
```js
// roleId → [permissionIds]
const matrix = {
  1: [1, 2, 3, 4, 5, 6, 7, 8, 9], // ADMIN: todo
  2: [1, 2, 3, 5, 6, 7],          // MANAGER: bicicletas (sin delete), pedidos
  3: [1, 5, 6],                   // CUSTOMER: leer bicis, leer y crear pedidos
};

async up(queryInterface) {
  const now = new Date();
  const rows = Object.entries(matrix).flatMap(([roleId, permissionIds]) =>
    permissionIds.map((permissionId) => ({
      role_id: Number(roleId),
      permission_id: permissionId,
      created_at: now,
      updated_at: now,
    }))
  );
  await queryInterface.bulkInsert('role_permissions', rows, {});
},
async down(queryInterface) {
  await queryInterface.bulkDelete('role_permissions', null, {});
},
```
Comprueba la matriz con la tabla del tema 2 antes de seguir.

### Errores comunes

| Error | Causa | Solución |
|---|---|---|
| `duplicate key value violates unique constraint "roles_pkey"` al crear algo después | Faltó el `setval` en PostgreSQL | Añade el bloque `setval` (5.1) y repite |
| `insert or update on table "user_roles" violates foreign key constraint` | El seeder de `user_roles` corrió antes que `users`/`roles`, o el `user_id` no existe | Revisa el orden de los nombres de fichero y que el usuario 1 exista |
| `column "createdAt" of relation "roles" does not exist` | Usaste camelCase en el seeder | En seeders y migraciones: `created_at` |
| Cambié el seeder pero "no hace nada" | El CLI guarda en `SequelizeData` los seeders ya ejecutados y no los repite | `npx sequelize-cli db:seed:undo:all` y luego `db:seed:all`, o Drop Cascade + migrar + seed |
| `await is only valid in async function` | Usaste `await bcrypt.hash` en un `up` sin `async` | `async up(queryInterface) {...}` |
| `Validation error` / duplicado al repetir seed | Se ejecutó dos veces sobre BD que ya tenía datos | Deshaz con `db:seed:undo:all` |
| El usuario nuevo da `CUSTOMER role not found` al registrarse | El seeder de roles no se ejecutó | `npm run db:seed` y revisa `SELECT * FROM roles;` |

---

## 6. Ejecutar migraciones y seeders

Desde **`backend`**:
```bash
npm run db:migrate
npm run db:seed
```

Si quieres empezar de cero (como en el PDF): en pgAdmin, clic derecho sobre las tablas → **Drop (Cascade)**, y repites los dos comandos. Alternativa por consola, desde `backend/database`:
```bash
npx sequelize-cli db:seed:undo:all
npx sequelize-cli db:migrate:undo:all
```

### Verifica el resultado

```sql
SELECT * FROM roles;          -- 3 filas
SELECT * FROM permissions;    -- 9 filas
SELECT * FROM role_permissions;  -- 18 filas (9 + 6 + 3)
SELECT * FROM user_roles;     -- 1 fila (tiburcio → ADMIN)
```

Consulta útil para ver "qué puede hacer cada rol":
```sql
SELECT r.name AS rol, p.name AS permiso
FROM role_permissions rp
JOIN roles r ON r.id = rp.role_id
JOIN permissions p ON p.id = rp.permission_id
ORDER BY r.id, p.id;
```

### Errores comunes

| Error | Causa | Solución |
|---|---|---|
| `ECONNREFUSED` / `password authentication failed` | PostgreSQL apagado o credenciales del `.env` incorrectas | Arranca el servicio y revisa `.env.development` y `database/config.js` |
| `database "xxx" does not exist` | No has creado la BD | `CREATE DATABASE ...;` en pgAdmin |
| Migraciones "ya ejecutadas" que no se vuelven a lanzar | Quedan registradas en `SequelizeMeta` | Para rehacer: `db:migrate:undo:all` o Drop Cascade (incluye `SequelizeMeta`) |
| Conté 13 tablas y no 10 | Normal: 4 RBAC + `SequelizeMeta`/`SequelizeData` | No es un error |

---

## 7. Modelos de Sequelize

Los modelos le dicen a **TypeScript + Sequelize** cómo son las tablas. Crea los 4 en `src/modules/rbac/`.

> En modelos: **camelCase** (`roleId`). En tablas/migraciones: **snake_case** (`role_id`). El `underscored: true` los conecta.

### `role.model.ts`

```ts
import {
  Model, DataTypes, InferAttributes, InferCreationAttributes,
  CreationOptional, NonAttribute,
} from "sequelize";
import { sequelize } from "../../config/database.js";
import type { Permission } from "./permission.model.js";

export class Role extends Model<InferAttributes<Role>, InferCreationAttributes<Role>> {
  declare id: CreationOptional<number>;
  declare name: string;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;

  declare permissions?: NonAttribute<Permission[]>; // se rellena con include
}

Role.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true, allowNull: false },
    name: { type: DataTypes.STRING(100), allowNull: false, unique: true },
    createdAt: DataTypes.DATE,
    updatedAt: DataTypes.DATE,
  },
  { sequelize, tableName: "roles", timestamps: true }
);
```

### `permission.model.ts`

```ts
import {
  Model, DataTypes, InferAttributes, InferCreationAttributes, CreationOptional,
} from "sequelize";
import { sequelize } from "../../config/database.js";

export class Permission extends Model<InferAttributes<Permission>, InferCreationAttributes<Permission>> {
  declare id: CreationOptional<number>;
  declare name: string;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;
}

Permission.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true, allowNull: false },
    name: { type: DataTypes.STRING(100), allowNull: false, unique: true },
    createdAt: DataTypes.DATE,
    updatedAt: DataTypes.DATE,
  },
  { sequelize, tableName: "permissions", timestamps: true }
);
```

### `user-role.model.ts`

```ts
import {
  Model, DataTypes, InferAttributes, InferCreationAttributes, CreationOptional,
} from "sequelize";
import { sequelize } from "../../config/database.js";

export class UserRole extends Model<InferAttributes<UserRole>, InferCreationAttributes<UserRole>> {
  declare id: CreationOptional<number>;
  declare userId: number;
  declare roleId: number;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;
}

UserRole.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    userId: { type: DataTypes.INTEGER, allowNull: false, references: { model: "users", key: "id" } },
    roleId: { type: DataTypes.INTEGER, allowNull: false, references: { model: "roles", key: "id" } },
    createdAt: DataTypes.DATE,
    updatedAt: DataTypes.DATE,
  },
  { sequelize, tableName: "user_roles", modelName: "UserRole", timestamps: true }
);
```

### `role-permission.model.ts`

Igual que `UserRole`, con `roleId`, `permissionId`, `tableName: "role_permissions"` y `modelName: "RolePermission"`.

### Errores comunes

| Error | Causa | Solución |
|---|---|---|
| TS2835: `Relative import paths need explicit file extensions` | Importas `./role.model` sin extensión en proyecto ESM (NodeNext) | Importa con `.js`: `"./role.model.js"` (aunque el fichero sea `.ts`) |
| Los campos salen `undefined` al leer un modelo | Falta `declare` y el campo de clase pisa a Sequelize | Usa `declare` en todos los campos del modelo |
| `Role.init is not a function`/`Model not initialized` | El fichero del modelo nunca se importa antes de usarlo | Asegúrate de importar los modelos (por ejemplo en `associations.ts`) antes de la primera consulta |
| `column "role_id" does not exist` pero la migración la creó | Falta `underscored: true` | Ver tema 1 |
| Usas `String` (mayúscula) como tipo | `String` es el objeto envoltorio, no el tipo primitivo | Usa `string`, `number`, `Date` (minúscula) |
| Dependencia circular en tiempo de ejecución (`undefined` al importar) | `User` importa `Role` y `Role` importa `User` | Usa `import type` para los tipos que solo sirven de anotación |

---

## 8. Asociaciones N:M

En `src/models/associations.ts`, **dentro de `defineAssociations()`** y junto a las que ya tienes, añade:

```ts
// User <-> Role (N:M a través de UserRole)
User.belongsToMany(Role, {
  through: UserRole, foreignKey: "userId", otherKey: "roleId", as: "roles",
});
Role.belongsToMany(User, {
  through: UserRole, foreignKey: "roleId", otherKey: "userId", as: "users",
});

// Role <-> Permission (N:M a través de RolePermission)
Role.belongsToMany(Permission, {
  through: RolePermission, foreignKey: "roleId", otherKey: "permissionId", as: "permissions",
});
Permission.belongsToMany(Role, {
  through: RolePermission, foreignKey: "permissionId", otherKey: "roleId", as: "roles",
});
```

Cómo leerlo:
- `through`: la tabla intermedia.
- `foreignKey`: la columna de la intermedia que apunta **a este modelo** (el que llama a `belongsToMany`).
- `otherKey`: la columna que apunta **al otro modelo**.
- `as`: el nombre que usarás en `include` y en `user.roles`.

Hay que declarar las dos direcciones (A→B y B→A) para poder consultar desde ambos lados.

Asegúrate de que **`defineAssociations()` se llama una sola vez al arrancar** (normalmente en `app.ts`/`server.ts`, antes de atender peticiones).

### Errores comunes

| Error | Causa | Solución |
|---|---|---|
| `SequelizeEagerLoadingError: Role is not associated to User!` | `defineAssociations()` no se ha ejecutado, o falta esta asociación | Llama a la función al arrancar y comprueba que están las 4 |
| `Role is associated to User using an alias. You must use the 'as' keyword` | En el `include` no pusiste `as` | `include: [{ model: Role, as: "roles" }]` |
| `Association with alias "permissions" does not exist on Role` | El `as` del `include` no coincide con el de la asociación | Deben ser idénticos (mayúsculas incluidas) |
| `You have used the alias roles in two separate associations` | Definiste la misma asociación dos veces | Quita la duplicada |
| `foreignKey`/`otherKey` intercambiados | Las consultas devuelven vacío | Recuerda: `foreignKey` apunta al modelo que **llama**, `otherKey` al otro |

---

## 9. Adaptar la autenticación

### 9.1 `register` asigna el rol CUSTOMER

Todo usuario que se registra sale con el rol `CUSTOMER`. Se hace en una **transacción**: o se crea todo (usuario + su rol) o no se crea nada.

```ts
static async register(username: string, password: string): Promise<User> {
  return sequelize.transaction(async (transaction) => {
    const existingUser = await User.findOne({ where: { username }, transaction });
    if (existingUser) throw new Error("USERNAME_ALREADY_EXISTS");

    const passwordHash = await bcrypt.hash(password, 12);

    const customerRole = await Role.findOne({ where: { name: "CUSTOMER" }, transaction });
    if (!customerRole) throw new Error("CUSTOMER role not found");

    const user = await User.create({ username, passwordHash }, { transaction });
    await UserRole.create({ userId: user.id, roleId: customerRole.id }, { transaction });

    return user;
  });
}
```
Imports necesarios en `auth.service.ts`:
```ts
import { Role } from "../rbac/role.model.js";
import { UserRole } from "../rbac/user-role.model.js";
```
Paso a paso:
1. Comprobamos que el nombre de usuario no existe.
2. Hasheamos la contraseña con bcrypt (12 = coste; nunca se guarda en claro).
3. Buscamos el rol CUSTOMER. Si no existe, algo falló en los seeders → error claro.
4. Creamos el usuario y la fila de `user_roles` **dentro de la misma transacción** (`{ transaction }` en cada consulta).

### 9.2 Controlador

Ya lo viste en 3.5: `generateToken(user.id)` en `login` y en `register`.

### Errores comunes

| Error | Causa | Solución |
|---|---|---|
| `CUSTOMER role not found` | Seeder de roles no ejecutado | `npm run db:seed` |
| Se crea el usuario pero sin rol (luego da 403 siempre) | Olvidaste `{ transaction }` en el `UserRole.create` y falló/ocurrió fuera de la transacción | Pasa `{ transaction }` en **todas** las consultas dentro del callback |
| La petición se queda colgada | Consulta sin `transaction` esperando un bloqueo de otra que sí lo usa | Igual: `{ transaction }` en todas |
| `secretOrPrivateKey must have a value` | `JWT_SECRET` no está en `.env` | Añádelo al `.env.development` |
| El registro devuelve 500 cuando el usuario ya existe | No se traduce `USERNAME_ALREADY_EXISTS` | En el controlador/middleware de errores devuelve **409 Conflict** para ese mensaje |
| `Cannot find module ... role.model.js` | Ruta relativa mal escrita | Desde `modules/auth/` hasta rbac es `../rbac/role.model.js` |

---

## 10. `bearerAuth` y servicio RBAC

### 10.1 Pasar el usuario al siguiente middleware

En `src/middlewares/bearer-auth.middleware.ts`, el middleware ya verifica el token y busca al usuario. Solo añadimos **una cosa**: dejar el usuario disponible para el siguiente middleware.

```ts
const payload = decoded as JwtPayload;
const user = await User.findByPk(payload.sub);
if (!user) { /* 401 */ }

// res.locals = "mochila" de la petición compartida entre middlewares y controladores
res.locals.authUser = { user };

next();
```
¿Por qué `res.locals`? Es el sitio que Express ofrece para pasar datos entre middlewares sin tener que ampliar los tipos de `Request` (con `req.user` TypeScript se quejaría).

### 10.2 `rbac.service.ts`: leer permisos de un usuario

```ts
import { User } from "../auth/user.model.js";
import { Permission } from "./permission.model.js";
import { Role } from "./role.model.js";

export class RbacService {
  static async getUserPermissions(userId: number): Promise<User | null> {
    return User.findByPk(userId, {
      include: [{
        model: Role,
        as: "roles",
        through: { attributes: [] },       // no traer columnas de user_roles
        include: [{
          model: Permission,
          as: "permissions",
          through: { attributes: [] },     // no traer columnas de role_permissions
        }],
      }],
    });
  }
}
```
Qué hace: **una sola consulta** que trae el usuario con sus roles y, dentro de cada rol, sus permisos. Resultado:
```json
{
  "id": 2, "username": "julio",
  "roles": [
    { "name": "CUSTOMER", "permissions": [ {"name":"bicycles:read"}, {"name":"orders:read"}, {"name":"orders:create"} ] }
  ]
}
```

### Errores comunes

| Error | Causa | Solución |
|---|---|---|
| `res.locals.authUser` es `undefined` en `authorize` | `bearerAuth` no se ejecutó antes | Pon `router.use(bearerAuth)` **antes** de las rutas protegidas |
| `user.roles` sale `undefined` o `[]` | Usuario sin filas en `user_roles`, o `as` incorrecto | `SELECT * FROM user_roles WHERE user_id = X;` y revisa los alias |
| 401 con un token válido | El `sub` no es el id de un usuario existente (BD recreada) | Haz login de nuevo para tener un token del usuario actual |
| `jwt expired` | El token dura 1 h | Nuevo login |
| `jwt malformed` / `invalid signature` | Token mal copiado o `JWT_SECRET` distinto al que lo firmó | Copia el token entero y no cambies el secreto entre login y petición |

---

## 11. El middleware `authorize()`

Aquí está el corazón de la autorización. Fichero `src/modules/rbac/authorize.middleware.ts`:

```ts
import { Request, Response, NextFunction } from "express";
import { RbacService } from "./rbac.service.js";

export const authorize = (requiredPermission: string) => {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = res.locals.authUser?.user?.id;

      if (!userId) {
        res.status(401).json({ message: "Authentication required" });
        return;
      }

      const user = await RbacService.getUserPermissions(userId);
      if (!user) {
        res.status(401).json({ message: "User not found" });
        return;
      }

      const permissions = new Set(
        (user.roles ?? []).flatMap((role) =>
          (role.permissions ?? []).map((permission) => permission.name)
        )
      );

      if (!permissions.has(requiredPermission)) {
        res.status(403).json({ message: "Forbidden: insufficient permissions" });
        return;
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};
```

### Explicación línea a línea

1. **`authorize = (requiredPermission) => { return async (req, res, next) => ... }`**: es una *fábrica de middlewares*. Lo llamas con el permiso (`authorize("bicycles:read")`) y te devuelve el middleware real. Por eso en las rutas se escribe con paréntesis.
2. **`res.locals.authUser?.user?.id`**: recoge el id que dejó `bearerAuth`. Los `?.` evitan que explote si no existe.
3. **`if (!userId) → 401`**: no hay usuario autenticado.
4. **`getUserPermissions`**: consulta roles + permisos en BD.
5. **`flatMap`**: recorre los roles y, de cada uno, los nombres de permisos; el resultado es una lista plana (`["bicycles:read", "orders:read", ...]`). Si el usuario tiene dos roles, se juntan.
6. **`new Set(...)`**: elimina repetidos (dos roles pueden compartir permiso) y `has()` comprueba rápido.
7. **`!permissions.has(...) → 403`**: autenticado pero sin permiso.
8. **`next()`**: todo bien, pasa al controlador.
9. **`try/catch → next(error)`**: en Express 4 los errores dentro de funciones `async` **no** los captura Express solos; sin esto, la petición se quedaría colgada.

### Errores comunes

| Error | Causa | Solución |
|---|---|---|
| Siempre 403, incluso con ADMIN | Nombre del permiso mal escrito en la ruta o en el seeder; o `role_permissions` vacío | Compara con la consulta SQL del tema 6 |
| `TypeError: Cannot read properties of undefined (reading 'user')` | Accedes a `res.locals.authUser.user` sin `?.` y `bearerAuth` no pasó | Usa `?.` y verifica el orden de middlewares |
| `ERR_HTTP_HEADERS_SENT: Cannot set headers after they are sent` | Faltó `return` tras `res.status(...).json(...)` y se ejecutó también `next()` | Siempre `return` después de responder |
| La petición no responde nunca | Error dentro del middleware sin `try/catch` | Estructura `try { ... } catch (e) { next(e) }` |
| `console.log("userId", userId)` olvidado | Depuración | Quítalo al terminar (no registres datos de usuarios) |
| Confundes 401 y 403 | — | Sin identidad → 401. Con identidad sin permiso → 403 |

---

## 12. Proteger las rutas

Ejemplo `modules/bicycles/bicycle.routes.ts`:

```ts
import { Router } from "express";
import { BicycleController } from "./bicycle.controller.js";
import { bearerAuth } from "../../middlewares/bearer-auth.middleware.js";
import { authorize } from "../rbac/authorize.middleware.js";

const router = Router();

router.use(bearerAuth);   // 1º autenticación para TODAS las rutas de este router

router.get("/",           authorize("bicycles:read"),   BicycleController.getAll);
router.get("/:id",        authorize("bicycles:read"),   BicycleController.getById);
router.get("/eagerly/:id",authorize("bicycles:read"),   BicycleController.getEagerlyById);
router.post("/",          authorize("bicycles:create"), BicycleController.create);
router.put("/:id",        authorize("bicycles:update"), BicycleController.update);
router.delete("/:id",     authorize("bicycles:delete"), BicycleController.delete);

export default router;
```

El orden en cada ruta importa: **ruta → `authorize` → controlador**. El middleware global `bearerAuth` va antes por el `router.use`.

Repite el patrón en los demás módulos:

| Módulo | Operación | Permiso |
|---|---|---|
| orders | GET | `orders:read` |
| orders | POST | `orders:create` |
| orders | PUT/PATCH | `orders:update` |
| users | gestión | `users:manage` |
| roles | gestión | `roles:manage` |

### Mejora opcional: constantes para no equivocarte con los strings

```ts
// src/modules/rbac/permissions.ts
export const PERMISSIONS = {
  BICYCLES_READ: "bicycles:read",
  BICYCLES_CREATE: "bicycles:create",
  // ...
} as const;
```
Así `authorize(PERMISSIONS.BICYCLES_READ)` te avisa el editor si te equivocas.

### Errores comunes

| Error | Causa | Solución |
|---|---|---|
| `/auth/login` y `/auth/register` piden token | Les aplicaste `bearerAuth` | Esas rutas **no** pasan por `bearerAuth` (usan Basic Auth) |
| Una ruta quedó sin proteger | Olvidaste `authorize` en alguna | Revisa cada fichero `*.routes.ts` y prueba cada endpoint sin token (debe dar 401) |
| `authorize("bicycles:create")` repetido dos veces | Copiar/pegar | Es inofensivo pero sobra: déjalo una vez |
| Typo en el permiso → 403 para todos | `"bicycle:read"` en vez de `"bicycles:read"` | Usa el objeto `PERMISSIONS` |
| `authorize` sin paréntesis (`authorize, controller`) | Olvidar que es una fábrica | Siempre `authorize("permiso")` |
| Una ruta con `/:id` "se come" a otra más específica | Orden de declaración de rutas | Declara las rutas específicas antes que las de parámetro cuando puedan solaparse |

---

## 13. Probar con Bruno

### Configuración útil

1. Crea un **Environment** (ej. `local`) con `baseUrl = http://localhost:3000/api` y **selecciónalo**.
2. En la petición de **login**, pestaña *Script → Post Response*, guarda el token automáticamente:
   ```js
   bru.setEnvVar("token", res.body.token);
   ```
3. En el resto de peticiones: *Auth → Bearer Token* con valor `{{token}}`.

Resumen de qué auth usa cada endpoint:

| Endpoint | Auth en Bruno |
|---|---|
| `POST /auth/register`, `POST /auth/login` | **Basic Auth** (usuario + contraseña) |
| Todo lo demás | **Bearer Token** |

### Batería de pruebas

| # | Petición | Usuario | Esperado |
|---|---|---|---|
| 1 | `GET /bicycles` | sin token | **401** |
| 2 | `GET /bicycles` | token inválido (`abc`) | **401** |
| 3 | `GET /bicycles` | `julio` (CUSTOMER) | **200** |
| 4 | `POST /bicycles` | `julio` (CUSTOMER) | **403** |
| 5 | `POST /bicycles` | MANAGER | **201** (o 200) |
| 6 | `DELETE /bicycles/1` | MANAGER | **403** |
| 7 | `DELETE /bicycles/1` | `tiburcio` (ADMIN) | **200/204** |

### Cómo crear un usuario con cada rol

- **CUSTOMER**: registra un usuario nuevo (`julio`). Es automático.
- **ADMIN**: ya existe `tiburcio` / `mysecret` (seeder).
- **MANAGER**: registra `ana` y cámbiale el rol por SQL:
  ```sql
  UPDATE user_roles
  SET role_id = (SELECT id FROM roles WHERE name = 'MANAGER')
  WHERE user_id = (SELECT id FROM users WHERE username = 'ana');
  ```
  Haz login de nuevo (aunque el token no lleve rol, así evitas confusiones).

### Experimento que demuestra la potencia de RBAC

Quita el permiso `bicycles:create` al rol MANAGER **sin tocar el código**:
```sql
DELETE FROM role_permissions
WHERE role_id = (SELECT id FROM roles WHERE name = 'MANAGER')
  AND permission_id = (SELECT id FROM permissions WHERE name = 'bicycles:create');
```
Repite el `POST /bicycles` con `ana` (**con el mismo token**) → ahora 403. Eso no sería posible con permisos dentro del token.

### Errores comunes

| Error | Causa | Solución |
|---|---|---|
| 401 en todo | `{{token}}` vacío (entorno sin seleccionar o login sin script) | Selecciona el environment; haz login y comprueba que la variable se llenó |
| 401 "expired" tras un rato | El token dura 1 h | Repite login |
| `USERNAME_ALREADY_EXISTS` al repetir el registro | `julio` ya existe | Usa otro nombre, o bórralo (`DELETE FROM users WHERE username='julio'` — las filas de `user_roles` caen por `CASCADE`) |
| 403 inesperado para MANAGER | Cambiaste su rol pero usas un usuario equivocado, o el rol no tiene el permiso | Comprueba con la consulta de roles/permisos del tema 6 |
| 404 en vez de 401/403 | URL mal (falta `/api`) | Revisa `baseUrl` |
| Registraste con Bearer en vez de Basic | Auth mal elegida | Register/login = Basic |

---

## 14. Extra: CUSTOMER solo ve SUS pedidos

Es el "próximo paso" del PDF. Es un buen ejercicio porque aquí **RBAC no basta**: `orders:read` solo dice "puede leer pedidos", no "de quién".

### Problema de modelo

`User` y `Customer` son entidades independientes: ahora mismo nada dice qué cliente es el usuario `julio`. Necesitamos enlazarlos.

### Plan

1. **Migración nueva**: añadir `user_id` a `customers` (FK, `unique`, `allowNull: true` para no romper los clientes existentes).
   ```js
   await queryInterface.addColumn('customers', 'user_id', {
     type: Sequelize.INTEGER, allowNull: true, unique: true,
     references: { model: 'users', key: 'id' }, onDelete: 'SET NULL',
   });
   ```
2. **Modelo y asociación**: `User.hasOne(Customer, { foreignKey: "userId", as: "customer" })` y `Customer.belongsTo(User, ...)`.
3. **En el controlador/servicio de pedidos**: decidir si el usuario es "staff" o "customer".
   - Si es ADMIN/MANAGER → ve todos.
   - Si no → filtra por su propio cliente:
     ```ts
     // idea (adáptala a tu código)
     const where = isStaff ? {} : { customerId: user.customer.id };
     const orders = await Order.findAll({ where });
     ```
   - En `GET /orders/:id`: si el pedido no es suyo, responde **403** (o 404 si prefieres no revelar que existe).
4. Cómo saber si es staff: o miras sus roles, o (más limpio) creas un permiso nuevo tipo `orders:read:any` que solo tienen ADMIN y MANAGER.

### Errores comunes

| Error | Causa | Solución |
|---|---|---|
| El usuario ve pedidos de otros pasando otro `id` en la URL | Solo filtraste el listado, no el `GET /:id` | Aplica la comprobación de propiedad en **todos** los endpoints que devuelvan pedidos (IDOR: vulnerabilidad típica) |
| `user.customer` es `null` | El usuario no tiene `Customer` asociado | Decide qué hacer (crear el customer al registrarse, o devolver 403) |
| Migración falla por filas existentes | `allowNull: false` en una columna nueva | Déjala nullable y rellena después |

---

## 15. Checklist final

### ¿Todo está en su sitio?

- [ ] Rama `feature/rbac` creada.
- [ ] `underscored: true` en la configuración de Sequelize.
- [ ] `User` sin `role` (modelo, migración, seeder, token, controlador).
- [ ] 4 migraciones RBAC en orden correcto y ejecutadas.
- [ ] 4 seeders ejecutados: 3 roles, 9 permisos, 18 filas en `role_permissions`, `tiburcio` = ADMIN.
- [ ] 4 modelos en `modules/rbac/` con `declare` y extensión `.js` en imports.
- [ ] 4 asociaciones `belongsToMany` y `defineAssociations()` invocada al arrancar.
- [ ] `register` asigna CUSTOMER dentro de una transacción.
- [ ] `bearerAuth` guarda `res.locals.authUser`.
- [ ] `authorize()` con `try/catch`, 401 vs 403 bien usados.
- [ ] Todas las rutas protegidas con `authorize("...")`; login/register sin `bearerAuth`.
- [ ] Batería de 7 pruebas en Bruno pasa.

### Cómo depurar cuando nada funciona (de fuera hacia dentro)

1. **¿Qué código devuelve?** 401 → problema de token/autenticación. 403 → problema de permisos. 500 → mira la consola del servidor.
2. **¿Existe el usuario y tiene rol?**
   ```sql
   SELECT u.username, r.name AS rol
   FROM users u
   LEFT JOIN user_roles ur ON ur.user_id = u.id
   LEFT JOIN roles r ON r.id = ur.role_id;
   ```
3. **¿Ese rol tiene el permiso?** Usa la consulta `roles × permissions` del tema 6.
4. **¿Coincide el texto del permiso** de la ruta con el de la BD, carácter a carácter?
5. **¿Se llama a `defineAssociations()`?** y ¿los `as` coinciden?
6. **Activa el log de SQL** temporalmente (`logging: console.log` en Sequelize) para ver qué consulta lanza `getUserPermissions`.
7. **Reinicio limpio**: Drop Cascade → `npm run db:migrate` → `npm run db:seed` → reinicia el servidor → nuevo login.

---

## Resumen en una frase

> **Autenticación** (`bearerAuth`) responde *¿quién eres?*; **autorización** (`authorize`) responde *¿qué puedes hacer?*. Con RBAC, las rutas solo declaran **qué permiso exigen** y la base de datos decide **quién lo tiene**.



# Resolución del examen UT2 – Sprint 2 (RBAC + rol EXAMINER)
### Paso a paso con plantillas copiar/rellenar + errores comunes

> Basado en el enunciado del examen (25/11/2026, 2DAWT) y en el README-RBAC de la Bicycle Shop API.
> Cada paso explica **qué haces, por qué, cómo y qué errores suelen salir (con solución)**.
> Se asume el mismo patrón del README-RBAC: tablas `users`, `roles`, `permissions`, `user_roles`, `role_permissions`, middlewares `bearerAuth` + `authorize("recurso:acción")`, Sequelize + TypeScript + PostgreSQL.
> Si tu proyecto de grupo se desvía en algo (nombres de carpetas, rutas, etc.), adapta el detalle: la lógica es idéntica.

---

## Índice

0. [Resumen del examen y plan de tiempo](#0-resumen-del-examen-y-plan-de-tiempo)
1. [Cómo usar las plantillas (variables a rellenar)](#1-cómo-usar-las-plantillas)
2. [Preparación: clonar, rama, `.env`, BD](#2-preparación)
3. [Apartado 1 (10%) – Tabla RBAC con el rol EXAMINER](#3-apartado-1-10--tabla-rbac)
4. [Apartado 2 (20%) – Seeder del rol EXAMINER](#4-apartado-2-20--seeder)
5. [Apartado 3 (10%) – Registrar `examen@examen.es` en Bruno](#5-apartado-3-10--registrar-el-usuario)
6. [Asignar el rol EXAMINER al usuario (por SQL)](#6-asignar-el-rol-examiner-por-sql)
7. [Apartado 4 (10%) – GET con EXAMINER (funciona)](#7-apartado-4-10--get)
8. [Apartado 5 (10%) – POST con EXAMINER (403)](#8-apartado-5-10--post-403)
9. [Apartado 6 (10%) – POST con ADMIN (funciona)](#9-apartado-6-10--post-con-admin)
10. [Apartado 7 (10%) – Login de `examen@examen.es`](#10-apartado-7-10--login)
11. [Apartado 8 (20%) – Endpoint "modificados después de una fecha"](#11-apartado-8-20--endpoint-por-fecha)
12. [Capturas: nombres y carpeta](#12-capturas)
13. [Checklist final y depuración](#13-checklist-final-y-depuración)

---

## 0. Resumen del examen y plan de tiempo

| # | Qué se pide | % | Captura obligatoria | Dificultad |
|---|---|:-:|---|:-:|
| 1 | Tabla RBAC en el README con la nueva columna `EXAMINER` (solo lectura de 1 entidad) | 10 | Sí | Fácil |
| 2 | Seeder(s) que registren rol + permiso + asignación | 20 | Sí | Media |
| 3 | Registrar `examen@examen.es` / `examen` con Bruno (con token) | 10 | Sí | Fácil |
| 4 | `GET` de la entidad con ese usuario → funciona | 10 | Sí | Fácil |
| 5 | `POST` con ese usuario → **403 Forbidden** | 10 | Sí | Fácil |
| 6 | Mismo `POST` con ADMIN → funciona | 10 | Sí | Fácil |
| 7 | Login de `examen@examen.es` (con token) | 10 | Sí | Fácil |
| 8 | Nuevo endpoint: registros modificados después de una fecha (parámetro de ruta) | 20 | Sí | Media-alta |

**Reglas de oro del enunciado:**
- Sin captura, **no se puntúa** el apartado.
- **No vale quitar los middlewares** `bearerAuth` / `authorize`. Tienen que funcionar.
- Se corrige la rama **`examen-tu-nombre`** en la propia máquina IsardVDI (no hay que subir nada a GitHub).
- Los apartados 6, 7 y 8 no los hace quien tenga ampliación de tiempo reconocida.

**Plan de tiempo sugerido** (si el examen son ~2 h; ajusta al tuyo):

| Fase | Pasos | Tiempo orientativo |
|---|---|---|
| Preparación | 2 | 15 min |
| Papeleo rápido | 1 (tabla README) | 10 min |
| Lo que más puntúa | 2 (seeder) y 8 (endpoint) | 50 min |
| Bruno (todas las capturas seguidas) | 3, 4, 5, 6, 7 | 30 min |
| Margen para errores | — | 15 min |

> Truco: haz **primero** los apartados 1 y 2 (base de todo), luego programa el endpoint del apartado 8 **antes** de abrir Bruno, y haz todas las capturas de Bruno de una tacada.

---

## 1. Cómo usar las plantillas

Como todo es repetitivo, las plantillas llevan **marcadores** que reemplazas con *Buscar y reemplazar* (Ctrl+H en VS Code). Rellena esta tabla **antes de empezar** y tenla a mano.

| Marcador | Qué es | Ejemplo | **Tu valor** |
|---|---|---|---|
| `__Entidad__` | Nombre del modelo/clase, PascalCase singular | `Product` | |
| `__entidades__` | Plural en minúsculas: se usa en la **URL** y en el **permiso** | `products` | |
| `__tabla__` | Nombre real de la tabla en la BD (snake_case) | `products` | |
| `__nombre__` | Tu nombre, para la rama | `hari` | |

### Cómo elegir la épica y la entidad (apartado 0 del enunciado)

1. Abre el `README.md` del proyecto y localiza **las tablas RBAC por épica**.
2. Elige una épica **en la que hayas trabajado** (el profe puede preguntarte por ella).
3. Dentro de esa épica elige **una entidad que ya tenga endpoints** `GET` y `POST` funcionando (los necesitas en los apartados 4, 5 y 6) y que tenga `updatedAt` (lo necesitas en el apartado 8).
4. El permiso que usará EXAMINER es **solo** `__entidades__:read`. Nada más.

### Errores comunes al elegir

| Error | Causa | Solución |
|---|---|---|
| Elijo una entidad sin endpoint `POST` | Se me olvidó comprobarlo | Antes de decidir, mira el fichero `*.routes.ts` y confirma que hay `GET` y `POST` protegidos con `authorize(...)` |
| La entidad no tiene `updated_at` | Modelo con `timestamps: false` | Elige otra, o añade `timestamps: true` (y la columna en la tabla). Es más rápido elegir otra |
| El nombre del permiso del README no coincide con el de la BD (`product:read` vs `products:read`) | Convención inconsistente | Usa **exactamente** el que ya exista en el seeder de permisos del proyecto. Mira `database/seeders/*permissions*` |

---

## 2. Preparación

### 2.1 Clonar y crear tu rama

```bash
# 1. Clona el repo de TU grupo (mira la URL en el enunciado)
git clone <URL-de-tu-grupo>
cd <carpeta-del-proyecto>

# 2. Ve a sprint-2 y crea tu rama de examen a partir de ella
git checkout sprint-2
git checkout -b examen-__nombre__

# 3. Comprueba en qué rama estás (debe salir examen-__nombre__)
git branch --show-current
```

**Por qué:** el enunciado dice que se corrige la rama `examen-tu-nombre` creada **desde `sprint-2`**. Si la creas desde otra rama, te faltará código.

| Error | Causa | Solución |
|---|---|---|
| `error: pathspec 'sprint-2' did not match any file(s) known to git` | Solo tienes `main`/`develop` en local; `sprint-2` está en el remoto | `git fetch --all` y luego `git checkout -b sprint-2 origin/sprint-2` |
| `fatal: A branch named 'examen-hari' already exists` | Ya la creaste antes | `git checkout examen-hari` (sin `-b`) |
| Creé la rama desde `main` por error | Orden de comandos | `git checkout sprint-2 && git checkout -b examen-__nombre__-2` y rehaces. Si ya hiciste cambios: `git stash`, cambia de rama, `git stash pop` |
| `Your local changes would be overwritten by checkout` | Cambios sin guardar | `git stash` o `git add . && git commit -m "wip"` y repite |

### 2.2 Fichero de entorno

El enunciado da la BD ya creada. En `backend/.env.development` (o el nombre que use tu proyecto):

```env
NODE_ENV=development
PORT=3000
API_URL=http://localhost:3000
DB_DIALECT=postgres
DB_HOST=localhost
DB_PORT=5432
DB_NAME=examen
DB_USER=postgres
DB_PASSWORD=examen
JWT_SECRET=pon_aqui_algo_largo     # si el proyecto lo usa y no estaba
```

**Por qué:** la app y `sequelize-cli` leen estos datos para conectarse a la BD `examen`.

| Error | Causa | Solución |
|---|---|---|
| `password authentication failed for user "postgres"` | Contraseña mal escrita o espacios alrededor del `=` | Usuario `postgres`, contraseña `examen`. Sin comillas ni espacios si tu librería dotenv no los admite |
| `database "examen" does not exist` | Nombre mal escrito | Debe ser exactamente `examen` (ya existe en IsardVDI). Compruébalo en pgAdmin |
| `ECONNREFUSED 127.0.0.1:5432` | PostgreSQL apagado | `sudo systemctl start postgresql` (Linux) |
| `secretOrPrivateKey must have a value` | Falta `JWT_SECRET` | Añádelo al `.env` |
| La app lee otro `.env` | Cambiaste `.env` pero el proyecto usa `.env.development` | Mira el `Using environment "development"` que imprime sequelize-cli y el fichero que carga `database/config.js` |

### 2.3 Instalar, migrar y sembrar la BD vacía

La BD `examen` está **vacía**: hay que crear tablas y datos base del proyecto.

```bash
cd backend
npm install
npm run db:migrate    # crea las tablas
npm run db:seed       # inserta roles, permisos, usuario admin, etc.
npm run dev           # arranca el servidor (o el script que use tu proyecto)
```

Comprobación rápida en pgAdmin (o `psql`):

```sql
SELECT * FROM roles;
SELECT * FROM permissions;
SELECT u.username, r.name AS rol
FROM users u
LEFT JOIN user_roles ur ON ur.user_id = u.id
LEFT JOIN roles r ON r.id = ur.role_id;
```

Apunta **qué usuario es ADMIN** (en el README-RBAC es `tiburcio` / `mysecret`; en tu proyecto mira el seeder de `users`). Lo necesitarás en el apartado 6.

| Error | Causa | Solución |
|---|---|---|
| `Cannot find module '.../config.js'` | `npx sequelize-cli` lanzado fuera de `backend/database` | `npx sequelize-cli ...` se ejecuta **dentro de `backend/database`**; los `npm run db:*` dentro de `backend` |
| `module is not defined in ES module scope` | El `package.json` de `database/` sin sus propias reglas CJS | No borres `backend/database/package.json` (sin `"type": "module"`) |
| `relation "roles" already exists` | BD con tablas a medias | En pgAdmin: Drop (Cascade) de las tablas, o en `backend/database`: `npx sequelize-cli db:migrate:undo:all`; y repite migrar + seed |
| `duplicate key value violates unique constraint` al hacer `db:seed` | Sembraste dos veces | `cd database && npx sequelize-cli db:seed:undo:all` y repite `npm run db:seed` |
| `npm run dev` falla con errores TS | Dependencias sin instalar o versión de Node | `npm install` otra vez; revisa el `package.json` para el script correcto (`dev`, `start`...) |

---

## 3. Apartado 1 (10%) – Tabla RBAC

### Qué hay que hacer
En el `README.md` del proyecto, en la **tabla RBAC de la épica elegida**, añadir una **nueva columna `EXAMINER`**. Esa columna tendrá ✅ **solo** en la fila de lectura de la entidad elegida y ❌ en todo lo demás (otras entidades de la épica y otras acciones de la misma entidad).

### Por qué
Es la documentación de "quién puede hacer qué". Después el seeder (apartado 2) tiene que reflejar **exactamente** esta tabla; el profe compara las dos cosas.

### Plantilla (adapta las filas a tu épica)

```markdown
| Recurso / Acción | ADMIN | MANAGER | CUSTOMER | **EXAMINER** |
|---|:-:|:-:|:-:|:-:|
| `__entidades__:read`   | ✅ | ✅ | ✅ | ✅ |
| `__entidades__:create` | ✅ | ✅ | ❌ | ❌ |
| `__entidades__:update` | ✅ | ✅ | ❌ | ❌ |
| `__entidades__:delete` | ✅ | ❌ | ❌ | ❌ |
| `otraEntidad:read`     | ✅ | ✅ | ✅ | ❌ |
| `otraEntidad:create`   | ✅ | ✅ | ❌ | ❌ |
```

Respeta el formato exacto de la tabla que ya tenga tu README (mismos roles, mismas filas, mismo estilo de emojis). Solo añades **una columna**.

### Captura
1. Abre el README renderizado (vista previa de VS Code: `Ctrl+Shift+V`).
2. Haz que se vea **la tabla completa con la columna EXAMINER**.
3. Guarda como `backend/docs/screenshots/01-tabla-rbac.png` (ver [capturas](#12-capturas)).

### Errores comunes

| Error | Causa | Solución |
|---|---|---|
| La tabla se ve rota (todo en una línea) | Falta una `\|` al final de alguna fila o la fila de `---` tiene distinto número de columnas | Cuenta columnas: cabecera, separador y cada fila deben tener **el mismo número de `\|`** |
| Pongo ✅ en más de una celda de EXAMINER | Copié la columna ADMIN y no limpié | EXAMINER: **un solo ✅** (lectura de la entidad elegida). El resto ❌ |
| La tabla no cuadra con el seeder | Cambié de entidad después | Decide una sola vez y usa el mismo `__entidades__:read` en tabla, seeder y rutas |
| La captura muestra el código en crudo en vez de la tabla | Capturaste el editor, no la vista previa | Abre la vista previa de Markdown y captura esa |
| Edité el README de otra rama/carpeta | Hay un README en la raíz y otro en `backend` | Edita el que contiene la tabla RBAC de tu épica |

---

## 4. Apartado 2 (20%) – Seeder

### Qué hay que hacer
Crear un seeder (o varios) que dejen en la BD **lo mismo que dice la tabla**:
1. Una fila en `roles` → `EXAMINER`.
2. Una fila en `permissions` → `__entidades__:read` (**solo si no existe ya**).
3. Una fila en `role_permissions` que una `EXAMINER` con `__entidades__:read`.

### Por qué así (decisiones de diseño)
- **No uso ids fijos** (`id: 4`): no sé qué ids tienen ya los roles/permisos de tu proyecto; busco por **nombre** con `SELECT`/`INSERT ... SELECT`. Así no choca con nada.
- **Es "idempotente"** (`ON CONFLICT DO NOTHING` + `NOT EXISTS`): si lo ejecutas dos veces no peta ni duplica.
- **Un solo fichero** para ir rápido. El enunciado admite "seeder ó seeders"; si quieres separarlo como el README-RBAC, parte este mismo código en 3 ficheros (roles → permissions → role-permissions) respetando el orden de nombres.

### 4.1 Generar el fichero

```bash
cd backend/database
npx sequelize-cli seed:generate --name seed-examiner-role
```

Esto crea `backend/database/seeders/2026XXXXXXXXXX-seed-examiner-role.js`. El timestamp del nombre es **posterior** a los seeders existentes, así corre **después** (necesario porque `users`, `roles` y `permissions` ya deben tener datos).

### 4.2 Plantilla del seeder (pega, y cambia `__entidades__`)

```js
'use strict';

const ROLE_NAME = 'EXAMINER';
const PERMISSION_NAME = '__entidades__:read';   // <-- el MISMO que uses en authorize()

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    const sequelize = queryInterface.sequelize;
    const now = new Date();

    // 1) Rol EXAMINER (si ya existe, no hace nada gracias al UNIQUE de name)
    await sequelize.query(
      `INSERT INTO roles (name, created_at, updated_at)
       VALUES (:role, :now, :now)
       ON CONFLICT (name) DO NOTHING`,
      { replacements: { role: ROLE_NAME, now } }
    );

    // 2) Permiso __entidades__:read (si ya existe en el proyecto, no lo duplica)
    await sequelize.query(
      `INSERT INTO permissions (name, created_at, updated_at)
       VALUES (:perm, :now, :now)
       ON CONFLICT (name) DO NOTHING`,
      { replacements: { perm: PERMISSION_NAME, now } }
    );

    // 3) Asignación rol <-> permiso, buscando los ids por nombre
    await sequelize.query(
      `INSERT INTO role_permissions (role_id, permission_id, created_at, updated_at)
       SELECT r.id, p.id, :now, :now
       FROM roles r, permissions p
       WHERE r.name = :role AND p.name = :perm
         AND NOT EXISTS (
           SELECT 1 FROM role_permissions rp
           WHERE rp.role_id = r.id AND rp.permission_id = p.id
         )`,
      { replacements: { role: ROLE_NAME, perm: PERMISSION_NAME, now } }
    );
  },

  async down(queryInterface) {
    const sequelize = queryInterface.sequelize;

    // Primero la tabla hija (FK), luego el rol
    await sequelize.query(
      `DELETE FROM role_permissions
       WHERE role_id = (SELECT id FROM roles WHERE name = :role)`,
      { replacements: { role: ROLE_NAME } }
    );
    await sequelize.query(
      `DELETE FROM roles WHERE name = :role`,
      { replacements: { role: ROLE_NAME } }
    );
    // No borramos el permiso: puede ser compartido con otros roles.
  },
};
```

**Explicación por bloques:**
- `ON CONFLICT (name) DO NOTHING`: PostgreSQL ignora el insert si ya hay un rol/permiso con ese nombre (funciona porque `name` es `UNIQUE`, como en las migraciones del README-RBAC).
- `:role`, `:now`, `:perm`: *replacements* de Sequelize (consultas parametrizadas; evita inyección SQL y problemas de comillas).
- `INSERT ... SELECT ... FROM roles r, permissions p WHERE ...`: "para el rol llamado X y el permiso llamado Y, crea la fila intermedia con sus ids". Así no necesitas saber los ids.
- `NOT EXISTS`: evita violar la restricción unique compuesta de `role_permissions`.
- `down()`: deshace al revés (primero hija, luego padre) por la clave foránea.

### 4.3 Ejecutarlo (solo este seeder)

```bash
cd backend/database
npx sequelize-cli db:seed --seed 2026XXXXXXXXXX-seed-examiner-role.js
```

> Ejecuto **solo ese** fichero a propósito. Si lanzas `db:seed:all` y tu proyecto no guarda el historial de seeders (`SequelizeData`), **volvería a ejecutar los demás** y daría errores de duplicados.

### 4.4 Verificarlo

```sql
-- ¿Existe el rol?
SELECT * FROM roles WHERE name = 'EXAMINER';

-- ¿Qué puede hacer EXAMINER? (debe salir UNA sola fila)
SELECT r.name AS rol, p.name AS permiso
FROM role_permissions rp
JOIN roles r ON r.id = rp.role_id
JOIN permissions p ON p.id = rp.permission_id
WHERE r.name = 'EXAMINER';
```

Resultado esperado:

| rol | permiso |
|---|---|
| EXAMINER | `__entidades__:read` |

### 4.5 Captura (importante: que demuestre que funcionó el seeder)
Haz **una captura que incluya**: el terminal con el comando del seeder ejecutado sin error (`== ...: migrating` / `seeded`) **y/o** pgAdmin con el resultado de la consulta de 4.4. Lo ideal es una captura con las dos cosas (terminal arriba, resultado de la consulta abajo) o dos capturas: `02-seeder-terminal.png` y `02-seeder-bd.png`.

### Errores comunes (y cómo resolverlos)

| Error | Causa | Solución detallada |
|---|---|---|
| `duplicate key value violates unique constraint "roles_pkey"` | Los seeders anteriores insertaron ids **a mano** (1,2,3) y el contador (secuencia) de PostgreSQL se quedó en 1 | Sincroniza la secuencia y repite: `SELECT setval(pg_get_serial_sequence('public.roles','id'), (SELECT MAX(id) FROM public.roles) + 1, false);` Haz lo mismo con `permissions` (cambiando el nombre de tabla). El README-RBAC explica por qué |
| `there is no unique or exclusion constraint matching the ON CONFLICT specification` | La columna `name` no es `UNIQUE` en la tabla real | Plan B sin `ON CONFLICT`: cambia el insert por `INSERT INTO roles (name, created_at, updated_at) SELECT :role, :now, :now WHERE NOT EXISTS (SELECT 1 FROM roles WHERE name = :role)` (lo mismo para permissions) |
| `column "createdAt" of relation "roles" does not exist` | Usaste camelCase en SQL | En seeders/migraciones, **siempre snake_case**: `created_at`, `updated_at` |
| `relation "role_permissions" does not exist` | Migraciones sin ejecutar o tabla con otro nombre | `npm run db:migrate` y mira el nombre real de la tabla en pgAdmin (a veces `role_permission`) |
| El seeder "no hace nada" y no sale error | Ejecutaste `db:seed:all` y ese seeder ya figuraba como ejecutado, o está en otra carpeta | Usa `--seed nombre.js`; comprueba que está en `backend/database/seeders` (ruta definida en `.sequelizerc`) |
| `ERROR: Seed file not found` | Nombre mal escrito en `--seed` | Copia el nombre exacto con `ls backend/database/seeders` |
| `await is only valid in async function` | Quitaste `async` de `up` | `async up(queryInterface) { ... }` |
| `insert or update on table "role_permissions" violates foreign key constraint` | Rol o permiso no existe (falló un insert previo) | Mira que las 2 primeras consultas funcionan: `SELECT * FROM roles WHERE name='EXAMINER'` y `SELECT * FROM permissions WHERE name='__entidades__:read'` |
| La consulta de verificación devuelve **0 filas** | El texto del permiso del seeder no coincide con el que existe (p. ej. `product:read` vs `products:read`) | Se habrá creado un permiso nuevo con otro nombre. Comprueba `SELECT * FROM permissions;` y unifica el nombre; borra el sobrante con `DELETE FROM permissions WHERE name='el_mal'` (primero sus filas en `role_permissions`) |
| Quiero repetir el seeder tras cambiarlo | Ya insertó datos | `npx sequelize-cli db:seed:undo --seed 2026XXXXXXXXXX-seed-examiner-role.js` y vuelve a ejecutarlo |

---

## 5. Apartado 3 (10%) – Registrar el usuario

### Qué hay que hacer
En **Bruno**, registrar un usuario nuevo: **username (email) `examen@examen.es`**, **contraseña `examen`**. Captura con la petición y el resultado a la derecha **incluyendo el token Bearer**.

### Por qué
Según el README-RBAC, `register` y `login` usan **Basic Auth** (usuario + contraseña en la cabecera). El servicio hashea la contraseña, crea el usuario, le asigna el rol `CUSTOMER` por defecto dentro de una transacción y devuelve un token.

### Plantilla de la petición en Bruno

| Campo | Valor |
|---|---|
| Método | `POST` |
| URL | `{{baseUrl}}/auth/register` (con `baseUrl = http://localhost:3000/api`) |
| Auth | **Basic Auth** → Username: `examen@examen.es` · Password: `examen` |
| Body | Ninguno (a menos que tu proyecto pida JSON; mira la petición de registro que ya trae la colección de Bruno del proyecto) |

**Script de respuesta** (pestaña *Script → Post Response*) para guardar el token **sin copiar y pegar**:

```js
bru.setEnvVar("tokenExaminer", res.body.token);
```

> Usa **un nombre de variable distinto por usuario** (`tokenExaminer`, `tokenAdmin`): así no mezclas tokens entre apartados.

### Captura
Debe verse: la petición (método + URL + auth), el **estado 201/200** a la derecha y el **JSON con el token**. Guarda como `03-registro-examen.png`.

### Errores comunes

| Error | Causa | Solución detallada |
|---|---|---|
| **404 Not Found** | Falta `/api` en la URL o la ruta real es otra | Revisa `baseUrl`; mira en `app.ts`/`routes` el prefijo real (`/api/auth/register`) |
| **401 Unauthorized** | No has puesto Basic Auth, o lo pusiste como Bearer | En la pestaña **Auth** elige **Basic Auth** (register/login) |
| **409 Conflict** / `USERNAME_ALREADY_EXISTS` | El usuario ya existe de un intento anterior | Bórralo y repite: `DELETE FROM users WHERE username='examen@examen.es';` (las filas de `user_roles` se borran en cascada). No lo hagas **después** de las capturas que ya tengas |
| **500** con `CUSTOMER role not found` | El seeder de roles original no se ejecutó | `npm run db:seed` y comprueba `SELECT * FROM roles;` (debe existir `CUSTOMER`) |
| **500** `secretOrPrivateKey must have a value` | Falta `JWT_SECRET` | Añádelo al `.env` y **reinicia** el servidor |
| **400** por el email | El proyecto valida el formato del username | `examen@examen.es` es un email válido; si falla, mira el validador del controlador |
| La respuesta no trae token | Tu `register` devuelve solo el usuario | Mira `auth.controller.ts`; el enunciado exige ver el token, así que debe devolverse (en el README-RBAC se llama a `generateToken(user.id)` en `register`) |
| `Environment` sin seleccionar → `{{baseUrl}}` sin resolver | Bruno no sustituye la variable | Selecciona el entorno arriba a la derecha en Bruno |
| `ECONNREFUSED` en Bruno | Servidor apagado | Arranca `npm run dev` y mira el puerto (3000) |

---

## 6. Asignar el rol EXAMINER por SQL

### Qué hay que hacer
El enunciado lo permite directamente en la BD. Hay que **cambiar** el rol `CUSTOMER` (asignado automáticamente) por `EXAMINER`.

### Por qué `UPDATE` y no `INSERT`
Si **añades** EXAMINER y dejas CUSTOMER, el usuario tendría los permisos de **ambos** roles. Si CUSTOMER puede crear algo, tu `POST` del apartado 5 devolvería **201 en vez de 403** y perderías la nota.

### Plantilla SQL

```sql
UPDATE user_roles
SET role_id = (SELECT id FROM roles WHERE name = 'EXAMINER')
WHERE user_id = (SELECT id FROM users WHERE username = 'examen@examen.es');
```

Comprobación:

```sql
SELECT u.username, r.name AS rol
FROM users u
JOIN user_roles ur ON ur.user_id = u.id
JOIN roles r ON r.id = ur.role_id
WHERE u.username = 'examen@examen.es';
```

Debe salir **una sola fila**: `examen@examen.es | EXAMINER`.

> ¿Hace falta volver a registrarse/hacer login? **No** para que funcione: los permisos se leen de la BD en cada petición, no del token (decisión de diseño del README-RBAC). Aun así, el apartado 7 pide un login: hazlo después, con el rol ya cambiado, así todas las capturas son coherentes.

### Errores comunes

| Error | Causa | Solución |
|---|---|---|
| `UPDATE 0` (0 filas afectadas) | El usuario no tiene fila en `user_roles` o el username está mal escrito | `SELECT * FROM users;` y `SELECT * FROM user_roles;`. Si falta la fila, **insértala**: `INSERT INTO user_roles (user_id, role_id, created_at, updated_at) VALUES ((SELECT id FROM users WHERE username='examen@examen.es'), (SELECT id FROM roles WHERE name='EXAMINER'), NOW(), NOW());` |
| `null value in column "role_id" violates not-null constraint` | El rol EXAMINER no existe (el subselect devuelve NULL) | Ejecuta antes el seeder del apartado 4 |
| `duplicate key value violates unique constraint "uq_user_roles_user_role"` | Ya existía la pareja usuario-EXAMINER | Ya está asignado; verifica con la consulta de comprobación |
| El usuario sale con dos roles | Usaste `INSERT` sin borrar el CUSTOMER | `DELETE FROM user_roles WHERE user_id = (SELECT id FROM users WHERE username='examen@examen.es') AND role_id = (SELECT id FROM roles WHERE name='CUSTOMER');` |
| pgAdmin no refleja el cambio | Transacción sin confirmar (modo manual) | Pulsa *Commit* o activa auto-commit en pgAdmin |

---

## 7. Apartado 4 (10%) – GET

### Qué hay que hacer
Con el usuario `examen@examen.es`, hacer `GET` de la entidad elegida y que se vea **200 OK** con los datos.

### Plantilla de la petición

| Campo | Valor |
|---|---|
| Método | `GET` |
| URL | `{{baseUrl}}/__entidades__` |
| Auth | **Bearer Token** → `{{tokenExaminer}}` |

**Qué ocurre por dentro:** `bearerAuth` valida el token → guarda el usuario en `res.locals.authUser` → `authorize("__entidades__:read")` consulta los roles/permisos del usuario en BD → EXAMINER tiene ese permiso → pasa al controlador → **200**.

### Captura
Petición + `200 OK` + el JSON de la entidad. Si la respuesta sale `[]`, **inserta algún registro antes** (con el ADMIN o por SQL) para que se vea que realmente devuelve datos. Guarda como `04-get-examiner-200.png`.

### Errores comunes

| Error | Causa | Solución detallada |
|---|---|---|
| **401** `Authentication required` / token inválido | `{{tokenExaminer}}` vacío (no se guardó el script) o caducado (dura 1 h) | Mira el entorno en Bruno (icono del ojo): ¿`tokenExaminer` tiene valor? Si no, repite el login/registro. Si caducó, haz login de nuevo |
| **403** `Forbidden` (¡no debería!) | Falta el permiso en `role_permissions`, el texto del permiso de la ruta no coincide con el de la BD, o el usuario no es EXAMINER | Ejecuta las dos consultas de depuración (apartado 13). Compara **carácter a carácter** `authorize("...")` con `SELECT name FROM permissions` |
| **404** | URL mal escrita o prefijo distinto | Mira el fichero de rutas y cómo se monta en `app.ts` |
| `[]` vacío | La tabla no tiene datos | `INSERT` por SQL o POST con ADMIN (apartado 9) |
| **500** | Error en servidor | Mira el **terminal** donde corre la app: el stack trace dice el fichero y la línea |
| `SequelizeEagerLoadingError: Role is not associated to User!` | `defineAssociations()` no se ejecuta al arrancar | Revisa `associations.ts` y que se invoca una sola vez antes de atender peticiones |

---

## 8. Apartado 5 (10%) – POST 403

### Qué hay que hacer
Con el mismo usuario, hacer `POST` a la misma entidad y mostrar **403 Forbidden**.

### Plantilla de la petición

| Campo | Valor |
|---|---|
| Método | `POST` |
| URL | `{{baseUrl}}/__entidades__` |
| Auth | **Bearer Token** → `{{tokenExaminer}}` |
| Body (JSON) | Un cuerpo **válido** de la entidad (cópialo de una petición POST que ya exista en la colección Bruno del proyecto, o del modelo) |

```json
{
  "campo1": "valor",
  "campo2": 123
}
```

> Usa **el mismo cuerpo** en el apartado 6, así la comparación 403 vs 201 es evidente.

**Qué ocurre:** `bearerAuth` OK → `authorize("__entidades__:create")` → EXAMINER **no** tiene ese permiso → **403** `Forbidden: insufficient permissions`.

### Requisito en el código
La ruta `POST` debe estar así (como en el README-RBAC, tema 12):

```ts
router.post("/", authorize("__entidades__:create"), __Entidad__Controller.create);
```

### Captura
Petición + **403 Forbidden** a la derecha con el mensaje. `05-post-examiner-403.png`.

### Errores comunes

| Error | Causa | Solución detallada |
|---|---|---|
| Devuelve **201** en vez de 403 | La ruta POST no tiene `authorize(...)` o el usuario aún tiene CUSTOMER/otro rol con permiso de crear | 1) Añade `authorize("__entidades__:create")` a la ruta. 2) Verifica el usuario con la consulta del apartado 6: **solo EXAMINER** |
| Devuelve **401** en vez de 403 | Token ausente/caducado, no problema de permisos | 401 = no te identifico; 403 = te identifico pero no puedes. Refresca el token |
| Devuelve **400** o **500** en vez de 403 | `authorize` está **después** de una validación o del controlador | Orden obligatorio: `bearerAuth` → `authorize` → (validaciones) → controlador |
| `ERR_HTTP_HEADERS_SENT` | Falta `return` tras `res.status(403).json(...)` en `authorize` | Siempre `return` después de responder (ver `authorize.middleware.ts`) |
| El POST se queda "cargando" | Error dentro de `authorize` sin `try/catch` | Usa `try { ... } catch (e) { next(e) }` |
| La ruta crea la entidad sin comprobar nada | Alguien "quitó" los middlewares | El enunciado **prohíbe** quitarlos; restáuralos |
| No existe permiso `__entidades__:create` y no sabes qué poner | El proyecto usa otro nombre | Usa el que ya haya en `permissions`. Lo importante es que EXAMINER **no** lo tenga |

---

## 9. Apartado 6 (10%) – POST con ADMIN

### Qué hay que hacer
El **mismo POST** del apartado 5, con un usuario con permiso (ADMIN), y que ahora **funcione** (201/200).

### Plantilla

**Paso A – Login del admin** (Basic Auth):

| Campo | Valor |
|---|---|
| Método | `POST` |
| URL | `{{baseUrl}}/auth/login` |
| Auth | **Basic Auth** → usuario/contraseña del ADMIN (en el README-RBAC: `tiburcio` / `mysecret`; mira el seeder de `users` de tu proyecto) |
| Script (Post Response) | `bru.setEnvVar("tokenAdmin", res.body.token);` |

**Paso B – El POST** (idéntico al apartado 5, solo cambia el token):

| Campo | Valor |
|---|---|
| Método | `POST` |
| URL | `{{baseUrl}}/__entidades__` |
| Auth | **Bearer Token** → `{{tokenAdmin}}` |
| Body | **El mismo JSON** que en el apartado 5 |

Resultado esperado: **201 Created** (o 200) con la entidad creada.

### Captura
Petición + 201 + objeto creado. `06-post-admin-201.png`.

### Errores comunes

| Error | Causa | Solución detallada |
|---|---|---|
| **401** al hacer login del admin | Contraseña/usuario incorrectos | Mira el seeder de `users` (el hash lo genera `bcrypt.hash("clave", 12)`; la clave en claro está en el código del seeder) |
| **400** / `Validation error` / `notNull Violation` | Faltan campos obligatorios o un tipo es incorrecto | Mira el modelo (`allowNull: false`) y rellena todos. Cópialo de una petición POST de la colección |
| **500** `violates foreign key constraint` | El body referencia un id inexistente (p. ej. `categoryId: 5` que no existe) | Consulta en BD ids existentes (`SELECT id FROM categories;`) |
| **500** `duplicate key value violates unique constraint "..._pkey"` | Secuencia desincronizada por seeders con ids manuales | `SELECT setval(pg_get_serial_sequence('public.__tabla__','id'), (SELECT MAX(id) FROM public.__tabla__) + 1, false);` |
| **403** con ADMIN | ADMIN sin el permiso `create` de la entidad | `SELECT r.name, p.name FROM role_permissions rp JOIN roles r ON r.id=rp.role_id JOIN permissions p ON p.id=rp.permission_id WHERE r.name='ADMIN';` y añade lo que falte |
| Me equivoqué de token (`{{token}}` en vez de `{{tokenAdmin}}`) | Variables mezcladas | Comprueba en la pestaña Auth que usa `tokenAdmin` |

---

## 10. Apartado 7 (10%) – Login

### Qué hay que hacer
Login con `examen@examen.es` / `examen` en Bruno; captura con el **token Bearer** en el resultado.

### Plantilla

| Campo | Valor |
|---|---|
| Método | `POST` |
| URL | `{{baseUrl}}/auth/login` |
| Auth | **Basic Auth** → `examen@examen.es` / `examen` |
| Script (Post Response) | `bru.setEnvVar("tokenExaminer", res.body.token);` |

Esto **actualiza** `tokenExaminer` con un token nuevo (útil además para el apartado 8).

### Captura
`07-login-examen.png`: petición + `200 OK` + JSON con `token`.

### Errores comunes

| Error | Causa | Solución detallada |
|---|---|---|
| **401** `Invalid credentials` | Contraseña distinta a la usada en el registro, o el usuario no existe | Comprueba `SELECT username FROM users;`. Si cambiaste algo, bórralo y vuelve a registrar con `examen` |
| **401** usando Bearer en vez de Basic | Auth equivocada | Login y register = **Basic Auth** |
| **404** | `POST` vs `GET` mal elegido, o ruta distinta (`/auth/signin`) | Mira `auth.routes.ts` |
| No aparece el token | El login devuelve otra estructura (p. ej. `accessToken`) | Mira el JSON de respuesta y ajusta el script: `res.body.<campo>` |
| Token vacío en `{{tokenExaminer}}` | Script mal puesto (en *Pre Request* en vez de *Post Response*) | Muévelo a **Post Response** |

---

## 11. Apartado 8 (20%) – Endpoint por fecha

### Qué hay que hacer
Crear una **nueva consulta** sobre la entidad elegida que devuelva los registros **modificados después de una fecha**, que llega **como parámetro de la ruta**. Se prueba con el usuario EXAMINER (que tiene permiso de lectura) y se captura en Bruno.

Ejemplo de uso: `GET /api/__entidades__/modified-after/2026-11-25`

### Por qué así
- "Modificados después de una fecha" = `updated_at > fecha` (Sequelize actualiza `updatedAt` automáticamente al hacer `update`/`save`).
- Es una **lectura** → se protege con `authorize("__entidades__:read")`, el único permiso de EXAMINER. Si usaras otro permiso, EXAMINER recibiría 403.
- El patrón de capas es el del proyecto: **ruta → controlador → servicio → modelo**.

### 11.1 Servicio (`__entidad__.service.ts`)

```ts
import { Op } from "sequelize";
import { __Entidad__ } from "./__entidad__.model.js";

export class __Entidad__Service {
  // ... métodos que ya existen ...

  /** Registros cuyo updatedAt es posterior a la fecha dada */
  static async getModifiedAfter(date: Date): Promise<__Entidad__[]> {
    return __Entidad__.findAll({
      where: { updatedAt: { [Op.gt]: date } },
      order: [["updatedAt", "ASC"]],
    });
  }
}
```

- `Op.gt` = "mayor que" (`>`). Usa `Op.gte` si quieres incluir la fecha exacta.
- Se usa `updatedAt` (camelCase) porque estamos en el **modelo**; Sequelize lo traduce a `updated_at` gracias a `underscored: true`.

### 11.2 Controlador (`__entidad__.controller.ts`)

```ts
import { Request, Response, NextFunction } from "express";
import { __Entidad__Service } from "./__entidad__.service.js";

export class __Entidad__Controller {
  // ... métodos que ya existen ...

  static async getModifiedAfter(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const date = new Date(String(req.params.date));

      // Una fecha inválida produce un Date con valor NaN
      if (Number.isNaN(date.getTime())) {
        res.status(400).json({ message: "Invalid date. Use ISO format, e.g. 2026-11-25" });
        return;
      }

      const items = await __Entidad__Service.getModifiedAfter(date);
      res.status(200).json(items);
    } catch (error) {
      next(error);
    }
  }
}
```

- **Validar la fecha** evita que Sequelize intente consultar con `Invalid Date` y devuelva un 500 poco claro.
- `try/catch → next(error)` es obligatorio en Express 4 con funciones `async`.
- Si tu controlador usa **funciones sueltas** en vez de clase estática, adapta la firma pero mantén la lógica.

### 11.3 Ruta (`__entidad__.routes.ts`) — ¡el orden importa!

```ts
// Rutas específicas ANTES de las de parámetro (/:id)
router.get(
  "/modified-after/:date",
  authorize("__entidades__:read"),
  __Entidad__Controller.getModifiedAfter
);

router.get("/",    authorize("__entidades__:read"), __Entidad__Controller.getAll);
router.get("/:id", authorize("__entidades__:read"), __Entidad__Controller.getById);  // <- debajo
```

Si `/:id` estuviera **antes**, Express interpretaría `modified-after` como un `id` y la ruta nueva nunca se ejecutaría.

### 11.4 Preparar datos para que la prueba se vea bien

Necesitas registros **antes** y **después** de la fecha para demostrar el filtro. En pgAdmin:

```sql
-- Ver fechas actuales
SELECT id, updated_at FROM __tabla__ ORDER BY id;

-- Poner uno antiguo (el SQL manual NO actualiza updated_at solo: hay que ponerlo tú)
UPDATE __tabla__ SET updated_at = '2026-01-01 10:00:00' WHERE id = 1;
```

Alternativa limpia: modifica un registro con `PUT` como ADMIN: Sequelize actualiza `updatedAt` automáticamente.

### 11.5 Petición en Bruno

| Campo | Valor |
|---|---|
| Método | `GET` |
| URL | `{{baseUrl}}/__entidades__/modified-after/2026-11-01` |
| Auth | **Bearer Token** → `{{tokenExaminer}}` |

Prueba con una fecha que **excluya** al registro antiguo y **incluya** a los recientes. Si quieres reforzar la captura, haz una segunda petición con una fecha futura (devuelve `[]`) y sácala también.

### Captura
`08-modified-after.png`: URL con la fecha visible + `200 OK` + registros filtrados.

### Errores comunes

| Error | Causa | Solución detallada |
|---|---|---|
| Devuelve el registro de `/:id` o un error de `id` inválido | Ruta nueva declarada **después** de `/:id` | Muévela **encima** (11.3) |
| **404 Cannot GET** | Ruta mal escrita o servidor sin reiniciar | Reinicia (`npm run dev` recarga con nodemon/tsx, pero comprueba que se recompiló); revisa la URL |
| **403** con EXAMINER | La ruta usa otro permiso (p. ej. `create`) o texto distinto a `__entidades__:read` | `authorize("__entidades__:read")`, igual que en el seeder |
| **400** "Invalid date" con fechas correctas | Formato raro (`25/11/2026`) | Usa ISO: `2026-11-25` o `2026-11-25T10:00:00Z` (la barra `/` rompería la ruta) |
| Devuelve **todos** los registros | Fecha demasiado antigua o todos creados tras ella | Fija uno a una fecha antigua (11.4) o usa una fecha más reciente |
| Devuelve `[]` siempre | `updated_at` es NULL o la fecha es futura | `SELECT id, updated_at FROM __tabla__;` — si hay NULL, `UPDATE __tabla__ SET updated_at = NOW() WHERE updated_at IS NULL;` |
| `column "updatedAt" does not exist` | Falta `underscored: true` o el modelo tiene `timestamps: false` | Comprueba `define: { underscored: true }` y `timestamps: true` en el modelo |
| TypeScript: `Argument of type 'string \| string[]'...` | Tipos de `req.params` | Ya está resuelto con `String(req.params.date)` |
| TS: `Cannot find name 'Op'` | Falta import | `import { Op } from "sequelize";` |
| Desfase horario (un registro cae a un lado u otro) | Zona horaria: `2026-11-25` se interpreta como 00:00 UTC | En Canarias en noviembre (UTC+0) coincide; si dudas, pon la hora explícita: `2026-11-25T00:00:00Z` |
| Cambié el código y sigue igual | El servidor sigue con el código antiguo | Para y vuelve a arrancar la app |

---

## 12. Capturas

Carpeta: **`backend/docs/screenshots/`**

```bash
mkdir -p backend/docs/screenshots
```

| Apartado | Nombre sugerido | Debe verse |
|---|---|---|
| 1 | `01-tabla-rbac.png` | Tabla RBAC con columna EXAMINER (✅ solo en lectura de la entidad) |
| 2 | `02-seeder-terminal.png` / `02-seeder-bd.png` | Seeder ejecutado sin error y/o `SELECT` con EXAMINER → `__entidades__:read` |
| 3 | `03-registro-examen.png` | Bruno: POST register, 200/201, **token** |
| 4 | `04-get-examiner-200.png` | Bruno: GET, **200**, datos |
| 5 | `05-post-examiner-403.png` | Bruno: POST, **403 Forbidden** |
| 6 | `06-post-admin-201.png` | Bruno: mismo POST, **201/200** |
| 7 | `07-login-examen.png` | Bruno: login, 200, **token** |
| 8 | `08-modified-after.png` | Bruno: GET con fecha en la URL, 200, registros |

**Consejos para que no te quiten puntos:**
- Que se vean **URL, método, usuario/auth y respuesta** (código + cuerpo) en la misma imagen.
- No recortes el código de estado (`200 OK`, `403 Forbidden`...).
- Comprueba que los ficheros están dentro de `backend/docs/screenshots` **antes de salir** (`ls backend/docs/screenshots`).
- Haz un `git add . && git commit -m "examen"` en tu rama por seguridad (aunque no haya que subirlo).

| Error | Causa | Solución |
|---|---|---|
| La carpeta no existe y no deja guardar | No creada | `mkdir -p backend/docs/screenshots` |
| Capturas guardadas en `Imágenes` | Ruta por defecto | Muévelas: `mv ~/Imágenes/*.png backend/docs/screenshots/` |
| No se ve el token porque es larguísimo | La respuesta desborda | Amplía el panel de respuesta de Bruno o usa la vista *Raw/Preview* para que se vea al menos el inicio del token y el campo `token` |

---

## 13. Checklist final y depuración

### Checklist

- [ ] Rama `examen-__nombre__` creada **desde `sprint-2`**.
- [ ] `.env` con la BD `examen` / `postgres` / `examen`.
- [ ] Migraciones y seeders originales ejecutados; app arrancando.
- [ ] README con columna **EXAMINER** (solo lectura de la entidad elegida) + captura 01.
- [ ] Seeder creado, ejecutado y verificado + captura 02.
- [ ] `examen@examen.es` registrado + captura 03.
- [ ] Usuario con **solo** rol EXAMINER (consulta de comprobación).
- [ ] GET → 200 (04) · POST → 403 (05) · POST ADMIN → 201 (06) · Login (07).
- [ ] Endpoint `modified-after/:date` funcionando, **declarado antes de `/:id`**, protegido con `authorize("__entidades__:read")` + captura 08.
- [ ] `bearerAuth` y `authorize` **sin quitar** de ninguna ruta.
- [ ] 8 capturas en `backend/docs/screenshots`.

### Depuración de fuera hacia dentro (cuando nada funciona)

1. **Mira el código HTTP.** 401 → token/autenticación. 403 → permisos. 404 → ruta/URL. 400 → datos o validación. 500 → terminal del servidor.
2. **¿Existe el usuario y qué rol tiene?**
   ```sql
   SELECT u.username, r.name AS rol
   FROM users u
   LEFT JOIN user_roles ur ON ur.user_id = u.id
   LEFT JOIN roles r ON r.id = ur.role_id;
   ```
3. **¿Qué permisos tiene cada rol?**
   ```sql
   SELECT r.name AS rol, p.name AS permiso
   FROM role_permissions rp
   JOIN roles r ON r.id = rp.role_id
   JOIN permissions p ON p.id = rp.permission_id
   ORDER BY r.id, p.id;
   ```
4. **¿El permiso de la ruta coincide carácter a carácter** con el de la tabla `permissions`?
5. **¿El token es del usuario correcto y está vigente?** (1 h de vida). Haz login otra vez.
6. **¿Se llama a `defineAssociations()` al arrancar** y coinciden los alias (`as: "roles"`, `as: "permissions"`)?
7. **Activa el log de SQL** temporalmente (`logging: console.log` en la instancia de Sequelize) para ver qué consulta lanza `authorize`.
8. **Reinicio limpio** (último recurso): Drop (Cascade) de las tablas → `npm run db:migrate` → `npm run db:seed` → ejecutar de nuevo el seeder EXAMINER → reiniciar servidor → nuevo registro/login.

---

## Resumen en una frase

> El examen consiste en **crear un rol de solo lectura** (documentarlo en la tabla RBAC, sembrarlo en la BD con un seeder) y **demostrar con Bruno** que el sistema lo respeta (GET ✅, POST ❌ 403, ADMIN ✅), más un **endpoint nuevo de lectura** protegido con el mismo permiso `__entidades__:read`.



# Chuleta anti-errores · Examen UT2 Sprint 2

Para abrir al lado del examen (en VS Code: `Ctrl+Shift+V` para la vista previa).

> **Regla de oro: no toques nada hasta haber leído el error entero.**

## Índice

1. [Protocolo](#1-protocolo-lo-primero-siempre)
2. [Checklist de arranque](#2-checklist-de-arranque-haz-esto-antes-del-apartado-1)
3. [Errores de arranque y entorno (E1–E8)](#3-errores-de-arranque-y-entorno)
4. [Errores de seeders (S1–S10)](#4-errores-de-seeders)
5. [Errores en pgAdmin / SQL (P1–P4)](#5-errores-en-pgadmin--sql)
6. [Errores en Bruno (B1–B9)](#6-errores-en-bruno)
7. [Errores del apartado 8 (Q1–Q5)](#7-errores-del-apartado-8-consulta-por-fecha)
8. [Git, README y pantallazos](#8-git-readme-y-pantallazos)
9. [Plan B por apartado](#9-plan-b-por-apartado-si-te-atascas-más-de-10-minutos)
10. [Plan nuclear](#10-plan-nuclear-3-minutos-cuando-todo-está-hecho-un-lío)
11. [Checklist final](#11-checklist-final-antes-de-entregar)

---

## 1. Protocolo (lo primero siempre)

1. Respira 10 segundos. No toques nada.
2. Lee el error entero y busca la línea con `ERROR`. El `ROLLBACK` **no** es la causa, es la consecuencia: la causa es el `ERROR` de justo antes o después.
3. Clasifica el error: **datos** (ids, filas, claves duplicadas), **nombres** (tabla o columna mal escrita) o **configuración** (.env, token, puerto).
4. Cambia **una sola cosa** y vuelve a probar. Nunca dos a la vez.
5. A los 10 minutos sin avanzar: plan B ([sección 9](#9-plan-b-por-apartado-si-te-atascas-más-de-10-minutos)) y pasa al siguiente apartado.

| Si falla... | El error real está en... |
|---|---|
| Bruno (500) | la terminal donde corre `npm run dev` |
| Un seeder | la terminal donde lanzaste sequelize-cli (línea `ERROR`) |
| Una consulta SQL | el panel *Messages* de pgAdmin, abajo |

---

## 2. Checklist de arranque (haz esto ANTES del apartado 1)

1. `git checkout sprint-2` y luego `git checkout -b examen-TUNOMBRE`.
2. Pon los **DOS** ficheros de entorno iguales:
   - `backend/.env.develop` → lo lee sequelize-cli (migraciones y seeders).
   - `backend/.env.develop.example` → lo lee la API (`npm run dev`).

   ```env
   NODE_ENV = development
   JWT_SECRET=cualquier_texto_largo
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
3. Cambia `tableName` a minúsculas en los 8 modelos (guía, punto 0.4).
4. Dentro de `backend`:
   ```bash
   npm install
   npm run db:migrate
   npm run db:seed
   npm run dev
   ```
5. Debe salir:
   ```
   Connection to postgres established (examen).
   Server working on http://localhost:3000
   ```
6. **Prueba de humo:** login de ADMIN en Bruno y `GET /api/articles` con su token. Debe dar **200** con lista. Si esto no va, **NO sigas**: arréglalo ahora, porque todo lo demás depende de esto.

---

## 3. Errores de arranque y entorno

### E1 · `JWT_SECRET not configured` (500 al registrar o hacer login)
- **Causa:** falta `JWT_SECRET` en el fichero que lee la API.
- **Arreglo:** abre `backend/.env.develop.example`, añade `JWT_SECRET=texto_largo` y `JWT_EXPIRES_IN=1h`. Para el servidor (`Ctrl+C`) y arráncalo otra vez con `npm run dev` (los .env no se recargan solos).

### E2 · `EADDRINUSE: address already in use :::3000`, o Bruno devuelve una página HTML 404
- **Causa:** otro programa (o tu propio servidor abierto en otra terminal) ocupa el puerto 3000.
- **Arreglo:** cierra las demás terminales que tengan `npm run dev` abierto (`Ctrl+C`). Si sigue, cambia `PORT=3001` en el .env de la API y usa ese puerto en las URLs de Bruno. Deja todo coherente.

### E3 · `password authentication failed for user "postgres"`
- **Causa:** `DB_PASSWORD` mal escrita.
- **Arreglo:** debe ser `examen` en los **dos** ficheros .env. Reinicia el servidor.

### E4 · `database "examen" does not exist`
- **Causa:** `DB_NAME` mal escrito o la BD no está creada.
- **Arreglo:** en pgAdmin mira si existe `examen` dentro de *Databases*. Si no, clic derecho en *Databases* → Create → Database → nombre `examen`. Si existe, revisa el nombre en los dos .env.

### E5 · `ECONNREFUSED 127.0.0.1:5432` o `SequelizeConnectionError`
- **Causa:** Postgres no está arrancado, o el puerto/host del .env es incorrecto.
- **Arreglo:** comprueba que pgAdmin conecta con el servidor. Si no, arranca el servicio de PostgreSQL. Revisa `DB_HOST=localhost` y `DB_PORT=5432`. Si el error sale en los seeders, revisa `.env.develop`; si sale en la API, `.env.develop.example`.

### E6 · `Cannot find module ...` o `Missing script: db:seed`
- **Causa:** estás en la carpeta equivocada o falta `npm install`.
- **Arreglo:** entra en `backend` (`cd backend`) y ejecuta `npm install`. Los scripts `db:*` solo existen dentro de `backend`.

### E7 · `relation "Articles" does not exist` (GET /api/articles da 500)
- **Causa:** `tableName` en mayúsculas en el modelo.
- **Arreglo:** en `article.model.ts` pon `tableName: "articles"` (y el resto de los 8 modelos, ver guía 0.4). Guarda y reinicia el servidor.

### E8 · Cambié algo y sigue igual
- **Causa casi segura:** el servidor no se reinició o cambiaste el .env equivocado.
- **Arreglo:** `Ctrl+C` y `npm run dev`. Comprueba que editas el fichero correcto (API = `.env.develop.example`, seeders = `.env.develop`).

---

## 4. Errores de seeders

### S1 · `duplicate key value violates unique constraint "roles_pkey"` (o `users_pkey`) y la fila NO existe
- **Causa:** los seeders originales metieron ids a mano (1 a 5) y la secuencia de Postgres sigue en 1. Al insertar sin `id`, Postgres intenta el 1 y choca. `pkey` significa que el problema es el **id**, no el nombre.
- **Cómo confirmarlo** (pgAdmin):
  ```sql
  SELECT last_value FROM roles_id_seq;
  SELECT MAX(id) FROM roles;
  ```
  Si `last_value` es menor que `MAX(id)`, es esto. Si no encuentras la secuencia: `SELECT pg_get_serial_sequence('roles','id');`
- **Arreglo A:**
  ```sql
  SELECT setval('roles_id_seq', (SELECT MAX(id) FROM roles));
  ```
  y relanza el seeder.
- **Arreglo B:** pon el id a mano en el seeder, por ejemplo `id: 6` (uno libre: mira antes `SELECT * FROM roles;`).
- Si es en `users_pkey` al registrar en Bruno: mismo arreglo con `users_id_seq`.

### S2 · `duplicate key` porque el seeder YA se ejecutó
- **Causa:** lanzaste dos veces el mismo seeder, o hiciste `db:seed` entero cuando ya estaban los demás.
- **Cómo confirmarlo:** `SELECT * FROM roles;` y mira si EXAMINER ya está.
- **Arreglo:** si ya está bien creado, no hagas nada y sigue. Si quedó a medias, borra solo lo tuyo y relanza **solo** tus seeders con `--seed`:
  ```sql
  DELETE FROM role_permissions WHERE role_id = (SELECT id FROM roles WHERE name = 'EXAMINER');
  DELETE FROM roles WHERE name = 'EXAMINER';
  ```

### S3 · `violates foreign key constraint`
- **Causa:** usas un id que todavía no existe (como el role 78 de la recuperación) o el seeder corre antes que el que crea ese dato. Los seeders se ejecutan por **orden alfabético del nombre**, o sea por fecha.
- **Arreglo:** el seeder que depende de otro debe tener una fecha **posterior** (rol `20261125100000`, permiso `20261125100100`). Si hace falta, renombra el fichero. Comprueba que el id existe:
  ```sql
  SELECT * FROM roles;
  SELECT * FROM permissions WHERE code = 'article:read';
  ```

### S4 · `column "X" of relation "Y" does not exist`
- **Causa:** nombre de columna mal escrito (`roleId` en vez de `role_id`, etc.).
- **Arreglo:** mira las columnas reales y cópialas tal cual:
  ```sql
  SELECT column_name FROM information_schema.columns WHERE table_name = 'role_permissions';
  ```
  Mira también los seeders que ya existen como modelo.

### S5 · `null value in column "X" violates not-null constraint`
- **Causa:** falta un campo obligatorio en el insert.
- **Arreglo:** añade esa columna al objeto (fechas: `new Date()`). Fíjate en qué campos llevan los seeders que ya existen en la misma tabla (por ejemplo `assigned_at` en `user_roles`).

### S6 · `Falta el rol EXAMINER o el permiso article:read`
- **Causa:** el seeder del permiso corrió antes que el del rol, o el rol no se creó, o el código del permiso no existe.
- **Arreglo:**
  ```sql
  SELECT * FROM roles WHERE name = 'EXAMINER';
  SELECT * FROM permissions WHERE code = 'article:read';
  ```
  Si falta el rol, lanza primero el seeder del rol. Si el permiso tiene otro nombre, usa el código exacto que ves en la tabla. Versión rápida: `role_id: 6, permission_id: 53` (solo si lo has comprobado en `seed-permissions`).

### S7 · Dice `migrated` pero no veo nada en pgAdmin
- **Causa:** estás mirando otra base de datos, o `.env.develop` apunta a otra BD.
- **Arreglo:** en pgAdmin lanza `SELECT current_database();` y comprueba que es `examen`. Revisa `DB_NAME` en `.env.develop`. Refresca el árbol de pgAdmin (clic derecho → Refresh).

### S8 · `No seeders found` o no encuentra el fichero
- **Causa:** carpeta equivocada o nombre mal escrito.
- **Arreglo:** lanza el comando desde `backend/database`, con el nombre exacto incluida la extensión:
  ```bash
  npx sequelize-cli db:seed --seed 20261125100000-seed-examiner-role.js
  ```
  Copia el nombre del fichero desde el explorador de VS Code.

### S9 · `SyntaxError` o `Unexpected token` en el seeder
- **Causa:** falta una coma, una llave o un paréntesis.
- **Arreglo:** VS Code subraya en rojo el sitio. Compara con la plantilla de la guía. Los seeders son CommonJS: `module.exports = { async up(...) {...}, async down(...) {...} };`

### S10 · Edité un seeder viejo y ahora todo falla
- **Causa:** al volver a lanzar `db:seed` se ejecutan todos otra vez y chocan con lo ya insertado. Por eso ves `duplicate key` aunque lo tuyo no esté duplicado.
- **Arreglo:** no edites nunca seeders viejos; crea uno nuevo con fecha posterior. Si ya lo hiciste, deja el seeder viejo como estaba y usa el [plan nuclear](#10-plan-nuclear-3-minutos-cuando-todo-está-hecho-un-lío).

---

## 5. Errores en pgAdmin / SQL

### P1 · `current transaction is aborted, commands ignored until end of transaction block`
- **Causa:** una consulta anterior falló y Postgres ignora las siguientes.
- **Arreglo:** ejecuta solo `ROLLBACK;` y lanza tus consultas de una en una.

### P2 · El `UPDATE user_roles` dice `0 rows affected`
- **Causa:** el usuario no existe (no lo registraste) o el email está mal escrito.
- **Arreglo:** `SELECT * FROM users;`. Si no está `examen@examen.es`, regístralo primero en Bruno. Luego repite el UPDATE y comprueba con el SELECT de la guía que sale `EXAMINER`.

### P3 · `more than one row returned by a subquery`
- **Causa:** hay dos roles EXAMINER (seeder lanzado dos veces) o dos usuarios con ese email.
- **Arreglo:** `SELECT * FROM roles;`. Deja solo un EXAMINER borrando el duplicado (primero sus filas de `role_permissions`).

### P4 · Lanzo la consulta y los datos no cambian / no veo lo que espero
- **Causa:** la consulta se ejecutó en otra BD.
- **Arreglo:** clic derecho sobre la BD `examen` → Query Tool (no sobre `postgres`). Comprueba con `SELECT current_database();`.

---

## 6. Errores en Bruno

### B1 · Register da 500
Mira la terminal y busca:
- `USERNAME_ALREADY_EXISTS`: el usuario ya existe. Usa login (apartado 7) o bórralo:
  ```sql
  DELETE FROM user_roles WHERE user_id = (SELECT id FROM users WHERE email = 'examen@examen.es');
  DELETE FROM users WHERE email = 'examen@examen.es';
  ```
- `duplicate key ... users_pkey`: secuencia desincronizada, ver [S1](#s1--duplicate-key-value-violates-unique-constraint-roles_pkey-o-users_pkey-y-la-fila-no-existe) con `users_id_seq`.
- `JWT_SECRET not configured`: ver E1.
- Rol STUDENT no encontrado: faltan los seeders base, ejecuta `npm run db:seed` en una BD limpia (plan nuclear).
- Comprueba también que en **Auth** pusiste *Basic Auth* (`examen@examen.es` / `examen`) y en **Body** (JSON): `{ "name": "Examen" }`.

### B2 · `401 Token Bearer required`
- **Causa:** no pusiste Bearer.
- **Arreglo:** pestaña Auth → Bearer Token → pega solo el token, sin comillas y sin la palabra "Bearer".

### B3 · `401 Invalid or expired token`
- **Causa:** el token caduca en 1 hora, o es de antes de cambiar el `JWT_SECRET`, o lo copiaste cortado.
- **Arreglo:** haz login otra vez y copia el token nuevo entero.

### B4 · GET con EXAMINER da 403
Comprueba en este orden:
1. El usuario sigue como STUDENT: lanza el SELECT de usuarios y roles de la guía y mira que salga `EXAMINER`.
2. Falta la fila de permiso. Debe dar **una fila** con `article:read`:
   ```sql
   SELECT r.name, p.code
   FROM role_permissions rp
   JOIN roles r ON r.id = rp.role_id
   JOIN permissions p ON p.id = rp.permission_id
   WHERE r.name = 'EXAMINER';
   ```
3. El código del permiso no coincide con el de la ruta (`article:read`): `SELECT code FROM permissions WHERE code LIKE 'article%';`
4. Pegaste el token de otro usuario.

> No hace falta reiniciar el servidor: los permisos se leen de la BD en cada petición.

### B5 · POST con EXAMINER devuelve 201 en vez de 403
- **Causa A:** pegaste el token de ADMIN en vez del de EXAMINER (muy común). Haz login con `examen@examen.es` y usa ese token.
- **Causa B:** EXAMINER tiene permisos de más. El SELECT de B4 debe dar **una sola fila**. Si hay más, borra las sobrantes de `role_permissions`.

### B6 · POST con ADMIN da 403, 400 o 500
- **403:** el ADMIN no tiene `article:create`, o el token no es el suyo. Haz login de admin otra vez.
- **500 con `violates foreign key constraint`:** `categoryId` o `createdById` no existen. Haz un `GET /api/articles`, copia esos ids de un artículo real y úsalos.
- **400 o 500 por campos:** copia la forma de un artículo del GET (valores de `type` y `status`, `specifications` como texto).
- Mira siempre la terminal para ver qué campo es.

### B7 · 404 Not Found
- **Causa:** URL mal escrita o router no registrado.
- **Arreglo:** comprueba `http://localhost:3000/api/articles` (con `/api`, en plural, puerto correcto). Si la respuesta es una página HTML, es otro programa en ese puerto (E2).

### B8 · `Could not send request` / `ECONNREFUSED`
- **Causa:** el servidor no está arrancado.
- **Arreglo:** mira la terminal de `npm run dev`. Si se cayó, lee el error que dejó al caerse.

### B9 · GET da 200 pero con `[]`
- **Causa:** no se ejecutaron los seeders de artículos.
- **Arreglo:** `SELECT * FROM articles;`. Si está vacía, plan nuclear o lanza el seeder de artículos con `--seed`.

---

## 7. Errores del apartado 8 (consulta por fecha)

### Q1 · 404 en `/updated-after/...`
- **Causa:** ruta mal escrita o servidor sin reiniciar.
- **Arreglo:** en `article.routes.ts` la línea es esta y va **antes** de `/:id`. Reinicia el servidor.
  ```ts
  router.get("/updated-after/:date", authorize("article:read"), ArticleController.getUpdatedAfter);
  ```

### Q2 · 400 `Invalid date`
- **Causa:** fecha en formato incorrecto.
- **Arreglo:** usa `2026-11-25` o `2026-11-25T10:00:00Z`. **No** uses `25/11/2026` (las barras rompen la ruta) ni `25-11-2026`. Evita el signo `+` en zonas horarias, usa `Z`.

### Q3 · Devuelve `[]`
- **Causa:** ninguna fila tiene `updated_at` posterior a esa fecha.
- **Arreglo:** `SELECT id, name, updated_at FROM articles;` y elige una fecha anterior. Truco: haz el POST del apartado 6 primero y usa una fecha justo antes (ej. `2026-11-26T09:00:00Z`).

### Q4 · Error de TypeScript al arrancar
- `Cannot find name 'Op'`: falta `import { Op } from "sequelize";` arriba del servicio.
- `Cannot find module './article.model'`: en este proyecto los imports llevan extensión: `./article.model.js`.
- Lee la línea exacta que indica la terminal (fichero y número) y ve directamente ahí.

### Q5 · 500 con `column ... does not exist`
- **Causa:** nombre de columna incorrecto en el `where`.
- **Arreglo:** el modelo usa `updatedAt` y la tabla `updated_at`. Mira cómo lo hacen los otros servicios y comprueba la columna real en pgAdmin.

---

## 8. Git, README y pantallazos

- `error: pathspec 'sprint-2' did not match`: haz `git fetch --all` y `git checkout -b sprint-2 origin/sprint-2`; después crea tu rama.
- Cambios sin guardar al cambiar de rama: `git add .` y `git commit -m "wip"` antes.
- Rama: usa tu nombre (`examen-hari`) y comprueba con `git branch` que estás en ella.
- Tabla RBAC del README: la columna Examiner lleva ✅ solo en `Article | read` y ❌ en **todas** las demás filas. Mírala en la vista previa antes de la captura.
- Pantallazos: guárdalos en `backend/docs/screenshots` justo después de cada apartado (`Win+Shift+S`). En los de Bruno deben verse **petición a la izquierda, respuesta a la derecha y el código de estado**; en el 3 y el 7 también el token.
- **No quites** `bearerAuth` ni `authorize(...)` nunca. Sin pantallazo, el apartado no puntúa.
- Haz commit al terminar: `git add .` y `git commit -m "Examen"`.

---

## 9. Plan B por apartado (si te atascas más de 10 minutos)

| Apartado | Plan B |
|---|---|
| 1 · Tabla RBAC | Edita el README a mano, es solo texto. |
| 2 · Seeders | Inserta a mano en pgAdmin (ver abajo). Pierdes esta nota pero sigues con el resto. |
| 3 · Register | Si da 500, lee la terminal (B1). Si el usuario existe, ve al login. |
| 4 · GET | Comprueba los permisos con el SELECT de B4. |
| 5 · POST 403 | Si da 201, revisa el token (B5). |
| 6 · POST admin | Copia un artículo del GET como body (B6). |
| 7 · Login | Basic Auth con `examen@examen.es` / `examen`, sin body. |
| 8 · Fecha | Copia servicio, controlador y ruta de la guía tal cual. |

SQL de emergencia para el apartado 2:

```sql
INSERT INTO roles (id, name, description) VALUES (6, 'EXAMINER', 'Exam role');
INSERT INTO role_permissions (role_id, permission_id) VALUES (6, 53);
```

Si algo bloquea un apartado, **pasa al siguiente y vuelve después**. Los apartados 4 al 8 puntúan igual aunque el 2 lo hayas hecho a mano.

---

## 10. Plan nuclear (3 minutos, cuando todo está hecho un lío)

1. Para el servidor con `Ctrl+C`.
2. En pgAdmin: clic derecho en la BD `examen` → Delete (con *Force* si no deja).
3. Clic derecho en *Databases* → Create → Database → nombre `examen`.
4. En `backend`: `npm run db:migrate` y `npm run db:seed`.
5. `npm run dev`.
6. Vuelve a registrar `examen@examen.es` en Bruno y repite el `UPDATE user_roles`.

Se pierden los datos que hayas creado, pero partes de un estado limpio y conocido. Si no usaste todavía los seeders nuevos, lánzalos con `--seed` después del paso 4.

---

## 11. Checklist final antes de entregar

- [ ] Estoy en mi rama `examen-...` y hay commit hecho.
- [ ] README con columna Examiner (✅ solo en Article read).
- [ ] Los 2 seeders nuevos existen con fecha posterior y funcionan.
- [ ] `bearerAuth` y `authorize(...)` siguen en las rutas.
- [ ] 8 pantallazos en `backend/docs/screenshots` con el estado visible.
- [ ] En cada captura de Bruno se ve petición, respuesta y código.
- [ ] Capturas 3 y 7 con el token a la vista.

