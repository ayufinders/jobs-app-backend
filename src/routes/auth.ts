import express from 'express';
const router = express.Router();

import { signupHandler, loginHandler } from '../controllers/authController.js';
import { loginSchema, signupSchema, validateBody } from '../middlewares/validation.js';


// -------------------
// Routes
// -------------------

/**
 * @route   POST /auth/signup
 * @desc    Register new user with email & password
 * @access  Public
 */
router.post('/signup', validateBody(signupSchema), signupHandler);

/**
 * @route   POST /auth/login
 * @desc    Authenticate user with email & password
 * @access  Public
 */
router.post('/login', validateBody(loginSchema), loginHandler);

export default router;
