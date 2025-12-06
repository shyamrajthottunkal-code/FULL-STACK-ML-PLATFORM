const asyncHandler = require('express-async-handler');
const Dataset = require('../models/Dataset');
const path = require('path');
const fs = require('fs');

// @desc    Upload a dataset
// @route   POST /api/data/upload
// @access  Private
const uploadData = asyncHandler(async (req, res) => {
    if (!req.file) {
        res.status(400);
        throw new Error('Please upload a file');
    }

    const dataset = await Dataset.create({
        user: req.user.id,
        name: req.file.originalname,
        path: req.file.path,
        size: req.file.size,
    });

    res.status(201).json(dataset);
});

// @desc    Get all datasets
// @route   GET /api/data/list
// @access  Private
const getDatasets = asyncHandler(async (req, res) => {
    const datasets = await Dataset.find({ user: req.user.id });
    res.status(200).json(datasets);
});

// @desc    Download dataset
// @route   GET /api/data/:id/download
// @access  Private
const downloadDataset = asyncHandler(async (req, res) => {
    const dataset = await Dataset.findById(req.params.id);

    if (!dataset) {
        res.status(404);
        throw new Error('Dataset not found');
    }

    if (dataset.user.toString() !== req.user.id) {
        res.status(401);
        throw new Error('User not authorized');
    }

    const filePath = path.resolve(dataset.path);

    if (fs.existsSync(filePath)) {
        res.download(filePath);
    } else {
        res.status(404);
        throw new Error('File not found on server');
    }
});

module.exports = {
    uploadData,
    getDatasets,
    downloadDataset,
};
