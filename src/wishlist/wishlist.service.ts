import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateWishlistDto } from './dto/create-wishlist.dto';
import { UpdateWishlistDto } from './dto/update-wishlist.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Wishlist } from './entities/wishlist.entity';
import { Repository } from 'typeorm';
import { User } from 'src/user/entities/user.entity';
import { Product } from 'src/product/entities/product.entity';


interface ReqPayload {
  id: number,
  email?: string,
  role?: string
}

@Injectable()
export class WishlistService {

  constructor(
    @InjectRepository(Wishlist) private readonly wishlist: Repository<Wishlist>,
    @InjectRepository(User) private readonly user: Repository<User>,
    @InjectRepository(Product) private readonly product: Repository<Product>
  ) { }

  async create(createWishlistDto: CreateWishlistDto, req: ReqPayload): Promise<Wishlist> {
    const userId = req.id;

    const { productId } = createWishlistDto;
    const product = await this.product.findOne({ where: { id: productId } });
    if (!product) {
      throw new NotFoundException("Product not found");
    }

    const wishlistitem = await this.wishlist.findOne({ where: { userId, productId } });
    if (wishlistitem) {
      throw new ConflictException("Product already exists in wishlist");
    }

    const newWishlistItem = this.wishlist.create({ userId, productId });
    return await this.wishlist.save(newWishlistItem);
  }

  async findAll(): Promise<Wishlist[]> {
    return await this.wishlist.find({ relations: ["product"] });
  }

  async findOne(req: ReqPayload): Promise<Wishlist[]> {
    return await this.wishlist.find({ where: { userId: req.id }, relations: ["product"] });
  }

  async removeProduct(productId: number, req: ReqPayload): Promise<{ id: number }> {
    const userId = req.id;

    const wishlistitem = await this.wishlist.findOne({ where: { userId, productId } });
    if (!wishlistitem) {
      throw new NotFoundException("Wishlist item not found");
    }

    await this.wishlist.remove(wishlistitem);
    return { id: wishlistitem.id };
  }

  async remove(req: ReqPayload): Promise<void> {
    const userId = req.id;

    const count = await this.wishlist.count({ where: { userId } });
    if (count === 0) {
      throw new NotFoundException("Wishlist is empty!");
    }

    await this.wishlist.delete({ userId });
    return;
  }
}
