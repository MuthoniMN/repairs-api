import { Column, Entity, JoinTable, ManyToMany, OneToMany } from "typeorm";
import { Base } from "./base.model.js";
import type { User, Permission } from "./index.js";

@Entity('roles')
export class Role extends Base {
    @Column()
    title: string

    @Column()
    description: string

    @OneToMany('User', (user: User) => user.role)
    users: User[]

    @ManyToMany('Permission')
    @JoinTable()
    permissions: Permission[]
}