# Inserir reflexão pelo Codex

Este fluxo é a adaptação para Codex do prompt de VS Code/Copilot em `.github/prompts/inserir-reflexao.prompt.md`.

No Codex, não dependa do arquivo atualmente aberto no editor. Informe sempre o caminho da leitura alvo e cole o texto da reflexão/devocional na conversa.

## Como pedir

Para inserir uma reflexão nova:

```text
Insira esta reflexão em `ano-a/pascoa/semana-8-sabado.md`:

<cole aqui o texto da reflexão>
```

Para reformatar uma reflexão já preenchida:

```text
Reformate a reflexão em `ano-a/pascoa/semana-8-sabado.md`.
```

## Fluxo esperado do Codex

1. Validar que o arquivo alvo existe, termina em `.md` e está dentro de `ano-a/`, `ano-b/` ou `ano-c/`.
2. Ler o arquivo alvo e verificar a seção `## Reflexão`.
3. Se a seção não existir, informar que é necessário rodar `npm.cmd run fix-reflexao` a partir de `scripts/` antes de inserir o texto.
4. Se o placeholder `<!-- Texto devocional aqui -->` não existir, não sobrescrever o conteúdo. Só usar `--reformat` quando o pedido for explicitamente para reformatar.
5. Salvar o texto recebido em um temporário fora do repositório, por exemplo `C:\tmp\lecionario-reflexao-temp.txt`.
6. Executar o script a partir da pasta `scripts/`:

```powershell
npm.cmd run format-reflexao -- --file ano-a/pascoa/semana-8-sabado.md --texto C:\tmp\lecionario-reflexao-temp.txt
```

7. Após sucesso, remover o temporário e conferir o diff do arquivo alvo.
8. Informar a contagem de linhas impressa pelo script e o arquivo alterado.

## Reformatar conteúdo existente

Quando a reflexão já estiver preenchida e o pedido for apenas reformatar:

```powershell
npm.cmd run format-reflexao -- --file ano-a/pascoa/semana-8-sabado.md --reformat
```

Não criar arquivo temporário nesse caso.

## Regras de segurança

- Não sobrescrever reflexão preenchida sem pedido explícito.
- Não salvar texto devocional temporário dentro do repositório.
- Não editar manualmente a seção `## Reflexão` se o script puder fazer a inserção com segurança.
- Usar barras `/` no caminho passado para `--file`.
- Para uma alteração isolada de conteúdo devocional, não é obrigatório rodar build completo; conferir o diff do Markdown alvo costuma ser suficiente.
- Rodar testes/build apenas quando houver alteração em scripts, frontmatter, estrutura de conteúdo, navegação ou renderização.
