const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();
const SALT_ROUNDS = 12;

// Simple hash function for admin user (bypasses validation)
async function hashAdminPassword(password) {
  try {
    const salt = await bcrypt.genSalt(SALT_ROUNDS);
    const hashedPassword = await bcrypt.hash(password, salt);
    return hashedPassword;
  } catch (error) {
    throw new Error('Failed to hash admin password');
  }
}

async function seedAdmin() {
  try {
    console.log('🔐 Starting admin user seeding...');

    // Check if admin user already exists
    const existingAdmin = await prisma.user.findUnique({
      where: { email: 'admin' }
    });

    if (existingAdmin) {
      console.log('⚠️  Admin user already exists, skipping creation');
      console.log('   👤 Username: admin');
      console.log('   🔑 Password: 123');
      return existingAdmin;
    }

    // Create default admin user with credentials admin/123
    // Note: In production, this should be a more secure password
    const adminPassword = '123';
    const hashedPassword = await hashAdminPassword(adminPassword);

    const adminUser = await prisma.user.create({
      data: {
        email: 'admin',
        passwordHash: hashedPassword,
        firstName: 'Admin',
        lastName: 'User',
        emailVerified: true,
        preferences: JSON.stringify({
          role: 'admin',
          theme: 'light',
          notifications: true
        })
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        emailVerified: true,
        createdAt: true
      }
    });

    console.log('✅ Admin user created successfully:');
    console.log('   👤 Username: admin');
    console.log('   🔑 Password: 123');
    console.log('   📝 Name: Admin User');
    console.log('   🆔 ID:', adminUser.id);
    console.log('');
    console.log('🚀 You can now login with:');
    console.log('   Username: admin');
    console.log('   Password: 123');

    return adminUser;

  } catch (error) {
    console.error('❌ Error creating admin user:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Run the seeder if this file is executed directly
if (require.main === module) {
  seedAdmin()
    .then(() => {
      console.log('🎉 Admin seeding completed successfully');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Admin seeding failed:', error);
      process.exit(1);
    });
}

module.exports = { seedAdmin };