import { Column, Entity, JoinTable, ManyToMany, ManyToOne, OneToMany } from "typeorm"
import { Base } from "./base.model.js";
import type { User, Attachment, Supplier, Stock, Sale } from "./index.js";

@Entity('products')
export class Product extends Base {
    @Column({ nullable: false })
    title: string

    @Column()
    description: string

    @Column()
    slug: string

    @Column()
    brand: string

    @Column()
    sku: string

    @Column({ type: 'float' })
    unitPrice: number

    @Column({ type: 'int' })
    quantity: number

    @Column({ type: 'float' })
    sellingPrice: number

    @Column({ type: 'float' })
    profit?: number

    @Column()
    category: string

    @Column({ type: 'int' })
    reorderLevel: number

    @Column({ type: 'int' })
    reorderQuantity: number

    @ManyToOne('User', (user: User) => user.products, { nullable: true })
    added_by: User

    @OneToMany('Attachment', (attach: Attachment) => attach.product)
    attachments: Attachment[]

    @ManyToOne('Supplier', (supp: Supplier) => supp.products, { nullable: true })
    supplier: Supplier

    @ManyToMany('Stock')
    @JoinTable()
    stocks: Stock

    @OneToMany('Sale', (sale: Sale) => sale.product)
    sales: Sale[]
}
