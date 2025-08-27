import { Router } from "express";
import InvoiceService from "../services/InvoiceService.js";
import {
    validateCreateInvoice,
    validateUpdateInvoice,
    handleValidationErrors
} from "../middleware/validationMiddleware.js";

import authMiddleware from "../middleware/authMiddleware.js";

const router = Router();
router.use(authMiddleware);
const invoiceService = new InvoiceService();

/**
 * @swagger
 * /invoices:
 *   get:
 *     summary: Get all invoices
 *     tags: [Invoices]
 *     responses:
 *       200:
 *         description: List of all invoices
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
 *                   clientId:
 *                     type: string
 *                   status:
 *                     type: string
 *                   dueDate:
 *                     type: string
 *                     format: date-time
 *       500:
 *         description: Internal server error
 */
router.get("/", async (req, res) => {
    try {
        const invoices = await invoiceService.getAllInvoices();
        res.json(invoices);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * @swagger
 * /invoices/{id}:
 *   get:
 *     summary: Get invoice by ID
 *     tags: [Invoices]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Invoice ID
 *     responses:
 *       200:
 *         description: Invoice details
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: string
 *                 amount:
 *                   type: number
 *                 clientId:
 *                   type: string
 *                 status:
 *                   type: string
 *                 dueDate:
 *                   type: string
 *                   format: date-time
 *       404:
 *         description: Invoice not found
 *       500:
 *         description: Internal server error
 */
router.get("/:id", async (req, res) => {
    try {
        const invoice = await invoiceService.getInvoice(req.params.id);
        if (!invoice) {
            return res.status(404).json({ error: "Invoice not found" });
        }
        res.json(invoice);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * @swagger
 * /invoices:
 *   post:
 *     summary: Create new invoice
 *     tags: [Invoices]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - amount
 *               - clientId
 *               - dueDate
 *             properties:
 *               amount:
 *                 type: number
 *               clientId:
 *                 type: string
 *               status:
 *                 type: string
 *                 enum: [paid, unpaid, overdue]
 *               dueDate:
 *                 type: string
 *                 format: date-time
 *     responses:
 *       201:
 *         description: Invoice created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: string
 *                 amount:
 *                   type: number
 *                 clientId:
 *                   type: string
 *       400:
 *         description: Bad request
 *       500:
 *         description: Internal server error
 */
router.post("/", validateCreateInvoice, handleValidationErrors, async (req: any, res: any) => {
    try {
        const invoiceData = {
            ...req.body,
            created_by: req.user.id // Assigning the logged-in user
        };
        const invoice = await invoiceService.createInvoice(invoiceData);
        res.status(201).json(invoice);
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
});

/**
 * @swagger
 * /invoices/{id}:
 *   put:
 *     summary: Update invoice
 *     tags: [Invoices]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Invoice ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               amount:
 *                 type: number
 *               clientId:
 *                 type: string
 *               status:
 *                 type: string
 *                 enum: [paid, unpaid, overdue]
 *               dueDate:
 *                 type: string
 *                 format: date-time
 *     responses:
 *       200:
 *         description: Invoice updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: string
 *                 amount:
 *                   type: number
 *                 clientId:
 *                   type: string
 *       400:
 *         description: Bad request
 *       500:
 *         description: Internal server error
 */
router.put("/:id", validateUpdateInvoice, handleValidationErrors, async (req: any, res: any) => {
    try {
        const invoice = await invoiceService.updateInvoice({
            id: req.params.id,
            ...req.body
        });
        res.json(invoice);
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
});

/**
 * @swagger
 * /invoices/{id}:
 *   delete:
 *     summary: Delete invoice
 *     tags: [Invoices]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Invoice ID
 *     responses:
 *       204:
 *         description: Invoice deleted successfully
 *       400:
 *         description: Bad request
 *       500:
 *         description: Internal server error
 */
router.delete("/:id", async (req, res) => {
    try {
        await invoiceService.deleteInvoice(req.params.id);
        res.status(204).send();
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
});

/**
 * @swagger
 * /invoices/overdue:
 *   get:
 *     summary: Get overdue invoices
 *     tags: [Invoices]
 *     responses:
 *       200:
 *         description: List of overdue invoices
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
 *                   clientId:
 *                     type: string
 *                   status:
 *                     type: string
 *                   dueDate:
 *                     type: string
 *                     format: date-time
 *       500:
 *         description: Internal server error
 */
router.get("/overdue", async (req, res) => {
    try {
        const overdueInvoices = await invoiceService.getOverdueInvoices();
        res.json(overdueInvoices);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * @swagger
 * /invoices/analytics/summary:
 *   get:
 *     summary: Get invoice analytics summary
 *     tags: [Invoices]
 *     responses:
 *       200:
 *         description: Invoice analytics summary
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 totalInvoices:
 *                   type: number
 *                 totalAmount:
 *                   type: number
 *                 averageInvoice:
 *                   type: number
 *       500:
 *         description: Internal server error
 */
router.get("/analytics/summary", async (req, res) => {
    try {
        const summary = await invoiceService.getInvoiceSummary();
        res.json(summary);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

export default router;
