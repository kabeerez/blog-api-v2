import express from 'express'
import env from './env.ts';
import { errorHandler } from './middleware/error.middleware.ts';

const app = express()

app.use(express.json())
app.use()

app.use(errorHandler);

app.listen(env.PORT, (err) => {
    if (err) {
        console.log(err)
        process.exit(1);
    }
    console.log("Server is listening on port", env.PORT)
})