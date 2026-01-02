const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  database: process.env.DB_NAME || 'ogon_db',
  user: process.env.DB_USER || 'harikrishna',
  password: process.env.DB_PASSWORD || 'postgres',
});

async function fixDoubleSlash() {
  console.log('Fixing double slash paths...');
  
  const result = await pool.query(`
    UPDATE books 
    SET 
      cover_image_thumbnail = REPLACE(cover_image_thumbnail, '//images/', '/public/images/'),
      cover_image_small = REPLACE(cover_image_small, '//images/', '/public/images/'),
      cover_image_medium = REPLACE(cover_image_medium, '//images/', '/public/images/'),
      cover_image_large = REPLACE(cover_image_large, '//images/', '/public/images/')
    WHERE cover_image_thumbnail LIKE '%//images/%'
    RETURNING id, title, cover_image_medium
  `);
  
  console.log('Updated ' + result.rowCount + ' books');
  result.rows.forEach(b => console.log('  ' + b.title + ': ' + b.cover_image_medium));
  await pool.end();
}

fixDoubleSlash();
