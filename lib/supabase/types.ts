
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "public": {
          Tables: {
            "autor_confiavel": {
                  Row: {
                    "fonte_id": number,"id_externo": string,"nome": string | null,"peso": number
                  }
                  ComputedFields: never
                  Insert: {
                    "fonte_id": number,"id_externo": string,"nome"?: string | null,"peso"?: number
                  }
                  Update: {
                    "fonte_id"?: number,"id_externo"?: string,"nome"?: string | null,"peso"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "autor_confiavel_fonte_id_fkey"
      columns: ["fonte_id"]
isOneToOne: false
      referencedRelation: "fonte"
      referencedColumns: ["id"]
    }
                  ]
                },"aviso": {
                  Row: {
                    "criado_em": string,"href": string,"id": number,"lido": boolean,"titulo": string,"usuario_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "criado_em"?: string,"href": string,"id"?: never,"lido"?: boolean,"titulo": string,"usuario_id": string
                  }
                  Update: {
                    "criado_em"?: string,"href"?: string,"id"?: never,"lido"?: boolean,"titulo"?: string,"usuario_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"campeonato": {
                  Row: {
                    "categoria": string,"encerrado": boolean,"fim": string,"id": string,"inicio": string,"minutos": number,"premiados": number,"premio_item": string | null,"premio_moedas": number,"premio_xp": number,"questoes": (string)[],"titulo": string,"total_questoes": number | null,"trilha_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "categoria": string,"encerrado"?: boolean,"fim": string,"id"?: string,"inicio"?: string,"minutos"?: number,"premiados"?: number,"premio_item"?: string | null,"premio_moedas"?: number,"premio_xp"?: number,"questoes": (string)[],"titulo": string,"total_questoes"?: never,"trilha_id": string
                  }
                  Update: {
                    "categoria"?: string,"encerrado"?: boolean,"fim"?: string,"id"?: string,"inicio"?: string,"minutos"?: number,"premiados"?: number,"premio_item"?: string | null,"premio_moedas"?: number,"premio_xp"?: number,"questoes"?: (string)[],"titulo"?: string,"total_questoes"?: never,"trilha_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "campeonato_trilha_id_fkey"
      columns: ["trilha_id"]
isOneToOne: false
      referencedRelation: "trilha"
      referencedColumns: ["id"]
    }
                  ]
                },"campeonato_inscricao": {
                  Row: {
                    "campeonato_id": string,"inscrito_em": string,"pontos": number,"posicao": number | null,"segundos": number | null,"usuario_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "campeonato_id": string,"inscrito_em"?: string,"pontos"?: number,"posicao"?: number | null,"segundos"?: number | null,"usuario_id": string
                  }
                  Update: {
                    "campeonato_id"?: string,"inscrito_em"?: string,"pontos"?: number,"posicao"?: number | null,"segundos"?: number | null,"usuario_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "campeonato_inscricao_campeonato_id_fkey"
      columns: ["campeonato_id"]
isOneToOne: false
      referencedRelation: "campeonato"
      referencedColumns: ["id"]
    }
                  ]
                },"cartao": {
                  Row: {
                    "criado_em": string,"frente": string,"id": string,"intervalo": number,"proxima": string,"topico_id": string | null,"usuario_id": string,"verso": string
                  }
                  ComputedFields: never
                  Insert: {
                    "criado_em"?: string,"frente": string,"id"?: string,"intervalo"?: number,"proxima"?: string,"topico_id"?: string | null,"usuario_id"?: string,"verso": string
                  }
                  Update: {
                    "criado_em"?: string,"frente"?: string,"id"?: string,"intervalo"?: number,"proxima"?: string,"topico_id"?: string | null,"usuario_id"?: string,"verso"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "cartao_topico_id_fkey"
      columns: ["topico_id"]
isOneToOne: false
      referencedRelation: "topico"
      referencedColumns: ["id"]
    }
                  ]
                },"ciclo": {
                  Row: {
                    "concluido_em": string | null,"conferencia": NonNullable<Json>,"confianca": number | null,"etapa": number,"etapa_em": string,"ja_sei": string | null,"resumo": string | null,"topico_id": string,"usuario_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "concluido_em"?: string | null,"conferencia"?: NonNullable<Json>,"confianca"?: number | null,"etapa"?: number,"etapa_em"?: string,"ja_sei"?: string | null,"resumo"?: string | null,"topico_id": string,"usuario_id": string
                  }
                  Update: {
                    "concluido_em"?: string | null,"conferencia"?: NonNullable<Json>,"confianca"?: number | null,"etapa"?: number,"etapa_em"?: string,"ja_sei"?: string | null,"resumo"?: string | null,"topico_id"?: string,"usuario_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "ciclo_topico_id_fkey"
      columns: ["topico_id"]
isOneToOne: false
      referencedRelation: "topico"
      referencedColumns: ["id"]
    }
                  ]
                },"conquista": {
                  Row: {
                    "criado_em": string,"slug": string,"usuario_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "criado_em"?: string,"slug": string,"usuario_id": string
                  }
                  Update: {
                    "criado_em"?: string,"slug"?: string,"usuario_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"consulta_cache": {
                  Row: {
                    "buscado_em": string,"chave": string,"consulta": string,"conteudo_ids": (string)[],"expira_em": string,"fonte_id": number,"id": number,"parametros": NonNullable<Json>
                  }
                  ComputedFields: never
                  Insert: {
                    "buscado_em"?: string,"chave": string,"consulta": string,"conteudo_ids"?: (string)[],"expira_em": string,"fonte_id": number,"id"?: never,"parametros"?: NonNullable<Json>
                  }
                  Update: {
                    "buscado_em"?: string,"chave"?: string,"consulta"?: string,"conteudo_ids"?: (string)[],"expira_em"?: string,"fonte_id"?: number,"id"?: never,"parametros"?: NonNullable<Json>
                  }
                  Relationships: [
                    {
      foreignKeyName: "consulta_cache_fonte_id_fkey"
      columns: ["fonte_id"]
isOneToOne: false
      referencedRelation: "fonte"
      referencedColumns: ["id"]
    }
                  ]
                },"conteudo": {
                  Row: {
                    "autor_id": string | null,"autor_nome": string | null,"busca": unknown,"criado_em": string,"descricao": string | null,"duracao_seg": number | null,"falhas": number,"fonte_id": number,"gratuito": boolean,"id": string,"id_externo": string | null,"idioma": string | null,"metricas": NonNullable<Json>,"metricas_em": string | null,"oculto": boolean,"privado": boolean,"publicado_em": string | null,"resumo": string | null,"status": Database["public"]['Enums']["status_link"],"tipo": Database["public"]['Enums']["tipo_conteudo"],"titulo": string,"url": string,"url_canonica": string,"verificado_em": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "autor_id"?: string | null,"autor_nome"?: string | null,"busca"?: never,"criado_em"?: string,"descricao"?: string | null,"duracao_seg"?: number | null,"falhas"?: number,"fonte_id": number,"gratuito"?: boolean,"id"?: string,"id_externo"?: string | null,"idioma"?: string | null,"metricas"?: NonNullable<Json>,"metricas_em"?: string | null,"oculto"?: boolean,"privado"?: boolean,"publicado_em"?: string | null,"resumo"?: string | null,"status"?: Database["public"]['Enums']["status_link"],"tipo": Database["public"]['Enums']["tipo_conteudo"],"titulo": string,"url": string,"url_canonica": string,"verificado_em"?: string | null
                  }
                  Update: {
                    "autor_id"?: string | null,"autor_nome"?: string | null,"busca"?: never,"criado_em"?: string,"descricao"?: string | null,"duracao_seg"?: number | null,"falhas"?: number,"fonte_id"?: number,"gratuito"?: boolean,"id"?: string,"id_externo"?: string | null,"idioma"?: string | null,"metricas"?: NonNullable<Json>,"metricas_em"?: string | null,"oculto"?: boolean,"privado"?: boolean,"publicado_em"?: string | null,"resumo"?: string | null,"status"?: Database["public"]['Enums']["status_link"],"tipo"?: Database["public"]['Enums']["tipo_conteudo"],"titulo"?: string,"url"?: string,"url_canonica"?: string,"verificado_em"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "conteudo_fonte_id_fkey"
      columns: ["fonte_id"]
isOneToOne: false
      referencedRelation: "fonte"
      referencedColumns: ["id"]
    }
                  ]
                },"conteudo_topico": {
                  Row: {
                    "aprovado": boolean,"conteudo_id": string,"ordem": number | null,"origem": string,"papel": string,"pontuacao": number | null,"topico_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "aprovado"?: boolean,"conteudo_id": string,"ordem"?: number | null,"origem"?: string,"papel"?: string,"pontuacao"?: number | null,"topico_id": string
                  }
                  Update: {
                    "aprovado"?: boolean,"conteudo_id"?: string,"ordem"?: number | null,"origem"?: string,"papel"?: string,"pontuacao"?: number | null,"topico_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "conteudo_topico_conteudo_id_fkey"
      columns: ["conteudo_id"]
isOneToOne: false
      referencedRelation: "conteudo"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "conteudo_topico_topico_id_fkey"
      columns: ["topico_id"]
isOneToOne: false
      referencedRelation: "topico"
      referencedColumns: ["id"]
    }
                  ]
                },"cota_uso": {
                  Row: {
                    "balde": string,"dia": string,"fonte_id": number,"limite": number,"usado": number
                  }
                  ComputedFields: never
                  Insert: {
                    "balde": string,"dia": string,"fonte_id": number,"limite": number,"usado"?: number
                  }
                  Update: {
                    "balde"?: string,"dia"?: string,"fonte_id"?: number,"limite"?: number,"usado"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "cota_uso_fonte_id_fkey"
      columns: ["fonte_id"]
isOneToOne: false
      referencedRelation: "fonte"
      referencedColumns: ["id"]
    }
                  ]
                },"dia_estudo": {
                  Row: {
                    "acertos": number,"dia": string,"meta_batida": boolean,"minutos": number,"questoes": number,"revisoes": number,"usuario_id": string,"xp": number
                  }
                  ComputedFields: never
                  Insert: {
                    "acertos"?: number,"dia": string,"meta_batida"?: boolean,"minutos"?: number,"questoes"?: number,"revisoes"?: number,"usuario_id": string,"xp"?: number
                  }
                  Update: {
                    "acertos"?: number,"dia"?: string,"meta_batida"?: boolean,"minutos"?: number,"questoes"?: number,"revisoes"?: number,"usuario_id"?: string,"xp"?: number
                  }
                  Relationships: [
                    
                  ]
                },"fila_busca": {
                  Row: {
                    "agendado_para": string,"erro": string | null,"fonte_id": number,"id": number,"prioridade": number,"status": string,"tentativas": number,"topico_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "agendado_para"?: string,"erro"?: string | null,"fonte_id": number,"id"?: never,"prioridade"?: number,"status"?: string,"tentativas"?: number,"topico_id": string
                  }
                  Update: {
                    "agendado_para"?: string,"erro"?: string | null,"fonte_id"?: number,"id"?: never,"prioridade"?: number,"status"?: string,"tentativas"?: number,"topico_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "fila_busca_fonte_id_fkey"
      columns: ["fonte_id"]
isOneToOne: false
      referencedRelation: "fonte"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "fila_busca_topico_id_fkey"
      columns: ["topico_id"]
isOneToOne: false
      referencedRelation: "topico"
      referencedColumns: ["id"]
    }
                  ]
                },"fonte": {
                  Row: {
                    "id": number,"nome": string,"peso": number,"slug": string
                  }
                  ComputedFields: never
                  Insert: {
                    "id": number,"nome": string,"peso"?: number,"slug": string
                  }
                  Update: {
                    "id"?: number,"nome"?: string,"peso"?: number,"slug"?: string
                  }
                  Relationships: [
                    
                  ]
                },"geracao": {
                  Row: {
                    "atualizado_em": string,"criado_em": string,"erro": string | null,"etapa": number,"feito": number,"id": string,"pedido": NonNullable<Json>,"status": string,"tipo": string,"total": number,"trilha_id": string | null,"usuario_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "atualizado_em"?: string,"criado_em"?: string,"erro"?: string | null,"etapa"?: number,"feito"?: number,"id"?: string,"pedido"?: NonNullable<Json>,"status"?: string,"tipo": string,"total"?: number,"trilha_id"?: string | null,"usuario_id": string
                  }
                  Update: {
                    "atualizado_em"?: string,"criado_em"?: string,"erro"?: string | null,"etapa"?: number,"feito"?: number,"id"?: string,"pedido"?: NonNullable<Json>,"status"?: string,"tipo"?: string,"total"?: number,"trilha_id"?: string | null,"usuario_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "geracao_trilha_id_fkey"
      columns: ["trilha_id"]
isOneToOne: false
      referencedRelation: "trilha"
      referencedColumns: ["id"]
    }
                  ]
                },"interacao": {
                  Row: {
                    "conteudo_id": string,"criado_em": string,"id": number,"tipo": string,"topico_id": string | null,"usuario_id": string,"valor": number | null
                  }
                  ComputedFields: never
                  Insert: {
                    "conteudo_id": string,"criado_em"?: string,"id"?: never,"tipo": string,"topico_id"?: string | null,"usuario_id"?: string,"valor"?: number | null
                  }
                  Update: {
                    "conteudo_id"?: string,"criado_em"?: string,"id"?: never,"tipo"?: string,"topico_id"?: string | null,"usuario_id"?: string,"valor"?: number | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "interacao_conteudo_id_fkey"
      columns: ["conteudo_id"]
isOneToOne: false
      referencedRelation: "conteudo"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "interacao_topico_id_fkey"
      columns: ["topico_id"]
isOneToOne: false
      referencedRelation: "topico"
      referencedColumns: ["id"]
    }
                  ]
                },"inventario": {
                  Row: {
                    "criado_em": string,"item": string,"usuario_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "criado_em"?: string,"item": string,"usuario_id": string
                  }
                  Update: {
                    "criado_em"?: string,"item"?: string,"usuario_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "inventario_item_fkey"
      columns: ["item"]
isOneToOne: false
      referencedRelation: "loja_item"
      referencedColumns: ["slug"]
    }
                  ]
                },"lembrete": {
                  Row: {
                    "id": string,"quando": string,"titulo": string,"trilha_id": string | null,"usuario_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "id"?: string,"quando": string,"titulo": string,"trilha_id"?: string | null,"usuario_id"?: string
                  }
                  Update: {
                    "id"?: string,"quando"?: string,"titulo"?: string,"trilha_id"?: string | null,"usuario_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "lembrete_trilha_id_fkey"
      columns: ["trilha_id"]
isOneToOne: false
      referencedRelation: "trilha"
      referencedColumns: ["id"]
    }
                  ]
                },"loja_item": {
                  Row: {
                    "ativo": boolean,"nome": string,"ordem": number,"preco": number,"preco_cheio": number | null,"slug": string,"temporada": string | null,"tipo": string,"valor": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "ativo"?: boolean,"nome": string,"ordem"?: number,"preco": number,"preco_cheio"?: number | null,"slug": string,"temporada"?: string | null,"tipo": string,"valor"?: string | null
                  }
                  Update: {
                    "ativo"?: boolean,"nome"?: string,"ordem"?: number,"preco"?: number,"preco_cheio"?: number | null,"slug"?: string,"temporada"?: string | null,"tipo"?: string,"valor"?: string | null
                  }
                  Relationships: [
                    
                  ]
                },"modulo": {
                  Row: {
                    "area": string | null,"id": string,"ordem": number,"porque": string | null,"titulo": string,"trilha_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "area"?: string | null,"id"?: string,"ordem": number,"porque"?: string | null,"titulo": string,"trilha_id": string
                  }
                  Update: {
                    "area"?: string | null,"id"?: string,"ordem"?: number,"porque"?: string | null,"titulo"?: string,"trilha_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "modulo_trilha_id_fkey"
      columns: ["trilha_id"]
isOneToOne: false
      referencedRelation: "trilha"
      referencedColumns: ["id"]
    }
                  ]
                },"nota": {
                  Row: {
                    "atualizado_em": string,"cor": string,"fixada": boolean,"id": string,"texto": string,"titulo": string,"trilha_id": string | null,"usuario_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "atualizado_em"?: string,"cor"?: string,"fixada"?: boolean,"id"?: string,"texto"?: string,"titulo"?: string,"trilha_id"?: string | null,"usuario_id"?: string
                  }
                  Update: {
                    "atualizado_em"?: string,"cor"?: string,"fixada"?: boolean,"id"?: string,"texto"?: string,"titulo"?: string,"trilha_id"?: string | null,"usuario_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "nota_trilha_id_fkey"
      columns: ["trilha_id"]
isOneToOne: false
      referencedRelation: "trilha"
      referencedColumns: ["id"]
    }
                  ]
                },"perfil": {
                  Row: {
                    "arena": number,"avisos_campeonato": boolean,"criado_em": string,"descanso_ate": string | null,"descanso_de": string | null,"folga_em": string | null,"icone": string,"lembrete": boolean,"maior_ofensiva": number,"meta_xp": number,"moedas": number,"moldura": string,"nascimento": string | null,"nome": string,"objetivo": string | null,"ofensiva": number,"prova": string | null,"tickets": number,"ultimo_estudo": string | null,"usuario_id": string,"xp": number,"ofensiva_vale": boolean | null
                  }
                  ComputedFields: "ofensiva_vale"
                  Insert: {
                    "arena"?: number,"avisos_campeonato"?: boolean,"criado_em"?: string,"descanso_ate"?: string | null,"descanso_de"?: string | null,"folga_em"?: string | null,"icone"?: string,"lembrete"?: boolean,"maior_ofensiva"?: number,"meta_xp"?: number,"moedas"?: number,"moldura"?: string,"nascimento"?: string | null,"nome": string,"objetivo"?: string | null,"ofensiva"?: number,"prova"?: string | null,"tickets"?: number,"ultimo_estudo"?: string | null,"usuario_id": string,"xp"?: number
                  }
                  Update: {
                    "arena"?: number,"avisos_campeonato"?: boolean,"criado_em"?: string,"descanso_ate"?: string | null,"descanso_de"?: string | null,"folga_em"?: string | null,"icone"?: string,"lembrete"?: boolean,"maior_ofensiva"?: number,"meta_xp"?: number,"moedas"?: number,"moldura"?: string,"nascimento"?: string | null,"nome"?: string,"objetivo"?: string | null,"ofensiva"?: number,"prova"?: string | null,"tickets"?: number,"ultimo_estudo"?: string | null,"usuario_id"?: string,"xp"?: number
                  }
                  Relationships: [
                    
                  ]
                },"pergunta_guia": {
                  Row: {
                    "id": string,"ordem": number,"texto": string,"topico_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "id"?: string,"ordem"?: number,"texto": string,"topico_id": string
                  }
                  Update: {
                    "id"?: string,"ordem"?: number,"texto"?: string,"topico_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "pergunta_guia_topico_id_fkey"
      columns: ["topico_id"]
isOneToOne: false
      referencedRelation: "topico"
      referencedColumns: ["id"]
    }
                  ]
                },"progresso_topico": {
                  Row: {
                    "atualizado_em": string,"status": string,"topico_id": string,"usuario_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "atualizado_em"?: string,"status"?: string,"topico_id": string,"usuario_id"?: string
                  }
                  Update: {
                    "atualizado_em"?: string,"status"?: string,"topico_id"?: string,"usuario_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "progresso_topico_topico_id_fkey"
      columns: ["topico_id"]
isOneToOne: false
      referencedRelation: "topico"
      referencedColumns: ["id"]
    }
                  ]
                },"questao": {
                  Row: {
                    "alternativas": NonNullable<Json>,"conteudo_id": string | null,"criado_em": string,"enunciado": string,"explicacao": string | null,"gabarito": string,"id": string,"modelo": string | null,"origem": string,"passos": (string)[],"revisada": boolean,"topico_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "alternativas": NonNullable<Json>,"conteudo_id"?: string | null,"criado_em"?: string,"enunciado": string,"explicacao"?: string | null,"gabarito": string,"id"?: string,"modelo"?: string | null,"origem": string,"passos"?: (string)[],"revisada"?: boolean,"topico_id": string
                  }
                  Update: {
                    "alternativas"?: NonNullable<Json>,"conteudo_id"?: string | null,"criado_em"?: string,"enunciado"?: string,"explicacao"?: string | null,"gabarito"?: string,"id"?: string,"modelo"?: string | null,"origem"?: string,"passos"?: (string)[],"revisada"?: boolean,"topico_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "questao_conteudo_id_fkey"
      columns: ["conteudo_id"]
isOneToOne: false
      referencedRelation: "conteudo"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "questao_topico_id_fkey"
      columns: ["topico_id"]
isOneToOne: false
      referencedRelation: "topico"
      referencedColumns: ["id"]
    }
                  ]
                },"recompensa": {
                  Row: {
                    "chave": string,"criado_em": string,"id": number,"moedas": number,"tickets": number,"topico_id": string | null,"usuario_id": string,"xp": number
                  }
                  ComputedFields: never
                  Insert: {
                    "chave": string,"criado_em"?: string,"id"?: never,"moedas"?: number,"tickets"?: number,"topico_id"?: string | null,"usuario_id": string,"xp"?: number
                  }
                  Update: {
                    "chave"?: string,"criado_em"?: string,"id"?: never,"moedas"?: number,"tickets"?: number,"topico_id"?: string | null,"usuario_id"?: string,"xp"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "recompensa_topico_id_fkey"
      columns: ["topico_id"]
isOneToOne: false
      referencedRelation: "topico"
      referencedColumns: ["id"]
    }
                  ]
                },"resposta": {
                  Row: {
                    "correta": boolean,"criado_em": string,"letra": string,"questao_id": string,"simulado_id": string,"usuario_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "correta": boolean,"criado_em"?: string,"letra": string,"questao_id": string,"simulado_id": string,"usuario_id": string
                  }
                  Update: {
                    "correta"?: boolean,"criado_em"?: string,"letra"?: string,"questao_id"?: string,"simulado_id"?: string,"usuario_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "resposta_questao_id_fkey"
      columns: ["questao_id"]
isOneToOne: false
      referencedRelation: "questao"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "resposta_simulado_id_fkey"
      columns: ["simulado_id"]
isOneToOne: false
      referencedRelation: "simulado"
      referencedColumns: ["id"]
    }
                  ]
                },"resumo_topico": {
                  Row: {
                    "criado_em": string,"modelo": string | null,"texto": string,"topico_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "criado_em"?: string,"modelo"?: string | null,"texto": string,"topico_id": string
                  }
                  Update: {
                    "criado_em"?: string,"modelo"?: string | null,"texto"?: string,"topico_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "resumo_topico_topico_id_fkey"
      columns: ["topico_id"]
isOneToOne: true
      referencedRelation: "topico"
      referencedColumns: ["id"]
    }
                  ]
                },"revisao_feita": {
                  Row: {
                    "cartao_id": string | null,"criado_em": string,"id": number,"no_prazo": boolean,"nota": string,"texto": string | null,"topico_id": string | null,"usuario_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "cartao_id"?: string | null,"criado_em"?: string,"id"?: never,"no_prazo": boolean,"nota": string,"texto"?: string | null,"topico_id"?: string | null,"usuario_id": string
                  }
                  Update: {
                    "cartao_id"?: string | null,"criado_em"?: string,"id"?: never,"no_prazo"?: boolean,"nota"?: string,"texto"?: string | null,"topico_id"?: string | null,"usuario_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "revisao_feita_cartao_id_fkey"
      columns: ["cartao_id"]
isOneToOne: false
      referencedRelation: "cartao"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "revisao_feita_topico_id_fkey"
      columns: ["topico_id"]
isOneToOne: false
      referencedRelation: "topico"
      referencedColumns: ["id"]
    }
                  ]
                },"revisao_topico": {
                  Row: {
                    "atualizado_em": string,"degrau": number,"dominio": string,"esquecimentos": number,"proxima": string,"seguidas": number,"topico_id": string,"usuario_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "atualizado_em"?: string,"degrau"?: number,"dominio"?: string,"esquecimentos"?: number,"proxima": string,"seguidas"?: number,"topico_id": string,"usuario_id": string
                  }
                  Update: {
                    "atualizado_em"?: string,"degrau"?: number,"dominio"?: string,"esquecimentos"?: number,"proxima"?: string,"seguidas"?: number,"topico_id"?: string,"usuario_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "revisao_topico_topico_id_fkey"
      columns: ["topico_id"]
isOneToOne: false
      referencedRelation: "topico"
      referencedColumns: ["id"]
    }
                  ]
                },"semana_fechada": {
                  Row: {
                    "fechada_em": string,"semana": string
                  }
                  ComputedFields: never
                  Insert: {
                    "fechada_em"?: string,"semana": string
                  }
                  Update: {
                    "fechada_em"?: string,"semana"?: string
                  }
                  Relationships: [
                    
                  ]
                },"simulado": {
                  Row: {
                    "acertos": number | null,"campeonato_id": string | null,"finalizado_em": string | null,"gabarito_no_fim": boolean,"id": string,"iniciado_em": string,"prazo_em": string | null,"questoes": (string)[],"tipo": string,"titulo": string,"topico_id": string | null,"usuario_id": string,"xp": number | null
                  }
                  ComputedFields: never
                  Insert: {
                    "acertos"?: number | null,"campeonato_id"?: string | null,"finalizado_em"?: string | null,"gabarito_no_fim"?: boolean,"id"?: string,"iniciado_em"?: string,"prazo_em"?: string | null,"questoes": (string)[],"tipo"?: string,"titulo": string,"topico_id"?: string | null,"usuario_id": string,"xp"?: number | null
                  }
                  Update: {
                    "acertos"?: number | null,"campeonato_id"?: string | null,"finalizado_em"?: string | null,"gabarito_no_fim"?: boolean,"id"?: string,"iniciado_em"?: string,"prazo_em"?: string | null,"questoes"?: (string)[],"tipo"?: string,"titulo"?: string,"topico_id"?: string | null,"usuario_id"?: string,"xp"?: number | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "simulado_campeonato_id_fkey"
      columns: ["campeonato_id"]
isOneToOne: false
      referencedRelation: "campeonato"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "simulado_topico_id_fkey"
      columns: ["topico_id"]
isOneToOne: false
      referencedRelation: "topico"
      referencedColumns: ["id"]
    }
                  ]
                },"sinonimo": {
                  Row: {
                    "equivalente": string,"termo": string
                  }
                  ComputedFields: never
                  Insert: {
                    "equivalente": string,"termo": string
                  }
                  Update: {
                    "equivalente"?: string,"termo"?: string
                  }
                  Relationships: [
                    
                  ]
                },"topico": {
                  Row: {
                    "descricao": string | null,"dicas": (string)[],"id": string,"minutos_estimados": number | null,"modulo_id": string,"ordem": number,"titulo": string
                  }
                  ComputedFields: never
                  Insert: {
                    "descricao"?: string | null,"dicas"?: (string)[],"id"?: string,"minutos_estimados"?: number | null,"modulo_id": string,"ordem": number,"titulo": string
                  }
                  Update: {
                    "descricao"?: string | null,"dicas"?: (string)[],"id"?: string,"minutos_estimados"?: number | null,"modulo_id"?: string,"ordem"?: number,"titulo"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "topico_modulo_id_fkey"
      columns: ["modulo_id"]
isOneToOne: false
      referencedRelation: "modulo"
      referencedColumns: ["id"]
    }
                  ]
                },"topico_prerequisito": {
                  Row: {
                    "requisito_id": string,"topico_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "requisito_id": string,"topico_id": string
                  }
                  Update: {
                    "requisito_id"?: string,"topico_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "topico_prerequisito_requisito_id_fkey"
      columns: ["requisito_id"]
isOneToOne: false
      referencedRelation: "topico"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "topico_prerequisito_topico_id_fkey"
      columns: ["topico_id"]
isOneToOne: false
      referencedRelation: "topico"
      referencedColumns: ["id"]
    }
                  ]
                },"topico_termo": {
                  Row: {
                    "idioma": string,"termo": string,"tipo": string,"topico_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "idioma"?: string,"termo": string,"tipo"?: string,"topico_id": string
                  }
                  Update: {
                    "idioma"?: string,"termo"?: string,"tipo"?: string,"topico_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "topico_termo_topico_id_fkey"
      columns: ["topico_id"]
isOneToOne: false
      referencedRelation: "topico"
      referencedColumns: ["id"]
    }
                  ]
                },"trilha": {
                  Row: {
                    "area": string | null,"codigo_convite": string | null,"criada_por": string | null,"criado_em": string,"horas_estimadas": number | null,"id": string,"nivel": Database["public"]['Enums']["nivel"] | null,"objetivo": string | null,"origem": string,"publica": boolean,"publico": string | null,"raciocinio": string | null,"semanas": number | null,"situacao": string,"slug": string,"titulo": string
                  }
                  ComputedFields: never
                  Insert: {
                    "area"?: string | null,"codigo_convite"?: string | null,"criada_por"?: string | null,"criado_em"?: string,"horas_estimadas"?: number | null,"id"?: string,"nivel"?: Database["public"]['Enums']["nivel"] | null,"objetivo"?: string | null,"origem"?: string,"publica"?: boolean,"publico"?: string | null,"raciocinio"?: string | null,"semanas"?: number | null,"situacao"?: string,"slug": string,"titulo": string
                  }
                  Update: {
                    "area"?: string | null,"codigo_convite"?: string | null,"criada_por"?: string | null,"criado_em"?: string,"horas_estimadas"?: number | null,"id"?: string,"nivel"?: Database["public"]['Enums']["nivel"] | null,"objetivo"?: string | null,"origem"?: string,"publica"?: boolean,"publico"?: string | null,"raciocinio"?: string | null,"semanas"?: number | null,"situacao"?: string,"slug"?: string,"titulo"?: string
                  }
                  Relationships: [
                    
                  ]
                },"trilha_aluno": {
                  Row: {
                    "data_prova": string | null,"inscrito_em": string,"minutos_dia": number,"trilha_id": string,"ultimo_acesso": string,"usuario_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "data_prova"?: string | null,"inscrito_em"?: string,"minutos_dia"?: number,"trilha_id": string,"ultimo_acesso"?: string,"usuario_id": string
                  }
                  Update: {
                    "data_prova"?: string | null,"inscrito_em"?: string,"minutos_dia"?: number,"trilha_id"?: string,"ultimo_acesso"?: string,"usuario_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "trilha_aluno_trilha_id_fkey"
      columns: ["trilha_id"]
isOneToOne: false
      referencedRelation: "trilha"
      referencedColumns: ["id"]
    }
                  ]
                },"tutor_mensagem": {
                  Row: {
                    "criado_em": string,"id": number,"papel": string,"texto": string,"topico_id": string | null,"usuario_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "criado_em"?: string,"id"?: never,"papel": string,"texto": string,"topico_id"?: string | null,"usuario_id": string
                  }
                  Update: {
                    "criado_em"?: string,"id"?: never,"papel"?: string,"texto"?: string,"topico_id"?: string | null,"usuario_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "tutor_mensagem_topico_id_fkey"
      columns: ["topico_id"]
isOneToOne: false
      referencedRelation: "topico"
      referencedColumns: ["id"]
    }
                  ]
                },"uso_ia": {
                  Row: {
                    "periodo": string,"recurso": string,"usado": number,"usuario_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "periodo": string,"recurso": string,"usado"?: number,"usuario_id": string
                  }
                  Update: {
                    "periodo"?: string,"recurso"?: string,"usado"?: number,"usuario_id"?: string
                  }
                  Relationships: [
                    
                  ]
                }
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "areas_de_questoes":
{ Args: { "p_usuario": string }; Returns: {
              "area": string,"total": number
            }[]
                           },
"buscar_conteudo":
{ Args: { "p_idioma"?: string,"p_limite"?: number,"p_tipo"?: Database["public"]['Enums']["tipo_conteudo"],"q": string }; Returns: {
              "id": string,"relevancia": number,"tipo": Database["public"]['Enums']["tipo_conteudo"],"titulo": string,"url": string
            }[]
                           },
"comprar_item":
{ Args: { "p_item": string,"p_usuario": string }; Returns: string
                           },
"consulta_do_topico":
{ Args: { "p_topico": string }; Returns: unknown
                           },
"consumir_cota":
{ Args: { "p_balde": string,"p_fonte": number,"p_fuso"?: string,"p_limite": number,"p_qtd": number }; Returns: boolean
                           },
"consumir_ia":
{ Args: { "p_limite": number,"p_mensal"?: boolean,"p_recurso": string,"p_usuario": string }; Returns: boolean
                           },
"encerrar_campeonatos":
{ Args: Record<PropertyKey, never>; Returns: number
                           },
"fechar_semana":
{ Args: Record<PropertyKey, never>; Returns: number
                           },
"finalizar_simulado":
{ Args: { "p_simulado": string,"p_usuario": string }; Returns: Json
                           },
"garantir_perfil":
{ Args: { "p_nascimento"?: string,"p_nome": string,"p_usuario": string }; Returns: undefined
                           },
"gravar_pontuacoes":
{ Args: { "p_itens": Json }; Returns: number
                           },
"gravar_revisao_cartao":
{ Args: { "p_cartao": string,"p_dias": number,"p_nota": string,"p_usuario": string }; Returns: boolean
                           },
"gravar_revisao_topico":
{ Args: { "p_degrau": number,"p_dias": number,"p_dominio": string,"p_nota": string,"p_seguidas": number,"p_texto": string,"p_topico": string,"p_usuario": string }; Returns: boolean
                           },
"hoje":
{ Args: Record<PropertyKey, never>; Returns: string
                           },
"inscrever_campeonato":
{ Args: { "p_campeonato": string,"p_usuario": string }; Returns: string
                           },
"limpar_operacao":
{ Args: { "p_dias_fila"?: number }; Returns: Json
                           },
"mover_topico":
{ Args: { "p_passo": number,"p_topico": string,"p_usuario": string }; Returns: undefined
                           },
"mudar_descanso":
{ Args: { "p_ligar": boolean,"p_usuario": string }; Returns: string
                           },
"normalizar_pt":
{ Args: { "t": string }; Returns: string
                           },
"ofensiva_vale":
{ Args: { "p": Omit<Database["public"]['Tables']["perfil"]['Row'], Database["public"]['Tables']["perfil"]['ComputedFields']> }; Returns: boolean
                           },
"participantes_campeonato":
{ Args: Record<PropertyKey, never>; Returns: {
              "campeonato_id": string,"total": number
            }[]
                           },
"placar_campeonato":
{ Args: { "p_campeonato": string,"p_usuario": string }; Returns: {
              "icone": string,"moldura": string,"nome": string,"pontos": number,"posicao": number,"voce": boolean
            }[]
                           },
"questoes_livres":
{ Args: { "p_usuario": string }; Returns: {
              "area": string,"id": string
            }[]
                           },
"ranking_semana":
{ Args: { "p_usuario": string }; Returns: {
              "icone": string,"moldura": string,"nome": string,"posicao": number,"voce": boolean,"xp": number
            }[]
                           },
"recompensar":
{ Args: { "p_chave": string,"p_moedas"?: number,"p_topico"?: string,"p_usuario": string,"p_xp": number }; Returns: Json
                           },
"registrar_estudo":
{ Args: { "p_acertos"?: number,"p_minutos"?: number,"p_questoes"?: number,"p_revisoes"?: number,"p_usuario": string }; Returns: undefined
                           },
"reservar_fila":
{ Args: { "p_qtd"?: number }; Returns: {
              "agendado_para": string,
"erro": string | null,
"fonte_id": number,
"id": number,
"prioridade": number,
"status": string,
"tentativas": number,
"topico_id": string
            }[]
                          SetofOptions: {
        from: "*"
        to: "fila_busca"
        isOneToOne: false
        isSetofReturn: true
      } },
"responder_questao":
{ Args: { "p_letra": string,"p_questao": string,"p_simulado": string,"p_usuario": string }; Returns: Json
                           },
"salvar_plano":
{ Args: { "p_origem": string,"p_plano": Json,"p_trilha": string,"p_usuario": string }; Returns: Json
                           },
"sinais_ranking":
{ Args: { "p_topico"?: string }; Returns: {
              "aprovado": boolean,"autor_peso": number,"conteudo_id": string,"duracao_seg": number,"fonte": string,"fonte_peso": number,"idioma": string,"metricas": Json,"n_interacoes": number,"n_nao_ajudou": number,"n_notas": number,"nivel": Database["public"]['Enums']["nivel"],"papel": string,"relevancia": number,"soma_notas": number,"status": Database["public"]['Enums']["status_link"],"topico_id": string
            }[]
                           },
"sortear_questoes":
{ Args: { "p_areas": (string)[],"p_qtd": number,"p_usuario": string }; Returns: string[]
                           },
"teto_xp_dia":
{ Args: Record<PropertyKey, never>; Returns: number
                           }
          }
          Enums: {
            "nivel": "iniciante"|"intermediario"|"avancado","status_link": "ok"|"suspeito"|"quebrado","tipo_conteudo": "video"|"artigo"|"exercicio"|"curso"|"livro"|"paper"|"prova"
          }
          CompositeTypes: {
            [_ in never]: never
          }
        }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
      Row: infer R
    }
    ? R
    : never
  : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Insert: infer I
    }
    ? I
    : never
  : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Update: infer U
    }
    ? U
    : never
  : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
  ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
  : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "public": {
          Enums: {
            "nivel": ["iniciante", "intermediario", "avancado"],"status_link": ["ok", "suspeito", "quebrado"],"tipo_conteudo": ["video", "artigo", "exercicio", "curso", "livro", "paper", "prova"]
          }
        }
} as const
