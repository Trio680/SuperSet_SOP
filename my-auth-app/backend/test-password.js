import bcrypt from 'bcrypt';

const hash = '$2b$10$TKh8H1.P8xB6ovIuyZJY3Oa.4nOL9R1I7EZzZfF8h8sGne6JYVnZm';

// Test different passwords
const passwords = ['admin123', 'admin@123', 'password', 'admin'];

async function test() {
  for (const pwd of passwords) {
    const match = await bcrypt.compare(pwd, hash);
    console.log(`Password "${pwd}": ${match ? '✅ MATCH' : '❌ no match'}`);
  }
}

test();