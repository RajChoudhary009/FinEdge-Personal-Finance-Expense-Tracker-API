const userService = require('../services/userService');

// POST /users - register a new user
exports.registerUser = async (req, res, next) => {
  try {
    const user = await userService.createUser(req.body);
    res.status(201).json({ user });
  } catch (error) {
    next(error);
  }
};
