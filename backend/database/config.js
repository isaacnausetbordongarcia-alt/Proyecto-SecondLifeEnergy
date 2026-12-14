const fs = require("node:fs");
const path = require("node:path");
const dotenv = require("dotenv");

const ENV_FILES = {
    development: ".env.develop",
    test: ".env.testing",
};

function loadVariables(environment) {
    if (environment === "production") {
        return process.env;
    }

    const envPath = path.resolve(__dirname, "..", ENV_FILES[environment]);

    // Use the file if it exists; otherwise fall back to process.env
    if (fs.existsSync(envPath)) {
        return dotenv.parse(fs.readFileSync(envPath));
    }
    return process.env;
}

function getConfig(environment) {
    const variables = loadVariables(environment);

    return {
        username: variables.DB_USER,
        password: variables.DB_PASSWORD ?? "1234",
        database: variables.DB_NAME,
        host: variables.DB_HOST,
        port: Number(variables.DB_PORT ?? 5432),
        dialect: variables.DB_DIALECT ?? "postgres",
        logging: false,
        migrationStorage: "sequelize",
        seederStorage: "sequelize",
    };
}

module.exports = {
    development: getConfig("development"),
    test: getConfig("test"),
    production: getConfig("production"),
};