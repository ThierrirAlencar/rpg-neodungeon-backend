import { Injectable } from "@nestjs/common";
import { RedisService } from "../redis/redis.service.js";
import { meta_dnd_general_asset } from "../../../domain/types/meta/asset_controll_enuns.js";
import {
    antecedentesDnD5e,
    atributosDnD5e,
    classesDnD5e,
    equipamentosBaseDnD5e,
    periciasDnD5e,
    racasDnD5e,
    tendenciasDnD5e,
} from "../../../templates/meta/DungeonsAndDragons/data.js";

type DndAsset = readonly unknown[];

@Injectable()
export class templateService{
    constructor(
            private readonly redisService: RedisService,
    ){}

    async template_provide_rpg_dnd_list(required_asset: meta_dnd_general_asset): Promise<DndAsset> {
        //Retrieve from cache
        const cacheKey = `template:dnd:${meta_dnd_general_asset[required_asset].toLowerCase()}`;
        
        const cachedAsset = await this.redisService.get<DndAsset>(cacheKey);

        if (cachedAsset) {
            return cachedAsset;
        }

        const asset = this.getAsset(required_asset);
        await this.redisService.set(cacheKey, asset, 3600);

        return asset;
    }

    private getAsset(requiredAsset: meta_dnd_general_asset): DndAsset {
        switch (requiredAsset) {
            case meta_dnd_general_asset.EQUIPMENT:
                return equipamentosBaseDnD5e;
            case meta_dnd_general_asset.CLASS:
                return classesDnD5e;
            case meta_dnd_general_asset.RACE:
                return racasDnD5e;
            case meta_dnd_general_asset.ALLIGNMENT:
            case meta_dnd_general_asset.TENDENCIES:
                return tendenciasDnD5e;
            case meta_dnd_general_asset.FOREGONE:
                return antecedentesDnD5e;
            case meta_dnd_general_asset.SKILLS:
                return periciasDnD5e;
            case meta_dnd_general_asset.ATTRIBUTES:
                return atributosDnD5e;
            default:
                throw new RangeError(`Unsupported D&D asset: ${requiredAsset}`);
        }
    }
}