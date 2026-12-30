import { ApiProperty } from "@nestjs/swagger"
import { BaseSchema } from "./baseSchema.js"
import { status } from "../../../prisma/generated/prisma/enums.js"

export abstract class userUpdateProfile extends BaseSchema{
    @ApiProperty({name:"email", description:"User email adress", type:"string", nullable:true})
    email?:string | null = null
    @ApiProperty({name:"username", description:"User username", type:"string"})
    username?:string | null= null
    @ApiProperty({name:"password", description:"User password adress", type:"string"})
    password?:string | null = null
    @ApiProperty({name:"status", enum:status,description:"User's current availability status'", type:"string"})
    status?:status | null = null
}