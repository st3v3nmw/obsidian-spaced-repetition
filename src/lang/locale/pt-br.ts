// Português do Brasil
// Brazilian Portuguese

import { IBaseLocale } from "src/lang/base-locale";
import en from "src/lang/locale/en";

const ptBR: IBaseLocale = {
    ...en,
    language: "pt-br",
    languageName: "Português do Brasil",
    // flashcard-modal.tsx
    CRAM_MODE: "Modo Intensivo",
    REVIEW_MODE: "Modo de Revisão",
    DECKS: "Baralhos",
    DUE_CARDS: "Cartas para Colocar em Dia",
    DUE: "Para Colocar em Dia",
    NEW_CARDS: "Novas Cartas",
    SEEN_CARDS: "Cartas Vistas",
    SEEN: "Vistas",
    TOTAL_CARDS: "Total de Cartas",
    TOTAL: "Total",
    BACK: "Voltar",
    SKIP: "Pular",
    EDIT_CARD: "Editar Carta",
    RESET_CARD_PROGRESS: "Reiniciar o Progresso da Carta",
    HARD: "Difícil",
    GOOD: "OK",
    EASY: "Fácil",
    SHOW_ANSWER: "Mostrar Resposta",
    CARD_PROGRESS_RESET: "O Progresso da Carta foi reiniciado",
    SAVE: "Salvar",
    CANCEL: "Cancelar",
    NO_INPUT: "Nenhuma entrada fornecida.",
    CURRENT_EASE_HELP_TEXT: "Facilidade atual: ",
    CURRENT_INTERVAL_HELP_TEXT: "Intervalo atual: ",
    CARD_GENERATED_FROM: "Gerada a partir de: ${notePath}",
    JUMP_TO: "Ir para a carta",
    JUMP_TO_AND_CLOSE: "Fechar e ir para a carta",
    OPEN_IN_BACKGROUND: "Abrir carta em segundo plano",
    VIEW_CARD_INFO: "Ver Informações da Carta",
    DELETE_CARD: "Excluir Carta",
    DELETE_CARD_CONFIRMATION:
        "Esta ação não pode ser desfeita e pode alterar suas notas de forma indesejada. Tem certeza de que deseja excluir esta carta?",

    // main.ts
    OPEN_NOTE_FOR_REVIEW: "Abrir uma nota para revisar",
    REVIEW_CARDS: "Revisar flashcards",
    REVIEW_DIFFICULTY_FILE_MENU: "Revisão: ${difficulty}",
    REVIEW_NOTE_DIFFICULTY_CMD: "Revisar nota como ${difficulty}",
    REVIEW_CARD_DIFFICULTY_CMD: "Revisar carta como ${difficulty}",
    CRAM_ALL_CARDS: "Selecione um baralho para revisão intensiva",
    REVIEW_ALL_CARDS: "Revisar flashcards de todas as notas",
    REVIEW_CARDS_IN_NOTE: "Revisar flashcards nessa nota",
    CRAM_CARDS_IN_NOTE: "Revisão intensiva dos flashcards nessa nota",
    VIEW_STATS: "Ver estatísticas",
    OPEN_REVIEW_QUEUE_VIEW: "Abrir a Fila de Notas para Revisar na barra lateral",
    STATUS_BAR:
        "Revisão: ${dueNotesCount} nota(s), ${dueFlashcardsCount} Carta(s) para colocar em dia",
    SYNC_TIME_TAKEN: "Sincronização levou ${t}ms",
    NOTE_IN_IGNORED_FOLDER: "A nota está salva em uma pasta ignorada (cheque as configurações).",
    PLEASE_TAG_NOTE: "Por favor etiquete a nota apropriadamente para revisar (nas configurações).",
    RESPONSE_RECEIVED: "Resposta recebida.",
    NO_DECK_EXISTS: "Nenhum baralho existe para ${deckName}",
    ALL_CAUGHT_UP: "Você colocou tudo em dia agora :D.",
    REVIEW_REMINDER_NOTICE:
        "Há flashcards prontos para revisar. Volte ao Obsidian para continuar aprendendo.",

    // scheduling.ts
    DAYS_STR_IVL: "${interval} dia(s)",
    MONTHS_STR_IVL: "${interval} mês(es)",
    YEARS_STR_IVL: "${interval} ano(s)",
    DAYS_STR_IVL_MOBILE: "${interval}d",
    MONTHS_STR_IVL_MOBILE: "${interval}m",
    YEARS_STR_IVL_MOBILE: "${interval}a",

    // settings.ts
    SETTINGS_HEADER: "Spaced Repetition",
    GROUP_TAGS_FOLDERS: "Etiquetas e Pastas",
    GROUP_FLASHCARD_REVIEW: "Revisão de Flashcards",
    GROUP_FLASHCARD_SEPARATORS: "Separadores de Flashcards",
    GROUP_DATA_STORAGE: "Armazenamento dos Dados de Agendamento",
    GROUP_DATA_STORAGE_DESC: "Escolha onde armazenar os dados de agendamento",
    PLUGIN_DATA_STORE_INFO:
        "Os dados de agendamento são armazenados em arquivos Markdown dentro do seu cofre (na pasta configurada em Dados de Agendamento). Os agendamentos das notas são identificados por um ID único (sr-id) adicionado ao frontmatter de cada nota, por isso são mantidos ao renomear ou mover notas dentro ou fora do Obsidian. Os agendamentos das cartas são identificados por um hash do texto da carta: editar a frente de uma carta reinicia o agendamento dela.",
    MIGRATE_TO_PLUGIN_DATA: "Migrar os dados de agendamento para os dados do plugin?",
    CONFIRM_MIGRATE_TO_PLUGIN_DATA:
        "Todos os comentários <!--SR:...--> e campos sr-* do frontmatter serão movidos para arquivos Markdown de agendamento no cofre, e um campo sr-id será adicionado ao frontmatter de cada nota como identificador estável. Isso pode demorar um pouco em cofres grandes. Não edite as notas até a migração terminar.",
    MIGRATING_TO_PLUGIN_DATA: "Migrando os dados de agendamento para os dados do plugin...",
    MIGRATE_TO_NOTES: "Migrar os dados de agendamento de volta para as notas?",
    CONFIRM_MIGRATE_TO_NOTES:
        "Todos os dados de agendamento serão gravados de volta como comentários <!--SR:...--> e campos sr-* do frontmatter. Isso pode demorar um pouco em cofres grandes. Não edite as notas até a migração terminar.",
    MIGRATING_TO_NOTES: "Migrando os dados de agendamento para as notas...",
    GROUP_FLASHCARDS_NOTES: "Flashcards e Notas",
    GROUP_CONTRIBUTING: "Contribuir",
    CHECK_WIKI: 'Para mais informações, cheque a <a href="${wikiUrl}">wiki</a>.',
    GITHUB_DISCUSSIONS:
        'Visite a seção de <a href="${discussionsUrl}">discussões</a> para perguntas e respostas, comentários e conversas em geral.',
    GITHUB_ISSUES:
        'Abra uma issue <a href="${issuesUrl}">aqui</a> se quiser sugerir um recurso ou relatar um bug.',
    GITHUB_SOURCE_CODE:
        'O código-fonte do projeto está disponível no <a href="${githubProjectUrl}">GitHub</a>.',
    CODE_CONTRIBUTION_INFO:
        '<a href="${codeContributionUrl}">Veja aqui</a> como contribuir com código para o plugin.',
    TRANSLATION_CONTRIBUTION_INFO:
        '<a href="${translationContributionUrl}">Veja aqui</a> como traduzir o plugin para outro idioma.',
    FOLDERS_TO_IGNORE: "Pastas para ignorar",
    FOLDERS_TO_IGNORE_DESC:
        "Insira caminhos de pastas ou padrões glob em linhas separadas, ex: Templates/Scripts ou **/*.excalidraw.md. Esta configuração vale tanto para flashcards quanto para notas.",
    OBSIDIAN_INTEGRATION: "Integração com o Obsidian",
    FLASHCARDS: "Flashcards",
    FLASHCARD_EASY_LABEL: "Texto do Botão de Fácil",
    FLASHCARD_GOOD_LABEL: "Texto do Botão de OK",
    FLASHCARD_HARD_LABEL: "Texto do Botão de Difícil",
    FLASHCARD_AGAIN_LABEL: "Texto do Botão de Novamente",
    FLASHCARD_EASY_DESC: 'Customize o rótulo para o botão de "Fácil"',
    FLASHCARD_GOOD_DESC: 'Customize o rótulo para o botão de "OK"',
    FLASHCARD_HARD_DESC: 'Customize o rótulo para o botão de "Difícil"',
    FLASHCARD_AGAIN_DESC: 'Customize o rótulo para o botão de "Novamente"',
    REVIEW_BUTTON_DELAY: "Atraso entre Cliques nos Botões (ms)",
    REVIEW_BUTTON_DELAY_DESC:
        "Adiciona um atraso antes que os botões de revisão possam ser pressionados novamente.",
    FLASHCARD_TAGS: "Etiquetas dos Flashcards",
    FLASHCARD_TAGS_DESC:
        "Insira etiquetas separadas por espaços ou quebras de linha ex: #flashcards #baralho2 #baralho3.",
    FLASHCARD_TAGS_TO_IGNORE: "Etiquetas para ignorar",
    FLASHCARD_TAGS_TO_IGNORE_DESC:
        "Insira etiquetas separadas por espaços ou quebras de linha. Notas que contenham qualquer uma dessas etiquetas serão excluídas da revisão de flashcards.",
    CONVERT_FOLDERS_TO_DECKS: "Converter pastas para baralhos e sub-baralhos?",
    CONVERT_FOLDERS_TO_DECKS_DESC:
        "Isso é uma alternativa para a opção de etiqueta dos Flashcards em cima.",
    INLINE_SCHEDULING_COMMENTS:
        "Salvar comentários de agendamento na mesma linha que a última linha do flashcard?",
    INLINE_SCHEDULING_COMMENTS_DESC:
        "Ligar isso vai fazer com que os comentários em HTML não quebrem a formatação de listas.",
    BURY_SIBLINGS_TILL_NEXT_DAY: "Enterrar cartas irmãs até o próximo dia?",
    BURY_SIBLINGS_TILL_NEXT_DAY_DESC:
        "Cartas irmãs são geradas pelo texto da mesma carta ex: omissão de palavras",
    SHOW_CARD_CONTEXT: "Mostrar contexto nas cartas?",
    SHOW_CARD_CONTEXT_DESC: "ex: Título > Cabeçalho 1 > Subcabeçalho > ... > Subcabeçalho",
    SHOW_INTERVAL_IN_REVIEW_BUTTONS: "Mostrar a data da próxima revisão nos botões de revisão",
    SHOW_INTERVAL_IN_REVIEW_BUTTONS_DESC:
        "Útil para saber para quando suas cartas estão sendo adiadas.",
    SHOW_DELETE_BUTTON: "Mostrar botão Excluir",
    SHOW_DELETE_BUTTON_DESC: "Adiciona um botão de excluir à interface de revisão de cartas.",
    CARD_MODAL_HEIGHT_PERCENT: "Porcentagem da Altura do Flashcard",
    CARD_MODAL_SIZE_PERCENT_DESC:
        "Deveria estar configurado em 100% em dispositivos móveis ou se você tem imagens muito grandes",
    RESET_DEFAULT: "Reiniciar para a pré-definição",
    CARD_MODAL_WIDTH_PERCENT: "Porcentagem de Largura do Flashcard",
    RANDOMIZE_CARD_ORDER: "Aleatorizar a ordem das cartas durante a revisão?",
    REVIEW_CARD_ORDER_WITHIN_DECK:
        "Ordem em que as cartas de um baralho são exibidas durante a revisão",
    REVIEW_CARD_ORDER_NEW_FIRST_SEQUENTIAL:
        "Sequencialmente dentro de um baralho (todas as cartas novas primeiro)",
    REVIEW_CARD_ORDER_DUE_FIRST_SEQUENTIAL:
        "Sequencialmente dentro de um baralho (todas as cartas para colocar em dia primeiro)",
    REVIEW_CARD_ORDER_NEW_FIRST_RANDOM:
        "Aleatoriamente dentro de um baralho (todas as cartas novas primeiro)",
    REVIEW_CARD_ORDER_DUE_FIRST_RANDOM:
        "Aleatoriamente dentro de um baralho (todas as cartas para colocar em dia primeiro)",
    REVIEW_CARD_ORDER_RANDOM_DECK_AND_CARD: "Carta aleatória de um baralho aleatório",
    REVIEW_DECK_ORDER: "Ordem em que os baralhos são exibidos durante a revisão",
    REVIEW_DECK_ORDER_PREV_DECK_COMPLETE_SEQUENTIAL:
        "Sequencialmente (após revisar todas as cartas do baralho anterior)",
    REVIEW_DECK_ORDER_PREV_DECK_COMPLETE_RANDOM:
        "Aleatoriamente (após revisar todas as cartas do baralho anterior)",
    REVIEW_DECK_ORDER_RANDOM_DECK_AND_CARD: "Carta aleatória de um baralho aleatório",
    REVIEW_REMINDERS: "Lembretes de revisão",
    REVIEW_REMINDERS_DESC:
        "Verifica periodicamente se há flashcards novos ou para colocar em dia e avisa quando há cartas prontas para revisar.",
    REVIEW_REMINDER_CHECK_ON_STARTUP: "Verificar imediatamente na inicialização",
    REVIEW_REMINDER_CHECK_ON_STARTUP_DESC:
        "Faz uma verificação assim que o Obsidian termina de carregar, sem esperar pelo primeiro intervalo.",
    REVIEW_REMINDER_INTERVAL: "Intervalo dos lembretes (minutos)",
    REVIEW_REMINDER_INTERVAL_DESC:
        "Verifica a cada N minutos. Mínimo de 1 minuto, máximo de 1440 minutos.",
    REVIEW_REMINDER_INTERVAL_MIN_WARNING:
        "O intervalo dos lembretes deve ser um número entre 1 e 1440.",
    REVIEW_REMINDER_MESSAGE: "Mensagem do lembrete",
    REVIEW_REMINDER_MESSAGE_DESC:
        "Mensagem personalizada opcional exibida no aviso do lembrete. Deixe em branco para usar a mensagem padrão.",
    REVIEW_REMINDER_AUTO_OPEN: "Abrir a revisão automaticamente",
    REVIEW_REMINDER_AUTO_OPEN_DESC:
        "Quando ativado, os lembretes abrem diretamente a sessão de revisão de flashcards existente.",
    REVIEW_REMINDER_SHOW_NOTICE: "Mostrar aviso ao lembrar",
    REVIEW_REMINDER_SHOW_NOTICE_DESC:
        "Exibe um aviso temporário quando um lembrete de revisão é disparado.",
    REVIEW_REMINDER_PLAY_SOUND: "Tocar som ao lembrar",
    REVIEW_REMINDER_PLAY_SOUND_DESC:
        "Toca um som de alerta curto quando um lembrete de revisão é disparado.",
    REVIEW_REMINDER_BOUNCE_DOCK: "Animar o ícone do dock ao lembrar",
    REVIEW_REMINDER_BOUNCE_DOCK_DESC:
        "No computador, faz o ícone do dock pular quando um lembrete de revisão é disparado.",
    DISABLE_CLOZE_CARDS: "Desabilitar cartas que usam omissão de palavras?",
    CONVERT_CLOZE_PATTERNS_TO_INPUTS: "Converter padrões de omissão em campos de texto",
    CONVERT_CLOZE_PATTERNS_TO_INPUTS_DESC:
        "Substitui os padrões de omissão por campos de texto ao revisar cartas com omissão de palavras.",
    CONVERT_HIGHLIGHTS_TO_CLOZES: "Converter ==marca-texto== em omissões?",
    CONVERT_HIGHLIGHTS_TO_CLOZES_DESC:
        'Adiciona/remove o <code>${defaultPattern}</code> dos seus "Padrões de Omissão"',
    CONVERT_BOLD_TEXT_TO_CLOZES: "Converter **texto em negrito** em omissões?",
    CONVERT_BOLD_TEXT_TO_CLOZES_DESC:
        'Adiciona/remove o <code>${defaultPattern}</code> dos seus "Padrões de Omissão"',
    CONVERT_CURLY_BRACKETS_TO_CLOZES: "Converter {{chaves}} em omissões?",
    CONVERT_CURLY_BRACKETS_TO_CLOZES_DESC:
        'Adiciona/remove o <code>${defaultPattern}</code> dos seus "Padrões de Omissão"',
    CLOZE_PATTERNS: "Padrões de Omissão",
    CLOZE_PATTERNS_DESC:
        'Insira os padrões de omissão separados por quebras de linha. Consulte a <a href="${docsUrl}">wiki</a> para obter orientações.',
    INLINE_CARDS_SEPARATOR: "Separador para flashcards inline",
    FIX_SEPARATORS_MANUALLY_WARNING:
        "Note que depois de mudar isso você vai ter que manualmente mudar quaisquer flashcards que você tenha.",
    INLINE_REVERSED_CARDS_SEPARATOR: "Separador para flashcards inline reversos",
    MULTILINE_CARDS_SEPARATOR: "Separador para flashcards de múltiplas linhas",
    MULTILINE_REVERSED_CARDS_SEPARATOR: "Separador para flashcards de múltiplas linhas reversos",
    MULTILINE_CARDS_END_MARKER:
        "Caracteres que denotam o fim de omissões e flashcards de múltiplas linhas",
    NOTES: "Notas",
    NOTE: "Nota",
    REVIEW_PANE_ON_STARTUP: "Habilitar painel de revisão de notas na inicialização",
    TAGS_TO_REVIEW: "Etiquetas para revisar",
    TAGS_TO_REVIEW_DESC:
        "Insira etiquetas separadas por espaços ou quebra de linhas ex: #revisar #etiqueta2 #etiqueta3.",
    NOTE_TAGS_TO_IGNORE: "Etiquetas para ignorar",
    NOTE_TAGS_TO_IGNORE_DESC:
        "Insira etiquetas separadas por espaços ou quebras de linha. Notas que contenham qualquer uma dessas etiquetas serão excluídas da revisão de notas.",
    OPEN_RANDOM_NOTE: "Abrir uma nota aleatória para revisar",
    OPEN_RANDOM_NOTE_DESC:
        "Quando você desabilitar isso, as notas vão ser ordenadas por importância (PageRank).",
    AUTO_NEXT_NOTE: "Abrir a próxima nota automaticamente depois de uma revisão",
    MAX_N_DAYS_REVIEW_QUEUE: "Número máximo de dias para exibir no painel de revisão de notas",
    MIN_ONE_DAY: "O número de dias deve ser pelo menos 1.",
    VALID_NUMBER_WARNING: "Por favor insira um número válido.",
    UI: "Interface do Usuário",
    OPEN_IN_TAB: "Abrir em nova aba",
    OPEN_IN_TAB_DESC: "Desative para abrir o plugin em uma janela modal",
    STATUS_BAR_SETTINGS: "Barra de Status",
    SHOW_STATUS_BAR: "Mostrar barra de status",
    SHOW_STATUS_BAR_DESC:
        "Desative para ocultar todas as mensagens de status na barra de status do Obsidian",
    SHOW_CARD_STATUS_BAR_ITEM: "Mostrar item das cartas na barra de status",
    SHOW_CARD_STATUS_BAR_ITEM_DESC:
        "Desative para ocultar o status de revisão dos flashcards na barra de status do Obsidian",
    SHOW_NOTE_STATUS_BAR_ITEM: "Mostrar item das notas na barra de status",
    SHOW_NOTE_STATUS_BAR_ITEM_DESC:
        "Desative para ocultar o status de revisão das notas na barra de status do Obsidian",
    SHOW_UPDATE_AVAILABLE_STATUS_BAR_ITEM:
        "Mostrar item de atualização disponível na barra de status",
    SHOW_UPDATE_AVAILABLE_STATUS_BAR_ITEM_DESC:
        "Desative para ocultar o item de atualização disponível na barra de status e parar de buscar o número da versão mais recente",
    SHOW_RIBBON_ICON: "Mostrar ícone na faixa de opções",
    SHOW_RIBBON_ICON_DESC: "Desative para ocultar o ícone do plugin na faixa de opções do Obsidian",
    ENABLE_FILE_MENU_REVIEW_OPTIONS:
        "Ative as opções de revisão no menu do arquivo (ex.: Revisão: Fácil, OK, Difícil)",
    ENABLE_FILE_MENU_REVIEW_OPTIONS_DESC:
        "Se você desativar as opções de revisão no menu do arquivo, poderá revisar suas anotações usando os comandos do plugin e, se os tiver definido, as teclas de atalho associadas.",
    INITIALLY_EXPAND_SUBDECKS_IN_TREE:
        "Árvores de baralhos devem inicialmente ser exibidas como expandidas",
    INITIALLY_EXPAND_SUBDECKS_IN_TREE_DESC:
        "Desabilite isso para colapsar baralhos que estão um dentro do outro na mesma carta. Útil se você tem cartas que pertencem a muitos baralhos em um mesmo arquivo.",
    ALGORITHM: "Algoritmo",
    CHECK_ALGORITHM_WIKI:
        'Para mais informações, cheque os <a href="${algoUrl}">detalhes do algoritmo</a>.',
    SM2_OSR_VARIANT: "Variante do SM-2 do OSR",
    SWITCH_TO_FSRS_ALGORITHM: "Mudar o algoritmo dos flashcards para FSRS?",
    CONFIRM_FSRS_ALGORITHM_SWITCH:
        "Mudar para o FSRS pode causar perda imprevista de dados, pois ele ainda não foi testado o suficiente! A mudança altera o formato dos dados de agendamento dos flashcards à medida que as cartas são revisadas. Isso significa que as cartas regravadas no formato FSRS exigirão muito mais parâmetros e, portanto, um comentário de agendamento mais longo e intrusivo. Procuramos manter a compatibilidade dos comentários de agendamento com o formato anterior, na medida do possível, caso você queira voltar para o OSR. Nesse caso, seus dados de agendamento serão regravados no formato OSR quando você revisar uma carta com o OSR ativado.",
    BASE_EASE: "Facilidade base",
    BASE_EASE_DESC: "mínimo = 130, preferivelmente por volta de 250.",
    BASE_EASE_MIN_WARNING: "A facilidade base deve ser pelo menos 130.",
    LAPSE_INTERVAL_CHANGE:
        "Mudança de intervalo quando você revisa um(a) flashcard/nota como difícil",
    LAPSE_INTERVAL_CHANGE_DESC: "novoIntervalo = velhoIntervalo * mudancaIntervalo / 100.",
    EASY_BONUS: "Bônus de Fácil",
    EASY_BONUS_DESC:
        "O bônus de fácil te permite mudar a diferência entre intervalos de responder OK e Fácil em um(a) flashcard/nota (mínimo = 100%).",
    EASY_BONUS_MIN_WARNING: "O bônus de fácil deve ser pelo menos 100.",
    LOAD_BALANCE: "Ativar balanceador de carga",
    LOAD_BALANCE_DESC: `Ajusta levemente o intervalo para que o número de revisões por dia seja mais constante.
        É como o fuzz do Anki, mas, em vez de ser aleatório, escolhe o dia com a menor quantidade de revisões.
        Fica desativado para intervalos pequenos.`,
    MAX_INTERVAL: "Intervalo máximo em dias",
    MAX_INTERVAL_DESC:
        "Te permite colocar um limite máximo no intervalo (pré-definição = 100 anos).",
    MAX_INTERVAL_MIN_WARNING: "O intervalo máximo deve ser pelo menos 1 dia.",
    MAX_LINK_CONTRIB: "Contribuição Máxima de Links",
    MAX_LINK_CONTRIB_DESC:
        "Contribuição máxima da facilidade ponderada das notas linkadas à facilidade inicial.",
    LOGGING: "Registro de Log",
    DISPLAY_SCHEDULING_DEBUG_INFO: "Mostrar informação de debugging no console de desenvolvimento",
    DISPLAY_PARSER_DEBUG_INFO:
        "Mostrar informação de debugging do parser no console de desenvolvimento",
    SCHEDULING: "Agendamento",
    EXPERIMENTAL: "Experimental",
    HELP: "Ajuda",
    STORE_IN_NOTES: "Nas notas",
    DELETE_SCHEDULING_DATA_ALL: "Excluir Dados de Agendamento",
    DELETE_SCHEDULING_DATA_ALL_DESC:
        "Exclui os dados de agendamento de todas as notas e flashcards.",
    DELETE: "Excluir",
    CONFIRM_SCHEDULING_DATA_ALL_DELETION:
        "Tem certeza de que deseja excluir todos os dados de agendamento das suas notas e flashcards? Esta ação não pode ser desfeita.",
    CONFIRM: "Confirmar",
    SCHEDULING_DATA_ALL_DELETION_IN_PROGRESS: "Excluindo os dados de agendamento...",
    SCHEDULING_DATA_HAS_BEEN_DELETED:
        "Os dados de agendamento foram excluídos de todas as notas e flashcards.",
    USE_CUSTOM_HOTKEYS: "Usar atalhos personalizados",
    USE_CUSTOM_HOTKEYS_DESC:
        "Ativa atalhos personalizados para os comandos de revisão de cartas. Os atalhos padrão deixam de funcionar depois de ativar esta opção. Os atalhos personalizados só podem ser usados com a opção 'Abrir em nova aba'.",

    // sidebar.ts
    NOTES_REVIEW_QUEUE: "Fila de Notas para Revisar",
    CLOSE: "Fechar",
    NEW: "Novo",
    YESTERDAY: "Ontem",
    TODAY: "Hoje",
    TOMORROW: "Amanhã",

    // stats-modal.tsx
    STATS_TITLE: "Estatísticas",
    MONTH: "Mês",
    QUARTER: "Trimestre",
    YEAR: "Ano",
    LIFETIME: "Tempo Total",
    FORECAST: "Previsão",
    FORECAST_DESC: "O número de cartas a serem colocadas em dia no futuro",
    SCHEDULED: "Agendado",
    DAYS: "Dias",
    NUMBER_OF_CARDS: "Número de cartas",
    REVIEWS_PER_DAY: "Média: ${avg} revisões/dia",
    INTERVALS: "Intervalos",
    INTERVALS_DESC: "Atrasos até que as revisões sejam exibidas de novo",
    COUNT: "Contagem",
    INTERVALS_SUMMARY: "Intervalo em média: ${avg}, Maior intervalo: ${longest}",
    EASES: "Facilidades",
    EASES_SUMMARY: "Facilidade em média: ${avgEase}",
    EASE: "Facilidade",
    CARD_TYPES: "Tipos de Cartas",
    CARD_TYPES_DESC: "Isso também inclui cartas enterradas, caso existam",
    CARD_TYPE_NEW: "Novo",
    CARD_TYPE_YOUNG: "Jovem",
    CARD_TYPE_MATURE: "Amadurecido",
    CARD_TYPES_SUMMARY: "Total de cartas: ${totalCardsCount}",
    SEARCH: "Buscar",
    PREVIOUS: "Anterior",
    NEXT: "Próximo",

    // settings.ts
    SETTINGS_TAB_HEADING: "Configurações",
    MAIN_SETTINGS_PAGE: "MAIN_SETTINGS",

    // NoteReviewQueue.ts
    NOTE_REVIEW_QUEUE_HINT:
        "Clique em qualquer nota para abri-la para revisão. Para avaliar uma revisão, clique nos 3 pontos ao lado da nota.",
    NOTE_REVIEW_QUEUE_EMPTY_HINT:
        "Não há notas para revisar. Para adicionar notas, inclua a etiqueta 'review' em uma delas.",

    // StatusBarManager.ts
    OPEN_DECK_FOR_REVIEW: "Abrir baralho para revisão",
    UPDATE_AVAILABLE: "Atualização disponível",

    // Statistics
    PERIOD_TITLE: "Período",
    PERIOD_DESC: "Período de tempo exibido nos gráficos",

    // Card controls reset button
    DELETE_SCHEDULING_DATA_OF_CURRENT_CARD: "Excluir os dados de agendamento da carta?",
    CONFIRM_SCHEDULING_DATA_DELETION_OF_CURRENT_CARD:
        "Tem certeza de que deseja excluir os dados de agendamento da carta atual? Esta ação não pode ser desfeita.",
    SCHEDULING_DATA_DELETION_IN_PROGRESS_OF_CURRENT_CARD:
        "Excluindo os dados de agendamento da carta...",

    // Settings > Scheduling
    START_OF_DAY: "Início do dia",
    START_OF_DAY_DESC: "O horário em que o dia começa (Formato: HH:MM:SS, Padrão: 00:00:00)",
    INVALID_START_OF_DAY_WARNING: "Formato inválido para o início do dia",

    // Settings > Scheduling > Delete
    DELETE_SCHEDULING_DATA_IN_NOTES: "Excluir Dados de Agendamento das Notas",
    DELETE_SCHEDULING_DATA_IN_NOTES_DESC: "Exclui os dados de agendamento de todas as notas.",
    DELETE_SCHEDULING_DATA_IN_CARDS: "Excluir Dados de Agendamento das Cartas",
    DELETE_SCHEDULING_DATA_IN_CARDS_DESC: "Exclui os dados de agendamento de todas as cartas.",
    CONFIRM_SCHEDULING_DATA_IN_NOTES_DELETION:
        "Tem certeza de que deseja excluir todos os dados de agendamento das suas notas? Esta ação não pode ser desfeita.",
    CONFIRM_SCHEDULING_DATA_IN_CARDS_DELETION:
        "Tem certeza de que deseja excluir todos os dados de agendamento das suas cartas? Esta ação não pode ser desfeita.",
    SCHEDULING_DATA_IN_NOTES_DELETION_IN_PROGRESS: "Excluindo os dados de agendamento...",
    SCHEDULING_DATA_IN_CARDS_DELETION_IN_PROGRESS: "Excluindo os dados de agendamento...",
    // Settings > main-page
    INFO: "Informações",
    // Card responses
    AGAIN: "Novamente",
    // Settings > info
    CHECK_ROADMAP:
        'Confira o <a href="${roadMapUrl}">roadmap</a> para conhecer os próximos recursos.',
    CHECK_DEV_NEWS:
        'Confira as <a href="${devNewsUrl}">notícias do desenvolvimento</a> para saber das novidades mais recentes.',

    OPEN_MENU: "Abrir menu",
    DELETE_NOTE_SCHEDULING_DATA_IN_NOTE: "Excluir os dados de agendamento da nota",
    CONFIRM_NOTE_SCHEDULING_DATA_IN_NOTE_DELETION:
        "Tem certeza de que deseja excluir os dados de agendamento desta nota?",
    NOTE_SCHEDULING_DATA_IN_NOTE_DELETION_IN_PROGRESS:
        "Excluindo os dados de agendamento da nota...",
    DELETE_SCHEDULING_DATA_OF_CARDS_IN_NOTE: "Excluir os dados de agendamento das cartas da nota",
    CONFIRM_SCHEDULING_DATA_OF_CARDS_IN_NOTE_DELETION:
        "Tem certeza de que deseja excluir os dados de agendamento das cartas da nota?",
    SCHEDULING_DATA_OF_CARDS_IN_NOTE_DELETION_IN_PROGRESS:
        "Excluindo os dados de agendamento das cartas da nota...",

    DELETE_TAGS_WHEN_DELETING_SCHEDULING_DATA: "Excluir etiquetas ao excluir dados de agendamento",
    DELETE_TAGS_WHEN_DELETING_SCHEDULING_DATA_DESC:
        "Exclui as etiquetas ao excluir os dados de agendamento",

    ENABLE_FILE_MENU_DELETE_BUTTON: "Ativar botão de excluir no menu do arquivo",
    ENABLE_FILE_MENU_DELETE_BUTTON_DESC:
        "Ativa, no menu do arquivo, o botão de excluir os dados de agendamento",

    DATA_PAGE_NAME: "Dados",
    GROUP_RESET_SETTINGS: "Redefinir configurações",
    GROUP_RESET_SETTINGS_DESC: "Redefine todas as configurações para os valores padrão",
    RESET_SETTINGS: "Redefinir configurações",
    CONFIRM_RESET_SETTINGS:
        "Tem certeza de que deseja redefinir todas as configurações para os valores padrão?",
    RESET_SETTINGS_CONFIRMATION: "Redefinindo todas as configurações para os valores padrão...",
    DATE_FORMAT_FOR_NOTE_REVIEW_QUEUE: "Formato de data da fila de notas para revisar",
    DATE_FORMAT_FOR_NOTE_REVIEW_QUEUE_DESC:
        'Formato de data da fila de notas para revisar (veja <a href="${docsUrl}">moment.js</a> para mais detalhes). Só é atualizado quando a fila de notas para revisar é reaberta.',
    MIGRATE_TO_FOLDER: "Migrar para pasta",
    CONFIRM_MIGRATE_TO_FOLDER: "Tem certeza de que deseja migrar para o armazenamento em pasta?",
    MIGRATING_TO_FOLDER: "Migrando para o armazenamento em pasta...",
    USE_CALLOUTS_FOR_SCHEDULING_COMMENTS:
        "Usar frases de destaque (callouts) para comentários de agendamento",
    USE_CALLOUTS_FOR_SCHEDULING_COMMENTS_DESC:
        "Usa por padrão a frase de destaque de metadados sr para os comentários de agendamento, em vez de comentários comuns. Isso oculta os comentários de agendamento em uma frase de destaque que parece uma linha vazia no editor.",
    MIGRATE_SCHEDULING_COMMENTS_TO_CALLOUT_BUTTON: "Migrar",
    MIGRATE_SCHEDULING_COMMENTS_TO_CALLOUT_DESC:
        "A migração coloca os comentários de agendamento em uma frase de destaque de metadados sr, criada para ocultar esses comentários.",
    CONFIRM_MIGRATE_SCHEDULING_COMMENTS_TO_CALLOUT:
        "A migração modificará todas as suas cartas. Faça um backup antes, caso queira reverter a migração depois ou caso um bug danifique suas cartas. Tem certeza de que deseja migrar os comentários de agendamento para frases de destaque de metadados sr?",
    MIGRATING_SCHEDULING_COMMENTS_TO_CALLOUT:
        "Migrando os comentários de agendamento para frases de destaque de metadados sr...",
    MIGRATE_SCHEDULING_COMMENTS_TO_CALLOUT:
        "Migrar comentários de agendamento para frase de destaque de metadados sr",
    DEFAULT_LOCALE_NAME: "- Padrão do Obsidian -",
    LANGUAGE_SETTINGS: "Configurações de Idioma",
    LANGUAGE_SETTINGS_DESC:
        "Selecione o idioma da interface do plugin. A mudança só terá efeito completo depois de reiniciar o Obsidian.",
    DEBUG_LOG: "Log de Depuração",
    COPY: "Copiar",
    NO_DECKS_TO_REVIEW:
        "Não há baralhos com cartas para revisar. Verifique se você criou flashcards: adicione a etiqueta 'flashcards' a uma nota e depois inclua cartas nela (veja os detalhes na página do plugin). Se você já fez tudo isso e ainda não vê nenhum baralho aqui, provavelmente a causa é um bug do plugin. Há um bug conhecido que ocorre quando as cartas são revisadas muito rapidamente: o sistema falha e os baralhos não são exibidos. Tente abrir a lista de baralhos novamente após alguns segundos.",
};

export default ptBR;
