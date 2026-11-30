# Guia de Contribuição - Painel Extensão Core

Obrigado pelo interesse em contribuir com o **Painel Extensão Core** da Prefeitura Municipal de Rio Branco do Sul.

## Diretrizes de Desenvolvimento

1. **Unidades de Medida Relativas (0 px / 0 rem)**:
   - Nunca utilize valores fixos em `px` ou `rem` nos arquivos de estilo (`assets/css/`).
   - Utilize sempre unidades baseadas na viewport (`vw` para medidas horizontais e fontes; `vh` para medidas verticais e margens).

2. **Isolamento e Desacoplamento (Independência de Sistema)**:
   - Este módulo é estritamente neutro e compartilhado entre múltiplos sistemas (ex: IDS Saúde, Gesuas).
   - **Nunca insira regras, seletores DOM específicos (ex: `#O95_id`, `.q-view`) ou APIs específicas** dentro deste core.
   - Qualquer lógica de captura de dados ou ciclo de vida de autenticação deve ser implementada no **Adapter** do sistema consumidor.

3. **Template Semântico**:
   - Não acople código HTML diretamente em arquivos JavaScript; utilize o template desacoplado em `templates/panel.html`.
   - Variáveis substituíveis devem manter o padrão `{{NOME_VARIAVEL}}`.

4. **Áudio e Acessibilidade**:
   - O módulo `src/components/audio.js` deve manter fallback gracioso para voz direta (`SpeechSynthesis`) caso arquivos de áudio externos falhem ou sejam bloqueados por políticas de autoplay.

5. **Testes e Validação**:
   - Antes de submeter commits ou Pull Requests, valide a sintaxe de todos os módulos:
     ```bash
     npm test
     ```
