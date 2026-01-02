/**
 * Fix Image Paths - Corrects Windows backslash paths in database
 * Run with: node fix-image-paths.js
 */

const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432'),
    database: process.env.DB_NAME || 'ogon_db',
    user: process.env.DB_USER || 'harikrishna',
    password: process.env.DB_PASSWORD || 'postgres',
});

async function fixImagePaths() {
    console.log('🔧 Fixing image paths in database...\n');

    try {
        // First, check current state
        const checkBooks = await pool.query(`SELECT id, title, cover_image_thumbnail FROM books`);
        console.log('Current book paths:');
        checkBooks.rows.forEach(b => console.log(`  ${b.title}: ${b.cover_image_thumbnail}`));

        // Fix books table - replace backslashes with forward slashes
        const booksResult = await pool.query(`
      UPDATE books 
      SET 
        cover_image_thumbnail = REGEXP_REPLACE(cover_image_thumbnail, E'\\\\\\\\', '/', 'g'),
        cover_image_small = REGEXP_REPLACE(cover_image_small, E'\\\\\\\\', '/', 'g'),
        cover_image_medium = REGEXP_REPLACE(cover_image_medium, E'\\\\\\\\', '/', 'g'),
        cover_image_large = REGEXP_REPLACE(cover_image_large, E'\\\\\\\\', '/', 'g')
      WHERE cover_image_thumbnail IS NOT NULL
      RETURNING id, title, cover_image_thumbnail, cover_image_medium
    `);

        console.log(`\n📚 Updated ${booksResult.rowCount} book(s):`);
        booksResult.rows.forEach(book => {
            console.log(`   - ${book.title}:`);
            console.log(`     thumbnail: ${book.cover_image_thumbnail}`);
            console.log(`     medium: ${book.cover_image_medium}`);
        });

        // Fix audio_books table if exists
        try {
            const audioResult = await pool.query(`
        UPDATE audio_books 
        SET 
          cover_image_thumbnail = REGEXP_REPLACE(cover_image_thumbnail, E'\\\\\\\\', '/', 'g'),
          cover_image_small = REGEXP_REPLACE(cover_image_small, E'\\\\\\\\', '/', 'g'),
          cover_image_medium = REGEXP_REPLACE(cover_image_medium, E'\\\\\\\\', '/', 'g'),
          cover_image_large = REGEXP_REPLACE(cover_image_large, E'\\\\\\\\', '/', 'g')
        WHERE cover_image_thumbnail IS NOT NULL
        RETURNING id, title, cover_image_medium
      `);

            console.log(`\n🎧 Updated ${audioResult.rowCount} audio book(s)`);
        } catch (e) {
            console.log('\n🎧 No audio_books table or error:', e.message);
        }

        // Fix videos table if exists  
        try {
            const videosResult = await pool.query(`
        UPDATE videos 
        SET 
          thumbnail_thumbnail = REGEXP_REPLACE(thumbnail_thumbnail, E'\\\\\\\\', '/', 'g'),
          thumbnail_small = REGEXP_REPLACE(thumbnail_small, E'\\\\\\\\', '/', 'g'),
          thumbnail_medium = REGEXP_REPLACE(thumbnail_medium, E'\\\\\\\\', '/', 'g'),
          thumbnail_large = REGEXP_REPLACE(thumbnail_large, E'\\\\\\\\', '/', 'g')
        WHERE thumbnail_thumbnail IS NOT NULL
        RETURNING id, title, thumbnail_medium
      `);

            console.log(`\n🎬 Updated ${videosResult.rowCount} video(s)`);
        } catch (e) {
            console.log('\n🎬 No videos table or error:', e.message);
        }

        console.log('\n✅ Image paths fixed successfully!');
    } catch (error) {
        console.error('❌ Error fixing image paths:', error);
    } finally {
        await pool.end();
    }
}

fixImagePaths();
