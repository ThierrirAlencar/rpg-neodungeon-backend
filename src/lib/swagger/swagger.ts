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