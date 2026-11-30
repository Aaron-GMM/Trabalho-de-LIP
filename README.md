# Trabalho de Linguagens de Programação (LIP)

**Instituição:** Universidade Federal do Ceará — Campus de Quixadá  
**Disciplina:** Linguagens de Programação  
**Professor:** Lucas Ismaily  
**Prazo de entrega:** 06/12/2026  

---

## Equipe e Divisão de Responsabilidades

| Integrante | Matrícula | Responsabilidade |
| --- | --- | --- |
| Aaron Gibran | *(preencher matrícula)* | Programação Lógica — Prolog (Q1 a Q3) |
| Sabrina Rabelo | *(preencher matrícula)* | Programação Funcional — Go (Q1 a Q5) |
| Daniel Jaco | *(preencher matrícula)* | Programação Orientada a Objetos — Sistema de Biblioteca Comunitária |
| Arthur Lelis | *(preencher matrícula)* | Programação Orientada a Objetos — Sistema de Biblioteca Comunitária |
| Luis Henrique | *(preencher matrícula)* | Programação Orientada a Objetos — Sistema de Biblioteca Comunitária |

---

## Pré-requisitos e Tecnologias para Execução

Para executar cada parte do trabalho, são necessárias as seguintes ferramentas:

- **Programação Lógica (`Q1.pl` a `Q3.pl`):** **SWI-Prolog (`swipl`)**
  - Download oficial: https://www.swi-prolog.org/Download.html
  - Ubuntu/Debian: `sudo apt update && sudo apt install swi-prolog`
  - macOS (Homebrew): `brew install swi-prolog`
  - Verificação: `swipl --version`
- **Programação Funcional (`Q1.go` a `Q5.go`):** **Go (`go`)**
  - Download oficial: https://go.dev/dl/
  - Ubuntu/Debian: `sudo apt update && sudo apt install golang-go`
  - macOS (Homebrew): `brew install go`
  - Verificação: `go version`
- **Programação Orientada a Objetos (`Programação OO/`):** **Docker e Docker Compose**
  - Download oficial: https://docs.docker.com/get-docker/
  - Verificação: `docker --version && docker compose version`

> **Observação:** as partes de **Programação Lógica** e **Programação Funcional** são executadas diretamente (sem Docker) para manter total compatibilidade com a correção automatizada. Apenas a parte de **Orientação a Objetos** utiliza Docker para facilitar a execução do projeto completo (aplicação e persistência de dados).

---

## Estrutura do Projeto

```text
Trabalho-de-LIP/
├── README
│   
├── Programação Lógica/
│   ├── Q1.pl
│   ├── Q2.pl
│   └── Q3.pl
├── Programação Funcional/
│   ├── Q1.go
│   ├── Q2.go
│   ├── Q3.go
│   ├── Q4.go
│   ├── Q5.go
│   └── casos_de_teste_funcional/
│       ├── questao_1/
│       ├── questao_2/
│       ├── questao_3/
│       ├── questao_4/
│       └── questao_5/
└── Programação OO/
    └── (projeto do Sistema de Gerenciamento de Biblioteca Comunitária + Docker)
```

---

## 1. Programação Lógica (Prolog)

**Responsável:** Aaron Gibran  
**Diretório:** `Programação Lógica/`

Cada questão está implementada em um arquivo separado, seguindo exatamente os nomes e aridades dos predicados especificados no enunciado:

- **`Q1.pl` — Grafo de Estações de Metrô (não orientado):**
  - `ligada/2`: verifica se duas estações são diretamente ligadas.
  - `menor_vizinhanca/2`: identifica a estação de menor grau em uma lista de estações.
  - `existe_caminho/2`: verifica se existe percurso entre duas estações.
- **`Q2.pl` — Predicados sobre Listas (sem módulo `lists` do SWI-Prolog):**
  - `adiciona_fim/3`
  - `remove_todos/3`
  - `inverte_lista/2`
  - `conta_ocorrencias/3`
  - `ultimo/2`
- **`Q3.pl` — Família Almeida:**
  - `progenitor/2`, `masculino/1`, `feminino/1`, `irmao/2`, `irma/2`, `pai/2`, `mae/2`, `avou/2`, `avo/2`, `tio/2`, `tia/2`, `primo/2`, `prima/2`, `descendente/2`.

### Como executar (SWI-Prolog)

```bash
cd "Programação Lógica"
swipl -s Q1.pl
# De forma análoga para Q2.pl e Q3.pl
```

---

## 2. Programação Funcional (Go)

**Responsável:** Sabrina Rabelo  
**Diretório:** `Programação Funcional/`

Implementação das 5 questões em estilo funcional (sem laços `for`/`while`, sem variáveis auxiliares para armazenamento futuro, priorizando funções puras):

- **`Q1.go`:** Produto dos números positivos da lista (imprime `1` se não houver positivos).
- **`Q2.go`:** Valores que aparecem exatamente uma vez, preservando a ordem da primeira ocorrência.
- **`Q3.go`:** Números pares com frequência maior ou igual a 3, sem repetições na saída.
- **`Q4.go`:** Tupla com o menor elemento e a média geométrica de números reais positivos.
- **`Q5.go`:** Soma dos quadrados dos números naturais de `1` até `n`.

> **Entrada e saída:** todas as questões leem da entrada padrão (`stdin`) sem colchetes (ex.: `1 2 3`) e imprimem apenas o resultado puro na saída padrão.

### Como executar (Go)

```bash
cd "Programação Funcional"
go run Q1.go
# De forma análoga para Q2.go, Q3.go, Q4.go e Q5.go
```

*(Digite a entrada pela entrada padrão conforme o formato de referência da pasta `casos_de_teste_funcional/`.)*

---

## 3. Programação Orientada a Objetos (OO)

**Responsáveis:** Daniel Jaco, Arthur Lelis e Luis Henrique  
**Diretório:** `Programação OO/`

**Projeto:** Sistema de Gerenciamento de Biblioteca Comunitária.

### Requisitos Mínimos
1. Cadastro de livros (título, autor, gênero literário, quantidade de exemplares disponíveis).
2. Consulta ao acervo (disponíveis, sem exemplares disponíveis e emprestados).
3. Registro de empréstimos (leitor, livro/exemplar, data do empréstimo, prazo previsto).
4. Devolução de exemplares com atualização automática da disponibilidade.
5. Relatórios de circulação (empréstimos ativos, atrasados e quantidade por mês).
6. Cadastro de leitores com histórico individual de empréstimos.
7. Login seguro do responsável pela biblioteca (senha armazenada criptografada/hash).

### Como executar o trabalho de OO (Docker)

> *(Preencher esta seção ao concluir o projeto de OO com a porta/URL de acesso, credenciais iniciais de login e eventuais variáveis de ambiente.)*

```bash
cd "Programação OO"
docker compose up --build
```

---

## Checklist de Entrega

- [ ] Preencher as matrículas de todos os integrantes neste arquivo.
- [ ] Completar a seção **Como executar o trabalho de OO** (URL/porta e credenciais de login).
- [ ] Validar `Q1.pl`, `Q2.pl` e `Q3.pl` no SWI-Prolog (nomes e aridades exatos).
- [ ] Validar `Q1.go` a `Q5.go` usando os casos de referência em `Programação Funcional/casos_de_teste_funcional/`.
- [ ] Testar o sistema de OO via `docker compose up --build` cobrindo todos os requisitos mínimos.
- [ ] Compactar tudo em um arquivo `.zip` e enviar para `ismailybf@ufc.br` até **06/12/2026**.
