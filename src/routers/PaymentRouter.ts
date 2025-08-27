import { Router } from "express";
import PaymentService from "../services/PaymentService.js";
import {
    validateCreatePayment,
    validateUpdatePayment,
    handleValidationErrors
} from "../middleware/validationMiddleware.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = Router();
router.use(authMiddleware);
const paymentService = new PaymentService();

/**
 * @swagger
 * /payments:
 *   get:
 *     summary: Get all payments
 *     tags: [Payments]
 *     responses:
 *       200:
 *         description: List of all payments
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: string
 *                 amount:
 *                   type: number
 *                 invoiceId:
 *                   type: string
 *                   status:
 *                     type: string
 *                   date:
 *                     type: string
 *                     format: date-time
 *       500:
 *         description: Internal server error
 */
router.get("/", async (req, res) => {
    try {
        const payments = await paymentService.getAllPayments();
        res.json(payments);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});


/**
 * @swagger
 * /payments/recent:
 *   get:
 *     summary: Get recent payments
 *     tags: [Payments]
 *     parameters:
 *       - in: query
 *         name: limit
 *         required: false
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Number of recent payments to retrieve
 *     responses:
 *       200:
 *         description: List of recent payments
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: string
 *                   amount:
 *                     type: number
 *                   invoiceId:
 *                     type: string
 *                   status:
 *                     type: string
 *                   date:
 *                     type: string
 *                     format: date-time
 *       500:
 *         description: Internal server error
 */
router.get("/recent", async (req, res) => {
    try {
        const limit = req.query.limit ? parseInt(req.query.limit as string) : 10;
        const payments = await paymentService.getRecentPayments(limit);
        res.json(payments);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});


/**
 * @swagger
 * /payments/{id}:
 *   get:
 *     summary: Get payment by ID
 *     tags: [Payments]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Payment ID
 *     responses:
 *       200:
 *         description: Payment details
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: string
 *                 amount:
 *                   type: number
 *                 invoiceId:
 *                   type: string
 *                 status:
 *                   type: string
 *                 date:
 *                   type: string
 *                   format: date-time
 *       404:
 *         description: Payment not found
 *       500:
 *         description: Internal server error
 */
router.get("/:id", async (req, res) => {
    try {
        const payment = await paymentService.getPayment(req.params.id);
        if (!payment) {
            return res.status(404).json({ error: "Payment not found" });
        }
        res.json(payment);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * @swagger
 * /payments:
 *   post:
 *     summary: Create new payment
 *     tags: [Payments]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - amount
 *               - invoiceId
 *               - date
 *             properties:
 *               amount:
 *                 type: number
 *               invoiceId:
 *                 type: string
 *               status:
 *                 type: string
 *                 enum: [paid, pending, failed]
 *               date:
 *                 type: string
 *                 format: date-time
 *     responses:
 *       201:
 *         description: Payment created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: string
 *                 amount:
 *                   type: number
 *                 invoiceId:
 *                   type: string
 *       400:
 *         description: Bad request
 *       500:
 *         description: Internal server error
 */
router.post("/", validateCreatePayment, handleValidationErrors, async (req: any, res: any) => {
    try {
        const payment = await paymentService.createPayment(req.body);
        res.status(201).json(payment);
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
});

/**
 * @swagger
 * /payments/{id}:
 *   put:
 *     summary: Update payment
 *     tags: [Payments]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Payment ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               amount:
 *                 type: number
 *               invoiceId:
 *                 type: string
 *               status:
 *                 type: string
 *                 enum: [paid, pending, failed]
 *               date:
 *                 type: string
 *                 format: date-time
 *     responses:
 *       200:
 *         description: Payment updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: string
 *                 amount:
 *                   type: number
 *                 invoiceId:
 *                   type: string
 *       400:
 *         description: Bad request
 *       500:
 *         description: Internal server error
 */
router.put("/:id", validateUpdatePayment, handleValidationErrors, async (req: any, res: any) => {
    try {
        const payment = await paymentService.updatePayment({
            id: req.params.id,
            ...req.body
        });
        res.json(payment);
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
});

/**
 * @swagger
 * /payments/{id}:
 *   delete:
 *     summary: Delete payment
 *     tags: [Payments]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Payment ID
 *     responses:
 *       204:
 *         description: Payment deleted successfully
 *       400:
 *         description: Bad request
 *       500:
 *         description: Internal server error
 */
router.delete("/:id", async (req, res) => {
    try {
        await paymentService.deletePayment(req.params.id);
        res.status(204).send();
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
});

/**
 * @swagger
 * /payments/invoice/{invoiceId}:
 *   get:
 *     summary: Get payments by invoice
 *     tags: [Payments]
 *     parameters:
 *       - in: path
 *         name: invoiceId
 *         required: true
 *         schema:
 *           type: string
 *         description: Invoice ID
 *     responses:
 *       200:
 *         description: List of payments for the invoice
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: string
 *                   amount:
 *                     type: number
 *                   status:
 *                     type: string
 *                   date:
 *                     type: string
 *                     format: date-time
 *       500:
 *         description: Internal server error
 */
router.get("/invoice/:invoiceId", async (req, res) => {
    try {
        const payments = await paymentService.getPaymentsByInvoice(req.params.invoiceId);
        res.json(payments);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * @swagger
 * /payments/analytics/summary:
 *   get:
 *     summary: Get payment analytics summary
 *     tags: [Payments]
 *     responses:
 *       200:
 *         description: Payment analytics summary
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 totalPayments:
 *                   type: number
 *                 totalAmount:
 *                   type: number
 *                 averagePayment:
 *                   type: number
 *       500:
 *         description: Internal server error
 */
router.get("/analytics/summary", async (req, res) => {
    try {
        const summary = await paymentService.getPaymentSummary();
        res.json(summary);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * @swagger
 * /payments/analytics/stats:
 *   get:
 *     summary: Get payment statistics
 *     tags: [Payments]
 *     responses:
 *       200:
 *         description: Payment statistics
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 averagePayment:
 *                   type: number
 *                 highestPayment:
 *                   type: number
 *                 lowestPayment:
 *                   type: number
 *                 paymentCount:
 *                   type: number
 *       500:
 *         description: Internal server error
 */
router.get("/analytics/stats", async (req, res) => {
    try {
        const stats = await paymentService.getPaymentStats();
        res.json(stats);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

export default router;
