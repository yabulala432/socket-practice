const z = require("zod");

const userSchema = z.object({
  username: z.string(),
  email: z.email(),
  password: z.string().min(8),
  sex: z.enum(["male", "female"]),
  age: z.number().int().min(0).max(120),
});

const createUserValidator = userSchema;
module.exports = { createUserValidator };
