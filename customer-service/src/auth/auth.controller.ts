import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  HttpCode,
  HttpStatus,
  HttpException,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import {
  RegisterDocumentation,
  LoginDocumentation,
  ValidateCustomerDocumentation,
} from './documentations/auth.swagger';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  @RegisterDocumentation()
  async register(@Body() registerDto: RegisterDto) {
    return this.authService.register(registerDto);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @LoginDocumentation()
  async login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }

  @Get('validate/:userId')
  @ValidateCustomerDocumentation()
  async validate(@Param('userId') userId: string) {
    const customer = await this.authService.validateCustomer(userId);
    if (!customer) {
      throw new HttpException('Customer not found or inactive', HttpStatus.UNAUTHORIZED);
    }
    const { password, ...customerWithoutPassword } = customer;
    return {
      valid: true,
      customer: customerWithoutPassword,
    };
  }
}

