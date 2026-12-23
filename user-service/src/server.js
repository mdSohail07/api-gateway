
const express = require("express");
const app = express();

app.use(express.json());

// In-memory Users
const users = [
  {
    id: 1,
    name: "sohail"
  },
  {
    id: 2,
    name: "rahul"
  }
];

// Health Check
app.get("/health", (req, res) => {
  res.status(200).json({
    status: "OK",
    service: "User Service"
  });
});

// Get All Users
app.get("/users", (req, res) => {
  res.json(users);
});

// Get User By ID
app.get("/users/:id", (req, res) => {
  const user = users.find(
    (u) => u.id === Number(req.params.id)
  );

  if (!user) {
    return res.status(404).json({
      message: "User not found"
    });
  }

  res.json(user);
});

// Start Server
const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(`User service running on port ${PORT}`);
});
