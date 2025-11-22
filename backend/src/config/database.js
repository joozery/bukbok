import mysql from 'mysql2/promise';
import { DB_CONFIG } from './config.js';

// Create connection pool
const pool = mysql.createPool(DB_CONFIG);

// Test connection (will be checked when first query is made)
console.log('📦 MySQL connection pool created');

export default pool;

