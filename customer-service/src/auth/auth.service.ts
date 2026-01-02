import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { Customer } from '../customer/entities/customer.entity';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(Customer)
    private customerRepository: Repository<Customer>,
    private jwtService: JwtService,
  ) {}

  async register(registerDto: RegisterDto): Promise<{ customer: Omit<Customer, 'password'>; accessToken: string }> {
    // Check if email already exists
    const existingCustomer = await this.customerRepository.findOne({
      where: { email: registerDto.email },
    });

    if (existingCustomer) {
      throw new ConflictException(`Customer with email ${registerDto.email} already exists`);
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(registerDto.password, 10);

    // Create customer
    const customer = this.customerRepository.create({
      ...registerDto,
      password: hashedPassword,
    });

    const savedCustomer = await this.customerRepository.save(customer);

    // Generate JWT token
    const payload = { sub: savedCustomer.id, email: savedCustomer.email };
    const accessToken = this.jwtService.sign(payload);

    // Remove password from response
    const { password, ...customerWithoutPassword } = savedCustomer;

    return {
      customer: customerWithoutPassword,
      accessToken,
    };
  }

  async login(loginDto: LoginDto): Promise<{ customer: Omit<Customer, 'password'>; accessToken: string }> {
    // Find customer by email
    const customer = await this.customerRepository.findOne({
      where: { email: loginDto.email },
    });

    if (!customer) {
      throw new UnauthorizedException('Invalid email or password');
    }

    // Check if customer is active
    if (!customer.isActive) {
      throw new UnauthorizedException('Account is deactivated');
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(loginDto.password, customer.password);

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid email or password');
    }

    // Generate JWT token
    const payload = { sub: customer.id, email: customer.email };
    const accessToken = this.jwtService.sign(payload);

    // Remove password from response
    const { password, ...customerWithoutPassword } = customer;

    return {
      customer: customerWithoutPassword,
      accessToken,
    };
  }

  async validateCustomer(customerId: string): Promise<Customer | null> {
    return this.customerRepository.findOne({
      where: { id: customerId, isActive: true },
    });
  }
}

