const router = require('express').Router();

const kpiController = require('../controllers/kpiController');
const auth = require('../middleware/authMiddleware');

// 🔐 PROTECTED KPI ROUTE
router.get('/', auth, kpiController.getKPI);

module.exports = router;