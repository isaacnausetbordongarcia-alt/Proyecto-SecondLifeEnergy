"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    await queryInterface.bulkInsert("permissions", [
      { id: 1, code: "user:read", description: "Leer usuarios" },
      { id: 2, code: "user:create", description: "Crear usuarios" },
      { id: 3, code: "user:update", description: "Actualizar usuarios" },
      { id: 4, code: "user:delete", description: "Eliminar usuarios" },

      { id: 5, code: "role:read", description: "Leer roles" },
      { id: 6, code: "role:create", description: "Crear roles" },
      { id: 7, code: "role:update", description: "Actualizar roles" },
      { id: 8, code: "role:delete", description: "Eliminar roles" },

      { id: 9, code: "permission:read", description: "Leer permisos" },
      { id: 10, code: "permission:create", description: "Crear permisos" },
      { id: 11, code: "permission:update", description: "Actualizar permisos" },
      { id: 12, code: "permission:delete", description: "Eliminar permisos" },


      { id: 13, code: "request:read", description: "Leer solicitudes" },
      { id: 14, code: "request:create", description: "Crear solicitudes" },
      { id: 15, code: "request:update", description: "Actualizar solicitudes" },
      { id: 16, code: "request:delete", description: "Eliminar solicitudes" },

      { id: 17, code: "tag:read", description: "Leer etiquetas" },
      { id: 18, code: "tag:create", description: "Crear etiquetas" },
      { id: 19, code: "tag:update", description: "Actualizar etiquetas" },
      { id: 20, code: "tag:delete", description: "Eliminar etiquetas" },

      { id: 21, code: "simulation:read", description: "Leer simulaciones" },
      { id: 22, code: "simulation:create", description: "Crear simulaciones" },
      { id: 23, code: "simulation:update", description: "Actualizar simulaciones" },
      { id: 24, code: "simulation:delete", description: "Eliminar simulaciones" },

      { id: 25, code: "forum-category:read", description: "Leer categorías del foro" },
      { id: 26, code: "forum-category:create", description: "Crear categorías del foro" },
      { id: 27, code: "forum-category:update", description: "Actualizar categorías del foro" },
      { id: 28, code: "forum-category:delete", description: "Eliminar categorías del foro" },

      { id: 29, code: "user-role:read", description: "Leer asignaciones de roles a usuarios" },
      { id: 30, code: "user-role:create", description: "Crear asignaciones de roles a usuarios" },
      { id: 31, code: "user-role:update", description: "Actualizar asignaciones de roles a usuarios" },
      { id: 32, code: "user-role:delete", description: "Eliminar asignaciones de roles a usuarios" },

      { id: 33, code: "role-permission:read", description: "Leer permisos de roles" },
      { id: 34, code: "role-permission:create", description: "Crear permisos de roles" },
      { id: 35, code: "role-permission:update", description: "Actualizar permisos de roles" },
      { id: 36, code: "role-permission:delete", description: "Eliminar permisos de roles" },

      { id: 37, code: "kit-component:read", description: "Leer componentes del kit" },
      { id: 38, code: "kit-component:create", description: "Crear componentes del kit" },
      { id: 39, code: "kit-component:update", description: "Actualizar componentes del kit" },
      { id: 40, code: "kit-component:delete", description: "Eliminar componentes del kit" },

      { id: 41, code: "article-image:read", description: "Leer imágenes de artículos" },
      { id: 42, code: "article-image:create", description: "Crear imágenes de artículos" },
      { id: 43, code: "article-image:update", description: "Actualizar imágenes de artículos" },
      { id: 44, code: "article-image:delete", description: "Eliminar imágenes de artículos" },

      { id: 45, code: "invitation:read", description: "Leer invitaciones" },
      { id: 46, code: "invitation:create", description: "Crear invitaciones" },
      { id: 47, code: "invitation:update", description: "Actualizar invitaciones" },
      { id: 48, code: "invitation:delete", description: "Eliminar invitaciones" },

      { id: 49, code: "stock-movement:read", description: "Leer movimientos de stock" },
      { id: 50, code: "stock-movement:create", description: "Crear movimientos de stock" },
      { id: 51, code: "stock-movement:update", description: "Actualizar movimientos de stock" },
      { id: 52, code: "stock-movement:delete", description: "Eliminar movimientos de stock" },


      //article permissions
{id: 53, code: "article:read", description: "Leer artículos"},
{id: 54, code: "article:create", description: "Crear artículos"},
{id: 55, code: "article:update", description: "Actualizar artículos"},
{id: 56, code: "article:delete", description: "Eliminar artículos"},
      //request-item permissions
{id: 57, code: "request-item:read", description: "Leer ítems de solicitud"},
{id: 58, code: "request-item:create", description: "Crear ítems de solicitud"},
{id: 59, code: "request-item:update", description: "Actualizar ítems de solicitud"},
{id: 60, code: "request-item:delete", description: "Eliminar ítems de solicitud"},
      //resource-tag permissions
{id: 61, code: "resource-tag:read", description: "Leer etiquetas de recursos"},
{id: 62, code: "resource-tag:create", description: "Asignar etiquetas a recursos"},
{id: 63, code: "resource-tag:update", description: "Actualizar etiquetas de recursos"},
{id: 64, code: "resource-tag:delete", description: "Quitar etiquetas de recursos"},
      //article-resource permissions
{id: 65, code: "article-resource:read", description: "Leer recursos de artículos"},
{id: 66, code: "article-resource:create", description: "Asignar recursos a artículos"},
{id: 67, code: "article-resource:update", description: "Actualizar recursos de artículos"},
{id: 68, code: "article-resource:delete", description: "Quitar recursos de artículos"},
      //audit-log permissions
{id: 69, code: "audit-log:read", description: "Leer registros de auditoría"},
{id: 70, code: "audit-log:create", description: "Crear registros de auditoría"},
{id: 71, code: "audit-log:update", description: "Actualizar registros de auditoría"},
{id: 72, code: "audit-log:delete", description: "Eliminar registros de auditoría"},
      //simulation-article permissions
{id: 73, code: "simulation-article:read", description: "Leer artículos de simulaciones"},
{id: 74, code: "simulation-article:create", description: "Asignar artículos a simulaciones"},
{id: 75, code: "simulation-article:update", description: "Actualizar artículos de simulaciones"},
{id: 76, code: "simulation-article:delete", description: "Quitar artículos de simulaciones"},
      //resource permissions
{id: 77, code: "resource:read", description: "Leer recursos"},
{id: 78, code: "resource:create", description: "Crear recursos"},
{id: 79, code: "resource:update", description: "Actualizar recursos"},
{id: 80, code: "resource:delete", description: "Eliminar recursos"},

// Question
{id: 81, code: "question:read", description: "Leer preguntas"},
{id: 82, code: "question:create", description: "Crear preguntas"},
{id: 83, code: "question:update", description: "Actualizar preguntas"},
{id: 84, code: "question:delete", description: "Eliminar preguntas"},

// Answer
{id: 85, code: "answer:read", description: "Leer respuestas"},
{id: 86, code: "answer:create", description: "Crear respuestas"},
{id: 87, code: "answer:update", description: "Actualizar respuestas"},
{id: 88, code: "answer:delete", description: "Eliminar respuestas"},

// SimulationResource
{id: 89, code: "simulation-resource:read", description: "Leer recursos de simulación"},
{id: 90, code: "simulation-resource:create", description: "Crear recursos de simulación"},
{id: 91, code: "simulation-resource:update", description: "Actualizar recursos de simulación"},
{id: 92, code: "simulation-resource:delete", description: "Eliminar recursos de simulación"},

// ArticleCategory
{id: 93, code: "article-category:read", description: "Leer categorías de artículos"},
{id: 94, code: "article-category:create", description: "Crear categorías de artículos"},
{id: 95, code: "article-category:update", description: "Actualizar categorías de artículos"},
{id: 96, code: "article-category:delete", description: "Eliminar categorías de artículos"},

// ArticleReview
{id: 97, code: "article-review:read", description: "Leer reseñas de artículos"},
{id: 98, code: "article-review:create", description: "Crear reseñas de artículos"},
{id: 99, code: "article-review:update", description: "Actualizar reseñas de artículos"},
{id: 100, code: "article-review:delete", description: "Eliminar reseñas de artículos"},

// Moderation
{id: 101, code: "moderation:read", description: "Leer moderaciones"},
{id: 102, code: "moderation:create", description: "Crear moderaciones"},
{id: 103, code: "moderation:update", description: "Actualizar moderaciones"},
{id: 104, code: "moderation:delete", description: "Eliminar moderaciones"}





    ]);

    // Reset the PostgreSQL auto-increment sequence
    if (queryInterface.sequelize.getDialect() === "postgres") {
      await queryInterface.sequelize.query(`
        SELECT setval(
          pg_get_serial_sequence('public.permissions', 'id'),
          COALESCE((SELECT MAX(id) FROM public.permissions), 0) + 1,
          false
        );
      `);
    }
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete("permissions", null, {});
  },
};