/* ==========================================================================
   config.js
   Dados de conexão com o Supabase.

   ONDE ENCONTRAR (no painel do Supabase):
     Project Settings → API (ou "API Keys")
       - Project URL ........... cole em SUPABASE_URL
       - anon / publishable key  cole em SUPABASE_KEY

   Esta chave é pública por natureza (ela vai para o navegador de qualquer
   jeito). Quem protege os dados são as políticas de RLS criadas no arquivo
   supabase/tabela.sql. NUNCA use a chave "service_role" aqui.
   ========================================================================== */

export const SUPABASE_URL = 'https://lprbqpzrlhibtqpngkcc.supabase.co';
export const SUPABASE_KEY = 'sb_publishable_KZ7tKybvuubdoYlspb52_A_VGz5XjTN';



