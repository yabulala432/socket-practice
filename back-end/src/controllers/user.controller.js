const { createUserValidator } = require("../validators/user.validator");
const { User } = require("../models/user.model");

async function createUser(req, res) {
  try {
    const { username, email, password, sex, age } = req.body;
    const validation = createUserValidator.safeParse({
      username,
      email,
      password,
      sex,
      age,
    });

    if (!validation.success) {
      return res
        .status(400)
        .json({ message: "Invalid request", errors: validation.error.errors });
    }
    const user = new User({ username, email, password, sex, age });
    await user.save();
    res.status(201).json(user);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error creating user" });
  }
}
async function getUsers(req, res) {
  try {
    const users = await User.find();
    res.json(users);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error fetching users" });
  }
}

module.exports = { createUser, getUsers };
