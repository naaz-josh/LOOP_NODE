// this will parse the input , call the service and shape the response 
import type {Request,Response} from 'express'
import { userService } from './users.service.js'
import { createUserSchema,idParamSchema,listQuerySchema,updateUserSchema } from './users.validation.js'


export async function createUser(req:Request,res:Response){
    const input = createUserSchema.parse(req.body);
    const data = await userService.create(input);
    res.status(201).json({message:"User created successfully",data});

}

export async function getUserById(req:Request,res:Response){
 const {id} = idParamSchema.parse(req.params);
 res.status(200).json(await userService.getById(id));

}

export async function listUsers(req:Request,res:Response){
   const {limit,offset}  = listQuerySchema.parse(req.query);
   const data = await userService.list(limit, offset);
   res.status(200).json({data,limit,offset});
}

export async function updateUser(req: Request, res: Response) {
    const { id } = idParamSchema.parse(req.params);
    const patch = updateUserSchema.parse(req.body);
    res.json(await userService.update(id, patch));
}
export async function deactivateUser(req: Request, res: Response) {
    const { id } = idParamSchema.parse(req.params);
    res.json(await userService.deactivate(id));
}