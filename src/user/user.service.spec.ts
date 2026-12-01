import { NotFoundException, UnauthorizedException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './user.entity';
import { UserService } from './user.service';

describe('UserService', () => {
  let service: UserService;
  let repo: jest.Mocked<
    Pick<
      Repository<User>,
      'create' | 'save' | 'find' | 'findOneBy' | 'findOne' | 'update' | 'delete'
    >
  >;
  beforeEach(async () => {
    repo = {
      create: jest.fn((v) => v as User),
      save: jest.fn((v) => Promise.resolve(v as User)),
      find: jest.fn(),
      findOneBy: jest.fn(),
      findOne: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    } as never;
    const module = await Test.createTestingModule({
      providers: [
        UserService,
        { provide: getRepositoryToken(User), useValue: repo },
      ],
    }).compile();
    service = module.get(UserService);
  });
  it('creates and saves users', async () => {
    const dto = { name: 'Sam', age: 20 };
    await service.create(dto);
    expect(repo.create).toHaveBeenCalledWith(dto);
    expect(repo.save).toHaveBeenCalled();
  });
  it('retrieves all users and one user', async () => {
    await service.findAll();
    await service.findOne(3);
    expect(repo.find).toHaveBeenCalled();
    expect(repo.findOneBy).toHaveBeenCalledWith({ id: 3 });
  });
  it('updates an existing user', async () => {
    repo.update.mockResolvedValue({ affected: 1, raw: [], generatedMaps: [] });
    repo.findOneBy.mockResolvedValue({ id: 3 } as User);
    await service.update(3, { age: 21 });
    expect(repo.update).toHaveBeenCalledWith(3, { age: 21 });
  });
  it('fails to update a missing user', async () => {
    repo.update.mockResolvedValue({ affected: 0, raw: [], generatedMaps: [] });
    await expect(service.update(3, {})).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });
  it('deletes existing users', async () => {
    repo.delete.mockResolvedValue({ affected: 1, raw: [] });
    await service.remove(3);
    expect(repo.delete).toHaveBeenCalledWith(3);
  });
  it('fails to delete a missing user', async () => {
    repo.delete.mockResolvedValue({ affected: 0, raw: [] });
    await expect(service.remove(3)).rejects.toBeInstanceOf(NotFoundException);
  });
  it('logs in by patient ID', async () => {
    const user = { id: 3 } as User;
    repo.findOne.mockResolvedValue(user);
    await expect(service.login({ patientId: 'PAT-1234' })).resolves.toBe(user);
    expect(repo.findOne).toHaveBeenCalledWith({
      where: { patientId: 'PAT-1234' },
    });
  });
  it('rejects an unknown patient ID', async () => {
    repo.findOne.mockResolvedValue(null);
    await expect(
      service.login({ patientId: 'missing' }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });
});
