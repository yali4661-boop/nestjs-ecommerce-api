import { PartialType } from '@nestjs/mapped-types';
import { CreateUploadeFileDto } from './create-uploade-file.dto';

export class UpdateUploadeFileDto extends PartialType(CreateUploadeFileDto) {}
