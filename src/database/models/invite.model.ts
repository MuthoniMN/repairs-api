import { Column, Entity, ManyToOne } from "typeorm";
import { Base } from "./base.model.js";
import type { Company, Role, User } from "./index.js";

@Entity('invites')
export class Invite extends Base {
    @Column({ unique: true })
    email: string;

    @Column()
    token: string;

    @Column()
    expiresAt: Date;

    @ManyToOne('Role', (role: Role) => role.users)
    role: Role;

    @Column({ default: false })
    used: boolean;

    @ManyToOne('User', (user: User) => user.invites)
    invited_by: User;

    @ManyToOne('Company', (company: Company) => company.invites)
    company: Company;
}
