import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    UpdateDateColumn
} from 'typeorm';
import { IsNumber, IsOptional, Min } from 'class-validator';

@Entity('taxes')
export class Tax {

    @PrimaryGeneratedColumn()
    id: number;

    @Column({ type: 'float', nullable: true })
    @IsOptional()
    @IsNumber()
    @Min(0, { message: 'Tax price must be 0 or greater' })
    taxPrice: number;

    @Column({ type: 'float', nullable: true })
    @IsOptional()
    @IsNumber()
    @Min(0, { message: 'Shipping price must be 0 or greater' })
    shippingPrice: number;

    @CreateDateColumn({ type: 'timestamp' })
    createdAt: Date;

    @UpdateDateColumn({ type: 'timestamp' })
    updatedAt: Date;
}