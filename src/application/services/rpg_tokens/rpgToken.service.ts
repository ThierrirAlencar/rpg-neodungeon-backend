import { Inject, Injectable } from "@nestjs/common";
import { RedisService } from "../redis/redis.service.js";
import { MinIoService } from "../storage/minio.service.js";
import { AuthService } from "../auth/auth.service.js";
import { rpg_tokenCreateInput, rpg_tokenUncheckedCreateInput, rpg_tokenUncheckedUpdateInput } from "../../../../prisma/generated/prisma/models.js";
import { UserService } from "../user/user.service.js";
import { prismaUserRepository } from "../../../domain/repository/user/prismaUserRepository.js";
import { EntityNotFoundError, UniqueKeyViolationError } from "../../../domain/Errors/errors.js";
import { PrismaRpgTokenRepository } from "../../../domain/repository/rpg_token/prismaRpgTokenRepository.js";
import { rpgTokenRepository } from "../../../domain/repository/rpg_token/rpg_tokenRepository.js";
import { userRepository } from "../../../domain/repository/user/userRepository.js";
import { rpg_token, user as User } from "../../../../prisma/generated/prisma/client.js";
import { safeTokenMapper } from "../../../domain/types/mappers.js";
import { optmizedDNDTokenFormat } from "../../../domain/types/meta/DungeonsAndDragons/dnd_optmized_types.js";
import { randomUUID } from "node:crypto";


@Injectable()
export class RpgTokenService {
    constructor(
        private readonly redisService:RedisService,
        @Inject(prismaUserRepository) private readonly userRepository:userRepository,
        @Inject(PrismaRpgTokenRepository) private readonly tokenRepository:rpgTokenRepository,
        private readonly minIoService: MinIoService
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

    async createTokenFromJson(data: optmizedDNDTokenFormat, userId:string) {
        const tokenSlug = randomUUID();

        const doesTheUserExists = await this.userRepository.findById(userId) as User;

        if(!doesTheUserExists){
            throw new EntityNotFoundError("User", userId)
        }

        const tokenJsonUrl = await this.minIoService.uploadJson(`users/${userId}/tokens/${tokenSlug}.json`, data);

        return this.createToken({
            userId: userId,
            token_json_slug: tokenSlug,
            token_json_url: tokenJsonUrl,
            token_related_system: data.identification.system
        });
    }

    async getTokenById(id:string):Promise<{ token: safeTokenMapper; json: optmizedDNDTokenFormat }>{
        const token = await this.tokenRepository.findById(id);

        if(!token){
            throw new EntityNotFoundError("rpg_token",id);
        }

        return this.getTokenWithJson(token);
    }

    async getTokenBySlug(slug:string):Promise<{ token: safeTokenMapper; json: optmizedDNDTokenFormat }>{
        const token = await this.tokenRepository.findBySlug(slug);

        if(!token){
            throw new EntityNotFoundError("rpg_token",slug);
        }

        return this.getTokenWithJson(token);
    }

    private async getTokenWithJson(token: rpg_token): Promise<{ token: safeTokenMapper; json: optmizedDNDTokenFormat }> {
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
            token: {
                createdAt,
                deletedAt,
                id:ID,
                status,
                token_json_changed_at,
                token_json_slug,
                token_json_url,
                token_related_system,
                updatedAt
            },
            json: await this.minIoService.downloadJsonFromUrl(token_json_url) as optmizedDNDTokenFormat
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
