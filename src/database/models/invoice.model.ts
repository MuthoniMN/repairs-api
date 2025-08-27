import { Column, Entity, ManyToOne, OneToMany } from "typeorm"
import { Base } from "./base.model.js";
import type { Sale, Job, JobCard, User, Payment } from "./index.js";

enum InvoiceStatus {
    "PENDING" = 'pending',
    "PARTIAL_PAYMENT" = 'partially-paid',
    "SETTLED" = 'settled'
}

@Entity('invoices')
export class Invoice extends Base {
    @Column({ nullable: false })
    title: string

    @Column()
    description: string

    @Column()
    slug: string

    @Column({ type: 'date' })
    issued_on: Date

    @Column({ type: 'date' })
    last_paid_on: Date

    @Column({ type: 'float' })
    tax: number

    @Column({ type: 'float' })
    total: number

    @Column({
        type: 'enum',
        enum: InvoiceStatus,
        default: InvoiceStatus.PENDING
    })
    status: InvoiceStatus

    @ManyToOne('Job', (job: Job) => job.invoices, { nullable: true })
    job: Job

    @OneToMany('Sale', (sale: Sale) => sale.invoice)
    sales: Sale[]

    @OneToMany('JobCard', (card: JobCard) => card.invoice)
    cards: JobCard[]

    @ManyToOne('User', (user: User) => user.invoices)
    generated_by: User

    @OneToMany('Payment', (pay: Payment) => pay.invoice)
    payments: Payment[]
}
