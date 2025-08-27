import { Column, Entity, JoinColumn, ManyToOne, OneToMany, OneToOne } from "typeorm"
import { Base } from "./base.model.js";
import type { Job, User, Sale } from "./index.js";

@Entity('clients')
export class Client extends Base {
    @Column({ nullable: false })
    name: string

    @Column({ unique: true })
    email: string

    @Column({ unique: true })
    phoneNumber: string

    @Column()
    location: string

    @OneToMany('Job', (job: Job) => job.client)
    jobs: Job[]

    @ManyToOne('User', (user: User) => user.jobs, { nullable: true })
    @JoinColumn({ name: 'user_id' })
    added_by: User

    @OneToMany('Sale', (sale: Sale) => sale.client)
    sales: Sale[]
}
