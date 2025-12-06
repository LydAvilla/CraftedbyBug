const fs = require("fs");
const path = require("path");
const filePath = path.join(__dirname, "loyalty.json");

function loadUsers() {
  if (!fs.existsSync(filePath)) return {};
  return JSON.parse(fs.readFileSync(filePath, "utf-8"));
}

function saveUsers(users) {
  fs.writeFileSync(filePath, JSON.stringify(users, null, 2));
}

module.exports = { loadUsers, saveUsers };