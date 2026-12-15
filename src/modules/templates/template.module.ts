import { Module } from "@nestjs/common";
import { RepositoryModule } from "../repository/repository.module.js";
import { RedisModule } from "../redis/redis.module.js";
import { templateController } from "../../infra/template/template.controller.js";
import { templateService } from "../../application/services/template/templates.service.js";


@Module({
    controllers:[templateController],
    imports:[
        RepositoryModule,
        RedisModule
    ],
    providers:[templateService],
    exports:[templateService],
})
export class TemplateModule {}