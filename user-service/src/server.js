const express = require("express");
const app = express();
app.use(express.json())

const users = [
    {
        id:1, name:"sohail"
    },
    {
        id:2, name:"rahul"
    }
];

app.get("/users", (req, res) => {
    res.json(users)
});

app.get("/users/:id", (req , res)  => {
   const user  = users.find(
    (u) => u.id === Number(req.params.id)
   );

   if(!user) {
    return res.status(404).json({
        message:"user not found"
    })
   }
   res.json(user)
})

app.listen(3001, () =>{
    console.log("User service running on port 3001")
});
