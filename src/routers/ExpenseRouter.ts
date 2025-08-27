import { Router } from "express";
import ExpenseService from "../services/ExpenseService.js";
import {
    validateCreateExpense,
    validateUpdateExpense,
    handleValidationErrors
} from "../middleware/validationMiddleware.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = Router();
router.use(authMiddleware);
const expenseService = new ExpenseService();

/**
 * @swagger
 * /expenses:
 *   get:
 *     summary: Get all expenses
 *     tags: [Expenses]
 *     responses:
 *       200:
 *         description: List of all expenses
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
 *                   description:
 *                     type: string
 *                   category:
 *                     type: string
 *                   date:
 *                     type: string
 *                     format: date-time
 *       500:
 *         description: Internal server error
 */
router.get("/", async (req, res) => {
    try {
        const expenses = await expenseService.getAllExpenses();
        res.json(expenses);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * @swagger
 * /expenses/{id}:
 *   get:
 *     summary: Get expense by ID
 *     tags: [Expenses]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Expense ID
 *     responses:
 *       200:
 *         description: Expense details
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: string
 *                 amount:
 *                   type: number
 *                 description:
 *                   type: string
 *                 category:
 *                   type: string
 *                 date:
 *                   type: string
 *                   format: date-time
 *       404:
 *         description: Expense not found
 *       500:
 *         description: Internal server error
 */
router.get("/:id", async (req, res) => {
    try {
        const expense = await expenseService.getExpense(req.params.id);
        if (!expense) {
            return res.status(404).json({ error: "Expense not found" });
        }
        res.json(expense);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * @swagger
 * /expenses:
 *   post:
 *     summary: Create new expense
 *     tags: [Expenses]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - amount
 *               - description
 *               - category
 *             properties:
 *               amount:
 *                 type: number
 *               description:
 *                 type: string
 *               category:
 *                 type: string
 *               supplierId:
 *                 type: string
 *               contractorId:
 *                 type: string
 *               date:
 *                 type: string
 *                 format: date-time
 *     responses:
 *       201:
 *         description: Expense created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: string
 *                 amount:
 *                   type: number
 *                 description:
 *                   type: string
 *       400:
 *         description: Bad request
 *       500:
 *         description: Internal server error
 */
router.post("/", validateCreateExpense, handleValidationErrors, async (req: any, res: any) => {
    try {
        const expense = await expenseService.createExpense(req.body);
        res.status(201).json(expense);
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
});

/**
 * @swagger
 * /expenses/{id}:
 *   put:
 *     summary: Update expense
 *     tags: [Expenses]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Expense ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               amount:
 *                 type: number
 *               description:
 *                 type: string
 *               category:
 *                 type: string
 *               supplierId:
 *                 type: string
 *               contractorId:
 *                 type: string
 *               date:
 *                 type: string
 *                 format: date-time
 *     responses:
 *       200:
 *         description: Expense updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: string
 *                 amount:
 *                   type: number
 *                 description:
 *                   type: string
 *       400:
 *         description: Bad request
 *       500:
 *         description: Internal server error
 */
router.put("/:id", validateUpdateExpense, handleValidationErrors, async (req: any, res: any) => {
    try {
        const expense = await expenseService.updateExpense({
            id: req.params.id,
            ...req.body
        });
        res.json(expense);
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
});

/**
 * @swagger
 * /expenses/{id}:
 *   delete:
 *     summary: Delete expense
 *     tags: [Expenses]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Expense ID
 *     responses:
 *       204:
 *         description: Expense deleted successfully
 *       400:
 *         description: Bad request
 *       500:
 *         description: Internal server error
 */
router.delete("/:id", async (req, res) => {
    try {
        await expenseService.deleteExpense(req.params.id);
        res.status(204).send();
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
});

/**
 * @swagger
 * /expenses/supplier/{supplierId}:
 *   get:
 *     summary: Get expenses by supplier
 *     tags: [Expenses]
 *     parameters:
 *       - in: path
 *         name: supplierId
 *         required: true
 *         schema:
 *           type: string
 *         description: Supplier ID
 *     responses:
 *       200:
 *         description: List of expenses for the supplier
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
 *                   description:
 *                     type: string
 *                   category:
 *                     type: string
 *       500:
 *         description: Internal server error
 */
router.get("/supplier/:supplierId", async (req, res) => {
    try {
        const expenses = await expenseService.getExpensesBySupplier(req.params.supplierId);
        res.json(expenses);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * @swagger
 * /expenses/contractor/{contractorId}:
 *   get:
 *     summary: Get expenses by contractor
 *     tags: [Expenses]
 *     parameters:
 *       - in: path
 *         name: contractorId
 *         required: true
 *         schema:
 *           type: string
 *         description: Contractor ID
 *     responses:
 *       200:
 *         description: List of expenses for the contractor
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
 *                   description:
 *                     type: string
 *                   category:
 *                     type: string
 *       500:
 *         description: Internal server error
 */
router.get("/contractor/:contractorId", async (req, res) => {
    try {
        const expenses = await expenseService.getExpensesByContractor(req.params.contractorId);
        res.json(expenses);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * @swagger
 * /expenses/analytics/summary:
 *   get:
 *     summary: Get expense analytics summary
 *     tags: [Expenses]
 *     responses:
 *       200:
 *         description: Expense analytics summary
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 totalExpenses:
 *                   type: number
 *                 totalByCategory:
 *                   type: object
 *                 monthlyBreakdown:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       month:
 *                         type: string
 *                       total:
 *                         type: number
 *       500:
 *         description: Internal server error
 */
router.get("/analytics/summary", async (req, res) => {
    try {
        const summary = await expenseService.getExpenseSummary();
        res.json(summary);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * @swagger
 * /expenses/analytics/stats:
 *   get:
 *     summary: Get expense statistics
 *     tags: [Expenses]
 *     responses:
 *       200:
 *         description: Expense statistics
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 averageExpense:
 *                   type: number
 *                 highestExpense:
 *                   type: number
 *                 lowestExpense:
 *                   type: number
 *                 expenseCount:
 *                   type: number
 *       500:
 *         description: Internal server error
 */
router.get("/analytics/stats", async (req, res) => {
    try {
        const stats = await expenseService.getExpenseStats();
        res.json(stats);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * @swagger
 * /expenses/recent:
 *   get:
 *     summary: Get recent expenses
 *     tags: [Expenses]
 *     parameters:
 *       - in: query
 *         name: limit
 *         required: false
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Number of recent expenses to retrieve
 *     responses:
 *       200:
 *         description: List of recent expenses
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
 *                   description:
 *                     type: string
 *                   category:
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
        const expenses = await expenseService.getRecentExpenses(limit);
        res.json(expenses);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

export default router;
