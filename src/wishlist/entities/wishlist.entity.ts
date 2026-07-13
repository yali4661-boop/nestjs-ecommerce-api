import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn, Unique } from 'typeorm';
import { User } from 'src/user/entities/user.entity';
import { Product } from 'src/product/entities/product.entity';

@Entity('wishlists')
@Unique(['userId', 'productId'])
export class Wishlist {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    userId: number;

    @Column()
    productId: number;

    @ManyToOne(() => User, (user) => user.wishlists, { onDelete: 'CASCADE' })
    user: User;

    @ManyToOne(() => Product, { onDelete: 'CASCADE' })
    product: Product;

    @CreateDateColumn()
    createdAt: Date;
}