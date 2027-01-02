import { Body, Controller, Get, Header, HttpCode, Param, ParseIntPipe, Patch, Post, Query, Session } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { SignUpDto } from './dtos/signup.dto.js';
import { UserDto } from '../users/dtos/user.dto.js';
import { Serialize } from '../interceptors/serialize.interceptor.js';
import { SignInDto } from './dtos/signin.dto.js';
import { UpdatePasswordDto } from './dtos/update-password.dto.js';

@Controller('auth')
export class AuthController {

  constructor(private AuthService: AuthService) { }

  @Post('/sign-up')
  async signUp(@Body() body: SignUpDto) {

    const response = await this.AuthService.signUp(
      body.firstName,
      body.lastName,
      body.email,
      body.password
    );

    return response;
  }

  // The link in the email opens this page. It only verifies when the button is clicked,
  // because mail scanners open links with GET requests and would use the link up.
  // The form has no action, so it posts back to this same URL, token included.
  @Get('/verify-email')
  @Header('Content-Type', 'text/html; charset=utf-8')
  @Header('Referrer-Policy', 'no-referrer')
  verifyEmailPage() {
    return `<!doctype html>
<html lang="en">
<title>Confirm your email</title>
<form method="post"><button>Confirm my email address</button></form>
</html>`;
  }

  @Post('/verify-email')
  @HttpCode(200)
  async verifyEmail(@Query('token') token: string) {
    return this.AuthService.verifyEmail(token);
  }

  @Serialize(UserDto)
  @Post('/sign-in')
  async signIn(@Body() body: SignInDto) {

    const response = await this.AuthService.signIn(
      body.email,
      body.password
    );

    return response;
  }

  @Patch('/password/:id')
  async updatePassword(@Param('id', ParseIntPipe) id: number, @Body() body: UpdatePasswordDto) {
    return this.AuthService.updatePassword(id, body.currentPassword, body.newPassword);
  }

  @Get('/colors/:color')
  setColor(@Param('color') color: string, @Session() session: any) {
    session.color = color
  }

  @Get('/colors')
  getColors(@Session() session: any) {
    return { color: session.color };
  }
}
