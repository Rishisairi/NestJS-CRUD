import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { databaseConfig } from './config/database.config';
import { UsersModule } from './users/users.module';
import { CommentsModule } from './external-api/external-api.module';
import { AuthModule } from './auth/auth.module';
import { BookingModule } from './bookings/bookings.module';
import { TicketModule } from './tickets/tickets.module';
import { PassengerModule } from './passengers/passengers.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: databaseConfig,
    }),
    CommentsModule,
    UsersModule,
    AuthModule,
    BookingModule,
    TicketModule,
    PassengerModule,
  ],
})
export class AppModule {}