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
import { ProductService } from './product.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import {
  CreateProductDocumentation,
  GetAllProductsDocumentation,
  GetProductByIdDocumentation,
  UpdateProductDocumentation,
  DeleteProductDocumentation,
} from './documentations/product.swagger';

@ApiTags('products')
@Controller('products')
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  @Post()
  @CreateProductDocumentation()
  create(@Body() createProductDto: CreateProductDto) {
    return this.productService.create(createProductDto);
  }

  @Get()
  @GetAllProductsDocumentation()
  findAll() {
    return this.productService.findAll();
  }

  @Get(':id')
  @GetProductByIdDocumentation()
  findOne(@Param('id') id: string) {
    return this.productService.findOne(id);
  }

  @Patch(':id')
  @UpdateProductDocumentation()
  update(@Param('id') id: string, @Body() updateProductDto: UpdateProductDto) {
    return this.productService.update(id, updateProductDto);
  }

  @Delete(':id')
  @DeleteProductDocumentation()
  remove(@Param('id') id: string) {
    return this.productService.remove(id);
  }
}

