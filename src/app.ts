import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import { errorHandler } from './middlewares/error.middleware.ts';
import apiV1Router from './routes/index.route.ts';

const app = express();

app.use(cors({
    origin: ["http://localhost:5173"],
    credentials: true,
}));

app.use(cookieParser());

app.get('/', (_req, res) => {
    return res.json({ success: true, message: "Ok" });
});

app.get('/health', (_req, res) => {
    res.status(200).json({ success: true, message: "working" });
});

app.use(express.json());

app.use('/api/v1', apiV1Router);

app.use(errorHandler);

export default app;
