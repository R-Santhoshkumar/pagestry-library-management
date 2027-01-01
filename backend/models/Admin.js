const { Sequelize } = require("sequelize");
const sequelize = require("../models/index");

const Admin_Info = sequelize.define("admin_details", {
  id: {
    type: Sequelize.INTEGER,
    autoIncrement: true,
    allowNull: false,
    primaryKey: true,
  },
  username: {
    type: Sequelize.STRING,
    allowNull: false,
    unique: true,
  },
  password: {
    type: Sequelize.STRING,
    allowNull: false,
  },
  name: {
    type: Sequelize.STRING,
    allowNull: false,
  },
  email: {
    type: Sequelize.STRING,
    allowNull: false,
    unique: true,
  },
  role: {
    type: Sequelize.STRING,
    allowNull: false,
  },
  role_key: {
    type: Sequelize.ENUM("admin", "librarian", "member"),
    allowNull: false,
    defaultValue: "member",
  },
  access_mode: {
    type: Sequelize.ENUM("read_write", "read_only"),
    allowNull: false,
    defaultValue: "read_only",
  },
  image: {
    type: Sequelize.BLOB("medium"),
    allowNull: true,
  },
});

module.exports = Admin_Info;
