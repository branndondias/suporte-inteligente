import { Module } from '@nestjs/common';
import { EMBEDDING_SERVICE } from './domain/interfaces/embedding-service.interface.js';
import { OpenaiEmbeddingService } from './infra/openai/openai-embedding.service.js';

@Module({
  providers: [
    { provide: EMBEDDING_SERVICE, useClass: OpenaiEmbeddingService }
  ],
  exports: [EMBEDDING_SERVICE]
})
export class AiModule { }
