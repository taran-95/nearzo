import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateReservationDto } from './dtos/createReservation.dto.js';
import { ReservationStatus } from '../generated/prisma/enums.js';
import { EditReservationDetailsDto } from './dtos/editReservationDetails.dto.js';
import { Prisma } from '../generated/prisma/client.js';
import { ProductsService } from '../products/products.service.js';

const RESERVATION_HOLD_MS = 48 * 60 * 60 * 1000; // 48 hours (2 days)

@Injectable()
export class ReservationsService {
    constructor(private readonly prisma: PrismaService, private readonly productsService: ProductsService) {}

    private async expireStaleReservations() {
        const cutoff = new Date(Date.now() - RESERVATION_HOLD_MS);
        await this.prisma.reservation.updateMany({
            where: {
                status: {
                    in: [ReservationStatus.CONFIRMED, ReservationStatus.PENDING]
                },
                created_at: {
                    lt: cutoff
                }
            },
            data: {
                status: ReservationStatus.CANCELLED
            }
        });
    }

    private withHoldExpiry<T extends { created_at: Date }>(reservation: T) {
        return {
            ...reservation,
            holdHours: 48,
            expiresAt: new Date(reservation.created_at.getTime() + RESERVATION_HOLD_MS)
        };
    }

    async getReservationById(id: number) {
        const reservation = await this.prisma.reservation.findUnique({where: {id}});
        if (!reservation) {
            throw new NotFoundException("Reservation not found");
        }
        return reservation;
    }

    getReservationsByUserId(id: number) {
        return this.prisma.reservation.findMany({
            where: {
                userId: id
            }
        });
    }

    async getReservationsWithOfferAndProductDetailsByUserId(id: number) {
        await this.expireStaleReservations();
        const reservations = await this.prisma.reservation.findMany({
            where: {userId: id},
            select: {
                id: true,
                offerId: true,
                userId: true,
                quantity: true,
                status: true,
                created_at: true,
                updated_at: true,
                completed_at: true,

                offer: {
                    select: {
                        productId: true,
                        sellerId: true,
                        price: true,
                        seller: {
                            select: {
                                store_name: true,
                                owner_name: true,
                                address: true,
                                phone: true
                            }
                        }
                    }
                },

                user: {
                    select: {
                        name: true,
                        phone: true
                    }
                }
            },
            orderBy: [
                {
                    status: 'asc'
                },
                {
                    created_at: 'desc'
                }
            ]
        });

        if(reservations.length === 0) {
            return [];
        }

        const productIds = [
            ...new Set(reservations.map(reservation => reservation.offer.productId))
        ];

        const products = await this.productsService.getProductsByIds(productIds);

        const productMap = new Map(
            products.map(product => [product.id, product])
        );

        return reservations.map(reservation => ({
            ...this.withHoldExpiry(reservation),
            offer: {
                ...reservation.offer,
                product: productMap.get(reservation.offer.productId)
            }
        }));
    }

    async getActiveReservationsByUserId(id: number) {
        await this.expireStaleReservations();
        const reservations = await this.prisma.reservation.findMany({
            where: {
                userId: id,
                status: {
                    in: [ReservationStatus.CONFIRMED, ReservationStatus.PENDING]
                }
            }
        });
        return reservations.map(r => this.withHoldExpiry(r));
    }

    async getReservationsByShopId(id: number) {
        const offers = await this.prisma.offer.findMany({
            select: {
                id: true
            },
            where: {
                sellerId: id
            }
        });

        const offerIds = offers.map((offer) => offer.id);
        if(!offerIds.length) {
            return [];
        }

        return this.prisma.reservation.findMany({
            where: {
                offerId: {
                    in: offerIds
                }
            }
        });
    }

    async getReservationsWithOfferAndProductDetailsByShopId(id: number) {
        await this.expireStaleReservations();
        const offers = await this.prisma.offer.findMany({
            select: {
                id: true
            },
            where: {
                sellerId: id
            }
        });

        const offerIds = offers.map((offer) => offer.id);
        if(!offerIds.length) {
            return [];
        }

        const reservations = await this.prisma.reservation.findMany({
            where: {
                offerId: {
                    in: offerIds
                }
            },
            select: {
                id: true,
                offerId: true,
                userId: true,
                quantity: true,
                status: true,
                created_at: true,
                updated_at: true,
                completed_at: true,

                offer: {
                    select: {
                        productId: true,
                        sellerId: true,
                        price: true,
                        seller: {
                            select: {
                                store_name: true,
                                owner_name: true,
                                address: true,
                                phone: true
                            }
                        }
                    }
                },

                user: {
                    select: {
                        name: true,
                        phone: true
                    }
                }
            },
            orderBy: [
                {
                    status: 'asc'
                },
                {
                    created_at: 'desc'
                }
            ]
        });

        if(reservations.length === 0) {
            return [];
        }

        const productIds = [
            ...new Set(reservations.map(reservation => reservation.offer.productId))
        ];

        const products = await this.productsService.getProductsByIds(productIds);

        const productMap = new Map(
            products.map(product => [product.id, product])
        );

        return reservations.map(reservation => ({
            ...this.withHoldExpiry(reservation),
            offer: {
                ...reservation.offer,
                product: productMap.get(reservation.offer.productId)
            }
        }));
    }

    async createReservation(dto: CreateReservationDto, userId: number) {
        await this.expireStaleReservations();
        try {
            const reservation = await this.prisma.reservation.create({
                data: {
                    offerId: dto.offerId,
                    userId: userId,
                    quantity: dto.quantity,
                    status: ReservationStatus.CONFIRMED
                }
            });
            return this.withHoldExpiry(reservation);
        } catch (error) {
            if(error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
                throw new ConflictException("You already have a reservation for this offer");
            }
            throw error;
        }
    }

    async editReservationDetails(id: number, dto: EditReservationDetailsDto, userId: number) {
        try{
            return await this.prisma.reservation.update({
                where: {
                    id: id,
                    userId: userId,
                    status: {
                        in: [
                            ReservationStatus.CONFIRMED, ReservationStatus.PENDING
                        ]
                    }
                },
                data: {
                    quantity: dto.quantity
                }
            });
        } catch (error) {
            if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
                throw new NotFoundException('Reservation not found');
            }
            throw error;
        }
    }

    async cancelReservation(id: number, userId: number) {
        try {
            return await this.prisma.reservation.update({
                where: {
                    id: id,
                    userId: userId,
                    status: {
                        in: [ReservationStatus.CONFIRMED, ReservationStatus.PENDING]
                    }
                },
                data: {
                    status: ReservationStatus.CANCELLED
                }
            });
        } catch(error) {
            if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
                throw new NotFoundException('Reservation not found');
            }
            throw error;
        }
    }

    async cancelReservationByOfferId(userId: number, offerId: number) {
        const result = await this.prisma.reservation.updateMany({
            where: {
                userId: userId,
                offerId: offerId,
                status: {
                    in: [ReservationStatus.CONFIRMED, ReservationStatus.PENDING]
                }
            },
            data: {
                status: ReservationStatus.CANCELLED
            }
        });

        if (result.count === 0) {
            throw new NotFoundException('Reservation not found');
        }
    }

    async completeReservation(id: number, shopId: number) {
        const result = await this.prisma.reservation.updateMany({
            where: {
                id,
                offer: {
                    sellerId: shopId
                },
                status: {
                    in: [ReservationStatus.CONFIRMED, ReservationStatus.PENDING]
                }
            },
            data: {
                status: ReservationStatus.COMPLETED,
                completed_at: new Date()
            }
        });

        if (result.count === 0) {
            throw new NotFoundException('Reservation not found');
        }

        return this.prisma.reservation.findUnique({ where: { id } });
    }

    async cancelReservationByShop(id: number, shopId: number) {
        const result = await this.prisma.reservation.updateMany({
            where: {
                id,
                offer: {
                    sellerId: shopId
                },
                status: {
                    in: [ReservationStatus.CONFIRMED, ReservationStatus.PENDING]
                }
            },
            data: {
                status: ReservationStatus.CANCELLED
            }
        });

        if (result.count === 0) {
            throw new NotFoundException('Reservation not found');
        }

        return this.prisma.reservation.findUnique({ where: { id } });
    }

    async deleteReservation(id: number, userId: number) {
        try {
            return await this.prisma.reservation.delete({
                where: {
                    id: id,
                    userId: userId,
                    status: {
                        in: [ReservationStatus.COMPLETED, ReservationStatus.CANCELLED]
                    }
                }
            });
        } catch (error) {
            if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
                throw new NotFoundException('Reservation not found');
            }
            throw error;
        }
    }
    
}
