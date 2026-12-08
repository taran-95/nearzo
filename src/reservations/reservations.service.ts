import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateReservationDto } from './dtos/createReservation.dto.js';
import { ReservationStatus } from '../generated/prisma/enums.js';
import { EditReservationDetailsDto } from './dtos/editReservationDetails.dto.js';
import { Prisma } from '../generated/prisma/client.js';
import { ProductsService } from '../products/products.service.js';

@Injectable()
export class ReservationsService {
    constructor(private readonly prisma: PrismaService, private readonly productsService: ProductsService) {}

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
        console.log("hi");
        const reservations = await this.prisma.reservation.findMany({
            where: {userId: id},
            select: {
                id: true,
                offerId: true,
                userId: true,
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
            console.log("No reservations found for user with ID:", id);
            return {message: "No reservations found"};
        }
        console.log("\n\nreservations raw: ",reservations);

        const productIds = [
            ...new Set(reservations.map(reservation => reservation.offer.productId))
        ];

        const products = await this.productsService.getProductsByIds(productIds);

        console.log("\n\nproducts fetched: ", products);

        const productMap = new Map(
            products.map(product => [product.id, product])
        );

        return reservations.map(reservation => ({
            ...reservation,
            offer: {
                ...reservation.offer,
                product: productMap.get(reservation.offer.productId)
            }
        }));
    }

    getActiveReservationsByUserId(id: number) {
        return this.prisma.reservation.findMany({
            where: {
                userId: id,
                status: {
                    in: [ReservationStatus.CONFIRMED, ReservationStatus.PENDING]
                }
            }
        });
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
            console.log("No reservations made for shop with ID:", id);
            return {message: "No reservations made"};
        }
        console.log("\n\nreservations raw: ",reservations);

        const productIds = [
            ...new Set(reservations.map(reservation => reservation.offer.productId))
        ];

        const products = await this.productsService.getProductsByIds(productIds);

        console.log("\n\nproducts fetched: ", products);

        const productMap = new Map(
            products.map(product => [product.id, product])
        );

        return reservations.map(reservation => ({
            ...reservation,
            offer: {
                ...reservation.offer,
                product: productMap.get(reservation.offer.productId)
            }
        }));
    }

    async createReservation(dto: CreateReservationDto, userId: number) {
        try {
            return await this.prisma.reservation.create({
                data: {
                    offerId: dto.offerId,
                    userId: userId,
                    quantity: dto.quantity,
                    status: ReservationStatus.CONFIRMED
                }
            });
        } catch (error) {
            if(error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
                throw new ConflictException("You already have a reservation for this offer");
            }
            throw error;
        }
        //TODO send a notification to shop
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
        //TODO: maybe, add cancel option for shop users too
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

    async completeReservation(id: number, userId: number) {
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
                    status: ReservationStatus.COMPLETED,
                    completed_at: new Date()
                }
            });
        } catch (error) {
            if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
                throw new NotFoundException('Reservation not found');
            }
            throw error;
        }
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
