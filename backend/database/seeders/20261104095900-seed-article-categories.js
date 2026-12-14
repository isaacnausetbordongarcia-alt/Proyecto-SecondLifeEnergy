'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    // Ids 1-5 are used by the articles seeder
    await queryInterface.bulkInsert("article_categories", [
      { id: 1, name: "Baterías", description: "Baterías y celdas de segunda vida", parent_category_id: null },
      { id: 2, name: "Inversores y control", description: "Inversores, reguladores y BMS", parent_category_id: null },
      { id: 3, name: "Paneles solares", description: "Paneles fotovoltaicos", parent_category_id: null },
      { id: 4, name: "Cableado y accesorios", description: "Cables, estructuras y medidores", parent_category_id: null },
      { id: 5, name: "Kits didácticos", description: "Kits completos para prácticas y demostraciones", parent_category_id: null },
      { id: 6, name: "Baterías de litio reutilizadas", description: "Packs de litio procedentes de vehículos eléctricos", parent_category_id: 1 },
    ]);

    // Reset the PostgreSQL auto-increment sequence
    if (queryInterface.sequelize.getDialect() === "postgres") {
      await queryInterface.sequelize.query(`
        SELECT setval(
          pg_get_serial_sequence('public.article_categories', 'id'),
          COALESCE((SELECT MAX(id) FROM public.article_categories), 0) + 1,
          false
        );
      `);
    }
  },

  async down(queryInterface) {
    // Subcategory first, then the top-level ones (self-referencing FK)
    await queryInterface.bulkDelete("article_categories", { id: [6] });
    await queryInterface.bulkDelete("article_categories", { id: [1, 2, 3, 4, 5] });
  },
};
