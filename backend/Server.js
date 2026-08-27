require("dotenv").config();
const express = require("express");
const app = express();
const connectDB = require("./utils/db")
connectDB()
const PORT = process.env.PORT;
app.use(express.json());

const signupRoutes = require("./routes/signupRoutes");

app.use("/", signupRoutes);


app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});