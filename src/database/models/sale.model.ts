import { Column, Entity, ManyToOne, OneToMany } from "typeorm"
import { Base } from "./base.model.js";
import type { Attachment, Product, Job, Client, User, Invoice } from "./index.js";

enum SaleStatus {
    "PENDING" = 'pending',
    "ORDERED" = 'ordered',
    "USED" = 'used',
    "RECEIVED" = 'received'
}

@Entity('sales')
export class Sale extends Base {
    @Column({ type: 'int' })
    quantity: number

    @Column({ type: 'int' })
    price: number

    @Column({ type: 'int' })
    tax: number

    @OneToMany('Attachment', (attach: Attachment) => attach.sale)
    attachments: Attachment[]

    @Column({ type: 'enum', enum: SaleStatus, default: SaleStatus.PENDING })
    status: string

    @ManyToOne('Product', (prod: Product) => prod.sales, { nullable: true })
    product: Product

    @ManyToOne('Job', (job: Job) => job.products, { nullable: true })
    job: Job

    @ManyToOne('Client', (client: Client) => client.sales, { nullable: true })
    client: Client

    @ManyToOne('User', (user: User) => user.sales, { nullable: true })
    logged_by: User

    @ManyToOne('Invoice', (inv: Invoice) => inv.sales, { nullable: true })
    invoice: Invoice
}
