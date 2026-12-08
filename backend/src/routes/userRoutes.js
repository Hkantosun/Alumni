const express = require('express');
const router = express.Router();
const UserController = require('../controllers/userController');
const { signedIn, adminOnly, userSelf, updateUser } = require('../middlewares/accessMiddleware');

/**
 * Web Page Routes for User resources & HTML Views (Full Web CRUD)
 */

// 1. READ ALL - Render User List Page
router.get('/users', signedIn, UserController.renderUserList);

// 2. CREATE - Create User via Web Action Form
router.post('/users', adminOnly, UserController.createUser);

// 3. EDIT FORM - Render Edit User Form Page (must come before /users/:id)
router.get('/users/:id/edit', userSelf, UserController.renderEditForm);

// 4. READ ONE - Render User Detail Page
router.get('/users/:id', signedIn, UserController.renderUserDetail);

// 5. UPDATE - Update User via Web Action (Form POST & HTTP PUT)
router.post('/users/:id/update', updateUser, UserController.updateUser);
router.put('/users/:id', updateUser, UserController.updateUser);

// 6. DELETE - Delete User via Web Action (Form POST & HTTP DELETE)
router.post('/users/:id/delete', adminOnly, UserController.deleteUser);
router.delete('/users/:id', adminOnly, UserController.deleteUser);

// Static Web Pages
router.get('/home', UserController.renderHome);
router.get('/about', UserController.renderAbout);

module.exports = router;
