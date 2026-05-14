const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const multer = require('multer');
const { GridFSBucket } = require('mongodb');
const { Readable } = require('stream');
const dotenv = require('dotenv');
const Razorpay = require('razorpay');
const crypto = require('crypto');

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/papervault';

// Connect to MongoDB
mongoose.connect(MONGODB_URI)
  .then(() => console.log('✅ Connected to MongoDB Database for Storage'))
  .catch(err => console.error('❌ MongoDB Connection Error:', err));

const conn = mongoose.connection;
let gfsBucket;

conn.once('open', () => {
  gfsBucket = new GridFSBucket(conn.db, {
    bucketName: 'uploads'
  });
});

// Configure Multer for memory storage
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

app.post('/api/upload', upload.single('file'), (req, res) => {
  if (!gfsBucket) {
    return res.status(503).json({ error: 'Database connection failed. Please check your MongoDB configuration.' });
  }
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

  const readableStream = new Readable();
  readableStream.push(req.file.buffer);
  readableStream.push(null);

  const uploadStream = gfsBucket.openUploadStream(req.file.originalname, {
    metadata: { contentType: req.file.mimetype }
  });

  readableStream.pipe(uploadStream)
    .on('error', (error) => {
      console.error('Upload Error:', error);
      res.status(500).json({ error: 'Failed to upload file to MongoDB' });
    })
    .on('finish', () => {
      res.status(201).json({
        message: 'File uploaded successfully',
        fileId: uploadStream.id,
        fileUrl: `http://localhost:5000/api/files/${uploadStream.id}`
      });
    });
});

// @route GET /api/files/:id
// @desc  Streams the file from MongoDB
app.get('/api/files/:id', async (req, res) => {
  try {
    const fileId = new mongoose.Types.ObjectId(req.params.id);

    // Find the file metadata to get content type
    const files = await gfsBucket.find({ _id: fileId }).toArray();

    if (!files || files.length === 0) {
      return res.status(404).json({ error: 'File not found' });
    }

    const fileMeta = files[0];
    const mimeType = fileMeta.contentType || (fileMeta.metadata && fileMeta.metadata.contentType) || 'application/pdf';

    // Set proper headers to view in browser or download
    res.set('Content-Type', mimeType);
    res.set('Content-Disposition', `inline; filename="${fileMeta.filename}"`);

    // Stream file to client
    const downloadStream = gfsBucket.openDownloadStream(fileId);
    downloadStream.pipe(res);

  } catch (err) {
    console.error('Stream Error:', err);
    res.status(400).json({ error: 'Invalid file ID or fetching error' });
  }
});

// @route DELETE /api/files/:id
// @desc  Deletes a file from MongoDB
app.delete('/api/files/:id', async (req, res) => {
  try {
    const fileId = new mongoose.Types.ObjectId(req.params.id);
    await gfsBucket.delete(fileId);
    res.status(200).json({ message: 'File deleted successfully' });
  } catch (err) {
    console.error('Delete Error:', err);
    res.status(500).json({ error: 'Failed to delete file from MongoDB' });
  }
});

const PORT = process.env.PORT || 5000;

// Initialize Razorpay
// Using mock credentials if env vars are missing to allow user to test the flow
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_mock1234567890',
  key_secret: process.env.RAZORPAY_KEY_SECRET || 'mock_secret_1234567890',
});

// @route POST /api/payment/order
// @desc  Creates a new Razorpay order for UPI payments
app.post('/api/payment/order', async (req, res) => {
  try {
    const { amount } = req.body;
    if (!amount || isNaN(amount)) return res.status(400).json({ error: 'Invalid amount' });

    const options = {
      amount: amount * 100, // Amount in paise
      currency: 'INR',
      receipt: `receipt_${Date.now()}`
    };

    const order = await razorpay.orders.create(options);
    if (!order) return res.status(500).json({ error: 'Failed to create order' });

    res.json(order);
  } catch (err) {
    console.error('Razorpay Order Error:', err);
    res.status(500).json({ error: err.message || 'Something went wrong' });
  }
});

// @route POST /api/payment/verify
// @desc  Verifies the Razorpay signature to prevent tampering
app.post('/api/payment/verify', (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    // Sanitize input checks
    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ error: 'Missing payment parameters' });
    }

    const secret = process.env.RAZORPAY_KEY_SECRET || 'mock_secret_1234567890';

    // Create HMAC SHA256 signature
    const hmac = crypto.createHmac('sha256', secret);
    hmac.update(razorpay_order_id + '|' + razorpay_payment_id);
    const generated_signature = hmac.digest('hex');

    if (generated_signature === razorpay_signature) {
      // Payment is completely verified and secure
      res.json({ success: true, message: 'Payment verified securely' });
    } else {
      // Signature mismatch - tampering detected
      res.status(400).json({ success: false, error: 'Invalid payment signature. Potential tampering detected.' });
    }
  } catch (err) {
    console.error('Razorpay Verify Error:', err);
    res.status(500).json({ error: 'Verification failed' });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Storage & Payment Server running on http://localhost:${PORT}`);
});
