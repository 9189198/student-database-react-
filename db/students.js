const express = require('express');
const sqlite = require("sqlite3").verbose();
const router = express.Router();

const table = 'students';
const path = require("path");

// Points to school.db in the same folder as students.js
const database = path.join(__dirname, "school.db"); 

let conn = null;

// CONNECT + AUTO CREATE TABLE
function connect() {
  conn = new sqlite.Database(database, (err) => {
    if (err) {
      console.log("DB Error:", err);
    } else {
      conn.run(`
        CREATE TABLE IF NOT EXISTS students (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          idno TEXT,
          lastname TEXT,
          firstname TEXT,
          course TEXT,
          level TEXT
        )
      `);
    }
  });
}

// CLOSE CONNECTION
function close() {
  if (conn != null) {
    conn.close((err) => {
      if (err) console.log("Error closing database");
    });
  }
}

//
// ✅ GET ALL
//
router.get("/", (req, res) => {
  let sql = "SELECT * FROM students";
  connect();

  conn.all(sql, [], (err, rows) => {
    close();
    if (err) return res.status(500).json(err);
    return res.status(200).json(rows);
  });
});

//
// ✅ GET BY ID
//
router.get("/:id", (req, res) => {
  let id = req.params.id;
  let sql = "SELECT * FROM students WHERE id = ?";

  connect();
  conn.get(sql, [id], (err, row) => {
    close();
    if (err) return res.status(500).json(err);
    return res.status(200).json(row);
  });
});

//
// ✅ DELETE
//
router.delete("/:id", (req, res) => {
  let id = req.params.id;
  let sql = "DELETE FROM students WHERE id = ?";

  connect();
  conn.run(sql, [id], function (err) {
    close();
    if (err) return res.status(500).json(err);
    return res.status(200).json({ message: "Student Deleted" });
  });
});

//
// ✅ INSERT
//
router.post("/", (req, res) => {
  let { idno, lastname, firstname, course, level } = req.body;

  let sql = `
    INSERT INTO students (idno, lastname, firstname, course, level)
    VALUES (?, ?, ?, ?, ?)
  `;

  connect();
  conn.run(sql, [idno, lastname, firstname, course, level], function (err) {
    close();
    if (err) return res.status(500).json(err);
    return res.status(200).json({
      message: "New Student Added",
      id: this.lastID
    });
  });
});

//
//UPDATE
//
router.put("/:id", (req, res) => {
  let id = req.params.id;
  let { idno, lastname, firstname, course, level } = req.body;

  let sql = `
    UPDATE students
    SET idno=?, lastname=?, firstname=?, course=?, level=?
    WHERE id=?
  `;

  connect();
  conn.run(sql, [idno, lastname, firstname, course, level, id], function (err) {
    close();
    if (err) return res.status(500).json(err);
    return res.status(200).json({ message: "Student Updated" });
  });
});

module.exports = router;