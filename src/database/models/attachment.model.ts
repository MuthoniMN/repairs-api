import { Column, Entity, JoinColumn, ManyToOne } from "typeorm"
import { Base } from "./base.model.js";
import type { JobCard, Product, Sale } from "./index.js";

@Entity('attachments')
export class Attachment extends Base {
    @Column({ nullable: false })
    title: string

    @Column({ nullable: false })
    link: string

    @ManyToOne('JobCard', (card: JobCard) => card.attachments, { nullable: true })
    @JoinColumn({ name: 'card_id' })
    card: JobCard

    @ManyToOne('Product', (prod: Product) => prod.attachments, { nullable: true })
    @JoinColumn({ name: 'product_id' })
    product: Product

    @ManyToOne('Sale', (sale: Sale) => sale.attachments, { nullable: true })
    @JoinColumn({ name: 'sale_id' })
    sale: Sale
}
