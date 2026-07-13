import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    UpdateDateColumn,
    OneToMany
} from 'typeorm';
import {
    IsEmail,
    IsEnum,
    IsOptional,
    IsString,
    Length,
    Matches,
    Min,
    Max
} from 'class-validator';
import { UserRole, UserGender } from '../dto/Enums';
import { Exclude } from 'class-transformer';
import { RequestProduct } from 'src/request-product/entities/request-product.entity';
import { Review } from 'src/review/entities/review.entity';
import { Wishlist } from 'src/wishlist/entities/wishlist.entity';

@Entity('users')
export class User {

    @PrimaryGeneratedColumn()
    id: number;

    @Column({ type: 'varchar', length: 30 })
    @IsString()
    @Length(3, 30, { message: 'Name must be between 3 and 30 characters' })
    name: string;

    @Column({ type: 'varchar', unique: true })
    @IsEmail({}, { message: 'Email is invalid' })
    email: string;


    @Column({ type: 'varchar' })
    @IsString()
    @Length(8, 20, { message: 'Password must be between 8 and 20 characters' })
    @Matches(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d[@$!%*?&]{8,20}$/,
        {
            message: 'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character (@$!%*?&)',
        }
    )
    @Exclude({ toPlainOnly: true })
    password: string;

    @Column({
        type: 'enum',
        enum: UserRole,
        default: UserRole.USER,
    })
    @IsEnum(UserRole)
    role: UserRole;

    @Column({ type: 'varchar', nullable: true })
    @IsOptional()
    @IsString()
    avatar?: string;

    @Column({ type: 'int', nullable: true })
    @IsOptional()
    @Min(1)
    @Max(120)
    age?: number;

    @Column({ type: 'varchar', length: 11, nullable: true })
    @IsOptional()
    @Matches(/^01[0125][0-9]{8}$/, { message: 'Phone number is invalid' })
    phoneNumber?: string;

    @Column({ type: 'varchar', nullable: true })
    @IsOptional()
    @IsString()
    address?: string;

    @Column({ type: 'boolean', default: true })
    active: boolean;

    @Column({ type: 'varchar', nullable: true })
    @IsOptional()
    @IsString()
    verificationCode: string | null;

    @Column({ type: 'timestamp', nullable: true })
    @IsOptional()
    verificationCodeCreatedAt: Date | null;

    @Column({
        type: 'enum',
        enum: UserGender,
        nullable: true
    })
    @IsOptional()
    @IsEnum(UserGender)
    gender?: UserGender;

    @Column({ type: 'varchar', nullable: true })
    @Exclude({ toPlainOnly: true })
    refreshToken?: string | null;

    @CreateDateColumn({ type: 'timestamp' })
    createdAt: Date;

    @UpdateDateColumn({ type: 'timestamp' })
    updatedAt: Date;

    @OneToMany(() => RequestProduct, (requestProduct) => requestProduct.user)
    requestProducts: RequestProduct[];

    @OneToMany(() => Review, (review) => review.user)
    reviews: Review[];

    @OneToMany(() => Wishlist, (wishlist) => wishlist.user)
    wishlists: Wishlist[];
}