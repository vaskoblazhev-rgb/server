import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateRecipeDto } from './dto/create-recipe.dto';
import { UpdateRecipeDto } from './dto/update-recipe.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Recipe } from './entities/recipe.entity';
import { Repository } from 'typeorm';

@Injectable()
export class RecipesService {
  constructor(
    @InjectRepository(Recipe) private recipeRepository: Repository<Recipe>,
  ) {}

  async findAll(
    page: number = 1,
    limit: number = 10,
    cuisine?: string,
    userId?: number,
  ) {
    const query = this.recipeRepository
      .createQueryBuilder('recipe')
      .leftJoinAndSelect('recipe.author', 'author');

    if (cuisine) {
      query.andWhere('recipe.cuisine ILIKE :cuisine', {
        cuisine: `%${cuisine}%`,
      });
    }

    if (userId) {
      query
        .leftJoin(
          'bookmark',
          'bookmark',
          'bookmark.recipeId = recipe.id AND bookmark.userId = :userId',
          { userId },
        )
        .addSelect(
          'CASE WHEN bookmark.id IS NOT NULL THEN true ELSE false END',
          'recipe_isBookmarked',
        );
    }

    query.skip((page - 1) * limit).take(limit);

    const [rawAndEntities, total] = await Promise.all([
      query.getRawAndEntities(),
      query.getCount(),
    ]);

    const { raw, entities } = rawAndEntities;

    const data = entities.map((recipe, index) => ({
      ...recipe,
      isBookmarked: userId ? raw[index]?.recipe_isBookmarked === true : false,
    }));

    return {
      data,
      total,
      page,
      lastPage: Math.ceil(total / limit),
    };
  }

  async findOne(id: number) {
    const recipe = await this.recipeRepository.findOne({
      where: { id },
      relations: ['author'],
    });

    if (!recipe) throw new NotFoundException('Recipe not found');

    return {
      data: recipe,
    };
  }

  create(
    createRecipeDto: CreateRecipeDto,
    imageUrl: string | undefined,
    userId: number,
  ) {
    const recipe = this.recipeRepository.create({
      ...createRecipeDto,
      imageUrl,
      author: { id: userId },
    });

    return this.recipeRepository.save(recipe);
  }

  async update(
    id: number,
    updateRecipeDto: UpdateRecipeDto,
    userId: number,
    file?: Express.Multer.File,
  ) {
    const recipe = await this.recipeRepository.findOne({
      where: { id },
      relations: ['author'],
    });

    if (!recipe) throw new NotFoundException('Recipe not found');

    if (recipe.author.id !== userId)
      throw new ForbiddenException('You are not the author');

    if (file) updateRecipeDto.imageUrl = `/uploads/${file.filename}`;

    Object.assign(recipe, updateRecipeDto);

    return this.recipeRepository.save(recipe);
  }

  async remove(id: number, userId: number) {
    const recipe = await this.recipeRepository.findOne({
      where: { id },
      relations: ['author'],
    });

    if (!recipe) throw new NotFoundException('Recipe not found');

    if (recipe.author.id !== userId)
      throw new ForbiddenException('You are not the author');

    await this.recipeRepository.remove(recipe);
    return { message: 'Recipe deleted successfully' };
  }
}
