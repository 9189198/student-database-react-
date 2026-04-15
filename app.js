const express = require('express');
const cors = require('cors'); // <-- require at top
const students = require("./db/students");

const app = express();

// Middleware
app.use(cors()); // <-- must come before routes
app.use(express.urlencoded({ extended: false }));
app.use(express.json());

// Routes
app.use("/students", students);

app.get("/", (req, res) => {
    return res.json({ 'message': 'hello world' });
});

// Start server
const port = process.env.PORT || 5000;
app.listen(port, () => {
    require('dns').lookup(require('os').hostname(), (err, addr, fam) => {
        console.log(`listening at http://${addr}:${port}`);
    });
});