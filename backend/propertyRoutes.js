const express = require('express');
const router = express.Router();
const {
  getAllProperties,
  getPropertyById,
  createProperty,
  updateProperty,
  deleteProperty
} = require('./propertyController');
const { protect, authorize } = require('./middleware/authMiddleware');

router.get('/', getAllProperties);
router.get('/:id', getPropertyById);
router.post('/', protect, authorize('admin'), createProperty);
router.put('/:id', protect, authorize('admin'), updateProperty);
router.delete('/:id', protect, authorize('admin'), deleteProperty);

module.exports = router;