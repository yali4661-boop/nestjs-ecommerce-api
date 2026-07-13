import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { DatabaseModule } from './database/database.module';
import { UserModule } from './user/user.module';

import * as joi from 'joi';
import { ClientModule } from './client/client.module';
import { AuthModule } from './auth/auth.module';
import { MailerModule } from '@nestjs-modules/mailer';
import { CategoryModule } from './category/category.module';
import { SubCategoryModule } from './sub-category/sub-category.module';
import { BrandModule } from './brand/brand.module';
import { CouponModule } from './coupon/coupon.module';
import { SupplierModule } from './supplier/supplier.module';
import { TaxModule } from './tax/tax.module';
import { RequestProductModule } from './request-product/request-product.module';
import { ProductModule } from './product/product.module';
import { ReviewModule } from './review/review.module';
import { CartModule } from './cart/cart.module';
import { WishlistModule } from './wishlist/wishlist.module';
import { OrderModule } from './order/order.module';
import { ScheduleModule } from '@nestjs/schedule';
import { UploadeFilesModule } from './uploade-files/uploade-files.module';
import { OauthModule } from './oauth/oauth.module';

@Module({
  imports: [
    ScheduleModule.forRoot(),
    ConfigModule.forRoot({
      validationSchema: joi.object({
        DB_HOST: joi.string().required(),
        DB_PORT: joi.number().required(),
        DB_USERNAME: joi.string().required(),
        DB_PASSWORD: joi.string().required(),
        DB_NAME: joi.string().required(),
        STRIPE_SECRET_KEY: joi.string().required(),
      }),
      isGlobal: true,
      expandVariables: true
    }),
    MailerModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        transport: {
          host: configService.get<string>('MAIL_HOST'),
          port: configService.get<number>('MAIL_PORT'),
          secure: false,
          auth: {
            user: configService.get<string>('MAIL_USER'),
            pass: configService.get<string>('MAIL_PASSWORD'),
          },
        },
        defaults: {
          from: `"My Application" <${configService.get<string>('MAIL_FROM')}>`,
        },
      }),
    }),
    DatabaseModule,
    UserModule,
    AuthModule,
    ClientModule,
    CategoryModule,
    SubCategoryModule,
    BrandModule,
    CouponModule,
    SupplierModule,
    TaxModule,
    RequestProductModule,
    ProductModule,
    ReviewModule,
    CartModule,
    WishlistModule,
    OrderModule,
    UploadeFilesModule,
    OauthModule,
  ]
})
export class AppModule { }
