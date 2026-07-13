import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    UpdateDateColumn,
    ManyToOne,
    JoinColumn,
    OneToMany
} from 'typeorm';
import {
    IsNotEmpty,
    IsString,
    Length,
} from 'class-validator';
import { Category } from 'src/category/entities/category.entity';
import { Product } from 'src/product/entities/product.entity';

@Entity('sub_categories')
export class SubCategory {

    @PrimaryGeneratedColumn()
    id: number;

    @Column({ type: 'varchar', length: 20 })
    @IsNotEmpty()
    @IsString()
    @Length(3, 20, { message: 'Name must be between 3 and 20 characters' })
    name: string;

    @ManyToOne(() => Category, (category) => category.subCategories, {
        onDelete: 'CASCADE',
        nullable: false
    })
    @JoinColumn({ name: 'categoryId' })
    @IsNotEmpty()
    category: Category;

    @CreateDateColumn({ type: 'timestamp' })
    createdAt: Date;

    @UpdateDateColumn({ type: 'timestamp' })
    updatedAt: Date;

    @OneToMany(() => Product, (product) => product.subCategory)
    products: Product[]

}