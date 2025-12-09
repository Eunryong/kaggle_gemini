import express from 'express';
import cors from 'cors';
import multer from 'multer';
import dotenv from 'dotenv';
import { analyzeSolution } from './services/geminiService.js';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Configure multer for file uploads (memory storage for processing)
const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 50 * 1024 * 1024, // 50MB limit for video files
    },
    fileFilter: (req, file, cb) => {
        // Allow images and videos
        const allowedMimes = [
            'image/jpeg',
            'image/png',
            'image/gif',
            'image/webp',
            'video/mp4',
            'video/webm',
            'video/quicktime',
        ];
        if (allowedMimes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error(`Unsupported file type: ${file.mimetype}`));
        }
    },
});

// Middleware
app.use(cors({
    origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
    credentials: true,
}));
app.use(express.json());

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Main analysis endpoint
app.post('/api/analyze', upload.single('file'), async (req, res) => {
    try {
        const { text } = req.body;
        const file = req.file;

        if (!text && !file) {
            return res.status(400).json({
                error: 'Please provide text or a file to analyze.',
            });
        }

        console.log(`[${new Date().toISOString()}] Analysis request received`);
        if (text) console.log(`  - Text: ${text.substring(0, 100)}...`);
        if (file) console.log(`  - File: ${file.originalname} (${file.mimetype}, ${file.size} bytes)`);

        const result = await analyzeSolution(text || '', file || null);

        console.log(`[${new Date().toISOString()}] Analysis completed successfully`);
        res.json(result);
    } catch (error: any) {
        console.error('Analysis error:', error);
        res.status(500).json({
            error: error.message || 'Failed to analyze the solution.',
        });
    }
});

// Error handling middleware
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
    console.error('Server error:', err);
    res.status(500).json({
        error: err.message || 'Internal server error',
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`
╔════════════════════════════════════════════════════════════╗
║                                                            ║
║   🧠 LumiSolve Genius API Server                           ║
║                                                            ║
║   Server running at: http://localhost:${PORT}                ║
║   Health check:      http://localhost:${PORT}/api/health     ║
║   Analysis endpoint: POST /api/analyze                     ║
║                                                            ║
╚════════════════════════════════════════════════════════════╝
  `);
});
