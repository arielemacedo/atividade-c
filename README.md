# Atividade C — Mini-Prontuário

Programação para Internet II · IFPI · ADS IV · Prof. Rogério Silva.

Implementação sobre o ZIP oficial `projeto-base-topico2-camadas.zip`.
O primeiro commit preserva somente a base original.

## Executar

Requer Node.js 22 e npm. Na raiz deste projeto:

```powershell
npm ci
npm run db:reset
npm run dev
```

Abra http://localhost:3000. **db:reset apaga os dados do banco local** e
restaura os pacientes e atendimentos de exemplo. Não é necessário para reiniciar
um banco já preparado. Banco, dependências e fotos enviadas não entram no Git.

## O que foi implementado

- Rotas, controllers e services de pacientes e atendimentos.
- Erros centralizados em `errorHandler`, sempre no contrato
  `{ error: { message, statusCode, details } }`.
- Cadastro com Zod: nome e CNS não vazios, data válida e CNS único.
- Upload em `POST /api/patients/:id/photo`, campo multipart `photo`.
- Seleção de paciente, preview com `URL.createObjectURL`, envio com FormData
  e atualização da foto na lista. Erros aparecem na página, sem `alert()`.

| Situação | Status |
| --- | --- |
| Listar/buscar pacientes e atendimentos | 200 |
| Criar paciente ou atendimento | 201 |
| Dados inválidos / JSON malformado | 400 |
| Paciente inexistente | 404 |
| CNS duplicado | 409 |
| Foto acima de 2 MB | 413 |
| Sem foto / tipo ou assinatura inválidos | 422 |
| Erro inesperado | 500, sem expor detalhes internos |

## Verificação

```powershell
npm run check
npm test
npm audit
```

O teste de integração usa banco e uploads temporários: não apaga o banco de
desenvolvimento. Cobre os dez cenários da base, formato dos erros, dados inválidos
em múltiplos campos, data inexistente, JSON inválido, upload PNG, arquivo ausente,
paciente inexistente, tamanho excedido, MIME inválido, texto renomeado, campo
multipart incorreto, persistência e remoção de arquivos rejeitados.

Para conferir manualmente, execute os blocos de `requests.http` em sequência
após preparar um banco de demonstração. O bloco 12 usa a pequena imagem de teste
em `tests/fixtures/photo.png`; troque por uma foto local para inspecionar o resultado
visual. Para testar tamanho, use um arquivo com mais de 2 MB.

Foi conferido pelo assistente no navegador: cadastro, erro de CNS duplicado,
preview local, upload e persistência após recarregar.

## Decisão arquitetural (Nível 3)

O controller traduz a requisição e a resposta, sem executar SQL.
Por exemplo, `patientsController.create` recebe o corpo já validado e devolve 201.
A duplicidade do CNS é decidida em `patientsService.create`, junto ao acesso ao banco.
O service lança `ConflictError`; somente o middleware transforma isso em JSON HTTP.
No upload, o middleware confere a existência do paciente antes de gravar o arquivo.
O controller coordena a validação do arquivo recebido e sua limpeza em caso de falha.
O service recebe apenas id e nome gerado, atualiza o banco e devolve o paciente.
Não foram adicionados repositórios, ORM ou outras camadas além das solicitadas.

## Segurança e limites do upload

- MIME restrito a JPEG/PNG e conferência adicional dos bytes iniciais.
- Limite de 2 MB e um arquivo por requisição.
- Nome UUID e extensão definidos pelo servidor, sem usar o nome original.
- Arquivos rejeitados são removidos; paciente inexistente é rejeitado antes da gravação.
- **Limites:** não há autenticação/autorização, antivírus, decodificação completa
  da imagem nem limite de requisições. A assinatura não prova que uma imagem inteira
  é válida. Fotos são servidas em URLs públicas; fotos antigas permanecem ao substituir.
  É um exercício local: use apenas dados e imagens fictícios.

## Histórico por etapas

1. projeto base oficial.
2. atualização das dependências vulneráveis.
3. arquitetura em camadas e erros centralizados.
4. validação com Zod.
5. endpoint e segurança de upload.
6. preview e envio pelo frontend.
7. Documentação, exemplos e verificação final.

