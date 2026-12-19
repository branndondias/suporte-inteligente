import { Test, TestingModule } from '@nestjs/testing';
import { ProcessaDocumentoUseCase } from '../app/processa-documento.use-case.js';
import { DocumentosController } from './documentos.controller.js';

describe('DocumentosController', () => {
  let controller: DocumentosController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [DocumentosController],
      providers: [
        {
          provide: ProcessaDocumentoUseCase,
          useValue: { executar: vi.fn() },
        },
      ],
    }).compile();

    controller = module.get<DocumentosController>(DocumentosController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
