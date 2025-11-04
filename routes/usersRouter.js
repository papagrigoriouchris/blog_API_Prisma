import express from 'express';
import prisma from '../lib/prisma.js';
import {getUsers, createUser, getUserById} from '../controllers/usersController.js';

const router = express.Router();

// Define your posts routes here
router.get('/', getUsers)

router.post('/', createUser);

router.get('/:id', getUserById);


export default router;
