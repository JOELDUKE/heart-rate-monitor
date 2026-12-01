import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { HeartRate } from './heart-rate.entity';
import { User } from '../user/user.entity';

@Injectable()
export class HeartRateService {
  constructor(
    @InjectRepository(HeartRate)
    private hrRepo: Repository<HeartRate>,

    @InjectRepository(User)
    private userRepo: Repository<User>,
  ) {}

  // ➕ Add new heart rate record
  async addHeartRate(userId: number, bpm: number) {
    const user = await this.userRepo.findOneBy({ id: userId });
    if (!user) throw new NotFoundException('User not found');

    let status: string;
    if (bpm < 60) status = 'Low';
    else if (bpm > 100) status = 'High';
    else status = 'Normal';

    const hr = this.hrRepo.create({ bpm, status, user });
    await this.hrRepo.save(hr);

    // ⭐ Update latest BPM in User table
    user.currentBpm = bpm;
    await this.userRepo.save(user);

    return hr;
  }

  // 📜 Get all heart rate history for a user
  async getUserHeartRates(userId: number) {
    return this.hrRepo.find({
      where: { user: { id: userId } },
      order: { createdAt: 'DESC' },
    });
  }

  // ❌ Delete all heart rate records of a user
  async deleteUserHeartRates(userId: number) {
    const user = await this.userRepo.findOneBy({ id: userId });
    if (!user) throw new NotFoundException('User not found');

    await this.hrRepo.delete({ user });

    // ⭐ Reset latest BPM since history is deleted
    user.currentBpm = null;
    await this.userRepo.save(user);

    return { message: 'All records deleted' };
  }
}
