import { AppDataSource } from "../data-source.js";
import { User, Role, Client, JobCard, Payment } from "../database/models/index.js";
import { Repository } from "typeorm";

class UserService {
    private userRepository: Repository<User>;
    private clientRepository: Repository<Client>;
    private jobCardRepository: Repository<JobCard>;
    private paymentRepository: Repository<Payment>;

    constructor() {
        this.userRepository = AppDataSource.getRepository(User);
        this.clientRepository = AppDataSource.getRepository(Client);
        this.jobCardRepository = AppDataSource.getRepository(JobCard);
        this.paymentRepository = AppDataSource.getRepository(Payment);
    }

    async getAuthUser(id: string): Promise<User | null> {
        return await this.userRepository.findOne({
            where: { id },
            relations: ["role"]
        });
    }

    async updateUser(userData: Partial<User>): Promise<User> {
        if (!userData.id) {
            throw new Error("User ID is required for update");
        }

        const user = await this.userRepository.findOne({ where: { id: userData.id } });
        if (!user) {
            throw new Error("User not found");
        }

        // Update only the provided fields
        Object.assign(user, userData);
        return await this.userRepository.save(user);
    }

    async getUserWorkStats(id: string): Promise<{
        totalJobs: number;
        completedJobs: number;
        pendingJobs: number;
        totalEarnings: number;
    }> {
        const user = await this.userRepository.findOne({ where: { id } });
        if (!user) {
            throw new Error("User not found");
        }

        const jobCards = await this.jobCardRepository.find({
            where: { logged_by: { id } },
            relations: ["logged_by"]
        });

        const totalJobs = jobCards.length;
        const completedJobs = jobCards.filter(job => job.status === 'completed').length;
        const pendingJobs = jobCards.filter(job => job.status !== 'completed').length;

        // Since Payment doesn't have direct relationship with JobCard in this model,
        // we'll need to calculate earnings differently
        const totalEarnings = jobCards.reduce((sum, job) => sum + (job.price || 0), 0);

        return {
            totalJobs,
            completedJobs,
            pendingJobs,
            totalEarnings
        };
    }

    async getUserClients(id: string): Promise<Client[]> {
        return await this.clientRepository.find({
            where: { added_by: { id } },
            relations: ["added_by"]
        });
    }

    async getUserJobCards(id: string): Promise<any[]> {
        return await this.jobCardRepository.find({
            where: { logged_by: { id } },
            relations: ["logged_by", "contractor"]
        });
    }

    async assignUserRole(id: string, role: Role): Promise<User> {
        const user = await this.userRepository.findOne({
            where: { id },
            relations: ["role"]
        });

        if (!user) {
            throw new Error("User not found");
        }

        user.role = role;
        return await this.userRepository.save(user);
    }

    async revokeAccess(id: string): Promise<boolean> {
        const user = await this.userRepository.findOne({ where: { id } });
        if (!user) {
            throw new Error("User not found");
        }

        // Soft delete the user by setting the deleted_at field
        await this.userRepository.softDelete(id);
        return true;
    }

    async getAllUsers(): Promise<User[]> {
        return await this.userRepository.find({
            relations: ["role"]
        });
    }
}

export default UserService;
