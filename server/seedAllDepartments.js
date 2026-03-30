const mongoose = require('mongoose');
require('dotenv').config();

const Resource = require('./models/Resource');
const User = require('./models/User');

async function seedAllDepartments() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB connected');

    const admin = await User.findOne({ role: 'admin' });

    if (!admin) {
      console.log('❌ Admin not found');
      process.exit(1);
    }

    // Remove old data (optional but recommended)
    await Resource.deleteMany({
      subject: {
        $in: [
          'Civil Engineering',
          'Electrical Engineering',
          'Mechanical Engineering',
          'Engineering Mathematics'
        ]
      }
    });

    console.log('🗑 Old department resources removed');

    const resources = [

      // ---------------- CIVIL ----------------
      {
        title: 'Structural Analysis',
        description: 'Analysis of beams, trusses, and structural systems under loads.',
        subject: 'Civil Engineering',
        tags: ['structures', 'analysis'],
        filePath: 'uploads/civil/structural-analysis.pdf',
        uploadedBy: admin._id,
        status: 'approved',
        downloadsCount: 36,
        averageRating: 4,
        ratingsCount: 1
      },
      {
        title: 'Soil Mechanics',
        description: 'Study of soil properties, bearing capacity, and foundation design.',
        subject: 'Civil Engineering',
        tags: ['soil', 'geotechnical'],
        filePath: 'uploads/civil/soil-mechanics.pdf',
        uploadedBy: admin._id,
        status: 'approved',
        downloadsCount: 30,
        averageRating: 4,
        ratingsCount: 1
      },
      {
        title: 'Transportation Engineering',
        description: 'Road design, traffic engineering, and transportation systems.',
        subject: 'Civil Engineering',
        tags: ['transport', 'traffic'],
        filePath: 'uploads/civil/transportation.pdf',
        uploadedBy: admin._id,
        status: 'approved'
      },
      {
        title: 'Environmental Engineering',
        description: 'Water treatment, pollution control, and sustainability.',
        subject: 'Civil Engineering',
        tags: ['environment', 'water'],
        filePath: 'uploads/civil/environmental-engineering.pdf',
        uploadedBy: admin._id,
        status: 'approved'
      },

      // ---------------- ELECTRICAL ----------------
      {
        title: 'Circuit Analysis',
        description: 'Ohm’s law, Kirchhoff laws, AC/DC circuits.',
        subject: 'Electrical Engineering',
        tags: ['circuits', 'ohm-law'],
        filePath: 'uploads/electrical/circuit-analysis.pdf',
        uploadedBy: admin._id,
        status: 'approved'
      },
      {
        title: 'Control Systems',
        description: 'Feedback systems, stability, PID controllers.',
        subject: 'Electrical Engineering',
        tags: ['control', 'feedback'],
        filePath: 'uploads/electrical/control-systems.pdf',
        uploadedBy: admin._id,
        status: 'approved'
      },
      {
        title: 'Signals and Systems',
        description: 'Fourier transforms, signal processing basics.',
        subject: 'Electrical Engineering',
        tags: ['signals', 'fourier'],
        filePath: 'uploads/electrical/signals-systems.pdf',
        uploadedBy: admin._id,
        status: 'approved'
      },
      {
        title: 'Power Systems',
        description: 'Generation, transmission, and distribution of electrical power.',
        subject: 'Electrical Engineering',
        tags: ['power', 'generation'],
        filePath: 'uploads/electrical/power-systems.pdf',
        uploadedBy: admin._id,
        status: 'approved'
      },

      // ---------------- MECHANICAL ----------------
      {
        title: 'Thermodynamics',
        description: 'Laws of thermodynamics, heat transfer, energy systems.',
        subject: 'Mechanical Engineering',
        tags: ['thermo', 'heat'],
        filePath: 'uploads/mechanical/thermodynamics.pdf',
        uploadedBy: admin._id,
        status: 'approved'
      },
      {
        title: 'Fluid Mechanics',
        description: 'Fluid flow, viscosity, Bernoulli equation.',
        subject: 'Mechanical Engineering',
        tags: ['fluid', 'flow'],
        filePath: 'uploads/mechanical/fluid-mechanics.pdf',
        uploadedBy: admin._id,
        status: 'approved'
      },
      {
        title: 'Machine Design',
        description: 'Design of machine elements like gears, shafts, bearings.',
        subject: 'Mechanical Engineering',
        tags: ['design', 'machines'],
        filePath: 'uploads/mechanical/machine-design.pdf',
        uploadedBy: admin._id,
        status: 'approved'
      },
      {
        title: 'Manufacturing Processes',
        description: 'Machining, casting, forming processes.',
        subject: 'Mechanical Engineering',
        tags: ['manufacturing', 'process'],
        filePath: 'uploads/mechanical/manufacturing.pdf',
        uploadedBy: admin._id,
        status: 'approved'
      },

      // ---------------- MATHEMATICS ----------------
      {
        title: 'Calculus',
        description: 'Limits, derivatives, integrals, and applications.',
        subject: 'Engineering Mathematics',
        tags: ['calculus'],
        filePath: 'uploads/maths/calculus.pdf',
        uploadedBy: admin._id,
        status: 'approved'
      },
      {
        title: 'Linear Algebra',
        description: 'Matrices, vectors, eigenvalues, systems of equations.',
        subject: 'Engineering Mathematics',
        tags: ['algebra'],
        filePath: 'uploads/maths/linear-algebra.pdf',
        uploadedBy: admin._id,
        status: 'approved'
      },
      {
        title: 'Probability and Statistics',
        description: 'Probability theory, distributions, statistics.',
        subject: 'Engineering Mathematics',
        tags: ['probability', 'stats'],
        filePath: 'uploads/maths/probability.pdf',
        uploadedBy: admin._id,
        status: 'approved'
      },
      {
        title: 'Differential Equations',
        description: 'Ordinary and partial differential equations.',
        subject: 'Engineering Mathematics',
        tags: ['differential'],
        filePath: 'uploads/maths/differential-equations.pdf',
        uploadedBy: admin._id,
        status: 'approved'
      }
    ];

    await Resource.insertMany(resources);

    console.log('✅ All departments seeded successfully');
    mongoose.connection.close();

  } catch (error) {
    console.error(error);
    mongoose.connection.close();
  }
}

seedAllDepartments();