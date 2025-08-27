import { AppDataSource } from "../data-source.js";
import { Invite, Role } from "../database/models/index.js";
import { Repository } from "typeorm";

class InviteService {
    private inviteRepository: Repository<Invite>;

    constructor() {
        this.inviteRepository = AppDataSource.getRepository(Invite);
    }

    async createInvite(inviteData: Partial<Invite>): Promise<Invite> {
        const invite = this.inviteRepository.create(inviteData);
        return await this.inviteRepository.save(invite);
    }

    async fetchInviteByEmail(email: string): Promise<Invite | null> {
        return await this.inviteRepository.findOne({
            where: { email },
            relations: ["role", "company", "added_by"]
        });
    }

    async fetchInvite(id: string): Promise<Invite | null> {
        return await this.inviteRepository.findOne({
            where: { id },
            relations: ["role", "company", "added_by"]
        });
    }

    async updateInvite(inviteData: Partial<Invite>): Promise<Invite> {
        if (!inviteData.id) {
            throw new Error("Invite ID is required for update");
        }

        const invite = await this.inviteRepository.findOne({ where: { id: inviteData.id } });
        if (!invite) {
            throw new Error("Invite not found");
        }

        Object.assign(invite, inviteData);
        return await this.inviteRepository.save(invite);
    }

    async deleteInvite(id: string): Promise<boolean> {
        const invite = await this.inviteRepository.findOne({ where: { id } });
        if (!invite) {
            throw new Error("Invite not found");
        }

        await this.inviteRepository.softDelete(id);
        return true;
    }

    async getAllInvites(): Promise<Invite[]> {
        return await this.inviteRepository.find({
            relations: ["role", "company", "invited_by"]
        });
    }
}

export default InviteService;
