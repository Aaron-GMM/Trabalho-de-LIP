# Biblioteca Comunitária

Sistema web em Java (MVC) com persistência em SQLite, desenvolvido para o trabalho de Programação Orientada a Objetos da disciplina de Linguagens de Programação. A interface usa o servidor HTTP embutido no JDK, sem necessidade de frameworks externos.

## Como executar com Docker (recomendado)

Requer apenas [Docker](https://docs.docker.com/get-docker/) instalado (com Docker Compose). Não é preciso instalar JDK nem configurar o SQLite manualmente.

Na raiz do projeto, execute:

```bash
docker compose up --build
```

Em seguida, acesse no navegador: **http://localhost:8080**

- **Acesso padrão:** login `admin`, senha `admin123` (o banco é populado automaticamente com livros, leitores e empréstimos de exemplo na primeira execução; também é possível criar novas contas pela tela de login).
- **Usar outra porta** (caso a `8080` já esteja ocupada):
  ```bash
  PORT=8081 docker compose up --build
  ```
- **Encerrar a aplicação:** pressione `Ctrl+C` ou execute:
  ```bash
  docker compose down
  ```
- **Reiniciar o banco de dados** (voltar aos dados iniciais de exemplo):
  ```bash
  docker compose down -v
  ```

### Alternativa usando apenas `docker`

```bash
docker build -t biblioteca-comunitaria .
docker run --rm -p 8080:8080 -v biblioteca_data:/app/data biblioteca-comunitaria
```

## Como executar localmente (sem Docker)

Requer JDK 17 ou superior.

```bash
javac -encoding UTF-8 -d out -cp lib/sqlite-jdbc-3.54.1.0.jar $(find src -name '*.java')
java -cp "out:lib/sqlite-jdbc-3.54.1.0.jar" biblioteca.Main
```

Acesse http://localhost:8080 e entre com login `admin` e senha `admin123` (ou crie uma nova conta de responsável).
Rode a partir da raiz do projeto: as páginas ficam em `web/` e o banco em `data/biblioteca.db`. No Windows, troque `:` por `;` no `-cp`.

## Estrutura

```text
.
├── Dockerfile
├── docker-compose.yml
├── .dockerignore
├── lib/
│   └── sqlite-jdbc-3.54.1.0.jar
├── web/
└── src/main/java/biblioteca/
    ├── Main.java
    ├── controller/
    │   └── BibliotecaController.java
    ├── model/
    │   ├── AuthService.java
    │   ├── AvisoVencimento.java
    │   ├── DadosIniciais.java
    │   ├── Emprestimo.java
    │   ├── EmprestimoService.java
    │   ├── Exemplar.java
    │   ├── FiltroAcervo.java
    │   ├── Leitor.java
    │   ├── Livro.java
    │   ├── LivroService.java
    │   ├── OrdenacaoLivro.java
    │   ├── RelatorioCirculacao.java
    │   ├── Usuario.java
    │   └── repository/
    │       ├── AcervoRepository.java
    │       ├── ConexaoSQLite.java
    │       ├── EmprestimoRepository.java
    │       ├── LeitorRepository.java
    │       └── UsuarioRepository.java
    └── view/
        ├── BibliotecaView.java
        └── RelatorioCirculacaoPdf.java
```
