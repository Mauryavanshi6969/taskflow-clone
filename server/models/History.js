const mongoose = require('mongoose');

const historySchema = new mongoose.Schema(
  {
    action: {
      type: String,
      required: true, // e.g. 'Created', 'Deleted', 'Updated'
    },
    entityType: {
      type: String,
      required: true, // e.g. 'Project', 'Task'
    },
    entityName: {
      type: String,
      required: true,
    },
    user: {
      type: String, // display name of the user who acted
      required: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('History', historySchema);
