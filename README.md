# Gerenciador de Pedidos API

## Descrição
API REST desenvolvida em Node.js e PostgreSQL para gestão de pedidos e itens, focada em integridade de dados e segurança. O sistema permite criar, listar, buscar, atualizar e excluir pedidos, garantindo a consistência entre as tabelas de pedidos e itens.

## Tecnologias Utilizadas
- Node.js
- Express
- PostgreSQL (node-pg)
- JWT (JSON Web Token)
- Swagger (Documentação)

## Destaques Técnicos
- **Transações SQL**: Utilização de blocos BEGIN, COMMIT e ROLLBACK para garantir a atomicidade das operações. Isso assegura que um pedido não seja criado sem seus respectivos itens e que falhas revertam o estado do banco completamente.
- **Segurança**: Implementação de Middleware para validação de tokens JWT, protegendo rotas sensíveis contra acesso não autorizado.
- **Documentação Interativa**: Integração com Swagger UI para visualização e teste dos endpoints em tempo real.

## Diferenciais
O projeto segue princípios de Clean Code e Fail Fast. As validações de existência de registros são realizadas antes de iniciar operações de banco de dados, e o código é estruturado para facilitar a manutenção e escalabilidade.

## Instalação e Configuração

1. Instale as dependências do projeto:
   ```bash
   npm install
   ```

2. Configure as variáveis de ambiente. Crie um arquivo `.env` na raiz do projeto com o seguinte conteúdo (ajuste a string de conexão conforme seu ambiente):
   ```env
   PORT=3000
   CONNECTION_STRING=postgresql://usuario:senha@localhost:5432/nome_do_banco
   JWT_SECRET=sua_chave_secreta_aqui
   ```

3. Inicie o servidor:
   ```bash
   npm start
   ```
   *Nota: O sistema verificará e criará as tabelas necessárias automaticamente na inicialização.*

## Como Testar

1. Acesse a documentação Swagger em: `http://localhost:3000/docs`
2. Utilize a rota `POST /order/auth` para gerar um token de acesso.
3. Copie o token gerado na resposta.
4. Clique no botão **Authorize** no topo da página do Swagger.
5. No campo de valor, insira o prefixo `Bearer` seguido de um espaço e o token copiado.
   Exemplo: `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...`
6. Clique em **Authorize** e feche a janela. Agora você pode realizar requisições nos endpoints protegidos, como a criação de pedidos.