import { Controller, Post, Body, UseGuards, Req, Param, ParseIntPipe } from '@nestjs/common';
import { AuthService } from './auth.service';
import { SignUpDto } from './dto/signUp.dto';
import { ResponseMessage } from 'src/common/decorator/response-message.decorator';
import { SignInDto } from './dto/signIn.dto';
import { User } from 'src/user/entities/user.entity';
import { forgetPasswordDto } from './dto/forgetPassword';
import { ResetPasswordDto } from './dto/resetPassword.dto';
import { AuthGuard } from 'src/user/guard/auth-guard';
import { Roles } from 'src/user/decorator/roles.decorator';
import { UserRole } from 'src/user/dto/Enums';



@Controller('v1/auth')
export class AuthController {
  constructor(private readonly authService: AuthService) { }

  @Post('sign-up')
  @ResponseMessage("User Registered Successfully")
  signUp(@Body() signUpDto: SignUpDto): Promise<{ user: User; access_token: string, refresh_token: string }> {
    return this.authService.signUp(signUpDto);
  }

  @Post('sign-in')
  @ResponseMessage("User Logged In Successfully")
  signIn(@Body() signInDto: SignInDto): Promise<{ user: User; access_token: string, refresh_token: string }> {
    return this.authService.signIn(signInDto);
  }

  @Post('refresh-tokens/:refreshToken/:id')
  @ResponseMessage('Tokens Refreshed Successfully')
  refreshTokens(
    @Param('refreshToken') refreshToken: string,
    @Param('id', ParseIntPipe) id: number,
  ): Promise<{ access_token: string; refresh_token: string }> {
    return this.authService.refreshTokens(id, refreshToken);
  }

  @Post('sign-out')
  @UseGuards(AuthGuard)
  @Roles([UserRole.ADMIN, UserRole.USER])
  @ResponseMessage('User Logged Out Successfully')
  async signOut(@Req() req: any) {
    return this.authService.signOut(req.user.id);
  }

  @Post('forget-password')
  @ResponseMessage("Password Reset Code Sent Successfully")
  forgetPassword(@Body() email: forgetPasswordDto): Promise<User> {
    return this.authService.forgetPassword(email);
  }

  @Post('reset-password')
  @ResponseMessage("Password Reset Successfully")
  resetPassword(@Body() resetPasswordDto: ResetPasswordDto): Promise<User> {
    return this.authService.resetPassword(resetPasswordDto);
  }
}
