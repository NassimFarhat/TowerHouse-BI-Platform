import { CacheInterceptor } from '@nestjs/cache-manager';
import { Controller, Get, UseInterceptors } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { FiltersService } from './filters.service';

@ApiTags('filters')
@Controller('filters')
@UseInterceptors(CacheInterceptor)
export class FiltersController {
  constructor(private readonly filtersService: FiltersService) {}

  @Get('meta')
  @ApiOperation({ summary: 'Get filter dimension metadata' })
  getMeta() {
    return this.filtersService.getMeta();
  }
}
