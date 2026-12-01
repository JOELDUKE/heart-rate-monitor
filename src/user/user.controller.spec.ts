import { Test } from '@nestjs/testing';
import { UserController } from './user.controller';
import { UserService } from './user.service';

describe('UserController', () => {
  let controller: UserController;
  const service = {
    create: jest.fn(),
    login: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  };
  beforeEach(async () => {
    jest.clearAllMocks();
    const module = await Test.createTestingModule({
      controllers: [UserController],
      providers: [{ provide: UserService, useValue: service }],
    }).compile();
    controller = module.get(UserController);
  });
  it('delegates user creation and login', async () => {
    const dto = { name: 'Pat', age: 30 };
    await controller.create(dto);
    await controller.login({ patientId: 'PAT-1234' });
    expect(service.create).toHaveBeenCalledWith(dto);
    expect(service.login).toHaveBeenCalledWith({ patientId: 'PAT-1234' });
  });
  it('delegates user reads, updates and deletion', async () => {
    await controller.findAll();
    await controller.findOne(3);
    await controller.update(3, { age: 31 });
    await controller.remove(3);
    expect(service.findAll).toHaveBeenCalled();
    expect(service.findOne).toHaveBeenCalledWith(3);
    expect(service.update).toHaveBeenCalledWith(3, { age: 31 });
    expect(service.remove).toHaveBeenCalledWith(3);
  });
});
