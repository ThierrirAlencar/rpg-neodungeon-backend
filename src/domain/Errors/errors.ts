export class EntityNotFoundError extends Error{
    constructor(entity:string, key:string){
        super(`Entity, ${entity}, not found with key: ${key}`)
    }
}

export class UniqueKeyViolationError extends Error{
    constructor(entity:string, key:string){
        super(`Entity, ${entity}, with key: ${key} already exists, but this key is supposed to be unique!`)
    }
}