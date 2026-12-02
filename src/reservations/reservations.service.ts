import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service.js';
import { CreateReservationDto } from './dtos/createReservation.dto.js';
import { ReservationStatus } from 'src/generated/prisma/enums.js';
import { EditReservationDetailsDto } from './dtos/editReservationDetails.dto.js';

@Injectable()
export class ReservationsService {
    constructor(private readonly prisma: PrismaService) {}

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

    async createReservation(dto: CreateReservationDto, userId: number) {
        return this.prisma.reservation.create({
            data: {
                offerId: dto.offerId,
                userId: userId,
                quantity: dto.quantity,
                status: ReservationStatus.CONFIRMED
            }
        });

        //TODO send a notification to shop
    }

    editReservationDetails(id: number, dto: EditReservationDetailsDto, userId: number) {
        return this.prisma.reservation.update({
            where: {
                id: id,
                userId: userId,
                status: ReservationStatus.CONFIRMED || ReservationStatus.PENDING
            },
            data: {
                quantity: dto.quantity
            }
        });
    }

    cancelReservation(id: number, userId: number) {
        //TODO: maybe, add cancel option for shop users too
        return this.prisma.reservation.update({
            where: {
                id: id,
                userId: userId,
                status: ReservationStatus.CONFIRMED || ReservationStatus.PENDING
            },
            data: {
                status: ReservationStatus.CANCELLED
            }
        });
    }

    completeReservation(id: number, userId: number) {
        return this.prisma.reservation.update({
            where: {
                id: id,
                userId: userId,
                status: ReservationStatus.CONFIRMED || ReservationStatus.PENDING
            },
            data: {
                status: ReservationStatus.COMPLETED,
                completed_at: new Date()
            }
        });
    }

    deleteReservation(id: number, userId: number) {
        return this.prisma.reservation.delete({
            where: {
                id: id,
                userId: userId,
                status: ReservationStatus.COMPLETED || ReservationStatus.CANCELLED
            }
        });
    }
    
}
