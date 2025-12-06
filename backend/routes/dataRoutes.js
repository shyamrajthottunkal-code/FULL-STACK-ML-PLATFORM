const express = require('express');
const router = express.Router();
const { uploadData, getDatasets, downloadDataset } = require('../controllers/dataController');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.post('/upload', protect, upload.single('file'), uploadData);
router.get('/list', protect, getDatasets);
router.get('/:id/download', protect, downloadDataset);

module.exports = router;
