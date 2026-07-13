import { Module } from '@nestjs/common';
import { UserService } from './user.service';
import { UserController } from './user.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { JwtModule, JwtService } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AuthGuard } from './guard/auth-guard';


@Module({
  imports: [
    ConfigModule,
    TypeOrmModule.forFeature([User]),
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory(configServise: ConfigService) {
        return {
          secret: configServise.get<string>('JWT_SECRET'),
          signOptions: { expiresIn: '1d' },
        }
      },
    })
  ],
  controllers: [UserController],
  providers: [UserService, AuthGuard],
  exports: [JwtModule, AuthGuard, UserService]
})
export class UserModule { }
