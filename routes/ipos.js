const express = require('express');
const router = express.Router();
const pool = require('../db');
const auth = require('../middleware/auth');

// Get all ipos
// GET /api/ipos?page=1&limit=8&search=xyz
router.get("/", async (req, res) => {
  try {
    let { page = 1, limit = 10, search = "" } = req.query;
    page = parseInt(page, 10);
    limit = parseInt(limit, 10);
    const offset = (page - 1) * limit;

    // Base query
    let whereClause = "";
    let params = [];

    if (search) {
      whereClause = "WHERE company_name LIKE ? OR slug LIKE ?";
      params.push(`%${search}%`, `%${search}%`);
    }

    // Count total
    const [countRows] = await pool.query(
      `SELECT COUNT(*) as total FROM ipos ${whereClause}`,
      params
    );
    const total = countRows[0].total;
    const totalPages = Math.ceil(total / limit);

    // Fetch paginated rows
    const [rows] = await pool.query(
      `SELECT * FROM ipos ${whereClause} ORDER BY created_at DESC LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );

    res.json({
      pages: rows, // frontend mā setAllPages(pages)
      totalPages,
      currentPage: page,
      totalRecords: total,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});


// Get by id or slug
router.get('/:id', async (req, res) => {
  try {
    const id = req.params.id;
    let q = 'SELECT * FROM ipos WHERE id = ?';
    let params = [id];

    // if not a number, try slug
    if (isNaN(Number(id))) {
      q = 'SELECT * FROM ipos WHERE slug = ?';
      params = [id];
    }

    const [rows] = await pool.query(q, params);
    if (!rows || rows.length === 0) return res.status(404).json({ message: 'Not found' });

    const row = rows[0];
    row.blocks = row.blocks ? JSON.parse(row.blocks) : null; // 👈 JSON parse

    res.json(row);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});


// Create IPO (admin)
router.post('/', auth, async (req, res) => {
  try {
    const {
      slug,
      company_name,
      blocks, // 👈 new field
      price_min,
      price_max,
      lot_size,
      exchange,
      description,
      open_date,
      close_date,
      status
    } = req.body;

    const [result] = await pool.query(
      `INSERT INTO ipos 
      (slug, company_name, blocks, price_min, price_max, lot_size, exchange, description, open_date, close_date, status) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        slug,
        company_name,
        JSON.stringify(blocks), // 👈 must stringify JSON before insert
        price_min,
        price_max,
        lot_size,
        exchange,
        description,
        open_date,
        close_date,
        status || 'upcoming'
      ]
    );

    res.json({ insertId: result.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});


// Update IPO (admin)
router.put('/:id', auth, async (req, res) => {
  try {
    const id = req.params.id;
    const fields = req.body;
    const keys = Object.keys(fields);

    if (keys.length === 0) {
      return res.status(400).json({ message: 'No fields to update' });
    }

    // ✅ Ensure blocks is stringified if present
    keys.forEach(k => {
      if (k === 'blocks' && typeof fields[k] === 'object') {
        fields[k] = JSON.stringify(fields[k]);
      }
    });

    const values = keys.map(k => fields[k]);
    const setSql = keys.map(k => `${k} = ?`).join(', ');
    const sql = `UPDATE ipos SET ${setSql} WHERE id = ?`;

    values.push(id);
    const [result] = await pool.query(sql, values);

    res.json({ affectedRows: result.affectedRows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});


// Delete IPO (admin)
router.delete('/:id', auth, async (req, res) => {
  try {
    const id = req.params.id;
    const [result] = await pool.query('DELETE FROM ipos WHERE id = ?', [id]);
    res.json({ affectedRows: result.affectedRows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
