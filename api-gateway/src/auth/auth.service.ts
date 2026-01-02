import { Injectable, UnauthorizedException } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import { AxiosError } from 'axios';

@Injectable()
export class AuthService {
  private readonly customerServiceUrl: string;

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {
    this.customerServiceUrl = 
      this.configService.get<string>('CUSTOMER_SERVICE_URL') || 'http://localhost:3005';
  }

  async validateCustomer(userId: string): Promise<boolean> {
    try {
      const response = await firstValueFrom(
        this.httpService.get(`${this.customerServiceUrl}/auth/validate/${userId}`)
      );
      return response.data?.valid === true;
    } catch (error) {
      if (error instanceof AxiosError) {
        if (error.response?.status === 401 || error.response?.status === 404) {
          return false;
        }
      }
      // If customer service is unavailable, we might want to fail open or closed
      // For security, we'll fail closed (return false)
      console.error('Error validating customer with customer service:', error);
      return false;
    }
  }
}

