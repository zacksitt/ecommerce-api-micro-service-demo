import { Injectable, HttpException, HttpStatus, NotFoundException } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import { AxiosError } from 'axios';

@Injectable()
export class AggregatorService {
  private readonly productServiceUrl: string;
  private readonly cartServiceUrl: string;

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {
    this.productServiceUrl = 
      this.configService.get<string>('PRODUCT_SERVICE_URL') || 'http://localhost:3001';
    this.cartServiceUrl = 
      this.configService.get<string>('CART_SERVICE_URL') || 'http://localhost:3002';
  }

  /**
   * Add item to cart by aggregating product and cart services
   * 1. Fetch product details from product service
   * 2. Add item to cart using product information
   */
  async addItemToCart(
    userId: string,
    productId: string,
    quantity: number,
    headers?: any,
  ) {
    try {
      // Step 1: Get product details from product service
      const productResponse = await firstValueFrom(
        this.httpService.get(`${this.productServiceUrl}/products/${productId}`, {
          headers: this.filterHeaders(headers),
        })
      );

      const product = productResponse.data;
      if (!product) {
        throw new NotFoundException(`Product with ID ${productId} not found`);
      }

      // Step 2: Add item to cart with product information
      const cartItemData = {
        productId: product._id,
        quantity: quantity,
        price: product.price, // Use price from product service
      };
      // Add user headers to the request
      const cartHeaders = this.filterHeaders(headers);
      cartHeaders['X-User-Id'] = userId;
      if (headers?.['x-user-email']) {
        cartHeaders['X-User-Email'] = headers['x-user-email'];
      }

      const cartResponse = await firstValueFrom(
        this.httpService.post(
          `${this.cartServiceUrl}/cart/items`,
          cartItemData,
          {
            headers: cartHeaders,
          }
        )
      );

      // Step 3: Return aggregated response
      return {
        cart: cartResponse.data,
        product: {
          id: product.id,
          name: product.name,
          description: product.description,
          price: product.price,
          image: product.image,
        },
        addedItem: {
          productId: product.id,
          productName: product.name,
          quantity: quantity,
          price: product.price,
          subtotal: product.price * quantity,
        },
      };
    } catch (error) {
      if (error instanceof AxiosError) {
        if (error.response?.status === 404) {
          throw new NotFoundException(
            error.response?.data?.message || 'Product not found'
          );
        }
        const errorMessage = error.response?.data?.message || error.response?.data || error.message;
        const errorStatus = error.response?.status || HttpStatus.BAD_GATEWAY;
        throw new HttpException(errorMessage, errorStatus);
      }
      if (error instanceof HttpException || error instanceof NotFoundException) {
        throw error;
      }
      throw new HttpException(
        'Internal server error',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  private filterHeaders(headers?: any): any {
    if (!headers) return {};
    
    const headersToForward: any = {};
    const headersToExclude = ['host', 'connection', 'content-length', 'accept-encoding'];
    
    Object.keys(headers).forEach((key) => {
      if (!headersToExclude.includes(key.toLowerCase())) {
        headersToForward[key] = headers[key];
      }
    });

    return headersToForward;
  }
}

