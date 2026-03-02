import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { UpdateReviewDto } from './dto/update-review.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Review } from './entities/review.entity';
import { Repository } from 'typeorm';
import { Recipe } from 'src/recipes/entities/recipe.entity';
import { User } from 'src/users/entities/user.entity';

@Injectable()
export class ReviewsService {
  constructor(
    @InjectRepository(Review)
    private reviewRepository: Repository<Review>,

    @InjectRepository(Recipe)
    private recipeRepository: Repository<Recipe>,

    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  async createReview(
    recipeId: number,
    userId: number,
    rating: number,
    comment?: string,
  ) {
    const recipe = await this.recipeRepository.findOne({
      where: { id: recipeId },
      relations: ['author', 'reviews'],
    });

    if (!recipe) {
      throw new NotFoundException('Recipe not found');
    }

    const user = await this.userRepository.findOne({
      where: { id: userId },
    });

    if (!user) throw new NotFoundException('User not found');

    const review = this.reviewRepository.create({
      rating,
      comment,
      user,
      recipe,
    });

    return this.reviewRepository.save(review);
  }

  async getReviews(recipeId: number, page: number, limit: number) {
    return this.reviewRepository.find({
      where: { recipe: { id: recipeId } },
      relations: ['user'],
      skip: (page - 1) * limit,
      take: limit,
      order: { createdAt: 'DESC' },
    });
  }

  async getOneReview(id: number) {
    const review = await this.reviewRepository.findOne({
      where: { id },
      relations: ['user', 'recipe'],
    });

    if (!review) {
      throw new NotFoundException('Review not found');
    }

    return review;
  }

  async update(id: number, userId: number, updateReviewDto: UpdateReviewDto) {
    const review = await this.reviewRepository.findOne({
      where: { id },
      relations: ['user'],
    });

    if (!review) {
      throw new NotFoundException('Review not found');
    }

    if (review.user.id !== userId) {
      throw new ForbiddenException('You can only edit your own review');
    }

    Object.assign(review, updateReviewDto);

    return this.reviewRepository.save(review);
  }

  async remove(id: number, userId: number) {
    const review = await this.reviewRepository.findOne({
      where: { id },
      relations: ['user'],
    });

    if (!review) {
      throw new NotFoundException('Review not found');
    }

    if (review.user.id !== userId) {
      throw new ForbiddenException('You can only delete your own review');
    }

    await this.reviewRepository.remove(review);

    return { message: 'Review deleted successfully' };
  }
}
