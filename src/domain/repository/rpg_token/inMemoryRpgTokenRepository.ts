import { randomUUID } from "node:crypto";
import { rpg_token } from "../../../../prisma/generated/prisma/client.js";
import { rpg_system, status } from "../../../../prisma/generated/prisma/enums.js";
import { rpg_tokenUncheckedCreateInput, rpg_tokenUncheckedUpdateInput } from "../../../../prisma/generated/prisma/models.js";
import { rpgTokenRepository } from "./rpg_tokenRepository.js";

export class InMemoryRpgTokenRepository implements rpgTokenRepository {
    public tokens: rpg_token[] = [];

    async create(data: rpg_tokenUncheckedCreateInput): Promise<rpg_token> {
        const createdToken = {
            id: randomUUID(),
            userId: data.userId,
            token_json_url: data.token_json_url,
            token_json_changed_at: new Date(),
            token_json_slug: data.token_json_slug,
            token_related_system: data.token_related_system ?? rpg_system.DND,
            status: data.status ?? status.ACTIVE,
            createdAt: new Date(),
            updatedAt: new Date(),
            deletedAt: data.deletedAt ?? null
        } as rpg_token;

        this.tokens.push(createdToken);
        return createdToken;
    }

    async delete(id: string): Promise<void> {
        this.tokens = this.tokens.filter((token) => token.id !== id);
    }

    async update(id: string, data: rpg_tokenUncheckedUpdateInput): Promise<rpg_token> {
        const currentToken = await this.findById(id);

        if (!currentToken) {
            throw new Error(`Token ${id} not found`);
        }

        const updatedToken = {
            ...currentToken,
            ...data,
            updatedAt: new Date()
        } as rpg_token;

        this.tokens = this.tokens.map((token) => token.id === id ? updatedToken : token);
        return updatedToken;
    }

    async findAll(filters: Partial<rpg_token>, page: number, size: number): Promise<rpg_token[]> {
        const filteredTokens = this.tokens.filter((token) =>
            Object.entries(filters).every(([key, value]) => token[key as keyof rpg_token] === value)
        );

        return filteredTokens.slice((page - 1) * size, page * size);
    }

    async findById(id: string): Promise<rpg_token | null> {
        return this.tokens.find((token) => token.id === id) ?? null;
    }

    async findByUserId(userId: string, page: number, size: number): Promise<rpg_token[]> {
        const userTokens = this.tokens.filter((token) => token.userId === userId);
        return userTokens.slice((page - 1) * size, page * size);
    }

    async findBySlug(slug: string): Promise<rpg_token | null> {
        return this.tokens.find((token) => token.token_json_slug === slug) ?? null;
    }
}