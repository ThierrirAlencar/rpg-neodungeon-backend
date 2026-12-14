import { Module } from '@nestjs/common';
import { RepositoryModule } from '../repository/repository.module.js';
import { RedisModule } from '../redis/redis.module.js';
import { RedisService } from '../../application/services/redis/redis.service.js';
import { JwtStrategy } from '../../application/services/auth/auth.strategy.js';
import { UserController } from '../../infra/user/user.controller.js';
import { UserService } from '../../application/services/user/user.service.js';



@Module({
    controllers:[UserController],
    imports:[
        RepositoryModule,
        RedisModule
    ],
    providers:[RedisService,JwtStrategy,UserService],
})
export class UserModule {}
