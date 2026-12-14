import express from 'express'
import env from './env.ts';
import { errorHandler } from './middlewares/error.middleware.ts';
import apiV1Router from './routes/index.route.ts';

const app = express()

app.use(express.json())
app.use('/api/v1',apiV1Router)

app.use(errorHandler);

app.listen(env.PORT, (err) => {
    if (err) {
        console.log(err)
        process.exit(1);
    }
    console.log("Server is listening on port", env.PORT)
})