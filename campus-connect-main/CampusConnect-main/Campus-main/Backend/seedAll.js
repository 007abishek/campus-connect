require('dotenv').config();
const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');

// --------------------
// Connect to MongoDB
// --------------------
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/campus';

mongoose.connect(MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('MongoDB Connected'))
.catch(err => console.error('MongoDB connection error:', err));

// --------------------
// Import all models dynamically
// --------------------
const modelsPath = path.join(__dirname, 'models'); // adjust if your models folder is elsewhere
const modelFiles = fs.readdirSync(modelsPath).filter(file => file.endsWith('.js'));

const models = {};
for (const file of modelFiles) {
  const modelName = path.basename(file, '.js');
  models[modelName] = require(path.join(modelsPath, file));
}

// --------------------
// Seed data for each model
// --------------------
const seedData = async () => {
  try {
    for (const [name, Model] of Object.entries(models)) {
      // Clear existing documents
      await Model.deleteMany();

      // Insert a single dummy document per model
      let dummy = {};

      // Example default fields for common models
      switch(name.toLowerCase()) {
        case 'user':
          dummy = { name: 'Test User', email: 'test@example.com', password: '123456' };
          break;
        case 'class':
        case 'classes':
          dummy = { name: 'Math 101', students: [] };
          break;
        case 'assignment':
        case 'assignments':
          dummy = { title: 'Assignment 1', class: null, dueDate: new Date() };
          break;
        case 'attendance':
          dummy = { student: null, class: null, date: new Date(), status: 'present' };
          break;
        default:
          dummy = { sampleField: 'Sample Data' };
      }

      await Model.create(dummy);
      console.log(`Seeded ${name} collection`);
    }

    console.log('✅ All models seeded successfully!');
    process.exit(0);
  } catch (err) {
    console.error('Seeding error:', err);
    process.exit(1);
  }
};

seedData();
