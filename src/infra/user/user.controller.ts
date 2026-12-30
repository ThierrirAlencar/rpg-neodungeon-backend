import { Body, Controller, Delete, Get, Param, Patch, Req, Res, UseGuards } from "@nestjs/common";
import { ApiResponse, ApiTags } from "@nestjs/swagger";
import { Response } from "express";
import { UserService } from "../../application/services/user/user.service.js";
import { EntityNotFoundError } from "../../domain/Errors/errors.js";
import { JwtAuthGuard } from "../../application/services/auth/jwt.guard.js";
import z from "zod";
import { AuthProfileResponseDto } from "../../domain/schemas/authSchemas.js";
import { userUpdateProfile } from "../../domain/schemas/userSchemas.js";


@ApiTags("User")
@Controller('user')
export class UserController {

    constructor(
        private readonly userService: UserService
    ){

    }

    @ApiResponse({status:200, description:"Successfully returned the choosen user's profile", type:AuthProfileResponseDto})
    @ApiResponse({ status: 404, description: 'User not found, try using a different id!'}) 
    @Get("/:id") 
    async get(@Req() req:any, @Res() res:Response, @Param('id') id:string){
        try{
            const response = await this.userService.get(id);

            res.status(200).send({
                description:"successfully fetched information!",
                status:200,
                body:response
            })
        }catch(err){
            if(err instanceof EntityNotFoundError){
                res.status(404).send({
                    status:500,
                    description:"Entity not found!",
                    error:err
                })
            }else{
                res.status(500).send({
                    status:500,
                    description:"Unknown Error!",
                    error:err
                })
            }

        }
    }

    @ApiResponse({status:200, description:"Successfully delete the choosen user's"})
    @ApiResponse({ status: 404, description: 'User not found, try using a different id!'}) 
    @Delete("/:id") 
    async delete(@Req() req:Request, @Res() res:Response, @Param('id') id:string){

        try{
            const response = this.userService.delete(id)

            res.status(200).send({
                status:200,
                description:"Successfully deleted the user!",
                body:response
            })
        }catch(err){
            if(err instanceof EntityNotFoundError){
                res.status(404).send({
                    status:500,
                    description:"Entity not found!",
                    error:err
                })
            }else{
                res.status(500).send({
                    status:500,
                    description:"Unknown Error!",
                    error:err
                })
            }
        }
    }

    @ApiResponse({status:201, description:"Successfully updated the choosen user's"})
    @ApiResponse({ status: 404, description: 'User not found, try using a different id!'}) 
    @Patch("/:id") 
    async update(@Req() req:Request, @Res() res:Response, @Param('id') id:string, @Body() body:userUpdateProfile,){

        try{
            const response = this.userService.update(id, {
                email:body.email? body.email : undefined,
                password:body.password ? body.password : undefined,
                name: body.username ? body.username : undefined,
                status: body.status ? body.status : undefined,
            })

            res.status(201).send({
                status:201,
                description:"Successfully updated the user!",
                body:response
            })
        }catch(err){
            if(err instanceof EntityNotFoundError){
                res.status(404).send({
                    status:500,
                    description:"Entity not found!",
                    error:err
                })
            }else{
                res.status(500).send({
                    status:500,
                    description:"Unknown Error!",
                    error:err
                })
            }
        }
    }
}