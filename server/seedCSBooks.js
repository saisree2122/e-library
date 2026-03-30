const mongoose = require('mongoose');
require('dotenv').config();

const Resource = require('./models/Resource');
const User = require('./models/User');

async function seedCSBooks() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB connected');

    // Find admin user
    const admin = await User.findOne({ role: 'admin' });

    if (!admin) {
      console.log('❌ No admin user found. Please create/login as admin first.');
      process.exit(1);
    }

    // Optional: remove old Computer Science books first
    await Resource.deleteMany({ subject: 'Computer Science' });
    console.log('🗑 Old Computer Science resources removed');

    const books = [
      {
        title: 'Computer Networks',
        description:
          'Fundamentals of computer networks including OSI model, TCP/IP, routing, switching, protocols, and communication systems.',
        subject: 'Computer Science',
        tags: ['networking', 'tcp-ip', 'protocols'],
        filePath: 'uploads/computer-networking.pdf',
        uploadedBy: admin._id,
        status: 'approved',
        downloadsCount: 72,
        averageRating: 5,
        ratingsCount: 1
      },
      {
        title: 'Data Structures and Algorithms',
        description:
          'Essential computer science concepts covering arrays, linked lists, trees, graphs, sorting algorithms, and problem solving techniques.',
        subject: 'Computer Science',
        tags: ['data-structures', 'algorithms', 'programming'],
        filePath: 'uploads/dsa.pdf',
        uploadedBy: admin._id,
        status: 'approved',
        downloadsCount: 50,
        averageRating: 4,
        ratingsCount: 1
      },
      {
        title: 'Introduction To Computer Science',
        description:
          'A beginner-friendly introduction to programming, computer systems, problem solving, and computational thinking.',
        subject: 'Computer Science',
        tags: ['intro', 'programming', 'basics'],
        filePath: 'uploads/intro-to-computer-science.pdf',
        uploadedBy: admin._id,
        status: 'approved',
        downloadsCount: 38,
        averageRating: 4,
        ratingsCount: 1
      },
      {
        title: 'Java Programming',
        description:
          'Covers Java fundamentals, object-oriented programming, classes, inheritance, polymorphism, collections, and exception handling.',
        subject: 'Computer Science',
        tags: ['java', 'oop', 'programming'],
        filePath: 'uploads/java.pdf',
        uploadedBy: admin._id,
        status: 'approved',
        downloadsCount: 44,
        averageRating: 5,
        ratingsCount: 1
      }
    ];

    await Resource.insertMany(books);
    console.log('✅ 4 Computer Science books seeded successfully');

    mongoose.connection.close();
  } catch (error) {
    console.error('❌ Seed error:', error);
    mongoose.connection.close();
  }
}

seedCSBooks();