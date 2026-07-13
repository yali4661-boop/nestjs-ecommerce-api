import { User } from 'src/user/entities/user.entity';
import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { OrderStatus } from '../dto/update-order.dto';

export enum PaymentMethod {
    CASH = 'cash',
    CARD = 'card',
}

export interface OrderItem {
    productId: number;
    title: string;
    quantity: number;
    color?: string;
    price: number;
}

export interface ShippingAddress {
    alias?: string;
    details: string;
    phone: string;
    city: string;
    postalCode?: string;
}

@Entity('orders')
export class Order {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    userId: number;

    @ManyToOne(() => User, { onDelete: 'CASCADE' })
    user: User;

    @Column('jsonb')
    cartItems: OrderItem[];

    @Column({ type: 'numeric', default: 0 })
    taxPrice: number;

    @Column({ type: 'numeric', default: 0 })
    shippingPrice: number;

    @Column({ type: 'numeric' })
    totalOrderPrice: number;

    @Column({ type: 'enum', enum: PaymentMethod, default: PaymentMethod.CASH })
    paymentMethodType: PaymentMethod;

    @Column({ default: false })
    isPaid: boolean;

    @Column({ type: 'timestamp', nullable: true })
    paidAt: Date;

    @Column({ default: false })
    isDelivered: boolean;

    @Column({ type: 'timestamp', nullable: true })
    deliveredAt: Date | null;

    @Column('jsonb')
    shippingAddress: ShippingAddress;

    @Column({ type: 'enum', enum: OrderStatus, default: OrderStatus.Pending })
    status: OrderStatus;

    @Column({ nullable: true })
    stripeSessionId: string;


    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;
}