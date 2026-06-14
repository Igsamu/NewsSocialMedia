const express = require("express");
const router = express.Router();
const userController = require('../controllers/user.controller');
const contentController = require('../controllers/content.controller');

// User-related
router.put('/update-user', userController.updateUser);
router.post('/register', userController.register);
router.get('/user', userController.getUser);
router.get('/nicks', userController.checkNick);
router.get('/check-email', userController.checkEmail);
router.post('/login', userController.login);
router.get('/users', userController.getUsers);
router.delete('/user/:userId', userController.deleteUser);

// Content / RSS / Admin
router.post('/add-rss', contentController.addRss);
router.get('/rss', contentController.getRss);
router.get('/user-rss', contentController.getUserRss);
router.get('/stats/users', contentController.statsUsers);
router.get('/stats/rss', contentController.statsRss);
router.post('/rss', contentController.createRss);
router.delete('/rss/:id', contentController.deleteRss);
router.post('/reset-db', contentController.resetDb);

module.exports = router;
