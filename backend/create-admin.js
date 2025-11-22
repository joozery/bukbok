import readline from 'readline';
import bcrypt from 'bcryptjs';
import db from './src/config/database.js';

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function question(query) {
  return new Promise(resolve => rl.question(query, resolve));
}

async function createAdminUser() {
  try {
    console.log('\n🛡️  === Bukbok Board - Create Admin User ===\n');

    const email = await question('📧 Enter admin email: ');
    const password = await question('🔒 Enter admin password: ');
    const name = await question('👤 Enter admin name (optional): ');

    if (!email || !password) {
      console.error('❌ Email and password are required!');
      process.exit(1);
    }

    // Check if user already exists
    const [existingUsers] = await db.query('SELECT * FROM users WHERE email = ?', [email]);

    if (existingUsers.length > 0) {
      // User exists, make them admin
      await db.query('UPDATE users SET is_admin = TRUE WHERE email = ?', [email]);
      console.log(`\n✅ User ${email} is now an admin!`);
    } else {
      // Create new admin user
      const hashedPassword = await bcrypt.hash(password, 10);
      
      await db.query(
        'INSERT INTO users (email, password, name, is_admin) VALUES (?, ?, ?, TRUE)',
        [email, hashedPassword, name || email.split('@')[0]]
      );
      
      console.log(`\n✅ Admin user created successfully!`);
    }

    // Show admin user details
    const [adminUser] = await db.query(
      'SELECT id, email, name, is_admin, created_at FROM users WHERE email = ?',
      [email]
    );

    console.log('\n📋 Admin User Details:');
    console.log(JSON.stringify(adminUser[0], null, 2));

    // List all admin users
    const [allAdmins] = await db.query(
      'SELECT id, email, name, created_at FROM users WHERE is_admin = TRUE'
    );

    console.log(`\n👥 Total Admin Users: ${allAdmins.length}`);
    allAdmins.forEach((admin, index) => {
      console.log(`${index + 1}. ${admin.email} (${admin.name})`);
    });

    console.log('\n✨ You can now login to Admin Panel with these credentials!\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

createAdminUser();

