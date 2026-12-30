import { Module } from "@nestjs/common";
import { RpgTokenService } from "../../application/services/rpg_tokens/rpgToken.service.js";
import { MinIoModule } from "../storage/minio.module.js";
import { RedisModule } from "../redis/redis.module.js";
import { RepositoryModule } from "../repository/repository.module.js";
import { AuthModule } from "../auth/auth.module.js";
import { RpgTokenController } from "../../infra/rpg_token/rpg_token.controller.js";
import { MinIoService } from "../../application/services/storage/minio.service.js";


@Module({
    controllers:[RpgTokenController],
    exports:[],
    imports:[
        MinIoModule, 
        RedisModule, 
        RepositoryModule,
    ],
    providers:[RpgTokenService, MinIoService]
})
export class rpgTokenModule{}