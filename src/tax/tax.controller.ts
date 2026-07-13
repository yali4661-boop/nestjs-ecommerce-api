import { Controller, Get, Post, Body, Patch, Param, Delete, ParseIntPipe } from '@nestjs/common';
import { TaxService } from './tax.service';
import { CreateTaxDto } from './dto/create-tax.dto';
import { UpdateTaxDto } from './dto/update-tax.dto';
import { AuthGuard } from 'src/user/guard/auth-guard';
import { UseGuards } from '@nestjs/common';
import { Roles } from 'src/user/decorator/roles.decorator';
import { UserRole } from 'src/user/dto/Enums';
import { ResponseMessage } from 'src/common/decorator/response-message.decorator';
import { ApiBearerAuth } from '@nestjs/swagger';

@Controller('v1/tax')
@UseGuards(AuthGuard)
@ApiBearerAuth('bearer')
export class TaxController {
  constructor(private readonly taxService: TaxService) { }

  @Post()
  @Roles([UserRole.ADMIN])
  @ResponseMessage('Tax created successfully')
  create(@Body() createTaxDto: CreateTaxDto) {
    return this.taxService.create(createTaxDto);
  }

  @Get()
  @ResponseMessage('Tax fetched successfully')
  @Roles([UserRole.ADMIN])
  findAll() {
    return this.taxService.findAll();
  }

  @Get(':id')
  @Roles([UserRole.ADMIN])
  @ResponseMessage('Tax fetched successfully')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.taxService.findOne(id);
  }

  @Patch(':id')
  @Roles([UserRole.ADMIN])
  @ResponseMessage('Tax updated successfully')
  update(@Param('id', ParseIntPipe) id: number, @Body() updateTaxDto: UpdateTaxDto) {
    return this.taxService.update(id, updateTaxDto);
  }

  @Delete(':id')
  @Roles([UserRole.ADMIN])
  @ResponseMessage('Tax deleted successfully')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.taxService.remove(id);
  }
}
