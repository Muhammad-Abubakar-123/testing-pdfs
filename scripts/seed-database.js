/**
 * Database Seeding Script
 *
 * This script populates the MongoDB database with sample protected documents.
 *
 * Usage:
 *   node scripts/seed-database.js
 *
 * Note: Update MONGODB_URI if using a different connection string
 */

const mongoose = require('mongoose');

const MONGODB_URI = 'mongodb+srv://callmev277_db_user:KylWLfCNmwarO2sY@cluster12.ctlxrx0.mongodb.net/?appName=Cluster12&serverSelectionTimeoutMS=5000&connectTimeoutMS=10000';
const HARDCODED_USER_ID = '67a1b2c3d4e5f67890123457';

const sampleDocuments = [
  {
    title: 'Q1 2025 Financial Report',
    cloudinaryUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    userId: HARDCODED_USER_ID,
    orderId: 'ORD-20250123',
    createdAt: new Date('2025-01-23T10:30:00Z'),
  },
  {
    title: 'Customer Service Agreement',
    cloudinaryUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    userId: HARDCODED_USER_ID,
    orderId: 'ORD-20250124',
    createdAt: new Date('2025-01-24T14:20:00Z'),
  },
  {
    title: 'Product Catalog 2025',
    cloudinaryUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    userId: HARDCODED_USER_ID,
    orderId: 'ORD-20250125',
    createdAt: new Date('2025-01-25T09:15:00Z'),
  },
  {
    title: 'Annual Compliance Report',
    cloudinaryUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    userId: HARDCODED_USER_ID,
    orderId: 'ORD-20250126',
    createdAt: new Date('2025-01-26T16:45:00Z'),
  },
];

async function seedDatabase() {
  try {
    console.log('🔌 Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    const ProtectedDocumentSchema = new mongoose.Schema(
      {
        title: { type: String, required: true },
        cloudinaryUrl: { type: String, required: true },
        userId: { type: String, required: true, index: true },
        orderId: { type: String, required: true },
      },
      { timestamps: true }
    );

    const ProtectedDocument =
      mongoose.models.ProtectedDocument ||
      mongoose.model('ProtectedDocument', ProtectedDocumentSchema);

    console.log('🗑️  Clearing existing documents...');
    await ProtectedDocument.deleteMany({ userId: HARDCODED_USER_ID });

    console.log('🌱 Seeding database with sample documents...');
    const result = await ProtectedDocument.insertMany(sampleDocuments);

    console.log(`✅ Successfully inserted ${result.length} documents`);
    console.log('\n📄 Sample documents:');
    result.forEach((doc, index) => {
      console.log(`   ${index + 1}. ${doc.title} (Order: ${doc.orderId})`);
    });

    console.log('\n💡 Next steps:');
    console.log('   1. Replace the cloudinaryUrl values with your actual Cloudinary PDF URLs');
    console.log('   2. Run "npm run dev" to start the application');
    console.log('   3. Navigate to http://localhost:3000/documents');
    console.log('\n⚠️  Note: The sample URLs are dummy PDFs. Replace them with real Cloudinary URLs.');

  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  } finally {
    await mongoose.connection.close();
    console.log('\n🔌 Database connection closed');
  }
}

seedDatabase();
