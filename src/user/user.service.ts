// user.service.ts
import {
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private userRepo: Repository<User>,
  ) {}

  // Create new user
  create(dto: CreateUserDto) {
    const user = this.userRepo.create(dto);
    return this.userRepo.save(user);
  }

  // Find all users
  findAll() {
    return this.userRepo.find();
  }

  // Find one by ID
  findOne(id: number) {
    return this.userRepo.findOneBy({ id });
  }

  // Update user
  async update(id: number, dto: UpdateUserDto) {
    const result = await this.userRepo.update(id, dto);
    if (!result.affected) throw new NotFoundException('User not found');
    return this.findOne(id);
  }

  // Delete user
  async remove(id: number) {
    const result = await this.userRepo.delete(id);
    if (!result.affected) throw new NotFoundException('User not found');
    return { message: 'User deleted' };
  }

  // ✅ Login using patientId
  async login(dto: LoginDto) {
    const { patientId } = dto;

    const user = await this.userRepo.findOne({
      where: { patientId },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid Patient ID');
    }

    return user;
  }
}
