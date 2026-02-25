const express = require('express');
const cors = require('cors');
const multer = require('multer');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

const db = require('./database');
const mongoose = require('mongoose');
const speakeasy = require('speakeasy');
const QRCode = require('qrcode');

const JWT_SECRET = process.env.JWT_SECRET || 'industrial-flow-secret-key';
const CONNECTION_STRING = process.env.CONNECTION_STRING || 'mongodb://127.0.0.1:27017/cyber_carnival';

mongoose.connect(CONNECTION_STRING).then(() => {
    console.log('Connected to MongoDB');
}).catch(err => console.error('MongoDB connection error:', err));

const mongoUserSchema = new mongoose.Schema({
    username: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, required: true },
    status: { type: String, required: true },
    two_factor_secret: { type: String },
    is_mfa_active: { type: Boolean, default: false }
});
const MongoUser = mongoose.model('User', mongoUserSchema);

const app = express();
const PORT = process.env.PORT || 8000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Setup multer for image uploads
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir);
}

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, uploadDir)
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + path.extname(file.originalname))
    }
});
const upload = multer({ storage: storage });
app.use('/uploads', express.static(uploadDir));

// --- API Routes Placeholder ---

app.get('/', (req, res) => {
    res.send('Industrial Flow API Running');
});

// Auth Routes
// Middleware to verify token
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (token == null) return res.sendStatus(401);

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) return res.sendStatus(403);
        req.user = user;
        next();
    });
};

// Auth Routes
app.post('/api/auth/register', async (req, res) => {
    const { username, password, role } = req.body;

    if (role === 'manager') {
        return res.status(403).json({ error: 'Plant Manager registration is strictly restricted.' });
    }

    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = await MongoUser.create({
            username,
            password: hashedPassword,
            role,
            status: 'pending',
            is_mfa_active: false
        });
        res.status(201).json({ message: 'User registered successfully. Pending manager approval.', id: newUser._id });
    } catch (error) {
        if (error.code === 11000) return res.status(400).json({ error: 'Username already exists' });
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/auth/login', async (req, res) => {
    const { username, password } = req.body;
    try {
        const user = await MongoUser.findOne({ username });
        if (!user) return res.status(401).json({ error: 'Invalid credentials' });

        const validPassword = await bcrypt.compare(password, user.password);
        if (!validPassword) return res.status(401).json({ error: 'Invalid credentials' });

        if (user.status !== 'approved') {
            return res.status(403).json({ error: 'Account pending manager approval or declined.' });
        }

        const tempToken = jwt.sign({ tempId: user._id.toString() }, JWT_SECRET, { expiresIn: '15m' });

        if (!user.is_mfa_active) {
            return res.json({ requireSetup: true, tempToken });
        } else {
            return res.json({ requireMFA: true, tempToken });
        }
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/auth/2fa/setup', (req, res) => {
    const token = req.headers['authorization']?.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'Unauthorized' });

    jwt.verify(token, JWT_SECRET, async (err, decoded) => {
        if (err || !decoded.tempId) return res.status(403).json({ error: 'Invalid setup token' });

        try {
            const userId = decoded.tempId;
            const secret = speakeasy.generateSecret({ name: 'IndustrialFlow' });

            await MongoUser.findByIdAndUpdate(userId, { two_factor_secret: secret.base32 });

            QRCode.toDataURL(secret.otpauth_url, (err, data_url) => {
                if (err) return res.status(500).json({ error: 'QR Generation error' });
                res.json({ qrCodeUrl: data_url, secret: secret.base32 });
            });
        } catch (dbErr) {
            res.status(500).json({ error: 'Database error' });
        }
    });
});

app.post('/api/auth/2fa/verify', (req, res) => {
    const { token, otp } = req.body;

    jwt.verify(token, JWT_SECRET, async (err, decoded) => {
        if (err || !decoded.tempId) return res.status(403).json({ error: 'Session expired' });

        try {
            const userId = decoded.tempId;
            const user = await MongoUser.findById(userId);

            if (!user) return res.status(500).json({ error: 'User not found' });

            const verified = speakeasy.totp.verify({
                secret: user.two_factor_secret,
                encoding: 'base32',
                token: otp,
                window: 1
            });

            if (!verified) {
                return res.status(400).json({ error: 'Invalid OTP code' });
            }

            await MongoUser.findByIdAndUpdate(userId, { is_mfa_active: true });

            db.run(`INSERT INTO activity_logs (username, action) VALUES (?, 'login')`, [user.username]);

            const finalToken = jwt.sign({ id: user._id.toString(), role: user.role, username: user.username }, JWT_SECRET);
            res.json({ token: finalToken, role: user.role, username: user.username });
        } catch (dbErr) {
            res.status(500).json({ error: 'Database error' });
        }
    });
});

app.post('/api/auth/logout', authenticateToken, (req, res) => {
    db.run(`INSERT INTO activity_logs (username, action) VALUES (?, 'logout')`,
        [req.user.username],
        function (err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ message: 'Logged out successfully' });
        }
    );
});

// Issue Routes

// Employee: Report Issue
app.post('/api/issues', authenticateToken, upload.single('image'), (req, res) => {
    if (req.user.role !== 'employee') return res.status(403).json({ error: 'Only employees can report issues.' });

    const { description, critical_level, deadline } = req.body;
    const image_url = req.file ? `/uploads/${req.file.filename}` : null;
    const reporter_username = req.user.username;

    db.run(`INSERT INTO issues (description, critical_level, deadline, image_url, reporter_username) VALUES (?, ?, ?, ?, ?)`,
        [description, critical_level, deadline, image_url, reporter_username],
        function (err) {
            if (err) return res.status(500).json({ error: err.message });
            res.status(201).json({ message: 'Issue reported successfully', id: this.lastID });
        }
    );
});

// Common: Get Issues (behavior depends on role)
app.get('/api/issues', authenticateToken, (req, res) => {
    let query = `SELECT * FROM issues`;
    let params = [];

    if (req.user.role === 'employee') {
        query += ` WHERE reporter_username = ?`;
        params.push(req.user.username);
    } else if (req.user.role === 'technician') {
        query += ` WHERE status = 'open' OR technician_username = ?`;
        params.push(req.user.username);
    }

    db.all(query, params, (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

// Technician: Pick Issue
app.put('/api/issues/:id/pick', authenticateToken, (req, res) => {
    if (req.user.role !== 'technician') return res.status(403).json({ error: 'Unauthorized' });

    db.run(`UPDATE issues SET status = 'in_progress', technician_username = ? WHERE id = ? AND status = 'open'`,
        [req.user.username, req.params.id],
        function (err) {
            if (err) return res.status(500).json({ error: err.message });
            if (this.changes === 0) return res.status(400).json({ error: 'Issue not open or already assigned' });
            res.json({ message: 'Issue picked successfully' });
        }
    );
});

// Technician: Leave Issue
app.put('/api/issues/:id/leave', authenticateToken, (req, res) => {
    if (req.user.role !== 'technician') return res.status(403).json({ error: 'Unauthorized' });

    db.run(`UPDATE issues SET status = 'leave_requested' WHERE id = ? AND technician_username = ?`,
        [req.params.id, req.user.username],
        function (err) {
            if (err) return res.status(500).json({ error: err.message });
            if (this.changes === 0) return res.status(400).json({ error: 'You are not assigned to this issue' });
            res.json({ message: 'Leave requested successfully. Awaiting supervisor/manager.' });
        }
    );
});

// Technician/Manager: Resolve Issue
app.put('/api/issues/:id/resolve', authenticateToken, upload.single('image'), (req, res) => {
    if (req.user.role !== 'technician' && req.user.role !== 'manager') return res.status(403).json({ error: 'Unauthorized' });

    const resolutionImageUrl = req.file ? `/uploads/${req.file.filename}` : null;

    if (req.user.role === 'manager') {
        db.run(`UPDATE issues SET status = 'resolved', resolution_image_url = ? WHERE id = ?`,
            [resolutionImageUrl, req.params.id],
            function (err) {
                if (err) return res.status(500).json({ error: err.message });
                res.json({ message: 'Issue resolved successfully by manager.' });
            }
        );
    } else {
        db.run(`UPDATE issues SET status = 'resolved', resolution_image_url = ? WHERE id = ? AND technician_username = ?`,
            [resolutionImageUrl, req.params.id, req.user.username],
            function (err) {
                if (err) return res.status(500).json({ error: err.message });
                if (this.changes === 0) return res.status(400).json({ error: 'Cannot resolve this issue' });
                res.json({ message: 'Issue resolved successfully.' });
            }
        );
    }
});

// Supervisor/Manager: Assign Issue
app.put('/api/issues/:id/assign', authenticateToken, (req, res) => {
    if (req.user.role !== 'supervisor' && req.user.role !== 'manager') return res.status(403).json({ error: 'Unauthorized' });
    const { technician_username } = req.body;

    db.run(`UPDATE issues SET status = 'in_progress', technician_username = ? WHERE id = ?`,
        [technician_username, req.params.id],
        function (err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ message: 'Issue assigned successfully' });
        }
    );
});

// Manager: Delete Issue
app.delete('/api/issues/:id', authenticateToken, (req, res) => {
    if (req.user.role !== 'manager') return res.status(403).json({ error: 'Unauthorized' });

    db.get(`SELECT image_url FROM issues WHERE id = ?`, [req.params.id], (err, row) => {
        if (err) return res.status(500).json({ error: err.message });

        if (row && row.image_url) {
            const filePath = path.join(__dirname, row.image_url);
            fs.unlink(filePath, (err) => {
                if (err && err.code !== 'ENOENT') console.error("Error deleting image file:", err);
            });
        }

        db.run(`DELETE FROM issues WHERE id = ?`, [req.params.id], function (err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ message: 'Issue deleted successfully' });
        });
    });
});

// Manager/Supervisor: Get Users
app.get('/api/users', authenticateToken, async (req, res) => {
    if (req.user.role !== 'manager' && req.user.role !== 'supervisor') return res.status(403).json({ error: 'Unauthorized' });

    try {
        let query = {};
        if (req.user.role === 'supervisor') {
            query.role = 'technician';
        }
        if (req.query.status) {
            query.status = req.query.status;
        }

        const users = await MongoUser.find(query).select('-password -two_factor_secret');

        const mappedUsers = users.map(u => ({
            id: u._id.toString(),
            username: u.username,
            role: u.role,
            status: u.status,
            is_mfa_active: u.is_mfa_active
        }));
        res.json(mappedUsers);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Manager: Approve/Decline User
app.put('/api/users/:id/status', authenticateToken, async (req, res) => {
    if (req.user.role !== 'manager') return res.status(403).json({ error: 'Unauthorized' });
    const { status } = req.body;
    const userId = req.params.id;

    try {
        const user = await MongoUser.findById(userId);
        if (!user) return res.status(404).json({ error: 'User not found' });
        if (user.role === 'manager') return res.status(403).json({ error: 'Cannot alter a manager status' });

        await MongoUser.findByIdAndUpdate(userId, { status });
        res.json({ message: 'User status updated to ' + status });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Manager: Delete User
app.delete('/api/users/:id', authenticateToken, async (req, res) => {
    if (req.user.role !== 'manager') return res.status(403).json({ error: 'Unauthorized' });

    try {
        const userToDelete = await MongoUser.findById(req.params.id);
        if (!userToDelete) return res.status(404).json({ error: 'User not found' });
        if (userToDelete.role === 'manager') return res.status(403).json({ error: 'Cannot delete a manager account' });

        await MongoUser.findByIdAndDelete(req.params.id);
        res.json({ message: 'User deleted successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Manager: Get Activity Logs
app.get('/api/activity', authenticateToken, (req, res) => {
    if (req.user.role !== 'manager') return res.status(403).json({ error: 'Unauthorized' });
    db.all(`SELECT * FROM activity_logs ORDER BY timestamp DESC LIMIT 100`, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

// App listen
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
