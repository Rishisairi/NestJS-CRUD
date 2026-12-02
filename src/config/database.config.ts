import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';

export const databaseConfig = (config: ConfigService): TypeOrmModuleOptions => ({
  type: 'mysql',
  host: config.get('DB_HOST', 'localhost'),
  port: Number(config.get('DB_PORT', '3306')),
  username: config.get('DB_USERNAME', 'root'),
  password: config.get('DB_PASSWORD', 'local-dev-password'),
  database: config.get('DB_DATABASE', 'test'),
  entities: [__dirname + '/../**/*.entity{.ts,.js}'],
  synchronize: true,
});