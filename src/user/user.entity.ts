import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  BeforeInsert,
  OneToMany,
} from 'typeorm';
import { HeartRate } from '../heart-rate/heart-rate.entity';

@Entity()
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  patientId: string;

  @Column()
  name: string;

  @Column()
  age: number;

  // ⭐ Latest heart rate
  @Column({ type: 'int', nullable: true })
  currentBpm: number | null;

  @OneToMany(() => HeartRate, (heartRate) => heartRate.user)
  heartRates: HeartRate[];

  @BeforeInsert()
  generatePatientId() {
    if (!this.patientId) {
      const random = Math.floor(1000 + Math.random() * 9000);
      this.patientId = `PAT-${random}`;
    }
  }
}
