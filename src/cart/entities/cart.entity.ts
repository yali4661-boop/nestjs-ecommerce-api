import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    UpdateDateColumn,
    OneToMany,
    OneToOne,
    JoinColumn,
    ManyToMany,
    JoinTable
} from 'typeorm';
import { IsNumber, IsOptional, IsNotEmpty } from 'class-validator';
import { CartItem } from './cart-item.entity';
import { User } from 'src/user/entities/user.entity';
import { Coupon } from 'src/coupon/entities/coupon.entity';

@Entity('carts')
export class Cart {

    @PrimaryGeneratedColumn()
    id: number;

    @OneToMany(() => CartItem, (cartItem) => cartItem.cart, { cascade: true, eager: true })
    cartItems: CartItem[];

    @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
    @IsNumber()
    totalPrice: number;

    @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
    @IsNumber()
    totalPriceAfterDiscount: number;

    @OneToOne(() => Coupon, (coupon) => coupon.cart, { nullable: true })
    @JoinColumn({ name: 'couponId' })
    coupon: Coupon | null;

    @Column()
    @IsNotEmpty()
    userId: number;

    @OneToOne(() => User, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'userId' })
    user: User;

    @CreateDateColumn({ type: 'timestamp' })
    createdAt: Date;

    @UpdateDateColumn({ type: 'timestamp' })
    updatedAt: Date;
}