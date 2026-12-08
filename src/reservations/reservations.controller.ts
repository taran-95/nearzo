import { Controller, Get, Post, Param, ParseIntPipe, UseGuards, Body, Req, Patch, Delete, Query } from '@nestjs/common';
import { ReservationsService } from './reservations.service.js';
import { SessionAuthGuard } from '../auth/guards/sessionAuth.guard.js';
import { UserTypeGuard } from '../auth/guards/userType.guard.js';
import { UserTypes } from '../auth/decorators/userTypes.decorator.js';
import { CreateReservationDto } from './dtos/createReservation.dto.js';
import type { Request } from 'express';
import { EditReservationDetailsDto } from './dtos/editReservationDetails.dto.js';

@Controller('reservations')
export class ReservationsController {
    constructor(private readonly reservationsService: ReservationsService) {}

    @UseGuards(SessionAuthGuard)
    @Get('user')
    getReservationsByUserId(@Req() req: Request) {
        return this.reservationsService.getReservationsByUserId(req.session.userId!);
    }

    @UseGuards(SessionAuthGuard)
    @Get('user/dashboard')
    getReservationsWithOfferAndProductDetailsByUserId(@Req() req: Request) {
        return this.reservationsService.getReservationsWithOfferAndProductDetailsByUserId(req.session.userId!);
    }

    @UseGuards(SessionAuthGuard)
    @Get('user/activeReservations')
    getActiveReservationsByUserId(@Req() req: Request) {
        return this.reservationsService.getActiveReservationsByUserId(req.session.userId!);
    }

    @UseGuards(SessionAuthGuard, UserTypeGuard)
    @UserTypes('shop')
    @Get('shop')
    getReservationsByShopId(@Req() req: Request) {
        return this.reservationsService.getReservationsByShopId(req.session.userId!);
    }

    @UseGuards(SessionAuthGuard, UserTypeGuard)
    @UserTypes('shop')
    @Get('shop/dashboard')
    getReservationsWithOfferAndProductDetailsByShopId(@Req() req: Request) {
        return this.reservationsService.getReservationsWithOfferAndProductDetailsByShopId(req.session.userId!);
    }

    @Get(':id')
    getReservationById(@Param('id', ParseIntPipe) id: number) {
        return this.reservationsService.getReservationById(id);
    }

    @UseGuards(SessionAuthGuard, UserTypeGuard)
    @UserTypes('user')
    @Post()
    createReservation(@Body() dto: CreateReservationDto, @Req() req: Request) {
        return this.reservationsService.createReservation(dto, req.session.userId!);
    }

    @UseGuards(SessionAuthGuard, UserTypeGuard)
    @UserTypes('user')
    @Patch(':id/edit') 
    editReservationDetails(@Param('id', ParseIntPipe) id: number, @Body() dto: EditReservationDetailsDto, @Req() req: Request) {
        return this.reservationsService.editReservationDetails(id, dto, req.session.userId!);
    }

    @UseGuards(SessionAuthGuard, UserTypeGuard)
    @UserTypes('user')
    @Patch(':id/cancel')
    cancelReservation(@Param('id', ParseIntPipe) id: number, @Req() req: Request) {
        return this.reservationsService.cancelReservation(id, req.session.userId!);
    }

    @UseGuards(SessionAuthGuard, UserTypeGuard)
    @UserTypes('user')
    @Patch('cancel')
    cancelReservationByOfferId(@Query('offer', ParseIntPipe) offerId: number, @Req() req: Request) {
        return this.reservationsService.cancelReservationByOfferId(req.session.userId!, offerId);
    }

    @UseGuards(SessionAuthGuard, UserTypeGuard)
    @UserTypes('shop')
    @Patch(':id/complete')
    completeReservation(@Param('id', ParseIntPipe) id: number, @Req() req: Request) {
        return this.reservationsService.completeReservation(id, req.session.userId!);
    }

    @UseGuards(SessionAuthGuard, UserTypeGuard)
    @UserTypes('shop')
    @Patch('shop/:id/cancel')
    cancelReservationByShop(@Param('id', ParseIntPipe) id: number, @Req() req: Request) {
        return this.reservationsService.cancelReservationByShop(id, req.session.userId!);
    }
    
    @UseGuards(SessionAuthGuard, UserTypeGuard)
    @UserTypes('user')
    @Delete(':id')
    deleteReservation(@Param('id', ParseIntPipe) id: number, @Req() req: Request) {
        return this.reservationsService.deleteReservation(id, req.session.userId!);
    }
}
