import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  CreateDateColumn,
} from 'typeorm';
import { User } from '../user/user.entity';

@Entity()
export class HeartRate {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  bpm: number;

  @Column()
  status: string; // "Normal", "Low", "High"

  @CreateDateColumn()
  createdAt: Date;

  @ManyToOne(() => User, (user) => user.heartRates, { onDelete: 'CASCADE' })
  user: User;
}
