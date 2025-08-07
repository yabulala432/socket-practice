const { Schema, model } = require("mongoose");

const userSchema = new Schema({
  username: { type: String, unique: true },
  email: String,
  password: String,
  sex: { type: String, enum: ["male", "female"] },
  age: { type: Number, min: 0, max: 120 },
});

userSchema.virtual("id").get(function () {
  return this._id.toHexString();
});
userSchema.set("toJSON", {
  virtuals: true,
});

const User = model("User", userSchema);
module.exports = { User };
