import { BeforeInsert, BeforeUpdate, Column, Entity, ManyToOne, OneToMany, } from "typeorm"
import { Base } from "./base.model.js";
import type { Role, Job, Client, JobCard, Contractor, Product, Supplier, Sale, Invoice, Invite } from "./index.js";
import * as bcrypt from "bcrypt";

@Entity('users')
export class User extends Base {
    @Column()
    name: string

    @Column({ unique: true })
    email: string

    @Column({ unique: true })
    phoneNumber: string

    @Column({ nullable: true })
    profilePicture?: string

    @Column({ nullable: false, select: false })
    password: string

    @ManyToOne('Role', (role: Role) => role.users)
    role: Role

    @OneToMany('Job', (job: Job) => job.added_by)
    jobs: Job[]

    @OneToMany('Client', (client: Client) => client.added_by)
    clients: Client[]

    @OneToMany('JobCard', (card: JobCard) => card.logged_by)
    cards: JobCard[]

    @OneToMany('Contractor', (contractor: Contractor) => contractor.added_by)
    contractors: Contractor[]

    @OneToMany('Product', (prod: Product) => prod.added_by)
    products: Product[]

    @OneToMany('Supplier', (supp: Supplier) => supp.added_by)
    suppliers: Supplier[]

    @OneToMany('Sale', (sale: Sale) => sale.job)
    sales: Sale[]

    @OneToMany('Invoice', (inv: Invoice) => inv.generated_by)
    invoices: Invoice[]

    @OneToMany('Invite', (inv: Invite) => inv.invited_by)
    invites: Invite[]

    @BeforeInsert()
    @BeforeUpdate()
    async hashPassword() {
        if (this.password) {
            const salt = await bcrypt.genSalt(10);
            this.password = await bcrypt.hash(this.password, salt);
        }
    }

    async comparePassword(plainPassword: string): Promise<boolean> {
        return bcrypt.compare(plainPassword, this.password);
    }
}
