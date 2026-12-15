export class EntityNotFoundError extends Error{
    constructor(entity:string, key:string){
        super(`Entity, ${entity}, not found with key: ${key}`)
    }
}