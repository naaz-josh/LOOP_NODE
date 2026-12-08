//all the business logic for the users module
import { userRepository } from "./users.repository.js";
import { AppError } from "../../shared/errors.js";
export const userService={
    create(input :{phone:string,role:string}){
        return userRepository.insert(input);
    },
    async getById(id:string){
        const user= await userRepository.findById(id);
        if(!user){
            throw AppError.notFound("User not found");
        }
        return user;
    },
     list(limit:number,offset:number){
        return userRepository.list(limit,offset);
    },
    async update(id:string,patch: { phone?: string; role?: string }){
        const user= await userRepository.update(id,patch);
        if(!user){
            throw AppError.notFound("User not found");
        }
        return user;
    },

    async deactivate(id:string){
        const user= await userRepository.update(id,{Active:false})
        if(!user){
            throw AppError.notFound("User not found");
        }
        return user;
    }


}