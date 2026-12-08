import { Controller, Get, Param, ParseIntPipe } from '@nestjs/common';
import { ShopService } from './shop.service.js';

@Controller('shop')
export class ShopController {
    constructor(private shopService: ShopService) {}

    @Get(':id')
    getShop(@Param('id', ParseIntPipe) id: number) {
        return this.shopService.findById(id);
    }
}
