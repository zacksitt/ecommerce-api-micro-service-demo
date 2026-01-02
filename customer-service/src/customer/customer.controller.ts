import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { CustomerService } from './customer.service';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';
import {
  CreateCustomerDocumentation,
  GetAllCustomersDocumentation,
  GetCustomerByIdDocumentation,
  GetCustomerByEmailDocumentation,
  UpdateCustomerDocumentation,
  DeactivateCustomerDocumentation,
  ActivateCustomerDocumentation,
  DeleteCustomerDocumentation,
} from './documentations/customer.swagger';

@ApiTags('customers')
@Controller('customers')
export class CustomerController {
  constructor(private readonly customerService: CustomerService) {}

  @Post()
  @CreateCustomerDocumentation()
  create(@Body() createCustomerDto: CreateCustomerDto) {
    return this.customerService.create(createCustomerDto);
  }

  @Get()
  @GetAllCustomersDocumentation()
  findAll() {
    return this.customerService.findAll();
  }

  @Get(':id')
  @GetCustomerByIdDocumentation()
  findOne(@Param('id') id: string) {
    return this.customerService.findOne(id);
  }

  @Get('email/:email')
  @GetCustomerByEmailDocumentation()
  findByEmail(@Param('email') email: string) {
    return this.customerService.findByEmail(email);
  }

  @Patch(':id')
  @UpdateCustomerDocumentation()
  update(@Param('id') id: string, @Body() updateCustomerDto: UpdateCustomerDto) {
    return this.customerService.update(id, updateCustomerDto);
  }

  @Patch(':id/deactivate')
  @DeactivateCustomerDocumentation()
  deactivate(@Param('id') id: string) {
    return this.customerService.deactivate(id);
  }

  @Patch(':id/activate')
  @ActivateCustomerDocumentation()
  activate(@Param('id') id: string) {
    return this.customerService.activate(id);
  }

  @Delete(':id')
  @DeleteCustomerDocumentation()
  remove(@Param('id') id: string) {
    return this.customerService.remove(id);
  }
}

