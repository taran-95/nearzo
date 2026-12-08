import { Module } from '@nestjs/common';
import { ShopService } from './shop.service.js';
import { PrismaModule } from '../prisma/prisma.module.js';
import { ShopController } from './shop.controller.js';

@Module({
  providers: [ShopService],
  imports: [PrismaModule],
  exports: [ShopService],
  controllers: [ShopController]
})
export class ShopModule {}
