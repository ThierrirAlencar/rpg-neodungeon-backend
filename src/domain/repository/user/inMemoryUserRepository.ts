import { randomUUID } from "node:crypto";
import { user } from "../../../../prisma/generated/prisma/client.js";
import { status } from "../../../../prisma/generated/prisma/enums.js";
import { userCreateInput, userUpdateInput } from "../../../../prisma/generated/prisma/models.js";
import { userRepository } from "./userRepository.js";

export class InMemoryUserRepository implements userRepository {
    public users: user[] = [];

    async create(data: userCreateInput): Promise<user> {
        const createdUser = {
            id: randomUUID(),
            email: data.email,
            name: data.name ?? null,
            password: data.password,
            status: status.ACTIVE,
            createdAt: new Date(),
            updatedAt: new Date(),
            deletedAt: null
        } as user;

        this.users.push(createdUser);
        return createdUser;
    }

    async delete(id: string): Promise<void> {
        this.users = this.users.filter((currentUser) => currentUser.id !== id);
    }

    async update(id: string, data: userUpdateInput): Promise<user> {
        const currentUser = await this.findById(id);

        if (!currentUser) {
            throw new Error(`User ${id} not found`);
        }

        const updatedUser = {
            ...currentUser,
            ...data,
            updatedAt: new Date()
        } as user;

        this.users = this.users.map((storedUser) => storedUser.id === id ? updatedUser : storedUser);
        return updatedUser;
    }

    async findAll(filters: Partial<user>, page: number, size: number): Promise<user[]> {
        const filteredUsers = this.users.filter((currentUser) =>
            Object.entries(filters).every(([key, value]) => currentUser[key as keyof user] === value)
        );

        return filteredUsers.slice((page - 1) * size, page * size);
    }

    async findByEmail(email: string): Promise<user | null> {
        return this.users.find((currentUser) => currentUser.email === email) ?? null;
    }

    async findById(id: string): Promise<user | null> {
        return this.users.find((currentUser) => currentUser.id === id) ?? null;
    }

    async findByName(name: string): Promise<user | null> {
        return this.users.find((currentUser) => currentUser.name === name) ?? null;
    }
}