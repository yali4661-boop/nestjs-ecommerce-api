import { IsNotEmpty, IsString, IsUrl, Length, IsOptional } from 'class-validator';
import { Product } from 'src/product/entities/product.entity';
import { SubCategory } from 'src/sub-category/entities/sub-category.entity';
import { Column, CreateDateColumn, Entity, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';

@Entity('categories')
export class Category {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ type: 'varchar', length: 50 })
    @IsNotEmpty()
    @IsString()
    @Length(3, 50, { message: 'Name must be between 3 and 50 characters' })
    name: string;

    @Column({ type: 'varchar', nullable: true })
    @IsOptional()
    @IsString()
    @IsUrl({}, { message: 'Image must be a valid URL' })
    image: string;

    @CreateDateColumn({ type: 'timestamp' })
    createdAt: Date;

    @UpdateDateColumn({ type: 'timestamp' })
    updatedAt: Date;

    @OneToMany(() => SubCategory, (subCategory) => subCategory.category)
    subCategories: SubCategory[];

    @OneToMany(() => Product, (product) => product.category)
    products: Product[];
}
