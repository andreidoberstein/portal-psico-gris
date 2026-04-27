import { Controller, Post, Body, Res, Get, Req, UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service';
import type { Response, Request } from 'express';
import { JwtService } from '@nestjs/jwt';

@Controller('auth')
export class AuthController {
  constructor(
    private authService: AuthService,
    private jwtService: JwtService
  ) {}

  @Post('login')
  async login(@Body() signInDto: Record<string, any>, @Res({ passthrough: true }) response: Response) {
    const tokens = await this.authService.signIn(signInDto.email, signInDto.password);
    
    response.cookie('access_token', tokens.access_token, {
      httpOnly: true,
      secure: false, // set true on production
      sameSite: 'lax',
      maxAge: 1000 * 60 * 60 * 24 // 1 day
    });

    return { message: 'success', access_token: tokens.access_token };
  }

  @Post('logout')
  async logout(@Res({ passthrough: true }) response: Response) {
    response.clearCookie('access_token');
    return { message: 'success' };
  }

  @Get('me')
  async getProfile(@Req() request: Request) {
    const token = request.cookies['access_token'];
    if (!token) {
      throw new UnauthorizedException();
    }
    try {
      const payload = await this.jwtService.verifyAsync(token);
      return payload;
    } catch {
      throw new UnauthorizedException();
    }
  }
}
