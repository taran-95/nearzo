import { Injectable, NotFoundException } from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';
import { CreateShopDto } from '../auth/dtos/createShop.dto.js';

@Injectable()
export class ShopService {
    constructor(private readonly prisma: PrismaService){}

    async findById(id: number) {
        const shop = await this.prisma.shop.findUnique({
            where: {id},
        });

        if(!shop) {
            throw new NotFoundException("Store Not Found");
        }

        return shop;
    }

    async findByEmail(email: string) {
        const shop = await this.prisma.shop.findUnique({
            where: {email},
        });

        if(!shop) {
            throw new NotFoundException("Store Not Found");
        }

        return shop;
    }

    async create(createShopDto: CreateShopDto) {
        await this.prisma.$executeRaw`
            INSERT INTO "Shop" ("store_name", "owner_name", "address", "location", "email", "phone", "passwordHash")
            VALUES (
                ${createShopDto.store_name}, 
                ${createShopDto.owner_name}, 
                ${createShopDto.address},
                ST_SetSRID(ST_MakePoint(${createShopDto.longitude}, ${createShopDto.latitude}), 4326)::geography,
                ${createShopDto.email}, 
                ${createShopDto.phone}, 
                ${createShopDto.password})
        `;

        return this.findByEmail(createShopDto.email);
    }

    async findStoresInRadiusMeters(radiusMeters: number, latitude: number, longitude: number) {
        const stores = await this.prisma.$queryRaw`
            SELECT 
            id,
            store_name,
            owner_name,
            address,
            email,
            phone,
            registered_at

        `;
    }

}
