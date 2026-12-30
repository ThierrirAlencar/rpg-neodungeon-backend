import { Inject, Injectable } from "@nestjs/common";
import { prismaUserRepository } from "../../../domain/repository/user/prismaUserRepository.js";
import { userRepository } from "../../../domain/repository/user/userRepository.js";
import { RedisService } from "../redis/redis.service.js";
import { EntityNotFoundError } from "../../../domain/Errors/errors.js";
import { safeUserProfileMapper } from "../../../domain/types/mappers.js";
import { userUpdateInput } from "../../../../prisma/generated/prisma/models.js";
import { status } from "../../../../prisma/generated/prisma/enums.js";



@Injectable()
export class UserService{
    constructor(
        @Inject(prismaUserRepository) private userRepository:userRepository,
        private readonly redisService: RedisService,
    ){}

    async update(id:string, data:userUpdateInput){
        const doesTheUserExists = await this.userRepository.findById(id)
        
        if(!doesTheUserExists){
            throw new EntityNotFoundError("user",id)
        }
        
        const updated = await this.userRepository.update(id,data);
        return updated!=null; 
    }

    async delete(id:string){
        const doesTheUserExists = await this.userRepository.findById(id)
        
        if(!doesTheUserExists){
            throw new EntityNotFoundError("user",id)
        }

        const deleted =await this.userRepository.update(id,{
            deletedAt:new Date(),
            status:status.DELETED
        })

        return deleted!=null
    }

    async get(id:string):Promise<safeUserProfileMapper>{
        //Cache redis key
        const key = `get-user-${id}`;

        //get the cached value from redis
        const cached = await this.redisService.get(key)

        //If information is stored on cache return from here
        if (cached){
            return cached as safeUserProfileMapper;
        }

        //Checks if the user do exists 
        const doesTheUserExists = await this.userRepository.findById(id);

        if(!doesTheUserExists){
            throw new EntityNotFoundError("user",id)
        }

        const _return:safeUserProfileMapper = {
            username:doesTheUserExists?.name,
            email:doesTheUserExists.email,
            created_at:doesTheUserExists?.createdAt,
            updated_at:doesTheUserExists.updatedAt,
            deleted_at:doesTheUserExists.deletedAt,
            status:doesTheUserExists.status
        }

        await this.redisService.set(key,_return);
        return _return
    }
}