import { Router } from "express";
import AuthService from "../services/AuthService.js";
import {
    validateLogin,
    validateCreatePassword,
    validateResetPassword,
    validateSendOtp,
    validateVerifyOtp,
    validateRefreshToken,
    handleValidationErrors
} from "../middleware/validationMiddleware.js";

const router = Router();
const authService = new AuthService();

/**
 * @swagger
 * /auth/login:
 *   post:
 *     summary: User login
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *               password:
 *                 type: string
 *                 format: password
 *     responses:
 *       200:
 *         description: Login successful
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 user:
 *                   $ref: '#/components/schemas/User'
 *                 accessToken:
 *                   type: string
 *                 refreshToken:
 *                   type: string
 *       400:
 *         description: Bad request - missing email or password
 *       401:
 *         description: Invalid credentials
 *       500:
 *         description: Internal server error
 */
router.post("/login", validateLogin, handleValidationErrors, async (req: any, res: any) => {
    try {
        const { email, password } = req.body;

        const result = await authService.login(email, password);
        if (!result) {
            return res.status(401).json({ error: "Invalid credentials" });
        }

        res.json({
            user: result.user,
            accessToken: result.accessToken,
            refreshToken: result.refreshToken
        });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * @swagger
 * /auth/create-password:
 *   post:
 *     summary: Create password for new user
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *               - token
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *               password:
 *                 type: string
 *                 format: password
 *               token:
 *                 type: string
 *     responses:
 *       200:
 *         description: Password created successfully
 *       400:
 *         description: Bad request - missing required fields or invalid token
 */
router.post("/create-password", validateCreatePassword, handleValidationErrors, async (req: any, res: any) => {
    try {
        const { email, password, token } = req.body;

        const success = await authService.createPassword(email, password, token);
        res.json({ message: "Password created successfully" });
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
});

/**
 * @swagger
 * /auth/reset-password:
 *   post:
 *     summary: Reset user password
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *               password:
 *                 type: string
 *                 format: password
 *     responses:
 *       200:
 *         description: Password reset successfully
 *       400:
 *         description: Bad request - missing required fields
 */
router.post("/reset-password", validateResetPassword, handleValidationErrors, async (req: any, res: any) => {
    try {
        const { email, password } = req.body;

        const success = await authService.resetPassword(email, password);
        res.json({ message: "Password reset successfully" });
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
});

/**
 * @swagger
 * /auth/send-otp:
 *   post:
 *     summary: Send OTP to user email
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *     responses:
 *       200:
 *         description: OTP sent successfully
 *       400:
 *         description: Bad request - email is required
 *       500:
 *         description: Internal server error
 */
router.post("/send-otp", validateSendOtp, handleValidationErrors, async (req: any, res: any) => {
    try {
        const { email } = req.body;

        const code = await authService.sendOtp(email);
        res.json({ message: "OTP sent successfully" });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * @swagger
 * /auth/verify-otp:
 *   post:
 *     summary: Verify OTP code
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - code
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *               code:
 *                 type: string
 *     responses:
 *       200:
 *         description: OTP verified successfully
 *       400:
 *         description: Bad request - missing required fields or invalid OTP
 */
router.post("/verify-otp", validateVerifyOtp, handleValidationErrors, async (req: any, res: any) => {
    try {
        const { email, code } = req.body;

        const success = await authService.verifyOtp(email, code);
        res.json({ message: "OTP verified successfully" });
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
});

/**
 * @swagger
 * /auth/refresh-token:
 *   post:
 *     summary: Refresh access token
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - refreshToken
 *             properties:
 *               refreshToken:
 *                 type: string
 *     responses:
 *       200:
 *         description: New access token generated
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 accessToken:
 *                   type: string
 *       400:
 *         description: Bad request - refresh token is required
 *       401:
 *         description: Invalid refresh token
 */
router.post("/refresh-token", validateRefreshToken, handleValidationErrors, async (req: any, res: any) => {
    try {
        const { refreshToken } = req.body;

        const result = await authService.refreshToken(refreshToken);
        if (!result) {
            return res.status(401).json({ error: "Invalid refresh token" });
        }

        res.json({ accessToken: result.accessToken });
    } catch (error: any) {
        res.status(401).json({ error: error.message });
    }
});

export default router;
