import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateReviewDto } from './dto/create-review.dto';
import { UpdateReviewDto } from './dto/update-review.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Review } from './entities/review.entity';
import { Repository } from 'typeorm';
import { User } from 'src/user/entities/user.entity';
import { Product } from 'src/product/entities/product.entity';

interface ReqPayload {
  id: number,
  email?: string,
  role?: string
}


@Injectable()
export class ReviewService {


  constructor(
    @InjectRepository(Review) private readonly review: Repository<Review>,
    @InjectRepository(User) private readonly user: Repository<User>,
    @InjectRepository(Product) private readonly product: Repository<Product>,
  ) { }

  private async updateProductRatings(productId: number): Promise<void> {
    const stats = await this.review
      .createQueryBuilder('review')
      .select('COUNT(review.id)', 'count')
      .addSelect('AVG(review.rating)', 'average')
      .where('review.productId = :productId', { productId })
      .getRawOne();

    await this.product.update(productId, {
      ratingsQuantity: parseInt(stats.count) || 0,
      ratingsAverage: stats.average ? parseFloat(parseFloat(stats.average).toFixed(1)) : 0
    });
  }

  async create(createReviewDto: CreateReviewDto, req: ReqPayload): Promise<Review> {
    const [user, product] = await Promise.all([
      this.user.findOneBy({ id: req.id }),
      this.product.findOneBy({ id: createReviewDto.productId })
    ])
    if (!user) {
      throw new NotFoundException("User does not exist");
    }
    if (!product) {
      throw new NotFoundException("Product does not exist");
    }
    const isUserReviewExist = await this.review.findOne({
      where: {
        user: { id: user.id },
        product: { id: product.id }
      },
    })
    if (isUserReviewExist) {
      throw new BadRequestException("You already have a review for this product");
    }
    const { productId, ...reviewData } = createReviewDto
    const review = this.review.create(reviewData);
    review.user = user;
    review.product = product;
    const savedReview = await this.review.save(review);
    await this.updateProductRatings(product.id);
    return savedReview;
  }

  async findAll(): Promise<Review[]> {
    return await this.review.find({ relations: ["user", "product"] });
  }

  async findOne(id: number): Promise<Review> {
    const review = await this.review.findOne({ where: { id }, relations: ["user", "product"] })
    if (!review) {
      throw new NotFoundException("Review not found");
    }
    return review;
  }

  async findByProduct(productId: number): Promise<Review[]> {
    return await this.review.find({
      where: { product: { id: productId } },
      relations: ['user'],
    });
  }

  async findByUser(userId: number): Promise<Review[]> {
    return await this.review.find({
      where: { user: { id: userId } },
      relations: ['product'],
    });
  }

  async update(id: number, updateReviewDto: UpdateReviewDto, req: ReqPayload): Promise<Review> {
    const review = await this.findOne(id);

    if (review.user.id !== req.id) {
      throw new ForbiddenException("You are not authorized to update this review");
    }

    const { productId, ...reviewData } = updateReviewDto
    Object.assign(review, reviewData);
    const updatedReview = await this.review.save(review);
    await this.updateProductRatings(review.product.id);
    return updatedReview;
  }

  async remove(id: number, req: ReqPayload): Promise<{ id: number }> {
    const review = await this.findOne(id);

    if (review.user.id !== req.id) {
      throw new ForbiddenException("You are not authorized to remove this review");
    }
    await this.review.remove(review);
    await this.updateProductRatings(review.product.id);
    return { id };
  }
}
