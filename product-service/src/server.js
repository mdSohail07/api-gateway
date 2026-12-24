
const express = require("express");
const prisma = require("./config/prisma");

const app = express();

app.use(express.json());

// Health Check
app.get("/health", (req, res) => {
  res.status(200).json({
    status: "OK",
    service: "Product Service"
  });
});

// GET ALL PRODUCTS
app.get("/products", async (req, res) => {
  try {
    const products = await prisma.product.findMany();
    res.json(products);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch products"
    });
  }
});

// GET SINGLE PRODUCT
app.get("/products/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        message: "Invalid product ID"
      });
    }

    const product = await prisma.product.findUnique({
      where: { id }
    });

    if (!product) {
      return res.status(404).json({
        message: "Product not found"
      });
    }

    res.json(product);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch product"
    });
  }
});

// CREATE PRODUCT
app.post("/products", async (req, res) => {
  try {
    const { name, price } = req.body;

    if (!name || typeof price !== "number" || price < 0) {
      return res.status(400).json({
        message: "Valid name and price are required"
      });
    }

    const product = await prisma.product.create({
      data: { name, price }
    });

    res.status(201).json(product);
  } catch (error) {
    res.status(500).json({
      message: "Failed to create product"
    });
  }
});

// UPDATE PRODUCT
app.put("/products/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { name, price } = req.body;

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        message: "Invalid product ID"
      });
    }

    if (
      (name !== undefined && (typeof name !== "string" || !name.trim())) ||
      (price !== undefined && (typeof price !== "number" || price < 0)) ||
      (name === undefined && price === undefined)
    ) {
      return res.status(400).json({
        message: "Provide a valid name or price"
      });
    }

    const product = await prisma.product.update({
      where: { id },
      data: { name, price }
    });

    res.json({
      message: "Product updated successfully",
      product
    });
  } catch (error) {
    if (error.code === "P2025") {
      return res.status(404).json({
        message: "Product not found"
      });
    }

    res.status(500).json({
      message: "Failed to update product"
    });
  }
});

// DELETE PRODUCT
app.delete("/products/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        message: "Invalid product ID"
      });
    }

    await prisma.product.delete({
      where: { id }
    });

    res.json({
      message: "Product deleted successfully"
    });
  } catch (error) {
    if (error.code === "P2025") {
      return res.status(404).json({
        message: "Product not found"
      });
    }

    res.status(500).json({
      message: "Failed to delete product"
    });
  }
});

// Start Server
const PORT = process.env.PORT || 3002;

app.listen(PORT, () => {
  console.log(`Product Service running on port ${PORT}`);
});
