import { Test } from '@nestjs/testing';
import { HeartRateController } from './heart-rate.controller';
import { HeartRateService } from './heart-rate.service';

describe('HeartRateController', () => {
  let controller: HeartRateController;
  const service = {
    addHeartRate: jest.fn(),
    getUserHeartRates: jest.fn(),
    deleteUserHeartRates: jest.fn(),
  };
  beforeEach(async () => {
    jest.clearAllMocks();
    const module = await Test.createTestingModule({
      controllers: [HeartRateController],
      providers: [{ provide: HeartRateService, useValue: service }],
    }).compile();
    controller = module.get(HeartRateController);
  });
  it('records the requested reading', async () => {
    await controller.add({ userId: 2, bpm: 75 });
    expect(service.addHeartRate).toHaveBeenCalledWith(2, 75);
  });
  it('retrieves and deletes history by user ID', async () => {
    await controller.getUser(2);
    await controller.deleteUser(2);
    expect(service.getUserHeartRates).toHaveBeenCalledWith(2);
    expect(service.deleteUserHeartRates).toHaveBeenCalledWith(2);
  });
});
