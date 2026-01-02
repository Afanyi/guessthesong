import { Request, Response } from 'express';
import { z } from 'zod';

import { RoundRepository } from '../database/repository/round.repository';
import {
  createRoundSchema,
} from '@guessthesong/dto';

const idSchema = z.string().uuid({
  message: 'Invalid room id format. Please provide a valid UUID.',
});

export class RoundController {
    constructor(private readonly roundRepository: RoundRepository){}

    async createRound(req: Request, res: Response): Promise<void>{
        const dto = createRoundSchema.parse(req.body);

        const createdRound = await this.roundRepository.createRound(dto);

        res.status(201).send({round: createdRound});
    }

      // GET /round/:id
      async getRoundById(req: Request, res: Response): Promise<void> {
        const roundId = idSchema.parse(req.params.id);
    
        const round = await this.roundRepository.getRoundById(roundId);
        if (!round) {
          res.status(404).json({ errors: ['Round not found'] });
          return;
        }
    
        res.status(200).send({ round });
      }

    // GET /rounds/:id/room
    async getRoundsOfRoomId(req: Request, res: Response): Promise<void> {
        const roomId = idSchema.parse(req.params.id);
    
        const rounds = await this.roundRepository.getAllRoundsOfRoom(roomId);
    
        res.status(200).send({ rounds });
    }

    
}