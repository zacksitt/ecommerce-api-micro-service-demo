import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export const CurrentUser = createParamDecorator(
  (data: unknown, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    const userId = request.headers['x-user-id'];
    const email = request.headers['x-user-email'];
    
    if (!userId) {
      return null;
    }
    
    return {
      userId,
      email,
    };
  },
);

