import { Module } from '@nestjs/common';
import { ReservationsService } from './reservations.service.js';
import { ReservationsController } from './reservations.controller.js';
import { PrismaModule } from '../prisma/prisma.module.js';
import { ProductsModule } from '../products/products.module.js';

@Module({
  providers: [ReservationsService],
  controllers: [ReservationsController],
  imports: [PrismaModule, ProductsModule]
})
export class ReservationsModule {}
