const z = require("zod");

const messageSchema = z.object({
  sender: z.string(),
  receiver: z.string(),
  text: z.string(),
});

const createMessageValidator = messageSchema;
module.exports = { createMessageValidator };
