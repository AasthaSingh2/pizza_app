const mongoose = require('mongoose');

const pizzaSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Pizza name is required'],
      trim: true,
      minlength: [2, 'Pizza name must be at least 2 characters long'],
      maxlength: [80, 'Pizza name cannot exceed 80 characters'],
    },
    description: {
      type: String,
      required: [true, 'Pizza description is required'],
      trim: true,
      maxlength: [500, 'Pizza description cannot exceed 500 characters'],
    },
    image: {
      type: String,
      required: [true, 'Pizza image is required'],
      trim: true,
    },
    price: {
      type: Number,
      required: [true, 'Pizza price is required'],
      min: [0, 'Pizza price cannot be negative'],
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Pizza', pizzaSchema);
