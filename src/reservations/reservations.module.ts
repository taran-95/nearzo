import { Module } from '@nestjs/common';
import { ReservationsService } from './reservations.service.js';
import { ReservationsController } from './reservations.controller.js';
import { PrismaModule } from 'src/prisma/prisma.module.js';

@Module({
  providers: [ReservationsService],
  controllers: [ReservationsController],
  imports: [PrismaModule]
})
export class ReservationsModule {}
