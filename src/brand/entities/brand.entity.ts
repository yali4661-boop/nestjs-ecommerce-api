import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    UpdateDateColumn,
    OneToMany
} from 'typeorm';
import { MinLength, MaxLength, IsUrl, IsOptional, IsString } from 'class-validator';
import { Product } from 'src/product/entities/product.entity';

@Entity('brands')
export class Brand {

    @PrimaryGeneratedColumn()
    id: number;

    @Column({ type: 'varchar', length: 100 })
    @IsString()
    @MinLength(3, { message: 'Brand name must be at least 3 characters long' })
    @MaxLength(100, { message: 'Brand name cannot exceed 100 characters' })
    name: string;

    @Column({ type: 'varchar', nullable: true })
    @IsOptional()
    @IsUrl({}, { message: 'Brand image must be a valid URL' })
    image: string;

    @CreateDateColumn({ type: 'timestamp' })
    createdAt: Date;

    @UpdateDateColumn({ type: 'timestamp' })
    updatedAt: Date;

    @OneToMany(() => Product, (product) => product.brand)
    products: Product[];
}