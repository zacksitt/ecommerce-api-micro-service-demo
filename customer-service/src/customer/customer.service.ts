import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { Customer } from './entities/customer.entity';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';

@Injectable()
export class CustomerService {
  constructor(
    @InjectRepository(Customer)
    private customerRepository: Repository<Customer>,
  ) {}

  async create(createCustomerDto: CreateCustomerDto): Promise<Omit<Customer, 'password'>> {
    // Check if email already exists
    const existingCustomer = await this.customerRepository.findOne({
      where: { email: createCustomerDto.email },
    });

    if (existingCustomer) {
      throw new ConflictException(`Customer with email ${createCustomerDto.email} already exists`);
    }

    // Hash password if provided
    const hashedPassword = createCustomerDto.password
      ? await bcrypt.hash(createCustomerDto.password, 10)
      : undefined;

    const customer = this.customerRepository.create({
      ...createCustomerDto,
      password: hashedPassword || '',
    });
    const saved = await this.customerRepository.save(customer);
    const { password, ...customerWithoutPassword } = saved;
    return customerWithoutPassword;
  }

  async findAll(): Promise<Omit<Customer, 'password'>[]> {
    const customers = await this.customerRepository.find({
      order: { createdAt: 'DESC' },
    });
    return customers.map(({ password, ...customer }) => customer);
  }

  async findOne(id: string): Promise<Omit<Customer, 'password'>> {
    const customer = await this.customerRepository.findOne({
      where: { id },
    });
    if (!customer) {
      throw new NotFoundException(`Customer with ID ${id} not found`);
    }
    const { password, ...customerWithoutPassword } = customer;
    return customerWithoutPassword;
  }

  async findByEmail(email: string): Promise<Omit<Customer, 'password'>> {
    const customer = await this.customerRepository.findOne({
      where: { email },
    });
    if (!customer) {
      throw new NotFoundException(`Customer with email ${email} not found`);
    }
    const { password, ...customerWithoutPassword } = customer;
    return customerWithoutPassword;
  }

  async update(id: string, updateCustomerDto: UpdateCustomerDto): Promise<Omit<Customer, 'password'>> {
    const customer = await this.findOne(id);

    // Check if email is being updated and if it conflicts with another customer
    if (updateCustomerDto.email && updateCustomerDto.email !== customer.email) {
      const existingCustomer = await this.customerRepository.findOne({
        where: { email: updateCustomerDto.email },
      });
      if (existingCustomer) {
        throw new ConflictException(`Customer with email ${updateCustomerDto.email} already exists`);
      }
    }

    // Hash password if it's being updated
    if (updateCustomerDto.password) {
      updateCustomerDto.password = await bcrypt.hash(updateCustomerDto.password, 10);
    }

    Object.assign(customer, updateCustomerDto);
    const saved = await this.customerRepository.save(customer);
    const { password, ...customerWithoutPassword } = saved;
    return customerWithoutPassword;
  }

  async remove(id: string): Promise<void> {
    const result = await this.customerRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`Customer with ID ${id} not found`);
    }
  }

  async deactivate(id: string): Promise<Omit<Customer, 'password'>> {
    const customer = await this.customerRepository.findOne({ where: { id } });
    if (!customer) {
      throw new NotFoundException(`Customer with ID ${id} not found`);
    }
    customer.isActive = false;
    const saved = await this.customerRepository.save(customer);
    const { password, ...customerWithoutPassword } = saved;
    return customerWithoutPassword;
  }

  async activate(id: string): Promise<Omit<Customer, 'password'>> {
    const customer = await this.customerRepository.findOne({ where: { id } });
    if (!customer) {
      throw new NotFoundException(`Customer with ID ${id} not found`);
    }
    customer.isActive = true;
    const saved = await this.customerRepository.save(customer);
    const { password, ...customerWithoutPassword } = saved;
    return customerWithoutPassword;
  }
}

