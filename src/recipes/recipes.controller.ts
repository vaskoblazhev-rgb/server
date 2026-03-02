import {
  Controller,
  Req,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Query,
  Delete,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { RecipesService } from './recipes.service';
import { CreateRecipeDto } from './dto/create-recipe.dto';
import { UpdateRecipeDto } from './dto/update-recipe.dto';
import { UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { OptionalJwtAuthGuard } from 'src/auth/optional-auth.guard';

@Controller('recipes')
export class RecipesController {
  constructor(private readonly recipesService: RecipesService) {}

  @UseGuards(OptionalJwtAuthGuard)
  @Get()
  findAll(
    @Query('page') page: string,
    @Query('limit') limit: string,
    @Query('cuisine') cuisine?: string,
    @Req() req?,
  ) {
    return this.recipesService.findAll(
      +page || 1,
      +limit || 10,
      cuisine,
      req.user?.userId,
    );
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.recipesService.findOne(+id);
  }

  @UseGuards(AuthGuard('jwt'))
  @Post()
  @UseInterceptors(FileInterceptor('imageUrl'))
  create(
    @Body() createRecipeDto: CreateRecipeDto,
    @UploadedFile() file: Express.Multer.File,
    @Req() req,
  ) {
    const imageUrl = file ? `/uploads/${file.filename}` : undefined;

    return this.recipesService.create(
      createRecipeDto,
      imageUrl,
      req.user.userId,
    );
  }

  @UseGuards(AuthGuard('jwt'))
  @Patch(':id')
  @UseInterceptors(FileInterceptor('imageUrl'))
  update(
    @Param('id') id: string,
    @UploadedFile() file: Express.Multer.File,
    @Body() updateRecipeDto: UpdateRecipeDto,
    @Req() req,
  ) {
    return this.recipesService.update(
      +id,
      updateRecipeDto,
      req.user.userId,
      file,
    );
  }

  @UseGuards(AuthGuard('jwt'))
  @Delete(':id')
  remove(@Param('id') id: string, @Req() req) {
    return this.recipesService.remove(+id, req.user.userId);
  }
}
