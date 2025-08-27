import { Column, Entity, JoinColumn, ManyToOne, OneToMany, OneToOne } from "typeorm"
import { Base } from "./base.model.js";
import type { Job, User, Contractor, Attachment, Invoice, Expense } from "./index.js";

enum CardStatus {
    'DRAFT' = 'draft',
    'IN-PROGRESS' = 'in-progress',
    'PENDING' = 'pending',
    'COMPLETED' = 'completed',
}

@Entity('job_cards')
export class JobCard extends Base {
    @Column({ nullable: false })
    title: string

    @Column()
    description: string

    @Column()
    slug: string

    @Column({
        type: 'enum',
        enum: CardStatus,
        default: CardStatus.PENDING
    })
    status: string

    @Column({ type: 'float' })
    price: number

    @ManyToOne('Job', (job: Job) => job.client, { nullable: true })
    jobs: Job

    @ManyToOne('User', (user: User) => user.cards, { nullable: true })
    logged_by: User

    @ManyToOne('Contractor', (contractor: Contractor) => contractor.cards, { nullable: true })
    contractor: Contractor

    @OneToMany('Attachment', (attach: Attachment) => attach.card)
    attachments: Attachment[]

    @ManyToOne('Invoice', (invoice: Invoice) => invoice.cards)
    invoice: Invoice

    @OneToOne('Expense', (e: Expense) => e.jobCard, { nullable: true })
    @JoinColumn({ name: 'expense_id' })
    payment: Expense
}