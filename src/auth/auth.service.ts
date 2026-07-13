import { BadRequestException, ForbiddenException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { SignUpDto } from './dto/signUp.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from 'src/user/entities/user.entity';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { SignInDto } from './dto/signIn.dto';
import { forgetPasswordDto } from './dto/forgetPassword';
import { MailerService } from '@nestjs-modules/mailer';
import { ResetPasswordDto } from './dto/resetPassword.dto';

@Injectable()
export class AuthService {

  constructor(
    @InjectRepository(User) private readonly user: Repository<User>,
    private readonly JwtService: JwtService,
    private readonly ConfigService: ConfigService,
    private readonly mailerService: MailerService,
  ) { }


  async updateRefreshToken(userId: number, refreshToken: string) {
    const hashedToken = await bcrypt.hash(refreshToken, 10);
    await this.user.update(userId, { refreshToken: hashedToken });
  }


  async signUp(signUpDto: SignUpDto): Promise<{ user: User; access_token: string, refresh_token: string }> {
    const checkUser = await this.user.findOneBy({ email: signUpDto.email });
    if (checkUser) {
      throw new UnauthorizedException(`User with this email already exists`);
    }
    const hashedPassword = await bcrypt.hash(signUpDto.password, 10);
    const newUser = {
      password: hashedPassword,
      role: "User",
      active: true
    }
    const user = this.user.create({ ...signUpDto, ...newUser } as User);
    const createdUser = await this.user.save(user);
    const payload = {
      id: createdUser.id,
      email: createdUser.email,
      role: createdUser.role
    }
    const token = await this.JwtService.signAsync(payload,
      { secret: this.ConfigService.get<string>('JWT_SECRET'), expiresIn: '1d' }
    )

    const refresh_token = await this.JwtService.signAsync({ ...payload, countEx: 5 },
      { secret: this.ConfigService.get<string>('JWT_REFRESH_SECRET'), expiresIn: '7d' }
    )

    await this.updateRefreshToken(createdUser.id, refresh_token);

    return {
      user: createdUser,
      access_token: token,
      refresh_token: refresh_token
    };
  }

  async signIn(signInDto: SignInDto): Promise<{ user: User; access_token: string, refresh_token: string }> {
    const checkUser = await this.user.findOneBy({ email: signInDto.email })
    if (!checkUser) {
      throw new UnauthorizedException("Invalid Email or Password")
    }
    const isMatch = await bcrypt.compare(signInDto.password, checkUser.password)
    if (!isMatch) {
      throw new UnauthorizedException("Invalid Email or Password")
    }
    if (!checkUser.active) {
      throw new UnauthorizedException("Your account is inactive")
    }

    const payload = {
      id: checkUser.id,
      email: checkUser.email,
      role: checkUser.role
    }

    const token = await this.JwtService.signAsync(payload,
      { secret: this.ConfigService.get<string>('JWT_SECRET'), expiresIn: '1d' }
    )

    const refresh_token = await this.JwtService.signAsync({ ...payload, countEx: 5 },
      { secret: this.ConfigService.get<string>('JWT_REFRESH_SECRET'), expiresIn: '7d' }
    )

    await this.updateRefreshToken(checkUser.id, refresh_token);

    return {
      user: checkUser,
      access_token: token,
      refresh_token: refresh_token
    }
  }


  async refreshTokens(id: number, refreshToken: string): Promise<{ access_token: string; refresh_token: string }> {
    const userId = id;
    const user = await this.user.findOneBy({ id: userId });
    if (!user || !user.refreshToken) {
      throw new ForbiddenException('Access Denied: Invalid Session');
    }

    const isRefreshTokenMatches = await bcrypt.compare(refreshToken, user.refreshToken);
    if (!isRefreshTokenMatches) {
      throw new ForbiddenException('Access Denied: Token Mismatch');
    }

    let decodedToken: any;
    try {
      decodedToken = await this.JwtService.verifyAsync(refreshToken, {
        secret: this.ConfigService.get<string>('JWT_REFRESH_SECRET'),
      });
    } catch (error) {
      throw new UnauthorizedException('Refresh token expired or invalid');
    }

    const currentCount = decodedToken.countEx;

    if (currentCount <= 0) {
      await this.user.update(userId, { refreshToken: null });
      throw new UnauthorizedException('Maximum refresh limit reached. Please sign in again.');
    }

    const nextCount = currentCount - 1;

    const payload = {
      id: user.id,
      email: user.email,
      role: user.role,
    };

    const newAccessToken = await this.JwtService.signAsync(payload, {
      secret: this.ConfigService.get<string>('JWT_SECRET'),
      expiresIn: '1d',
    });

    const newRefreshToken = await this.JwtService.signAsync(
      { ...payload, countEx: nextCount },
      {
        secret: this.ConfigService.get<string>('JWT_REFRESH_SECRET'),
        expiresIn: '7d',
      }
    );

    await this.updateRefreshToken(user.id, newRefreshToken);

    return {
      access_token: newAccessToken,
      refresh_token: newRefreshToken,
    };
  }

  async signOut(userId: number): Promise<{ message: string }> {
    const user = await this.user.findOneBy({ id: userId });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    await this.user.update(userId, { refreshToken: null });
    return { message: 'Logged out successfully' };
  }

  async forgetPassword({ email }: forgetPasswordDto): Promise<User> {
    const user = await this.user.findOneBy({ email })
    if (!user) {
      throw new UnauthorizedException("Invalid Email")
    }

    const code = Math.floor(100000 + Math.random() * 900000).toString();

    user.verificationCode = code;
    user.verificationCodeCreatedAt = new Date();

    const updatedUser = await this.user.save(user);

    await this.mailerService.sendMail({
      to: email,
      subject: 'Password Reset Verification Code',
      text: `Your reset code is: ${code}. It expires in 15 minutes.`,
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px; border: 1px solid #eee; max-width: 600px;">
          <h2>Password Reset Request</h2>
          <p>Hello,</p>
          <p>We received a request to reset your password. Use the verification code below to proceed:</p>
          <div style="background-color: #f4f4f4; padding: 10px 20px; font-size: 24px; font-weight: bold; letter-spacing: 5px; text-align: center; color: #333; margin: 20px 0;">
            ${code}
          </div>
          <p>This code will expire in 15 minutes. If you did not request this, please ignore this email.</p>
        </div>
      `,
    });

    return updatedUser
  }

  async resetPassword(resetPasswordDto: ResetPasswordDto): Promise<User> {
    const user = await this.user.findOneBy({ email: resetPasswordDto.email });
    if (!user || user.verificationCode !== resetPasswordDto.code) {
      throw new UnauthorizedException("Invalid Email or Code")
    }

    if (!user.verificationCodeCreatedAt) {
      throw new UnauthorizedException("No verification session found");
    }
    const expirationTime = user.verificationCodeCreatedAt.getTime() + 15 * 60 * 1000;
    if (Date.now() > expirationTime) {
      throw new UnauthorizedException("Code has expired");
    }
    const hashedNewPassword = await bcrypt.hash(resetPasswordDto.password, 10);

    user.password = hashedNewPassword;
    user.verificationCode = null;
    user.verificationCodeCreatedAt = null;
    const updatedUser = await this.user.save(user);

    return updatedUser;
  }

}
