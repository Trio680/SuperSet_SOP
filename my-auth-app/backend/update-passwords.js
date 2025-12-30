import bcrypt from 'bcrypt';
import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const { Pool } = pg;
const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
});

const users = [
  { email: 'admin@example.com', password: 'admin123' },
  { email: 'john.doe@example.com', password: 'user123' },
  { email: 'jane.viewer@example.com', password: 'viewer123' }
];

async function updatePasswords() {
  try {
    console.log('Updating passwords in database...\n');
    
    for (const user of users) {
      const hash = await bcrypt.hash(user.password, 10);
      
      await pool.query(
        'UPDATE users SET password_hash = $1 WHERE email = $2',
        [hash, user.email]
      );
      
      console.log(`✅ Updated: ${user.email} -> Password: ${user.password}`);
    }
    
    console.log('\n🎉 All passwords updated successfully!');
    console.log('\nYou can now login with:');
    console.log('- admin@example.com / admin123');
    console.log('- john.doe@example.com / user123');
    console.log('- jane.viewer@example.com / viewer123');
    
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await pool.end();
  }
}

updatePasswords();