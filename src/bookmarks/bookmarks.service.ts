import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateBookmarkDto } from './dto/create-bookmark.dto';
import { UpdateBookmarkDto } from './dto/update-bookmark.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Bookmark } from './entities/bookmark.entity';
import { Repository } from 'typeorm';

@Injectable()
export class BookmarksService {
  constructor(
    @InjectRepository(Bookmark)
    private bookmarkRepository: Repository<Bookmark>,
  ) {}

  async addBookmark(userId: number, recipeId: number) {
    const existing = await this.bookmarkRepository.findOne({
      where: { userId, recipeId },
    });

    if (existing) {
      throw new ForbiddenException('Already bookmarked');
    }

    const bookmark = this.bookmarkRepository.create({
      userId,
      recipeId,
    });

    return await this.bookmarkRepository.save(bookmark);
  }

  async removeBookmark(userId: number, recipeId: number) {
    const bookmark = await this.bookmarkRepository.findOne({
      where: {
        user: { id: userId },
        recipe: { id: recipeId },
      },
      relations: ['user', 'recipe'],
    });

    if (!bookmark) throw new NotFoundException('Bookmark not found');

    await this.bookmarkRepository.remove(bookmark);
    return { message: 'Bookmark removed' };
  }

  async getUserBookmarks(userId: number) {
    return this.bookmarkRepository.find({
      where: { user: { id: userId } },
      relations: ['recipe', 'recipe.author'],
    });
  }

  findOne(id: number) {
    return `This action returns a #${id} bookmark`;
  }

  update(id: number, updateBookmarkDto: UpdateBookmarkDto) {
    return `This action updates a #${id} bookmark`;
  }
}
