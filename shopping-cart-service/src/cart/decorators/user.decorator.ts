import { createParamDecorator, ExecutionContext, UnauthorizedException } from '@nestjs/common';

export const CurrentUser = createParamDecorator(
  (data: unknown, context: ExecutionContext) => {
    const request = context.switchToHttp().getRequest();
    const userId = request.headers['x-user-id'];
    const userEmail = request.headers['x-user-email'];

    if (!userId) {
      throw new UnauthorizedException('User information is required. Missing X-User-Id header.');
    }

    return { userId, email: userEmail };
  },
);

