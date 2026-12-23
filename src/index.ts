import express from 'express'
import env from '../config/env.ts';
import { errorHandler } from './middlewares/error.middleware.ts';
import apiV1Router from './routes/index.route.ts';
import redisClient from '../config/redis.ts';
import cookieParser from 'cookie-parser';

const app = express()

app.use(cookieParser())

app.get('/', (req, res) => {
    return res.json({ success: true, message: "Ok" })
})

app.get('/health', (req, res) => {
    res.status(200).json({ success: true, message: "working" })
})

app.use(express.json())


app.use('/api/v1', apiV1Router)

app.use(errorHandler);


// await redisClient.connect();
// console.log('Connected to Redis');
app.listen(env.PORT, (err) => {
    if (err) {
        console.log(err)
        process.exit(1);
    }
    console.log("Server is listening on port", env.PORT)
})