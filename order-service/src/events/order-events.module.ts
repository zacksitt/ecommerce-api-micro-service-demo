import { Module } from '@nestjs/common';
import { EventModule } from '../shared/events/event.module';
import { OrderEventsService } from './order-events.service';

@Module({
  imports: [EventModule],
  providers: [OrderEventsService],
  exports: [OrderEventsService],
})
export class OrderEventsModule {}

