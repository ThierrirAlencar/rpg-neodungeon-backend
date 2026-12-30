import { DocumentBuilder, SwaggerDocumentOptions, SwaggerModule } from "@nestjs/swagger";

export const swaggerOptions: SwaggerDocumentOptions =  {
    operationIdFactory: (
      controllerKey: string, //Idk what it does but when changed it breaks
      methodKey: string //Api method key to use on operations regarding swagger docs
    ) => methodKey
  };

export const config = new DocumentBuilder()
    .setOpenAPIVersion("3.2.0")
    .setTitle("NeoDungeon API Documentation")
    .setContact("Thierrir Alencar", "https://github.com/ThierrirAlencar", "thierrir.alencar.dev@gmail.com")
    .setDescription("A full RPG Sheet Manager API for Neo Dungeon Plataform.")
    .addTag("Auth","authentication routes, supposed to be used by the own user who's logged!", undefined , {kind:"nav",summary:"authentication routes and authenticated user management."})
    .addTag("User","users management routes, supposed to be used to refer to other users than to the one who's logged on the moment.", undefined , {kind:"nav",summary:"non authenticated user management routes."})
    .addTag("Templates","template information GETs", undefined , {kind:"nav",summary:"template information GETs"})
    .addTag("Tokens","Token management routes, supposed to be used to upload, download and update the tokens from a user", undefined , {kind:"nav",summary:"Token management routes, supposed to be used to upload, download and update the tokens from a user"})
    .addTag("TokensSocial","Social Token management routes, supposed to be used to manage the social profile of a token, or how this token appears to the others", undefined , {kind:"nav",summary:"Token management routes, supposed to be used to manage the social profile of a token, or how this token appears to the others"})
    .addTag("TokenImages","Token's image management routes, supposed to be used to manage the to upload or delete the image of the token", undefined , {kind:"nav",summary:"Token management routes, supposed to be used to manage the to upload or delete the image of the token"})
    .addBearerAuth(
      {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
        description: "Enter the JWT returned by the login endpoint.",
      },
      "Authentication"
    )
    .build()