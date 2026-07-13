import { Module } from '@nestjs/common';
import { OrderService } from './order.service';
import { OrderController } from './order.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Order } from './entities/order.entity';
import { User } from 'src/user/entities/user.entity';
import { Product } from 'src/product/entities/product.entity';
import { Cart } from 'src/cart/entities/cart.entity';
import { Tax } from 'src/tax/entities/tax.entity';
import { UserModule } from 'src/user/user.module';
import { CartItem } from 'src/cart/entities/cart-item.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Order, User, Product, Cart, Tax, CartItem]),
    UserModule
  ],
  controllers: [OrderController],
  providers: [OrderService],
})
export class OrderModule { }
