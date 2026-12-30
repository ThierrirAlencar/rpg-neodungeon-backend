import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Query, Req, Res, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiResponse, ApiTags } from "@nestjs/swagger";
import { Response } from "express";
import { rpg_token } from "../../../prisma/generated/prisma/client.js";
import { rpg_tokenUncheckedCreateInput, rpg_tokenUncheckedUpdateInput } from "../../../prisma/generated/prisma/models.js";
import { rpg_system, status } from "../../../prisma/generated/prisma/enums.js";
import { EntityNotFoundError, UniqueKeyViolationError } from "../../domain/Errors/errors.js";
import { RpgTokenService } from "../../application/services/rpg_tokens/rpgToken.service.js";
import { optmizedDNDTokenFormat } from "../../domain/types/meta/DungeonsAndDragons/dnd_optmized_types.js";
import { JwtAuthGuard } from "../../application/services/auth/jwt.guard.js";
import { rpgTokenCreateTokenSchema } from "../../domain/schemas/rpgTokenSchemas.js";

@ApiTags("Tokens")
@Controller("rpg-token")
export class RpgTokenController {
	constructor(
		private readonly rpgTokenService: RpgTokenService
	) {}

	@ApiResponse({ status: 201, description: "Successfully created the RPG token" })
	@ApiResponse({ status: 404, description: "User not found" })
	@ApiResponse({ status: 409, description: "Token slug already exists" })
	@UseGuards(JwtAuthGuard)
	@ApiBearerAuth('Authentication')
	@Post()
	async create(@Req() req:any, @Body() body: rpgTokenCreateTokenSchema, @Res() res: Response) {
		
		const id = req.user.userId;

		try {
			const response = await this.rpgTokenService.createTokenFromJson(body.data, id);

			res.status(201).send({
				status: 201,
				description: "Successfully created the RPG token!",
				body: response
			});
		} catch (err) {
			this.sendError(res, err);
		}
	}

	@ApiResponse({ status: 200, description: "Successfully returned the RPG token" })
	@ApiResponse({ status: 404, description: "Token not found" })
	@Get("id/:id")
	async getById(@Param("id") id: string, @Res() res: Response) {
		try {
			const response = await this.rpgTokenService.getTokenById(id);

			res.status(200).send({
				status: 200,
				description: "Successfully fetched the RPG token!",
				body: response
			});
		} catch (err) {
			this.sendError(res, err);
		}
	}

	@ApiResponse({ status: 200, description: "Successfully returned the RPG token" })
	@ApiResponse({ status: 404, description: "Token not found" })
	@Get("slug/:slug")
	async getBySlug(@Param("slug") slug: string, @Res() res: Response) {
		try {
			const response = await this.rpgTokenService.getTokenBySlug(slug);

			res.status(200).send({
				status: 200,
				description: "Successfully fetched the RPG token!",
				body: response
			});
		} catch (err) {
			this.sendError(res, err);
		}
	}

	@ApiResponse({ status: 200, description: "Successfully returned the user's RPG tokens" })
	@ApiResponse({ status: 404, description: "User not found" })
	@Get("user/:userId")
	async getFromUser(
		@Param("userId") userId: string,
		@Query("page", new ParseIntPipe({ optional: true })) page = 1,
		@Query("amount", new ParseIntPipe({ optional: true })) amount = 10,
		@Res() res: Response
	) {
		try {
			const response = await this.rpgTokenService.getTokensFromUser(userId, page, amount);

			res.status(200).send({
				status: 200,
				description: "Successfully fetched the user's RPG tokens!",
				body: response
			});
		} catch (err) {
			this.sendError(res, err);
		}
	}

	@ApiResponse({ status: 200, description: "Successfully returned the RPG tokens" })
	@Get()
	async getAll(
		@Query("page", new ParseIntPipe({ optional: true })) page = 1,
		@Query("amount", new ParseIntPipe({ optional: true })) amount = 10,
		@Query("status") tokenStatus: status | undefined,
		@Query("token_related_system") tokenRelatedSystem: rpg_system | undefined,
		@Query("userId") userId: string | undefined,
		@Res() res: Response
	) {
		try {
			const filters: Partial<rpg_token> = {
				...(tokenStatus ? { status: tokenStatus } : {}),
				...(tokenRelatedSystem ? { token_related_system: tokenRelatedSystem } : {}),
				...(userId ? { userId } : {})
			};
			const response = await this.rpgTokenService.getAllTokens(filters, page, amount);

			res.status(200).send({
				status: 200,
				description: "Successfully fetched the RPG tokens!",
				body: response
			});
		} catch (err) {
			this.sendError(res, err);
		}
	}

	@ApiResponse({ status: 201, description: "Successfully updated the RPG token" })
	@ApiResponse({ status: 404, description: "Token not found" })
	@Patch(":id")
	async update(
		@Param("id") id: string,
		@Body() body: rpg_tokenUncheckedUpdateInput,
		@Res() res: Response
	) {
		try {
			const response = await this.rpgTokenService.updateToken(id, body);

			res.status(201).send({
				status: 201,
				description: "Successfully updated the RPG token!",
				body: response
			});
		} catch (err) {
			this.sendError(res, err);
		}
	}

	@ApiResponse({ status: 200, description: "Successfully deleted the RPG token" })
	@ApiResponse({ status: 404, description: "Token not found" })
	@Delete(":id")
	async delete(@Param("id") id: string, @Res() res: Response) {
		try {
			await this.rpgTokenService.deleteToken(id);

			res.status(200).send({
				status: 200,
				description: "Successfully deleted the RPG token!"
			});
		} catch (err) {
			this.sendError(res, err);
		}
	}

	private sendError(res: Response, err: unknown) {
		if (err instanceof EntityNotFoundError) {
			res.status(404).send({
				status: 404,
				description: "Entity not found!",
				error: err
			});
			return;
		}

		if (err instanceof UniqueKeyViolationError) {
			res.status(409).send({
				status: 409,
				description: "A token with this slug already exists!",
				error: err
			});
			return;
		}

		res.status(500).send({
			status: 500,
			description: "Unknown Error!",
			error: err
		});
	}
}
