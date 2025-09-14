require('dotenv').config();
const express = require('express');
const cors = require('cors');
const app = express();

const iposRouter = require('./routes/ipos');
const adminRouter = require('./routes/admin');

app.use(cors());
app.use(express.json());

app.use('/api/ipos', iposRouter);
app.use('/api/admin', adminRouter);

// health
app.get('/', (req, res) => res.send({ status: 'OK', msg: 'IPO Backend running' }));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server listening on port ${PORT}`));
