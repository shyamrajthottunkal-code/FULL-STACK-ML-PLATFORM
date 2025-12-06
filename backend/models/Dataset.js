const mongoose = require('mongoose');

const datasetSchema = mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'User',
    },
    name: {
        type: String,
        required: true,
    },
    path: {
        type: String,
        required: true,
    },
    size: {
        type: Number,
        required: true,
    },
}, {
    timestamps: true,
});

const Dataset = mongoose.model('Dataset', datasetSchema);

module.exports = Dataset;
