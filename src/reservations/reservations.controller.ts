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

    @Get('user/:id')
    getReservationByUserId(@Param('id', ParseIntPipe) id: number) {
        return this.reservationsService.getReservationsByUserId(id);
    }

    @Get('user/:id/activeReservations')
    getActiveReservationsByUserId(@Param('id', ParseIntPipe) id: number) {
        return this.reservationsService.getActiveReservationsByUserId(id);
    }


    @Get('shop/:id')
    getReservationByShopId(@Param('id', ParseIntPipe) id: number) {
        return this.reservationsService.getReservationsByShopId(id);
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
    @Patch('edit/:id') 
    editReservationDetails(@Param('id', ParseIntPipe) id: number, @Body() dto: EditReservationDetailsDto, @Req() req: Request) {
        return this.reservationsService.editReservationDetails(id, dto, req.session.userId!);
    }

    @UseGuards(SessionAuthGuard, UserTypeGuard)
    @UserTypes('user')
    @Patch('cancel/:id')
    cancelReservation(@Param('id', ParseIntPipe) id: number, @Req() req: Request) {
        //TODO shops can cancel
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
    @Patch('complete/:id')
    completeReservation(@Param('id', ParseIntPipe) id: number, @Req() req: Request) {
        return this.reservationsService.completeReservation(id, req.session.userId!);
    }
    
    @UseGuards(SessionAuthGuard, UserTypeGuard)
    @UserTypes('user')
    @Delete(':id')
    deleteReservation(@Param('id', ParseIntPipe) id: number, @Req() req: Request) {
        return this.reservationsService.deleteReservation(id, req.session.userId!);
    }
}
