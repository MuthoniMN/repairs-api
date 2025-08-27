import { Router } from "express";
import StockService from "../services/StockService.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = Router();
router.use(authMiddleware);
const stockService = new StockService();

/**
 * @swagger
 * /stocks:
 *   get:
 *     summary: Get all stocks
 *     tags: [Stocks]
 *     responses:
 *       200:
 *         description: List of all stocks
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: string
 *                   product:
 *                     type: object
 *                   supplier:
 *                     type: object
 *                   amount:
 *                     type: number
 *       500:
 *         description: Internal server error
 */
router.get("/", async (req, res) => {
    try {
        const stocks = await stockService.getAllStocks();
        res.json(stocks);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * @swagger
 * /stocks/{id}:
 *   get:
 *     summary: Get stock by ID
 *     tags: [Stocks]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Stock ID
 *     responses:
 *       200:
 *         description: Stock details
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: string
 *                 product:
 *                   type: object
 *                 supplier:
 *                   type: object
 *                 amount:
 *                   type: number
 *       404:
 *         description: Stock not found
 *       500:
 *         description: Internal server error
 */
router.get("/:id", async (req, res) => {
    try {
        const stock = await stockService.getStock(req.params.id);
        if (!stock) {
            return res.status(404).json({ error: "Stock not found" });
        }
        res.json(stock);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * @swagger
 * /stocks:
 *   post:
 *     summary: Create new stock
 *     tags: [Stocks]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - product
 *               - amount
 *             properties:
 *               product:
 *                 type: object
 *               amount:
 *                 type: number
 *     responses:
 *       201:
 *         description: Stock created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: string
 *                 product:
 *                   type: object
 *                 supplier:
 *                   type: object
 *                 amount:
 *                   type: number
 *       400:
 *         description: Bad request
 *       500:
 *         description: Internal server error
 */
router.post("/", async (req, res) => {
    try {
        const stock = await stockService.createStock(req.body);
        res.status(201).json(stock);
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
});

/**
 * @swagger
 * /stocks/{id}:
 *   put:
 *     summary: Update stock
 *     tags: [Stocks]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Stock ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               product:
 *                 type: object
 *               amount:
 *                 type: number
 *     responses:
 *       200:
 *         description: Stock updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: string
 *                 product:
 *                   type: object
 *                 supplier:
 *                   type: object
 *                 amount:
 *                   type: number
 *       400:
 *         description: Bad request
 *       500:
 *         description: Internal server error
 */
router.put("/:id", async (req, res) => {
    try {
        const stock = await stockService.updateStock({
            id: req.params.id,
            ...req.body
        });
        res.json(stock);
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
});

/**
 * @swagger
 * /stocks/{id}:
 *   delete:
 *     summary: Delete stock
 *     tags: [Stocks]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Stock ID
 *     responses:
 *       204:
 *         description: Stock deleted successfully
 *       400:
 *         description: Bad request
 *       500:
 *         description: Internal server error
 */
router.delete("/:id", async (req, res) => {
    try {
        await stockService.deleteStock(req.params.id);
        res.status(204).send();
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
});

/**
 * @swagger
 * /stocks/supplier/{supplierId}:
 *   get:
 *     summary: Get stocks by supplier
 *     tags: [Stocks]
 *     parameters:
 *       - in: path
 *         name: supplierId
 *         required: true
 *         schema:
 *           type: string
 *         description: Supplier ID
 *     responses:
 *       200:
 *         description: List of stocks for the supplier
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: string
 *                   product:
 *                     type: object
 *                   supplier:
 *                     type: object
 *                   amount:
 *                     type: number
 *       500:
 *         description: Internal server error
 */
router.get("/supplier/:supplierId", async (req, res) => {
    try {
        const stocks = await stockService.getStocksBySupplier(req.params.supplierId);
        res.json(stocks);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * @swagger
 * /stocks/product/{productId}:
 *   get:
 *     summary: Get stocks by product
 *     tags: [Stocks]
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema:
 *           type: string
 *         description: Product ID
 *     responses:
 *       200:
 *         description: List of stocks for the product
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: string
 *                   product:
 *                     type: object
 *                   supplier:
 *                     type: object
 *                   amount:
 *                     type: number
 *       500:
 *         description: Internal server error
 */
router.get("/product/:productId", async (req, res) => {
    try {
        const stocks = await stockService.getStocksByProduct(req.params.productId);
        res.json(stocks);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * @swagger
 * /stocks/low-stock:
 *   get:
 *     summary: Get low stock items
 *     tags: [Stocks]
 *     responses:
 *       200:
 *         description: List of low stock items
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: string
 *                   product:
 *                     type: object
 *                   supplier:
 *                     type: object
 *                   amount:
 *                     type: number
 *       500:
 *         description: Internal server error
 */
router.get("/low-stock", async (req, res) => {
    try {
        const lowStockItems = await stockService.getLowStockItems();
        res.json(lowStockItems);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * @swagger
 * /stocks/value:
 *   get:
 *     summary: Get total stock value
 *     tags: [Stocks]
 *     responses:
 *       200:
 *         description: Total value of all stock
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 totalValue:
 *                   type: number
 *       500:
 *         description: Internal server error
 */
router.get("/value", async (req, res) => {
    try {
        const totalValue = await stockService.getStockValue();
        res.json({ totalValue });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

export default router;
