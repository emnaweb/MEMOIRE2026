const router = require('express').Router();

const energyController = require('../controllers/energyController');
const auth = require('../middleware/authMiddleware');

// 🔐 PROTECTED ROUTES
router.post('/', auth, energyController.addEnergyData);
router.get('/', auth, energyController.getEnergyData);
router.get('/devices', auth, energyController.getDevices);
router.delete('/devices/:deviceId', auth, energyController.deleteDevice);
router.delete('/:id', auth, energyController.deleteEnergyData);

module.exports = router;