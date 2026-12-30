import env from '../config/env.ts';
import app from './app.ts';

// await redisClient.connect();
// console.log('Connected to Redis');
app.listen(env.PORT, (err) => {
    if (err) {
        console.log(err);
        process.exit(1);
    }
    console.log("Server is listening on port", env.PORT);
});
