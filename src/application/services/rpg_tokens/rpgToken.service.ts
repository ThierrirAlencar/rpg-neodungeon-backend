import { Injectable } from "@nestjs/common";
import { RedisService } from "../redis/redis.service.js";
import { MinIoService } from "../storage/minio.service.js";
import { AuthService } from "../auth/auth.service.js";
import { rpg_tokenCreateInput, rpg_tokenUncheckedCreateInput, rpg_tokenUncheckedUpdateInput } from "../../../../prisma/generated/prisma/models.js";
import { UserService } from "../user/user.service.js";
import { prismaUserRepository } from "../../../domain/repository/user/prismaUserRepository.js";
import { EntityNotFoundError, UniqueKeyViolationError } from "../../../domain/Errors/errors.js";
import { PrismaRpgTokenRepository } from "../../../domain/repository/rpg_token/prismaRpgTokenRepository.js";
import { rpg_token, user as User } from "../../../../prisma/generated/prisma/client.js";
import { safeTokenMapper } from "../../../domain/types/mappers.js";


@Injectable()
export class RpgTokenService {
    constructor(
        private readonly redisService:RedisService,
        private readonly userRepository:prismaUserRepository,
        private readonly tokenRepository:PrismaRpgTokenRepository
    ){}

    async createToken(data:rpg_tokenUncheckedCreateInput){
        const doesTheUserExists = await this.userRepository.findById(data.userId) as User;

        if(!doesTheUserExists){
            throw new EntityNotFoundError("User", data.userId)
        }

        const doesATokenWithThisSlugExists = await this.tokenRepository.findBySlug(data.token_json_slug)

        if(doesATokenWithThisSlugExists){
            throw new UniqueKeyViolationError('rpg_token',data.token_json_slug)
        }

        const token = await this.tokenRepository.create(data);

        return token;
    }

    async getTokenById(id:string):Promise<safeTokenMapper>{
        const token = await this.tokenRepository.findById(id);

        if(!token){
            throw new EntityNotFoundError("rpg_token",id);
        }

        const {
            createdAt,
            deletedAt,
            status,
            token_json_changed_at,
            token_json_slug,
            token_json_url,
            token_related_system,
            updatedAt,
            id:ID
        } = token

        return {
            createdAt,
            deletedAt,
            id:ID,
            status,
            token_json_changed_at,
            token_json_slug,
            token_json_url,
            token_related_system,
            updatedAt
        }
    }

    async getTokenBySlug(slug:string):Promise<safeTokenMapper>{
        const token = await this.tokenRepository.findBySlug(slug);

        if(!token){
            throw new EntityNotFoundError("rpg_token",slug);
        }

        const {
            createdAt,
            deletedAt,
            status,
            token_json_changed_at,
            token_json_slug,
            token_json_url,
            token_related_system,
            updatedAt,
            id:ID
        } = token

        return {
            createdAt,
            deletedAt,
            id:ID,
            status,
            token_json_changed_at,
            token_json_slug,
            token_json_url,
            token_related_system,
            updatedAt
        }
    }

    async getTokensFromUser(userId:string, page:number = 1, amount:number = 10):Promise<safeTokenMapper[]>{
        const doesTheUserExists = await this.userRepository.findById(userId);
        
        if(!doesTheUserExists){
            throw new EntityNotFoundError("user",userId);
        }

        const tokens = await this.tokenRepository.findByUserId(userId,page,amount);

        return tokens.map(e=>{
            const {createdAt,deletedAt,id:ID,status,token_json_changed_at,token_json_slug,token_json_url,token_related_system,updatedAt,userId} = e
            return {
                createdAt,
                deletedAt,
                id:ID,
                status,
                token_json_changed_at,
                token_json_slug,
                token_json_url,
                token_related_system,
                updatedAt
            }
        })
    }

    async getAllTokens(filters:Partial<rpg_token>, page:number = 1, amount:number = 10):Promise<safeTokenMapper[]>{

        const tokens = await this.tokenRepository.findAll(filters,page,amount);

        return tokens.map(e=>{
            const {createdAt,deletedAt,id:ID,status,token_json_changed_at,token_json_slug,token_json_url,token_related_system,updatedAt,userId} = e
            return {
                createdAt,
                deletedAt,
                id:ID,
                status,
                token_json_changed_at,
                token_json_slug,
                token_json_url,
                token_related_system,
                updatedAt
            }
        })
    }

    async updateToken(id:string, data:rpg_tokenUncheckedUpdateInput):Promise<safeTokenMapper>{
        const token = await this.tokenRepository.findById(id);

        if(!token){
            throw new EntityNotFoundError("rpg_token",id);
        }

        const updated_token = await this.tokenRepository.update(id, data);

        return updated_token

    }

    async deleteToken(id:string){
        const token = await this.tokenRepository.findById(id);

        if(!token){
            throw new EntityNotFoundError("rpg_token",id);
        }
        
        await this.tokenRepository.delete(id);
    }
}
