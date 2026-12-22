const { z } = require("zod");

const updateProductSchema = z.object({
  name: z.string().min(2).optional(),
  price: z.number().positive().optional()
}).refine(
  (data) => Object.keys(data).length > 0,
  {
    message: "At least one field is required"
  }
);

function validateProductUpdate(req, res, next) {
  const result = updateProductSchema.safeParse(req.body);

  if (!result.success) {
    const error = new Error("Product validation failed");

    error.statusCode = 400;
    error.details = result.error.issues;

    return next(error);
  }

  req.body = result.data;

  next();
}

module.exports = validateProductUpdate;