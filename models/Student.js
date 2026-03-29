const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true // Removes accidental spaces
    },
    email: {
      type: String,
      required: true,
      unique: true, // Prevents duplicate emails
      trim: true
    },
    faculty: {
      type: String,
      trim: true
    },
    year: {
      type: Number,
      min: 1,
      max: 4
    }
  },
  {
    timestamps: true // Automatically adds 'createdAt' and 'updatedAt'
  }
);

const Student = mongoose.model('Student', studentSchema);
module.exports = Student;