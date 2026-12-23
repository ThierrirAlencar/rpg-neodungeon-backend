import { BadRequestException, Controller, Get, Param, Res } from "@nestjs/common";
import { meta_dnd_general_asset } from "../../domain/types/meta/asset_controll_enuns.js";
import { templateService } from "../../application/services/template/templates.service.js";
import { ApiParam, ApiTags } from "@nestjs/swagger";
import { Response } from "express";


const dndAssetNames: Record<string, meta_dnd_general_asset> = {
    equipment: meta_dnd_general_asset.EQUIPMENT,
    classes: meta_dnd_general_asset.CLASS,
    races: meta_dnd_general_asset.RACE,
    alignment: meta_dnd_general_asset.ALLIGNMENT,
    foregone: meta_dnd_general_asset.FOREGONE,
    tendencies: meta_dnd_general_asset.TENDENCIES,
    skills: meta_dnd_general_asset.SKILLS,
    attributes: meta_dnd_general_asset.ATTRIBUTES,
};

const dndAssetOpenApiValues = Object.keys(dndAssetNames);

@ApiTags("Templates")
@Controller("templates")
export class templateController {
    constructor(private readonly templateService: templateService) {}

    @Get("meta/dnd/:asset")
    @ApiParam({
        name: "asset",
        required: true,
        enum: dndAssetOpenApiValues,
        enumName: "DndAssetName",
        description: "The D&D template asset to retrieve.",
    })
    async getDndAsset(@Param("asset") assetName: string, @Res() res:Response) {
        const asset = dndAssetNames[assetName.toLowerCase()];

        if (asset === undefined) {
            throw new BadRequestException(
                `Unknown D&D asset. Supported values: ${Object.keys(dndAssetNames).join(", ")}`,
            );
        }

        try{
            return this.templateService.template_provide_rpg_dnd_list(asset);
        }catch(err){
            if(err instanceof RangeError){
                res.status(400).send({
                    status:400,
                    error:err,
                    description: `Unknown D&D asset. Supported values: ${Object.keys(dndAssetNames).join(", ")}`,
                })
            }
        }
    }

    

}