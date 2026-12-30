import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import { rpg_token } from "../../../../prisma/generated/prisma/client.js";
import { rpg_system, status } from "../../../../prisma/generated/prisma/enums.js";
import { EntityNotFoundError, UniqueKeyViolationError } from "../../../domain/Errors/errors.js";
import { optmizedDNDTokenFormat } from "../../../domain/types/meta/DungeonsAndDragons/dnd_optmized_types.js";
import { MinIoService } from "../storage/minio.service.js";
import { RedisService } from "../redis/redis.service.js";
import { InMemoryRpgTokenRepository } from "../../../domain/repository/rpg_token/inMemoryRpgTokenRepository.js";
import { InMemoryUserRepository } from "../../../domain/repository/user/inMemoryUserRepository.js";
import { RpgTokenService } from "./rpgToken.service.js";

describe("RpgTokenService", () => {
    let service: RpgTokenService;
    let userRepository: InMemoryUserRepository;
    let tokenRepository: InMemoryRpgTokenRepository;
    let minIoService: jest.Mocked<MinIoService>;
    let redisService: jest.Mocked<RedisService>;

    const user = {
        id: "user-1",
        email: "user@example.com",
        name: "Test User",
        password: "hashed-password",
        status: status.ACTIVE,
        createdAt: new Date("2026-01-01T00:00:00.000Z"),
        updatedAt: new Date("2026-01-02T00:00:00.000Z"),
        deletedAt: null
    };

    const token = {
        id: "token-1",
        userId: user.id,
        token_json_url: "http://minio.local/tokens/user-1/token-1.json",
        token_json_changed_at: new Date("2026-01-01T00:00:00.000Z"),
        token_json_slug: "token-1",
        token_related_system: rpg_system.DND,
        status: status.ACTIVE,
        createdAt: new Date("2026-01-01T00:00:00.000Z"),
        updatedAt: new Date("2026-01-02T00:00:00.000Z"),
        deletedAt: null
    } as rpg_token;

    const tokenJson = {
        identification: {
            id: 1,
            owner_id: user.id,
            created_at: new Date("2026-01-01T00:00:00.000Z"),
            system: rpg_system.DND
        }
    } as optmizedDNDTokenFormat;

    beforeEach(() => {
        userRepository = new InMemoryUserRepository();
        tokenRepository = new InMemoryRpgTokenRepository();

        minIoService = {
            uploadJson: jest.fn(),
            downloadJsonFromUrl: jest.fn()
        } as unknown as jest.Mocked<MinIoService>;

        redisService = {
            get: jest.fn(),
            set: jest.fn(),
            delete: jest.fn(),
            exists: jest.fn()
        } as unknown as jest.Mocked<RedisService>;

        service = new RpgTokenService(redisService, userRepository, tokenRepository, minIoService);
    });

    it("creates a token after uploading its JSON to MinIO", async () => {
        userRepository.users.push(user);
        minIoService.uploadJson.mockResolvedValue(token.token_json_url);

        const result = await service.createTokenFromJson(tokenJson, user.id);

        expect(result).toEqual(expect.objectContaining({
            userId: user.id,
            token_json_url: token.token_json_url,
            token_related_system: rpg_system.DND
        }));
        expect(minIoService.uploadJson).toHaveBeenCalledWith(
            expect.stringMatching(new RegExp(`^users/${user.id}/tokens/.+\\.json$`)),
            tokenJson
        );
        expect(tokenRepository.tokens).toHaveLength(1);
    });

    it("rejects token creation for a missing user", async () => {
        await expect(service.createToken({
            userId: user.id,
            token_json_slug: token.token_json_slug,
            token_json_url: token.token_json_url,
            token_related_system: rpg_system.DND
        })).rejects.toBeInstanceOf(EntityNotFoundError);
        expect(tokenRepository.tokens).toHaveLength(0);
    });

    it("rejects duplicate token slugs", async () => {
        userRepository.users.push(user);
        tokenRepository.tokens.push(token);

        await expect(service.createToken({
            userId: user.id,
            token_json_slug: token.token_json_slug,
            token_json_url: token.token_json_url,
            token_related_system: rpg_system.DND
        })).rejects.toBeInstanceOf(UniqueKeyViolationError);
        expect(tokenRepository.tokens).toHaveLength(1);
    });

    it("returns token metadata and stored JSON by id", async () => {
        tokenRepository.tokens.push(token);
        minIoService.downloadJsonFromUrl.mockResolvedValue(tokenJson);

        await expect(service.getTokenById(token.id)).resolves.toEqual({
            token: expect.objectContaining({ id: token.id }),
            json: tokenJson
        });
        expect(minIoService.downloadJsonFromUrl).toHaveBeenCalledWith(token.token_json_url);
    });

    it("returns token metadata and stored JSON by slug", async () => {
        tokenRepository.tokens.push(token);
        minIoService.downloadJsonFromUrl.mockResolvedValue(tokenJson);

        await expect(service.getTokenBySlug(token.token_json_slug)).resolves.toEqual({
            token: expect.objectContaining({ token_json_slug: token.token_json_slug }),
            json: tokenJson
        });
    });

    it("throws when a token does not exist", async () => {
        await expect(service.getTokenById("missing-token")).rejects.toBeInstanceOf(EntityNotFoundError);
        expect(minIoService.downloadJsonFromUrl).not.toHaveBeenCalled();
    });

    it("delegates user token pagination to the repository", async () => {
        userRepository.users.push(user);
        tokenRepository.tokens.push(token);

        const result = await service.getTokensFromUser(user.id, 2, 5);

        expect(result).toEqual([]);

        const firstPage = await service.getTokensFromUser(user.id, 1, 5);
        expect(firstPage[0]).toEqual(expect.objectContaining({ id: token.id }));
    });

    it("updates and deletes an existing token", async () => {
        tokenRepository.tokens.push(token);

        await expect(service.updateToken(token.id, { status: status.INACTIVE })).resolves.toEqual(expect.objectContaining({
            id: token.id,
            status: status.INACTIVE
        }));

        await expect(service.deleteToken(token.id)).resolves.toBeUndefined();
        expect(tokenRepository.tokens).toHaveLength(0);
    });
});