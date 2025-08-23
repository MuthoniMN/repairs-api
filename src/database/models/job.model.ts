import { Column, Entity, OneToMany, OneToOne } from "typeorm"
import { Base } from "./base.model.js";
import type { User, Client, Sale, Invoice } from "./index.js";

enum JobStatus {
    'DRAFT' = 'draft',
    'IN-PROGRESS' = 'in-progress',
    'PENDING' = 'pending',
    'COMPLETED' = 'completed',
    'PAYMENT-PENDING' = 'payment-pending',
    'PAYMENT-COMPLETED' = 'payment-completed',
    'FINALIZED' = 'finalized'
}

enum JobPriority {
    "HIGH" = "high",
    "MEDIUM" = "medium",
    "LOW" = 'low'
}

@Entity('jobs')
export class Job extends Base {
    @Column({ nullable: false })
    title: string

    @Column()
    description: string

    @Column()
    slug: string

    @Column({
        enum: JobStatus,
        default: JobStatus.PENDING
    })
    status: string

    @Column({
        enum: JobPriority,
        default: JobPriority.HIGH
    })
    priority: string

    @Column({ type: 'date' })
    due_date: Date

    @OneToOne('User', (user: User) => user.jobs, { nullable: true })
    added_by: User

    @OneToOne('Client', (client: Client) => client.jobs, { nullable: true })
    client: Client

    @OneToMany('Sale', (sale: Sale) => sale.job)
    products: Sale[]

    @OneToMany('Invoice', (inv: Invoice) => inv.job)
    invoices: Invoice[]
}
