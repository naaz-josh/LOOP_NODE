//all the business logic for the users module
import { userRepository } from "./users.repository.js";
import { AppError } from "../../shared/errors.js";
import { toOffset,buildPagination } from "../../shared/pagination.js";


type ListUsersInput = {
  search?: string;
  role?: "employee" | "hr_admin" | "op_admin" | "doctor";
  isActive?: boolean;
  page: number;
  limit: number;
};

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
    async list(filters: ListUsersInput) {
         const { page, limit, search, role, isActive } = filters;
         const offset = toOffset(page, limit);
        const { data, total } = await userRepository.list({ search, role, isActive, limit,offset });
        return { data, pagination: buildPagination(page, limit, total) };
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