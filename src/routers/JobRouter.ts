import { Router } from "express";
import JobService from "../services/JobService.js";
import { generateSlug } from "../utils/index.js";
import ClientService from "../services/ClientService.js";

import authMiddleware from "../middleware/authMiddleware.js";

const router = Router();
router.use(authMiddleware);
const jobService = new JobService();
const clientService = new ClientService();

/**
 * @swagger
 * /jobs:
 *   post:
 *     summary: Create a new job
 *     tags: [Jobs]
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
 *     responses:
 *       201:
 *         description: Job created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Job'
 *       400:
 *         description: Bad request
 *       500:
 *         description: Internal server error
 */
router.post("/", async (req: any, res: any) => {
    try {
        const count = await jobService.getAllJobs();

        const client = await clientService.createClient({
            name: req.body.client.name,
            email: req.body.client.email,
            phoneNumber: req.body.client.phoneNumber,
            location: req.body.client.location
        });
        console.log(client);


        const job = await jobService.createJob({
            title: req.body.title,
            description: req.body.description,
            due_date: req.body.due_date,
            priority: req.body.priority,
            status: req.body.status,
            slug: generateSlug('JOB', count.length, Math.max(count.length.toString().length, 3)),
            client,
            added_by: req.user.id // Assigning the logged-in user
        });


        res.status(201).json(job);
    } catch (error: any) {
        console.log(error);

        res.status(400).json({ error: error.message });
    }
});

/**
 * @swagger
 * /jobs:
 *   get:
 *     summary: Get all jobs
 *     tags: [Jobs]
 *     responses:
 *       200:
 *         description: List of jobs
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Job'
 *       500:
 *         description: Internal server error
 */
router.get("/", async (req, res) => {
    try {
        const jobs = await jobService.getAllJobs(); // Assuming this method exists
        res.json(jobs);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

export default router;
