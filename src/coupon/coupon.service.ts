import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateCouponDto } from './dto/create-coupon.dto';
import { UpdateCouponDto } from './dto/update-coupon.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Coupon } from './entities/coupon.entity';
import { Repository } from 'typeorm';
import Stripe from 'stripe';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class CouponService {


  private stripe: Stripe;

  constructor(
    @InjectRepository(Coupon) private readonly coupon: Repository<Coupon>,
    private readonly configService: ConfigService
  ) {
    this.stripe = new Stripe(
      this.configService.get<string>('STRIPE_SECRET_KEY')!,
    );
  }


  async create(createCouponDto: CreateCouponDto): Promise<Coupon> {
    const expirationDate = new Date(createCouponDto.expirdate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (expirationDate < today) {
      throw new BadRequestException("Coupon expiration date cannot be in the past");
    }

    if (
      createCouponDto.discount <= 0 ||
      createCouponDto.discount > 100
    ) {
      throw new BadRequestException(
        "Discount must be between 1 and 100"
      );
    }

    const existingCoupon = await this.coupon.findOne({
      where: {
        name: createCouponDto.name
      }
    });

    if (existingCoupon) {
      throw new ConflictException(
        'Coupon name already exists'
      );
    }

    const stripeCoupon = await this.stripe.coupons.create({
      percent_off: createCouponDto.discount,
      duration: 'once',
      metadata: {
        couponName: createCouponDto.name,
      },
    });
    const coupon = this.coupon.create({
      ...createCouponDto,
      stripeCouponId: stripeCoupon.id,
    });

    return await this.coupon.save(coupon);
  }

  async findAll(): Promise<Coupon[]> {
    return await this.coupon.find();
  }

  async findOne(id: number): Promise<Coupon> {
    const coupon = await this.coupon.findOne({ where: { id } });
    if (!coupon) {
      throw new NotFoundException("Coupon not found");
    }
    return coupon;
  }

  async update(id: number, updateCouponDto: UpdateCouponDto): Promise<Coupon> {
    const coupon = await this.findOne(id);

    if (updateCouponDto.expirdate) {
      const expirationDate = new Date(updateCouponDto.expirdate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (expirationDate < today) {
        throw new BadRequestException("Coupon is expired");
      }
      updateCouponDto.expirdate = expirationDate;
    }
    if (updateCouponDto.discount !== undefined && updateCouponDto.discount < 0) {
      throw new BadRequestException("Discount must be 0 or greater");
    }
    Object.assign(coupon, updateCouponDto);
    return await this.coupon.save(coupon);
  }

  async remove(id: number): Promise<{ id: number }> {
    const coupon = await this.findOne(id);

    if (coupon.stripeCouponId) {
      await this.stripe.coupons.del(
        coupon.stripeCouponId
      );
    }
    await this.coupon.remove(coupon);
    return { id };
  }
}
