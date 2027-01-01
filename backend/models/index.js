const { Sequelize } = require("sequelize");
require("dotenv").config();

const isProd = process.env.NODE_ENV === "production";

const dbName = process.env.MYSQL_DATABASE || (isProd ? "" : "shelfcraft_db");
const dbUser = process.env.MYSQL_USER || (isProd ? "" : "shelfcraft");
const dbPassword = process.env.MYSQL_PASSWORD || (isProd ? "" : "shelfcraft_pw");

if (isProd && (!dbName || !dbUser || !dbPassword)) {
  throw new Error(
    "MYSQL_DATABASE, MYSQL_USER, and MYSQL_PASSWORD environment variables are required in production."
  );
}

const sequelize = new Sequelize(dbName, dbUser, dbPassword, {
  host: process.env.MYSQL_HOST || "127.0.0.1",
  port: Number(process.env.MYSQL_PORT || 3307),
  dialect: "mysql",
  logging: false,
});

module.exports = sequelize;
