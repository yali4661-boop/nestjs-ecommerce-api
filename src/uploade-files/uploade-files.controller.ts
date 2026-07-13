// app.controller.ts
import {
  Controller,
  FileTypeValidator,
  MaxFileSizeValidator,
  ParseFilePipe,
  Post,
  UploadedFile,
  UploadedFiles,
  UseFilters,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { CloudinaryService } from './uploade-files.service';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { AuthGuard } from 'src/user/guard/auth-guard';
import { Roles } from 'src/user/decorator/roles.decorator';
import { UserRole } from 'src/user/dto/Enums';
import { ResponseMessage } from 'src/common/decorator/response-message.decorator';
import { MulterExceptionFilter } from './multer-exception.filter';
import { ApiBearerAuth } from '@nestjs/swagger';

@Controller('v1/image')
@ApiBearerAuth('bearer')
export class UploadeFilesController {
  constructor(private readonly cloudinaryService: CloudinaryService) { }

  @Post('upload')
  @UseGuards(AuthGuard)
  @Roles([UserRole.ADMIN, UserRole.USER])
  @ResponseMessage("Image uploaded successfully")
  @UseInterceptors(FileInterceptor('file'))
  uploadImage(@UploadedFile(
    new ParseFilePipe({
      validators: [
        new MaxFileSizeValidator({ maxSize: 2 * 1024 * 1024, message: (maxSize: number) => `File size must be less than ${maxSize} bytes` }),
        new FileTypeValidator({ fileType: 'image/png' }),
      ],
    }),
  ) file: Express.Multer.File) {
    return this.cloudinaryService.uploadFile(file);
  }


  @Post('uploads')
  @UseGuards(AuthGuard)
  @Roles([UserRole.ADMIN])
  @ResponseMessage("Images uploaded successfully")
  @UseFilters(MulterExceptionFilter)
  @UseInterceptors(FilesInterceptor('files', 3))
  uploadImages(@UploadedFiles(
    new ParseFilePipe({
      validators: [
        new MaxFileSizeValidator({ maxSize: 2 * 1024 * 1024, message: (maxSize: number) => `File size must be less than ${maxSize} bytes` }),
        new FileTypeValidator({ fileType: 'image/png' }),
      ],
    }),
  ) files: Express.Multer.File[]) {
    return this.cloudinaryService.uploadFiles(files);
  }
}
