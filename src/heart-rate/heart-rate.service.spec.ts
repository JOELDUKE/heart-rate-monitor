import { NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../user/user.entity';
import { HeartRate } from './heart-rate.entity';
import { HeartRateService } from './heart-rate.service';

describe('HeartRateService', () => {
  let service: HeartRateService;
  let heartRates: jest.Mocked<
    Pick<Repository<HeartRate>, 'create' | 'save' | 'find' | 'delete'>
  >;
  let users: jest.Mocked<Pick<Repository<User>, 'findOneBy' | 'save'>>;
  const user = { id: 5, currentBpm: null } as User;

  beforeEach(async () => {
    heartRates = {
      create: jest.fn((v) => v as HeartRate),
      save: jest.fn((v) => Promise.resolve(v as HeartRate)),
      find: jest.fn(),
      delete: jest.fn(),
    } as never;
    users = {
      findOneBy: jest.fn(),
      save: jest.fn((v) => Promise.resolve(v as User)),
    } as never;
    const module = await Test.createTestingModule({
      providers: [
        HeartRateService,
        { provide: getRepositoryToken(HeartRate), useValue: heartRates },
        { provide: getRepositoryToken(User), useValue: users },
      ],
    }).compile();
    service = module.get(HeartRateService);
  });

  it.each([
    [59, 'Low'],
    [60, 'Normal'],
    [100, 'Normal'],
    [101, 'High'],
  ])('classifies %i as %s and updates latest BPM', async (bpm, status) => {
    users.findOneBy.mockResolvedValue(user);
    await service.addHeartRate(5, bpm);
    expect(heartRates.create).toHaveBeenCalledWith({ bpm, status, user });
    expect(users.save).toHaveBeenCalledWith(
      expect.objectContaining({ currentBpm: bpm }),
    );
  });

  it('rejects readings for a missing user', async () => {
    users.findOneBy.mockResolvedValue(null);
    await expect(service.addHeartRate(5, 70)).rejects.toBeInstanceOf(
      NotFoundException,
    );
    expect(heartRates.save).not.toHaveBeenCalled();
  });

  it('returns history newest first', async () => {
    await service.getUserHeartRates(5);
    expect(heartRates.find).toHaveBeenCalledWith({
      where: { user: { id: 5 } },
      order: { createdAt: 'DESC' },
    });
  });

  it('deletes history and resets latest BPM', async () => {
    user.currentBpm = 80;
    users.findOneBy.mockResolvedValue(user);
    await service.deleteUserHeartRates(5);
    expect(heartRates.delete).toHaveBeenCalledWith({ user });
    expect(users.save).toHaveBeenCalledWith(
      expect.objectContaining({ currentBpm: null }),
    );
  });

  it('rejects history deletion for a missing user', async () => {
    users.findOneBy.mockResolvedValue(null);
    await expect(service.deleteUserHeartRates(5)).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });
});
