import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import { status } from "../../../../prisma/generated/prisma/enums.js";
import { EntityNotFoundError } from "../../../domain/Errors/errors.js";
import { RedisService } from "../redis/redis.service.js";
import { InMemoryUserRepository } from "../../../domain/repository/user/inMemoryUserRepository.js";
import { UserService } from "./user.service.js";

describe("UserService", () => {
    let service: UserService;
    let userRepository: InMemoryUserRepository;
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

    beforeEach(() => {
        userRepository = new InMemoryUserRepository();

        redisService = {
            onModuleInit: jest.fn(),
            onModuleDestroy: jest.fn(),
            get: jest.fn(),
            set: jest.fn(),
            delete: jest.fn(),
            exists: jest.fn()
        } as unknown as jest.Mocked<RedisService>;

        service = new UserService(userRepository, redisService);
    });

    it("returns the cached profile without querying the repository", async () => {
        const cachedProfile = {
            email: user.email,
            username: user.name,
            created_at: user.createdAt,
            updated_at: user.updatedAt,
            deleted_at: user.deletedAt,
            status: user.status
        };
        redisService.get.mockResolvedValue(cachedProfile);

        await expect(service.get(user.id)).resolves.toEqual(cachedProfile);

        expect(redisService.get).toHaveBeenCalledWith(`get-user-${user.id}`);
    });

    it("loads and caches the profile when it is not cached", async () => {
        redisService.get.mockResolvedValue(null);
        userRepository.users.push(user);

        const result = await service.get(user.id);

        expect(result).toEqual({
            email: user.email,
            username: user.name,
            created_at: user.createdAt,
            updated_at: user.updatedAt,
            deleted_at: user.deletedAt,
            status: user.status
        });
        expect(redisService.set).toHaveBeenCalledWith(`get-user-${user.id}`, result);
    });

    it("throws when getting a missing user", async () => {
        redisService.get.mockResolvedValue(null);

        await expect(service.get(user.id)).rejects.toBeInstanceOf(EntityNotFoundError);
    });

    it("updates an existing user", async () => {
        userRepository.users.push(user);

        await expect(service.update(user.id, { name: "Updated User" })).resolves.toBe(true);
        await expect(userRepository.findById(user.id)).resolves.toEqual(expect.objectContaining({ name: "Updated User" }));
    });

    it("soft deletes an existing user", async () => {
        userRepository.users.push(user);

        await expect(service.delete(user.id)).resolves.toBe(true);
        await expect(userRepository.findById(user.id)).resolves.toEqual(expect.objectContaining({
            deletedAt: expect.any(Date),
            status: status.DELETED
        }));
    });
});