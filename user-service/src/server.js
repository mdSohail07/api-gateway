const express = require("express");
const prisma = require("./config/prisma");

const app = express();

app.use(express.json());

// Health Check
app.get("/health", (req, res) => {
  res.status(200).json({
    status: "OK",
    service: "User Service"
  });
});

// Get All Users
app.get("/users", async (req, res) => {
  try {
    const users = await prisma.user.findMany();

    res.json(users);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch users"
    });
  }
});

// Create User
app.post("/users", async (req, res) => {
  try {
    const { name, email } = req.body;

    if (!name || !email) {
      return res.status(400).json({
        message: "Name and email are required"
      });
    }

    const user = await prisma.user.create({
      data: {
        name,
        email
      }
    });

    res.status(201).json(user);

  } catch (error) {
    if (error.code === "P2002") {
      return res.status(409).json({
        message: "Email already exists"
      });
    }

    res.status(500).json({
      message: "Failed to create user"
    });
  }
});


// Update User
app.put("/users/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { name, email } = req.body;

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        message: "Invalid user ID"
      });
    }

    if (!name || !email) {
      return res.status(400).json({
        message: "Name and email are required"
      });
    }

    const user = await prisma.user.update({
      where: { id },
      data: { name, email }
    });

    res.json(user);

  } catch (error) {
    if (error.code === "P2025") {
      return res.status(404).json({
        message: "User not found"
      });
    }

    if (error.code === "P2002") {
      return res.status(409).json({
        message: "Email already exists"
      });
    }

    res.status(500).json({
      message: "Failed to update user"
    });
  }
});

// Delete User
app.delete("/users/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        message: "Invalid user ID"
      });
    }

    await prisma.user.delete({
      where: { id }
    });

    res.json({
      message: "User deleted successfully"
    });

  } catch (error) {
    if (error.code === "P2025") {
      return res.status(404).json({
        message: "User not found"
      });
    }

    res.status(500).json({
      message: "Failed to delete user"
    });
  }
});
// Get User By ID
app.get("/users/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        message: "Invalid user ID"
      });
    }

    const user = await prisma.user.findUnique({
      where: { id }
    });

    if (!user) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    res.json(user);

  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch user"
    });
  }
});

// Start Server
const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(`User service running on port ${PORT}`);
});