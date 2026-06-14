const express = require("express");
const { body } = require('express-validator');
const router = express.Router();
const userController = require('../controllers/user.controller');
const contentController = require('../controllers/content.controller');
const { authenticate, authorizeAdmin, authorizeAdminOrSelf } = require('../middlewares/auth.middleware');
const { validate } = require('../middlewares/validation.middleware');

// User-related
router.put('/update-user', authenticate, userController.updateUser);
router.post('/register', [
  body('nombre').notEmpty(),
  body('correo').isEmail(),
  body('password').isLength({ min: 6 }),
  validate
], userController.register);
router.get('/user', authenticate, userController.getUser);
router.get('/me', authenticate, userController.me);
router.get('/nicks', userController.checkNick);
router.get('/check-email', userController.checkEmail);
router.post('/login', [ body('correo').isEmail(), body('password').notEmpty(), validate ], userController.login);
router.get('/users', authenticate, userController.getUsers);
router.delete('/user/:userId', authenticate, authorizeAdminOrSelf, userController.deleteUser);

// Content / RSS / Admin
router.post('/add-rss', authenticate, contentController.addRss);
router.get('/rss', contentController.getRss);
router.get('/user-rss', authenticate, contentController.getUserRss);
router.get('/stats/users', authenticate, contentController.statsUsers);
router.get('/stats/rss', contentController.statsRss);
router.post('/rss', authenticate, authorizeAdmin, contentController.createRss);
router.delete('/rss/:id', authenticate, authorizeAdmin, contentController.deleteRss);
router.post('/reset-db', authenticate, authorizeAdmin, contentController.resetDb);

module.exports = router;
