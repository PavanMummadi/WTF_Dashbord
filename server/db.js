const fs = require("fs");
const path = require("path");

const DB_PATH = path.join(__dirname, "data.json");

function load() {
  if (!fs.existsSync(DB_PATH)) {
    const seed = { users: [], uploads: [], transactions: [], nextUserId: 1, nextTransactionId: 1, nextUploadId: 1 };
    save(seed);
    return seed;
  }
  const data = JSON.parse(fs.readFileSync(DB_PATH, "utf-8"));
  if (!data.users) data.users = [];
  if (!data.nextUserId) data.nextUserId = 1;
  return data;
}

function save(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
}

module.exports = { load, save };
