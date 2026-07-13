import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    UpdateDateColumn,
    ManyToOne,
    JoinColumn
} from 'typeorm';
import { IsString, IsNotEmpty, MinLength, IsNumber, Min, IsOptional } from 'class-validator';
import { User } from 'src/user/entities/user.entity';


@Entity('request_products')
export class RequestProduct {

    @PrimaryGeneratedColumn()
    id: number;

    @Column({ type: 'varchar' })
    @IsString()
    @IsNotEmpty({ message: 'Title is required' })
    titleNeed: string;

    @Column({ type: 'text' })
    @IsString()
    @MinLength(5, { message: 'Details must be at least 5 characters long' })
    details: string;

    @Column({ type: 'int' })
    @IsNumber()
    @Min(1, { message: 'Quantity must be at least 1' })
    qauntity: number;

    @Column({ type: 'varchar', nullable: true })
    @IsOptional()
    @IsString()
    category: string;

    @ManyToOne(() => User, (user) => user.requestProducts)
    @JoinColumn({ name: 'userId' })
    user: User

    @CreateDateColumn({ type: 'timestamp' })
    createdAt: Date;

    @UpdateDateColumn({ type: 'timestamp' })
    updatedAt: Date;
}