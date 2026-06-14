const express = require("express");
const router = express.Router();
const userController = require('../controllers/user.controller');

router.put('/update-user', userController.updateUser);
router.post('/register', userController.register);
router.get('/user', userController.getUser);
router.get('/nicks', userController.checkNick);
router.get('/check-email', userController.checkEmail);
router.post('/login', userController.login);
router.post('/add-rss', userController.addRss);
router.get('/rss', userController.getRss);
router.get('/user-rss', userController.getUserRss);
router.get('/stats/users', userController.statsUsers);
router.get('/stats/rss', userController.statsRss);
router.get('/users', userController.getUsers);
router.delete('/user/:userId', userController.deleteUser);
router.post('/reset-db', userController.resetDb);
router.post('/rss', userController.createRss);
router.delete('/rss/:id', userController.deleteRss);

module.exports = router;
