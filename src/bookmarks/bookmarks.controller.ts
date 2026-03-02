import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Req,
} from '@nestjs/common';
import { BookmarksService } from './bookmarks.service';
import { CreateBookmarkDto } from './dto/create-bookmark.dto';
import { UpdateBookmarkDto } from './dto/update-bookmark.dto';
import { AuthGuard } from '@nestjs/passport';

@UseGuards(AuthGuard('jwt'))
@Controller('bookmarks')
export class BookmarksController {
  constructor(private readonly bookmarksService: BookmarksService) {}

  @Post(':recipeId')
  add(@Param('recipeId') recipeId: string, @Req() req) {
    return this.bookmarksService.addBookmark(req.user.userId, +recipeId);
  }

  @Delete(':recipeId')
  remove(@Param('recipeId') recipeId: string, @Req() req) {
    return this.bookmarksService.removeBookmark(req.user.userId, +recipeId);
  }

  @Get()
  getMyBookmarks(@Req() req) {
    return this.bookmarksService.getUserBookmarks(req.user.userId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.bookmarksService.findOne(+id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateBookmarkDto: UpdateBookmarkDto,
  ) {
    return this.bookmarksService.update(+id, updateBookmarkDto);
  }
}
