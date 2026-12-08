const crypto = require('crypto');
const { readJson, writeJson } = require('../utils/fileHelper');

const FILE = 'users';

// Find a user by email
exports.findByEmail = async (email) => {
  const users = await readJson(FILE);
  return users.find((user) => user.email === email);
};

// Save a new user
exports.create = async (data) => {
  const users = await readJson(FILE);
  const user = { id: crypto.randomUUID(), ...data, createdAt: new Date().toISOString() };
  users.push(user);
  await writeJson(FILE, users);
  return user;
};
