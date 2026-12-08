// Small helper to read and write JSON files with fs/promises
const fs = require('fs/promises');
const path = require('path');

const getFilePath = (name) => {
  const folder = process.env.DATA_DIR || path.join(__dirname, '..', 'data');
  return path.join(folder, `${name}.json`);
};

// Read a JSON file. If the file does not exist, return an empty list.
const readJson = async (name) => {
  try {
    const text = await fs.readFile(getFilePath(name), 'utf8');
    return text.trim() ? JSON.parse(text) : [];
  } catch (error) {
    if (error.code === 'ENOENT') return [];
    throw error;
  }
};

// Save a list in a JSON file
const writeJson = async (name, data) => {
  const file = getFilePath(name);
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, JSON.stringify(data, null, 2));
};

module.exports = { readJson, writeJson };
