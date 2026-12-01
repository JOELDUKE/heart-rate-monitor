import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HeartRateModule } from './heart-rate/heart-rate.module';
import { UserModule } from './user/user.module';
import { User } from './user/user.entity';
import { HeartRate } from './heart-rate/heart-rate.entity';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST || 'localhost',
      port: Number(process.env.DB_PORT) || 5432,
      username: process.env.DB_USERNAME || 'postgres',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_DATABASE || 'heart_rate_db',
      entities: [User, HeartRate],
      synchronize: process.env.NODE_ENV !== 'production',
    }),

    UserModule,
    HeartRateModule,
  ],
})
export class AppModule {}
