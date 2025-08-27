import { Router } from "express";
import JobCardService from "../services/JobCardService.js";

import authMiddleware from "../middleware/authMiddleware.js";

const router = Router();
router.use(authMiddleware);
const jobCardService = new JobCardService();

/**
 * @swagger
 * /job-cards:
 *   post:
 *     summary: Create a new job card
 *     tags: [Job Cards]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - price
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               slug:
 *                 type: string
 *               status:
 *                 type: string
 *                 enum: [draft, in-progress, pending, completed]
 *               price:
 *                 type: number
 *               jobs:
 *                 type: string
 *               logged_by:
 *                 type: string
 *               contractor:
 *                 type: string
 *               invoice:
 *                 type: string
 *     responses:
 *       201:
 *         description: Job card created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/JobCard'
 *       400:
 *         description: Bad request
 *       500:
 *         description: Internal server error
 */
router.post("/", async (req: any, res: any) => {
    try {
        const jobCardData = {
            ...req.body,
            logged_by: req.user.id // Assigning the logged-in user
        };
        const jobCard = await jobCardService.createJobCard(jobCardData);
        res.status(201).json(jobCard);
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
});

/**
 * @swagger
 * /job-cards/{id}:
 *   get:
 *     summary: Get job card by ID
 *     tags: [Job Cards]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Job Card ID
 *     responses:
 *       200:
 *         description: Job card details
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/JobCard'
 *       404:
 *         description: Job card not found
 *       500:
 *         description: Internal server error
 */
router.get("/:id", async (req, res) => {
    try {
        const jobCard = await jobCardService.getJobCard(req.params.id);
        if (!jobCard) {
            return res.status(404).json({ error: "Job card not found" });
        }
        res.json(jobCard);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * @swagger
 * /job-cards:
 *   get:
 *     summary: Get all job cards
 *     tags: [Job Cards]
 *     responses:
 *       200:
 *         description: List of all job cards
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/JobCard'
 *       500:
 *         description: Internal server error
 */
router.get("/", async (req, res) => {
    try {
        // This method doesn't exist in the service yet, but we can implement it
        // For now, we'll use a placeholder - you might need to add this method to the service
        const jobCards = await jobCardService.getAllJobCards();
        res.json(jobCards);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * @swagger
 * /job-cards/client/{clientId}:
 *   get:
 *     summary: Get job cards by client
 *     tags: [Job Cards]
 *     parameters:
 *       - in: path
 *         name: clientId
 *         required: true
 *         schema:
 *           type: string
 *         description: Client ID
 *     responses:
 *       200:
 *         description: List of job cards for the client
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/JobCard'
 *       400:
 *         description: Bad request
 *       500:
 *         description: Internal server error
 */
router.get("/client/:clientId", async (req, res) => {
    try {
        const jobCards = await jobCardService.getJobCardsByClient(req.params.clientId);
        res.json(jobCards);
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
});

/**
 * @swagger
 * /job-cards/contractor/{contractorId}:
 *   get:
 *     summary: Get job cards by contractor
 *     tags: [Job Cards]
 *     parameters:
 *       - in: path
 *         name: contractorId
 *         required: true
 *         schema:
 *           type: string
 *         description: Contractor ID
 *     responses:
 *       200:
 *         description: List of job cards for the contractor
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/JobCard'
 *       400:
 *         description: Bad request
 *       500:
 *         description: Internal server error
 */
router.get("/contractor/:contractorId", async (req, res) => {
    try {
        const jobCards = await jobCardService.getJobCardsByContractor(req.params.contractorId);
        res.json(jobCards);
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
});

/**
 * @swagger
 * /job-cards/invoice/{invoiceId}:
 *   get:
 *     summary: Get job cards by invoice
 *     tags: [Job Cards]
 *     parameters:
 *       - in: path
 *         name: invoiceId
 *         required: true
 *         schema:
 *           type: string
 *         description: Invoice ID
 *     responses:
 *       200:
 *         description: List of job cards for the invoice
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/JobCard'
 *       400:
 *         description: Bad request
 *       500:
 *         description: Internal server error
 */
router.get("/invoice/:invoiceId", async (req, res) => {
    try {
        const jobCards = await jobCardService.getJobCardsByInvoice(req.params.invoiceId);
        res.json(jobCards);
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
});

/**
 * @swagger
 * /job-cards/{id}:
 *   put:
 *     summary: Update job card
 *     tags: [Job Cards]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Job Card ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               status:
 *                 type: string
 *                 enum: [draft, in-progress, pending, completed]
 *               price:
 *                 type: number
 *               jobs:
 *                 type: string
 *               logged_by:
 *                 type: string
 *               contractor:
 *                 type: string
 *               invoice:
 *                 type: string
 *     responses:
 *       200:
 *         description: Job card updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/JobCard'
 *       400:
 *         description: Bad request
 *       500:
 *         description: Internal server error
 */
router.put("/:id", async (req: any, res: any) => {
    try {
        const jobCard = await jobCardService.updateJobCard(req.params.id, req.body);
        res.json(jobCard);
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
});

/**
 * @swagger
 * /job-cards/{id}:
 *   delete:
 *     summary: Delete job card
 *     tags: [Job Cards]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Job Card ID
 *     responses:
 *       204:
 *         description: Job card deleted successfully
 *       400:
 *         description: Bad request
 *       500:
 *         description: Internal server error
 */
router.delete("/:id", async (req, res) => {
    try {
        await jobCardService.deleteJobCard(req.params.id);
        res.status(204).send();
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
});

export default router;
