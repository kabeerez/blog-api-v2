import { createClient } from 'redis';

const redisClient = createClient({
    // Defaults to redis://localhost:6379 if omitted
    url: 'redis://localhost:6379'
});

redisClient.on('error', (err) => console.error('Redis Client Error:', err));

export default redisClient;
