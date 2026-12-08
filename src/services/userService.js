const crypto = require('crypto');
const { promisify } = require('util');
const userModel = require('../models/userModel');
const { ValidationError, ConflictError } = require('../utils/errors');

const scrypt = promisify(crypto.scrypt);

// Make the password safe before saving it
const hashPassword = async (password) => {
  const salt = crypto.randomBytes(16).toString('hex');
  const key = await scrypt(password, salt, 64);
  return `${salt}:${key.toString('hex')}`;
};

// Register a new user
exports.createUser = async (data) => {
  const { name, email, password } = data || {};

  // check the input
  const errors = [];
  if (typeof name !== 'string' || name.trim() === '') errors.push('name is required');
  if (typeof email !== 'string' || !/^\S+@\S+\.\S+$/.test(email)) errors.push('a valid email is required');
  if (typeof password !== 'string' || password.length < 8) errors.push('password must be at least 8 characters');
  if (errors.length > 0) throw new ValidationError('Invalid user data', errors);

  // check if the email is already used
  const cleanEmail = email.trim().toLowerCase();
  const oldUser = await userModel.findByEmail(cleanEmail);
  if (oldUser) throw new ConflictError('User already exists');

  // save the user
  const user = await userModel.create({
    name: name.trim(),
    email: cleanEmail,
    password: await hashPassword(password),
  });

  // do not send the password back
  return { id: user.id, name: user.name, email: user.email };
};
