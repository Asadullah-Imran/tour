import mongoose from 'mongoose';

const expenseSchema = new mongoose.Schema(
  {
    item: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    amount: {
      type: Number,
      required: true,
      min: 0.01,
    },
    note: {
      type: String,
      trim: true,
      default: '',
      maxlength: 200,
    },
    date: {
      type: Date,
      default: Date.now,
    },
    splitAmong: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Member',
      },
    ],
  },
  { timestamps: true }
);

export default mongoose.model('Expense', expenseSchema);
