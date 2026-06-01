require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const multer = require('multer');
const fs = require('fs');
const ExcelJS = require('exceljs');
const app = express();
const PORT = process.env.PORT || 3000;

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('Connected to MongoDB Atlas'))
  .catch(err => { console.error('MongoDB error:', err.message); process.exit(1); });

const feedbackSchema = new mongoose.Schema({
  name:      { type: String, required: true },
  email:     { type: String, required: true },
  message:   { type: String, required: true },
  filename:  { type: String, default: null },
  timestamp: { type: Date, default: Date.now }
});
const Feedback = mongoose.model('Feedback', feedbackSchema);

if (!fs.existsSync('uploads')) fs.mkdirSync('uploads');

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname)
});
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = ['image/jpeg','image/png','application/pdf','image/gif'];
    allowed.includes(file.mimetype) ? cb(null, true) : cb(new Error('Invalid file type'));
  }
});

app.use(express.urlencoded({ extended: false }));
app.use(express.json());
app.use(express.static(path.join(__dirname)));
app.use('/uploads', express.static('uploads'));

// POST /feedback
app.post('/feedback', upload.single('attachment'), async (req, res) => {
  const { name, email, message } = req.body;
  if (!name || !email || !message) return res.status(400).json({ message: 'All fields required' });
  try {
    const entry = await Feedback.create({
      name, email, message,
      filename: req.file ? req.file.filename : null
    });
    console.log('Saved:', entry.email);
    res.status(201).json({ status: 201, message: 'Thank you!', data: entry });
  } catch (err) {
    res.status(500).json({ message: 'Failed to save.' });
  }
});

// GET /feedback — all submissions
app.get('/feedback', async (_, res) => {
  const all = await Feedback.find().sort({ timestamp: -1 });
  res.json({ status: 200, count: all.length, data: all });
});

// GET /feedback/export/csv — download CSV
app.get('/feedback/export/csv', async (_, res) => {
  try {
    const all = await Feedback.find().sort({ timestamp: -1 });
    const header = 'ID,Name,Email,Message,Filename,Timestamp\n';
    const rows = all.map(f =>
      `"${f._id}","${f.name}","${f.email}","${f.message.replace(/"/g,'""')}","${f.filename || ''}","${f.timestamp.toISOString()}"`
    ).join('\n');
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=feedback.csv');
    res.send(header + rows);
  } catch (err) {
    res.status(500).json({ message: 'Export failed.' });
  }
});

// GET /feedback/export/excel — download Excel
app.get('/feedback/export/excel', async (_, res) => {
  try {
    const all = await Feedback.find().sort({ timestamp: -1 });
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet('Feedback');

    sheet.columns = [
      { header: 'ID',        key: 'id',        width: 28 },
      { header: 'Name',      key: 'name',      width: 20 },
      { header: 'Email',     key: 'email',     width: 28 },
      { header: 'Message',   key: 'message',   width: 40 },
      { header: 'Filename',  key: 'filename',  width: 30 },
      { header: 'Timestamp', key: 'timestamp', width: 22 },
    ];

    // Style header row
    sheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
    sheet.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1A3280' } };

    all.forEach(f => {
      sheet.addRow({
        id:        f._id.toString(),
        name:      f.name,
        email:     f.email,
        message:   f.message,
        filename:  f.filename || 'No file',
        timestamp: f.timestamp.toISOString(),
      });
    });

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename=feedback.xlsx');
    await workbook.xlsx.write(res);
    res.end();
  } catch (err) {
    res.status(500).json({ message: 'Export failed.' });
  }
});

// GET /admin — admin dashboard
app.get('/admin', (_, res) => res.sendFile(path.join(__dirname, 'admin.html')));

app.get('*', (_, res) => res.sendFile(path.join(__dirname, 'index.html')));
app.listen(PORT, () => console.log('Server running on http://localhost:' + PORT));