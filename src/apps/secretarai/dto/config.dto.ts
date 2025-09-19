import { IsString, IsUrl, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class SecretarAIConfig {
  @ApiProperty({
    description: 'URL do webhook para receber os eventos',
    example: 'https://wahaapi.secretar.ai/webhook',
  })
  @IsUrl()
  webhookUrl: string;

  @ApiProperty({
    description: 'Token de autenticação (opcional)',
    required: false,
  })
  @IsOptional()
  @IsString()
  token?: string;

  @ApiProperty({
    description: 'Configurações adicionais (opcional)',
    required: false,
  })
  @IsOptional()
  config?: any;
}
