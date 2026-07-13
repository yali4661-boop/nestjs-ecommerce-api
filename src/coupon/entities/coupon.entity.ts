import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    UpdateDateColumn,
    OneToOne
} from 'typeorm';
import { Min, IsNumber, IsDate, IsString, IsNotEmpty } from 'class-validator';
import { Type } from 'class-transformer';
import { Cart } from 'src/cart/entities/cart.entity';

@Entity('coupons')
export class Coupon {

    @PrimaryGeneratedColumn()
    id: number;

    @Column({ type: 'varchar' })
    @IsString()
    @IsNotEmpty({ message: 'Name is required' })
    name: string;

    @Column({ type: 'timestamp' })
    @IsDate()
    @Type(() => Date)
    expirdate: Date;

    @Column({ type: 'float' })
    @IsNumber()
    @Min(0, { message: 'Discount must be at least 0' })
    discount: number;


    @OneToOne(() => Cart, (cart) => cart.coupon)
    cart: Cart;

    @Column({ nullable: true })
    stripeCouponId: string;

    @CreateDateColumn({ type: 'timestamp' })
    createdAt: Date;

    @UpdateDateColumn({ type: 'timestamp' })
    updatedAt: Date;
}