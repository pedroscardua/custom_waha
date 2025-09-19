import { Module } from '@nestjs/common';
import { SecretarAIService } from './services/SecretarAIService';

@Module({
  providers: [SecretarAIService],
  exports: [SecretarAIService],
})
export class SecretarAIModule {}
