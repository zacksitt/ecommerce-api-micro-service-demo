import { Injectable, HttpException, HttpStatus, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { AxiosError } from 'axios';

@Injectable()
export class GatewayService {
  private readonly logger = new Logger(GatewayService.name);
  private readonly services = {
    product: process.env.PRODUCT_SERVICE_URL || 'http://localhost:3001',
    cart: process.env.CART_SERVICE_URL || 'http://localhost:3002',
    discount: process.env.DISCOUNT_SERVICE_URL || 'http://localhost:3003',
    order: process.env.ORDER_SERVICE_URL || 'http://localhost:3004',
    customer: process.env.CUSTOMER_SERVICE_URL || 'http://localhost:3005',
  };

  constructor(private readonly httpService: HttpService) {
    // Log service URLs on initialization for debugging
    this.logger.log('Service URLs configured:');
    Object.entries(this.services).forEach(([name, url]) => {
      this.logger.log(`  ${name}: ${url}`);
    });
  }

  async proxyRequest(serviceName: string, path: string, method: string, body?: any, query?: any, headers?: any, user?: any) {
    const serviceUrl = this.services[serviceName];
    
    if (!serviceUrl) {
      throw new HttpException(
        `Service ${serviceName} not found. Available services: ${Object.keys(this.services).join(', ')}`,
        HttpStatus.BAD_GATEWAY,
      );
    }

    const url = `${serviceUrl}${path}`;
    
    // Filter out headers that shouldn't be forwarded
    const headersToForward: any = {};
    if (headers) {
      const headersToExclude = ['host', 'connection', 'content-length', 'accept-encoding'];
      Object.keys(headers).forEach((key) => {
        if (!headersToExclude.includes(key.toLowerCase())) {
          headersToForward[key] = headers[key];
        }
      });
    }

    // Add user information to headers for downstream services
    if (user) {
      headersToForward['X-User-Id'] = user.userId;
      if (user.email) {
        headersToForward['X-User-Email'] = user.email;
      }
    }

    // Only set Content-Type for requests with body
    if (body) {
      headersToForward['Content-Type'] = 'application/json';
    }

    const config: any = {
      method,
      url,
      headers: headersToForward,
    };

    if (body) {
      config.data = body;
    }

    if (query) {
      config.params = query;
    }

    try {
      const response = await firstValueFrom(this.httpService.request(config));
      return response.data;
    } catch (error) {
      if (error instanceof AxiosError) {
        // Enhanced error logging
        const errorMessage = error.response?.data?.message || error.response?.data || error.message;
        const errorStatus = error.response?.status || HttpStatus.BAD_GATEWAY;
        
        // Log detailed error information for debugging
        this.logger.error(`Error proxying to ${serviceName}:`, {
          url,
          method,
          status: errorStatus,
          message: errorMessage,
          responseData: error.response?.data,
        });
        
        throw new HttpException(
          errorMessage,
          errorStatus,
        );
      }
      
      this.logger.error(`Unexpected error proxying to ${serviceName}:`, error);
      throw new HttpException(
        'Internal server error',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}

