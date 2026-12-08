import { Router } from "express";
import * as usersController from './users.controller.js'

export const usersRouter = Router();


usersRouter.post('/', usersController.createUser);
usersRouter.get('/', usersController.listUsers);
usersRouter.get('/:id', usersController.getUserById);
usersRouter.patch('/:id', usersController.updateUser);
usersRouter.patch('/:id/deactivate', usersController.deactivateUser);