const express = require('express');
const { authenticateJWT } = require('../middleware/auth');
const { requireRole } = require('../middleware/role');
const multer = require('multer');
const Document = require('../models/Document');
const upload = multer(); // In-memory storage
const {
    uploadDocument,
    verifyDocument,
    getQRCode,
    getAuditTrail
} = require('../controllers/documentController');

const router = express.Router();

// Route: Upload document (admin & user)
router.post(
    '/upload',
    authenticateJWT,
    requireRole(['admin', 'user']),
    upload.single('file'),
    async (req, res) => {
        try {
            if (!req.file) {
                return res.status(400).json({ message: 'No file uploaded' });
            }

            // Generate file hash (simple hash from buffer)
            const fileHash = req.file.buffer.toString('hex').substring(0, 64);

            const document = new Document({
                originalName: req.body.originalName || req.file.originalname,
                mimeType: req.body.mimeType || req.file.mimetype,
                encryptionKey: req.body.encryptionKey || null,
                uploadedBy: req.user._id,
                hash: fileHash
            });

            await document.save();

            res.json({
                message: 'Document uploaded successfully',
                documentId: document._id,
                status: document.status,
                hash: fileHash
            });
        } catch (error) {
            console.error('Upload error:', error);
            res.status(500).json({ message: 'Upload failed', error: error.message });
        }
    }
);

// Route: Verify document integrity (admin & verifier)
router.post(
    '/verify/:id',
    authenticateJWT,
    requireRole(['admin', 'verifier']),
    upload.single('file'),
    verifyDocument
);

// Route: Get QR code for a document (all roles)
router.get(
    '/qrcode/:id',
    authenticateJWT,
    requireRole(['admin', 'verifier', 'user']),
    getQRCode
);

// Route: Get audit trail for a document (admin only)
router.get(
    '/audit/:id',
    authenticateJWT,
    requireRole(['admin']),
    getAuditTrail
);

module.exports = router;
