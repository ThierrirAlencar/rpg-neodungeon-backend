import { rpg_system, status } from "../../../prisma/generated/prisma/enums.js"

export type userRegisterMapper = {
    email:string,
    password:string,
    username:string | undefined
}

export type safeUserMapper = {
    email:string,
    password:string,
    username:string | null,
}

export type safeUserProfileMapper = {
    email:string,
    username:string | null,
    created_at:Date,
    updated_at?:Date | null,
    deleted_at?:Date | null,
    status:status
}

export type safeUserAuthResponse = {
    email:string,
    username:string | null,
    auth_token:string,
    auth_token_expires_in:Date,
    auth_token_registry_id:string
}

export type unsafeUserMapper = {
    email:string,
    password:string,
    username:string | null,
    id:string
}

export type userLoginMapper = {
    email:string,
    password:string
}

export type safeTokenMapper = {
    id: string;
    status: status;
    createdAt: Date;
    updatedAt: Date;
    deletedAt: Date | null;
    token_json_url: string;
    token_json_changed_at: Date;
    token_json_slug: string;
    token_related_system: rpg_system;
}