import { ApiProperty } from '@nestjs/swagger';

export class KpiMetricsDto {
  @ApiProperty()
  sent!: number;

  @ApiProperty()
  delivered!: number;

  @ApiProperty()
  dispatched!: number;

  @ApiProperty()
  views!: number;

  @ApiProperty()
  clicks!: number;

  @ApiProperty()
  unsubscribes!: number;

  @ApiProperty()
  deliveryRate!: number;

  @ApiProperty()
  dispatchRate!: number;

  @ApiProperty()
  openRate!: number;

  @ApiProperty()
  clickRate!: number;

  @ApiProperty()
  clickToOpenRate!: number;

  @ApiProperty()
  unsubscribeRate!: number;

  @ApiProperty()
  engagementScore!: number;
}
