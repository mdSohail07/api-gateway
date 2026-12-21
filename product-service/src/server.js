
const express = require("express");

const app = express();

app.use(express.json());

let products = [
  { id: 1, name: "Laptop", price: 20000 },
  { id: 2, name: "Mobile", price: 10000 },
  { id: 3, name: "Keyboard", price: 500 }
];

// GET ALL PRODUCTS
app.get("/products", (req, res) => {
  console.log("Product Service Called!");
  res.json(products);
});

// GET SINGLE PRODUCT
app.get("/products/:id", (req, res) => {
  const product = products.find(
    (p) => p.id === Number(req.params.id)
  );

  if (!product) {
    return res.status(404).json({
      message: "Product not found"
    });
  }

  res.json(product);
});

// UPDATE PRODUCT
app.put("/products/:id", (req, res) => {
  const product = products.find(
    (p) => p.id === Number(req.params.id)
  );

  if (!product) {
    return res.status(404).json({
      message: "Product not found"
    });
  }

  product.name = req.body.name ?? product.name;
  product.price = req.body.price ?? product.price;

  res.json({
    message: "Product updated successfully",
    product
  });
});

// DELETE PRODUCT
app.delete("/products/:id", (req, res) => {
  const productIndex = products.findIndex(
    (p) => p.id === Number(req.params.id)
  );

  if (productIndex === -1) {
    return res.status(404).json({
      message: "Product not found"
    });
  }

  products.splice(productIndex, 1);

  res.json({
    message: "Product deleted successfully"
  });
});

app.listen(3002, () => {
  console.log("Product Service running on port 3002");
});
