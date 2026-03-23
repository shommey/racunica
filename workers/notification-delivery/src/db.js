import pkg from 'pg';
import { config } from 'dotenv';

config();

const { Pool } = pkg;

const pool = new Pool({
  host: '192.168.69.216',
  port: 5432,
  database: 'racunica-web-dev',
  user: 'racunica-web-dev',
  password: 'Shomi1234',
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

pool.on('connect', () => {
  console.log('Worker connected to database');
});

pool.on('error', (err) => {
  console.error('Database connection error:', err);
});

export { pool };