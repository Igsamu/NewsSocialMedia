const express = require("express");
const { body } = require('express-validator');
const router = express.Router();
const userController = require('../controllers/user.controller');
const contentController = require('../controllers/content.controller');
const { validate } = require('../middlewares/validation.middleware');

router.put('/update-user', userController.updateUser);

router.post('/register', [
  body('nombre').notEmpty(),
  body('correo').isEmail(),
  body('password').isLength({ min: 6 }),
  validate
], userController.register);

router.post('/verify-code', [
  body('codigoIntroducido').notEmpty(),
  body('tokenTemporal').notEmpty(),
  body('datosUsuario').notEmpty(),
  validate
], userController.verifyCode);

router.get('/user', userController.getUser);
router.get('/nicks', userController.checkNick);
router.get('/check-email', userController.checkEmail);
router.post('/login', [ body('correo').isEmail(), body('password').notEmpty(), validate ], userController.login);
router.get('/users', userController.getUsers);
router.delete('/user/:userId', userController.deleteUser);
router.post('/forgot-password', userController.forgotPassword);
router.post('/reset-password', userController.resetPassword);

router.post('/add-rss', contentController.addRss);
router.get('/rss', contentController.getRss);
router.get('/user-rss', contentController.getUserRss);
router.get('/stats/users', contentController.statsUsers);
router.get('/stats/rss', contentController.statsRss);
router.post('/rss', contentController.createRss);
router.delete('/rss/:id', contentController.deleteRss);
router.post('/reset-db', contentController.resetDb);

module.exports = router;