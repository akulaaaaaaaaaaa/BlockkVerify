const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const authRoutes = require('./routes/auth');
const documentRoutes = require('./routes/documents');
const mongoose = require('mongoose');

const app = express();

// Enable CORS with credentials for frontend-backend auth
app.use(cors({
    origin: 'http://localhost:3000', // Update this to your React app's URL if different
    credentials: true
}));
app.use(express.json());
app.use(cookieParser());

app.use('/api/auth', authRoutes);
app.use('/api/documents', documentRoutes);

app.get('/', (req, res) => {
    res.send('BlockVerify backend running');
});

// Replace <username>, <password>, <cluster-url>, <dbname> with your MongoDB Atlas details
mongoose.connect('mongodb+srv://nehal:12345@cluster0.9hi3ek7.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0'
    // Remove deprecated options below
    // {
    //     useNewUrlParser: true,
    //     useUnifiedTopology: true
    // }
).then(() => {
    console.log('MongoDB connected');
}).catch(err => {
    console.error('MongoDB connection error:', err);
});

module.exports = app;