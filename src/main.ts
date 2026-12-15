import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { apiReference } from '@scalar/nestjs-api-reference';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const configDocSwagger = new DocumentBuilder()
    .setTitle('Suporte Inteligente - API')
    .setDescription('Endpoint do sistema')
    .setVersion('1.0')
    .build();

  if (process.env.NODE_ENV !== 'production') {
    const docSwagger = SwaggerModule.createDocument(app, configDocSwagger);
    app.use('/reference',
      apiReference({
        content: docSwagger,
        theme: 'purple',
        darkMode: true,
        pageTitle: 'Docs Suporte Inteligente'
      })
    )
  }

  const porta = process.env.PORTA ?? 3000
  await app.listen(porta);

  console.log('Servidor escutando na porta ', porta);
}
await bootstrap();
