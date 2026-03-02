import {
  Entity,
  Column,
  ManyToOne,
  CreateDateColumn,
  UpdateDateColumn,
  PrimaryGeneratedColumn,
  OneToMany,
} from 'typeorm';
import { User } from 'src/users/entities/user.entity';
import { Review } from 'src/reviews/entities/review.entity';
import { Bookmark } from 'src/bookmarks/entities/bookmark.entity';

@Entity()
export class Recipe {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  title: string;

  @Column({ type: 'text' })
  description: string;

  @Column({ type: 'text' })
  ingredients: string;

  @Column({ type: 'text' })
  instructions: string;

  @Column({ nullable: true })
  imageUrl: string;

  @Column({ nullable: true })
  cuisine: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @ManyToOne(() => User, (user) => user.recipes, { onDelete: 'CASCADE' })
  author: User;

  @OneToMany(() => Review, (review) => review.recipe)
  reviews: Review[];

  @OneToMany(() => Bookmark, (bookmark) => bookmark.recipe)
  bookmarks: Bookmark[];
}
