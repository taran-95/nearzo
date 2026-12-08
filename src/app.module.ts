import { Logger, Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { ProductsModule } from './products/products.module.js';
import { PrismaService } from './prisma/prisma.service.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { AuthModule } from './auth/auth.module.js';
import { UsersModule } from './users/users.module.js';
import { ShopModule } from './shop/shop.module.js';
import { OffersModule } from './offers/offers.module.js';
import { RedisModule } from './redis/redis.module.js';
import { CacheModule } from '@nestjs/cache-manager';
import { createKeyv } from '@keyv/redis';
import { ReservationsModule } from './reservations/reservations.module.js';
import { createConnection } from 'net';

async function isRedisAvailable(host = '127.0.0.1', port = 6379, timeoutMs = 400): Promise<boolean> {
  return new Promise((resolve) => {
    const socket = createConnection({ host, port });
    const done = (ok: boolean) => {
      socket.removeAllListeners();
      socket.destroy();
      resolve(ok);
    };
    socket.setTimeout(timeoutMs);
    socket.once('connect', () => done(true));
    socket.once('timeout', () => done(false));
    socket.once('error', () => done(false));
  });
}

@Module({
  imports: [ProductsModule, PrismaModule, AuthModule, UsersModule, ShopModule, OffersModule, RedisModule,
    CacheModule.registerAsync({
      isGlobal: true,
      useFactory: async () => {
        const logger = new Logger('CacheModule');
        const redisUp = await isRedisAvailable();
        if (redisUp) {
          return {
            stores: [createKeyv('redis://localhost:6379')],
            ttl: 3_600_000,
          };
        }
        logger.warn('Redis unavailable on localhost:6379 — using in-memory cache fallback');
        return {
          ttl: 3_600_000,
        };
      }
    }),
    ReservationsModule
  ],
  controllers: [AppController],
  providers: [AppService, PrismaService],
})
export class AppModule {}
