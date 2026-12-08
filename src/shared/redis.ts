import {Redis} from "ioredis";
import { config } from "../config/index.js";
//new Redis(...) opens a connection to the Redis server and returns a client you use as redis.get(...), redis.set(...) and so on.
//config.redisUrl is redis://localhost:6379, read from your config file, so this is still the only place that touches process.env.
//enableOfflineQueue: false-if the client isn't connected, commands are put in a queue and run once the connection returns. Your request just waits.With false: nothing is queued. If the client isn't connected, the command fails immediately with an error.
export const redis = new Redis(config.redisUrl,{
    maxRetriesPerRequest: 1,
    enableOfflineQueue: false,
});

redis.on("error", (err) => {
    console.error("Redis error:", err.message);
});