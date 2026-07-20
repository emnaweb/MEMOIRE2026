const router = require('express').Router();

const userController = require('../controllers/userController');
const auth = require('../middleware/authMiddleware');
const adminOnly = require('../middleware/adminMiddleware');

// 🔐 PROFILE ROUTES (any authenticated user)
router.get('/me', auth, userController.getProfile);
router.put('/me', auth, userController.updateProfile);
router.put('/me/password', auth, userController.changePassword);

// 🔐 ADMIN ONLY — TEAM MANAGEMENT
router.get('/', auth, adminOnly, userController.getAllUsers);
router.post('/', auth, adminOnly, userController.inviteUser);
router.put('/:id/role', auth, adminOnly, userController.updateUserRole);
router.delete('/:id', auth, adminOnly, userController.deleteUser);

module.exports = router;