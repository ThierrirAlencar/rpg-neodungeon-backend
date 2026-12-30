import { ApiProperty } from "@nestjs/swagger";
import { BaseSchema } from "./baseSchema.js";
import { optmizedDNDTokenFormat } from "../types/meta/DungeonsAndDragons/dnd_optmized_types.js";
import { rpg_system } from "../../../prisma/generated/prisma/enums.js";

const skillEntrySchema = {
    type: "object" as const,
    additionalProperties: false,
    required: ["value", "trained"],
    properties: {
        value: { type: "number" as const },
        trained: { type: "boolean" as const }
    }
};


export abstract class rpgTokenCreateTokenSchema extends BaseSchema{

    @ApiProperty({
        type: "object",
        additionalProperties: false,
        properties: {
            identification: {
                type: "object",
                additionalProperties: false,
                required: ["id", "owner_id", "created_at", "system"],
                properties: {
                    id: { type: "integer", example: 1 },
                    owner_id: { type: "string", format: "uuid" },
                    created_at: { type: "string", format: "date-time" },
                    system: { type: "string", enum: Object.values(rpg_system) }
                }
            },
            character: {
                type: "object",
                additionalProperties: false,
                required: [
                    "character_name",
                    "character_class",
                    "character_race",
                    "character_allegiance",
                    "character_equipments",
                    "character_extensive_data",
                    "character_numeric_data",
                    "character_attributes",
                    "character_skills"
                ],
                properties: {
                    character_name: { type: "string", example: "Arthas" },
                    character_class: {
                        type: "object",
                        additionalProperties: false,
                        required: ["class", "level"],
                        properties: {
                            class: {
                                type: "object",
                                additionalProperties: false,
                                required: ["id", "nome", "nomeIngles", "dadoVida", "atributoPrincipal"],
                                properties: {
                                    id: { type: "string" },
                                    nome: { type: "string" },
                                    nomeIngles: { type: "string" },
                                    dadoVida: { type: "string", enum: ["d6", "d8", "d10", "d12"] },
                                    atributoPrincipal: { type: "string" }
                                }
                            },
                            level: { type: "integer", minimum: 1, example: 1 }
                        }
                    },
                    character_race: {
                        type: "object",
                        additionalProperties: false,
                        required: ["id", "nome", "nomeIngles", "deslocamento", "bonusAtributos", "visaoNoEscuro"],
                        properties: {
                            id: { type: "string" },
                            nome: { type: "string" },
                            nomeIngles: { type: "string" },
                            deslocamento: { type: "number" },
                            bonusAtributos: { type: "object", additionalProperties: { type: "number" } },
                            visaoNoEscuro: { type: "boolean" }
                        }
                    },
                    character_allegiance: {
                        type: "object",
                        additionalProperties: false,
                        required: ["id", "nome", "nomeIngles", "abrev", "eixoEtico", "eixoMoral", "descricao"],
                        properties: {
                            id: { type: "string" },
                            nome: { type: "string" },
                            nomeIngles: { type: "string" },
                            abrev: { type: "string" },
                            eixoEtico: { type: "string" },
                            eixoMoral: { type: "string" },
                            descricao: { type: "string" }
                        }
                    },
                    character_equipments: {
                        type: "array",
                        items: {
                            type: "object",
                            additionalProperties: false,
                            required: ["id", "nome", "description", "rarity"],
                            properties: {
                                id: { type: "string" },
                                nome: { type: "string" },
                                description: { type: "string" },
                                imageUrl: { type: "string", format: "uri" },
                                rarity: { type: "string" },
                                atack: { type: "string" }
                            }
                        }
                    },
                    character_extensive_data: {
                        type: "object",
                        additionalProperties: false,
                        properties: {
                            traitsAndPersonality: { type: "string" },
                            ideals: { type: "string" },
                            weaknesses: { type: "string" },
                            bonds: { type: "string" },
                            characteristicsAndHabilities: { type: "string" },
                            proficienciesAndLanguages: { type: "string" }
                        }
                    },
                    character_numeric_data: {
                        type: "object",
                        additionalProperties: false,
                        required: [
                            "proficiency_bonus", "armour_class", "initiative", "speed", "lifepoints",
                            "death_dices", "economy", "perception", "experience", "inspired"
                        ],
                        properties: {
                            proficiency_bonus: { type: "number" },
                            armour_class: { type: "number" },
                            initiative: { type: "number" },
                            speed: { type: "number" },
                            lifepoints: {
                                type: "object",
                                additionalProperties: false,
                                required: ["max"],
                                properties: {
                                    max: { type: "number" },
                                    temporary: { type: "number" },
                                    current: { type: "number" }
                                }
                            },
                            death_dices: {
                                type: "object",
                                additionalProperties: false,
                                required: ["sucesses", "fails"],
                                properties: {
                                    sucesses: { type: "number" },
                                    fails: { type: "number" }
                                }
                            },
                            economy: {
                                type: "object",
                                additionalProperties: false,
                                required: ["pc", "pp", "pe", "po", "pl"],
                                properties: {
                                    pc: { type: "number" },
                                    pp: { type: "number" },
                                    pe: { type: "number" },
                                    po: { type: "number" },
                                    pl: { type: "number" }
                                }
                            },
                            perception: { type: "number" },
                            experience: { type: "number" },
                            inspired: { type: "boolean" }
                        }
                    },
                    character_attributes: {
                        type: "object",
                        additionalProperties: false,
                        required: ["FOR", "DES", "CON", "INT", "SAB", "CAR"],
                        properties: {
                            FOR: { type: "number" },
                            DES: { type: "number" },
                            CON: { type: "number" },
                            INT: { type: "number" },
                            SAB: { type: "number" },
                            CAR: { type: "number" }
                        }
                    },
                    character_skills: {
                        type: "object",
                        additionalProperties: false,
                        properties: {
                            accrobatics: skillEntrySchema,
                            arcanism: skillEntrySchema,
                            acting: skillEntrySchema,
                            stealth: skillEntrySchema,
                            intimidation: skillEntrySchema,
                            investigation: skillEntrySchema,
                            nature: skillEntrySchema,
                            persuasion: skillEntrySchema,
                            religion: skillEntrySchema,
                            care_animals: skillEntrySchema,
                            atletism: skillEntrySchema,
                            deception: skillEntrySchema,
                            history: skillEntrySchema,
                            intuition: skillEntrySchema,
                            medicine: skillEntrySchema,
                            perception: skillEntrySchema,
                            Sleight_of_hand: skillEntrySchema,
                            survival: skillEntrySchema
                        }
                    }
                }
            },
            public: {
                type: "object",
                additionalProperties: false,
                required: ["public"],
                properties: {
                    description: { type: "string" },
                    imageUrl: { type: "string", format: "uri" },
                    public: { type: "boolean" },
                    ownerName: { type: "string" }
                }
            }
        },
        required: ["identification", "character", "public"]
    })
    abstract data:optmizedDNDTokenFormat
}