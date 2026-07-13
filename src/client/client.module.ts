import { Module } from '@nestjs/common';
import { ClientService } from './client.service';
import { ClientController } from './client.controller';
import { AuthGuard } from 'src/user/guard/auth-guard';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from 'src/user/entities/user.entity';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { UserModule } from 'src/user/user.module';

@Module({
  imports: [
    ConfigModule,
    UserModule,
    TypeOrmModule.forFeature([User]),
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory(configServise: ConfigService) {
        return {
          global: true,
          secret: configServise.get<string>('JWT_SECRET'),
          signOptions: { expiresIn: '1d' },
        }
      },
    })
  ],
  controllers: [ClientController],
  providers: [ClientService, AuthGuard],
})
export class ClientModule { }
