import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    UpdateDateColumn
} from 'typeorm';
import { IsUrl, IsString, IsNotEmpty } from 'class-validator';

@Entity('suppliers')
export class Supplier {

    @PrimaryGeneratedColumn()
    id: number;

    @Column({ type: 'varchar' })
    @IsString()
    @IsNotEmpty({ message: 'Name is required' })
    name: string;

    @Column({ type: 'varchar' })
    @IsUrl({}, { message: 'Website must be a valid URL' })
    @IsNotEmpty({ message: 'Website is required' })
    website: string;

    @CreateDateColumn({ type: 'timestamp' })
    createdAt: Date;

    @UpdateDateColumn({ type: 'timestamp' })
    updatedAt: Date;
}