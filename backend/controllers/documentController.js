// Dependencies
const crypto = require('crypto');
const Document = require('../models/Document'); // MongoDB model
const QRCode = require('qrcode');

// Upload document
const uploadDocument = async (req, res) => {
    try {
        const file = req.file;
        if (!file) return res.status(400).json({ message: 'No file uploaded' });

        const fileBuffer = file.buffer;
        const hash = crypto.createHash('sha256').update(fileBuffer).digest('hex');

        // Save document metadata to MongoDB
        const doc = new Document({
            filename: file.originalname,
            hash,
            uploadedBy: req.user.username,
            status: 'uploaded'
        });
        await doc.save();

        // Generate QR code for verification
        const qrData = `${process.env.BASE_URL || 'http://localhost:5000'}/api/documents/verify/${doc._id}`;
        const qrCode = await QRCode.toDataURL(qrData);

        res.json({ message: 'File uploaded', hash, qrCode, docId: doc._id });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Upload failed', error: err.message });
    }
};

// Download document (mock for now)
const downloadDocument = async (req, res) => {
    res.json({ message: 'File download (mock)' });
};

// Verify document integrity
const verifyDocument = async (req, res) => {
    try {
        const { id } = req.params;
        const file = req.file;
        if (!file) return res.status(400).json({ message: 'No file uploaded for verification' });

        const fileBuffer = file.buffer;
        const hash = crypto.createHash('sha256').update(fileBuffer).digest('hex');

        const doc = await Document.findById(id);
        if (!doc) return res.status(404).json({ message: 'Document not found' });

        const valid = doc.hash === hash;
        res.json({ message: valid ? 'Document verified' : 'Document tampered', valid });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Verification failed', error: err.message });
    }
};

// Generate QR code for a document
const getQRCode = async (req, res) => {
    try {
        const { id } = req.params;
        const qrData = `${process.env.BASE_URL || 'http://localhost:5000'}/api/documents/verify/${id}`;
        const qrCode = await QRCode.toDataURL(qrData);
        res.json({ qrCode });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'QR code generation failed', error: err.message });
    }
};

// Get audit trail (mock for now)
const getAuditTrail = async (req, res) => {
    try {
        const { id } = req.params;

        // Replace this with real audit logs from DB later
        const logs = [
            { action: 'uploaded', by: 'user1', timestamp: '2025-08-29T10:00:00Z' },
            { action: 'verified', by: 'verifier1', timestamp: '2025-08-29T11:00:00Z' }
        ];

        res.json({ documentId: id, logs });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Failed to fetch audit trail', error: err.message });
    }
};

module.exports = {
    uploadDocument,
    downloadDocument,
    verifyDocument,
    getQRCode,
    getAuditTrail
};
