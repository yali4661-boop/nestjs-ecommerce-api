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
    IsString,
    IsNotEmpty,
    MinLength,
    IsNumber,
    Min,
    Max,
    IsUrl,
    IsOptional,
    IsArray
} from 'class-validator';
import { Category } from 'src/category/entities/category.entity';
import { SubCategory } from 'src/sub-category/entities/sub-category.entity';
import { Brand } from 'src/brand/entities/brand.entity';
import { Review } from 'src/review/entities/review.entity';



@Entity('products')
export class Product {

    @PrimaryGeneratedColumn()
    id: number;

    @Column({ type: 'varchar' })
    @IsString()
    @IsNotEmpty({ message: 'Title is required' })
    @MinLength(3, { message: 'Title must be at least 3 characters long' })
    title: string;

    @Column({ type: 'text' })
    @IsString()
    @IsNotEmpty({ message: 'Description is required' })
    @MinLength(20, { message: 'Description must be at least 20 characters long' })
    description: string;

    @Column({ type: 'int', default: 1 })
    @IsNumber()
    @Min(1, { message: 'Quantity cannot be less than 1' })
    @Max(500, { message: 'Quantity cannot exceed 500' })
    quantity: number;

    @Column({ type: 'varchar' })
    @IsUrl({}, { message: 'Image Cover must be a valid URL' })
    @IsNotEmpty({ message: 'Image Cover is required' })
    imageCover: string;

    @Column({ type: 'simple-array', nullable: true })
    @IsOptional()
    @IsArray()
    @IsUrl({}, { each: true, message: 'Each image must be a valid URL' })
    images: string[];

    @Column({ type: 'int', default: 0 })
    @IsOptional()
    @IsNumber()
    sold: number;

    @Column({ type: 'float' })
    @IsNumber()
    @Min(1, { message: 'Price must be at least 1' })
    @Max(20000, { message: 'Price cannot exceed 20000' })
    price: number;

    @Column({ type: 'float', default: 0 })
    @IsOptional()
    @IsNumber()
    @Max(20000, { message: 'Price after discount cannot exceed 20000' })
    priceAfterDiscount: number;

    @Column({ type: 'simple-array', nullable: true })
    @IsOptional()
    @IsArray()
    @IsString({ each: true })
    color: string[];


    @Column({ type: 'int' })
    @IsNumber()
    categoryId: number;

    @Column({ type: 'int', nullable: true })
    @IsNumber()
    subCategoryId: number;

    @Column({ type: 'int', nullable: true })
    @IsNumber()
    brandId: number;

    @ManyToOne(() => Category, { onDelete: 'SET NULL' })
    @JoinColumn({ name: 'categoryId' })
    category: Category;

    @ManyToOne(() => SubCategory, { onDelete: 'SET NULL' })
    @JoinColumn({ name: 'subCategoryId' })
    subCategory: SubCategory;

    @ManyToOne(() => Brand, { onDelete: 'SET NULL' })
    @JoinColumn({ name: 'brandId' })
    brand: Brand;

    @Column({ type: 'float', default: 0 })
    @IsOptional()
    @IsNumber()
    ratingsAverage: number;

    @Column({ type: 'int', default: 0 })
    @IsOptional()
    @IsNumber()
    ratingsQuantity: number;

    @CreateDateColumn({ type: 'timestamp' })
    createdAt: Date;

    @UpdateDateColumn({ type: 'timestamp' })
    updatedAt: Date;

    @OneToMany(() => Review, (review) => review.product)
    reviews: Review[];
}