import { DNDitemRarity } from "./dnd_enums.js"

export interface EquipmentType {
    id: string
    nome: string
    description: string
    imageUrl?: string
    rarity: DNDitemRarity
    atack?: string //dice and combo
}