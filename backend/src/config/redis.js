// ══════════════════════════════════════════════
// ClauseIQ — src/config/redis.js
// Redis client — caching & audit job queue
// ══════════════════════════════════════════════

import { createClient } from 'redis';
import logger from '../utils/logger.js';

const client = createClient({
  url:      process.env.REDIS_URL || 'redis://localhost:6379',
  password: process.env.REDIS_PASSWORD || undefined,
  socket: {
    reconnectStrategy: (retries) => {
      if (retries > 10) {
        logger.error('Redis: too many reconnect attempts, giving up');
        return new Error('Redis reconnect limit exceeded');
      }
      return Math.min(retries * 100, 3000);
    },
  },
});

client.on('error',   (err) => logger.error('Redis client error', { error: err.message }));
client.on('connect', ()    => logger.info('Redis connected'));
client.on('ready',   ()    => logger.info('Redis ready'));

export const connectRedis = async () => {
  if (!client.isOpen) await client.connect();
  return client;
};

// ── Cache helpers ─────────────────────────────
export const cache = {
  get: async (key) => {
    const val = await client.get(key);
    return val ? JSON.parse(val) : null;
  },
  set: async (key, value, ttlSeconds = 300) => {
    await client.setEx(key, ttlSeconds, JSON.stringify(value));
  },
  del: async (key) => client.del(key),
  flush: async (pattern) => {
    const keys = await client.keys(pattern);
    if (keys.length) await client.del(keys);
  },
};

// ── Simple job queue for async scan jobs ─────
export const queue = {
  push: async (queueName, job) => {
    await client.lPush(queueName, JSON.stringify(job));
  },
  pop: async (queueName) => {
    const val = await client.rPop(queueName);
    return val ? JSON.parse(val) : null;
  },
  length: async (queueName) => client.lLen(queueName),
};

export default client;
