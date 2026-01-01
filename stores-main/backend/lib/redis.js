import Redis from "ioredis";
import dotenv from "dotenv";
dotenv.config();

// In production this should point to a real Redis instance (Upstash or local).
// For local development, if UPSTASH_REDIS_URL is not provided, fall back to
// a lightweight in-memory store implementing the minimal Redis methods
// used by the app (`get`, `set`, `del`). This avoids crashing signup/login
// when Redis isn't available during development.
let redisClient;
if (process.env.UPSTASH_REDIS_URL) {
	redisClient = new Redis(process.env.UPSTASH_REDIS_URL);
} else {
	const store = new Map();
	redisClient = {
		async set(key, value, mode, ex) {
			// support: set(key, value, 'EX', seconds)
			store.set(key, value);
			if (mode === 'EX' && typeof ex === 'number') {
				setTimeout(() => store.delete(key), ex * 1000);
			}
			return 'OK';
		},
		async get(key) {
			return store.has(key) ? store.get(key) : null;
		},
		async del(key) {
			return store.delete(key) ? 1 : 0;
		}
	};
}

export const redis = redisClient;
