-- ============================================================================
-- tabela.sql
-- Cria a tabela "personagens" do CRUD e libera o acesso pela API.
--
-- COMO USAR: no painel do Supabase abra "SQL Editor" > "New query",
-- cole TODO este arquivo e clique em "Run". Pode rodar mais de uma vez.
-- ============================================================================

create table if not exists public.personagens (
  id            bigint generated always as identity primary key,
  nome          text    not null check (char_length(nome) between 2 and 60),
  jogo_estreia  text    not null,
  funcao        text    not null check (funcao in ('Protagonista', 'Aliado', 'Vilão', 'Criatura')),
  status        text    not null default 'Desconhecido' check (status in ('Vivo', 'Morto', 'Desconhecido')),
  popularidade  integer not null default 5 check (popularidade between 1 and 10),
  descricao     text    check (char_length(descricao) <= 300),
  criado_em     timestamptz not null default now()
);

-- não permite dois personagens com o mesmo nome (sem diferenciar maiúsculas)
create unique index if not exists personagens_nome_unico
  on public.personagens (lower(nome));

-- ----------------------------------------------------------------------------
-- Segurança (RLS): sem política, a API não deixa ninguém ler nem gravar.
-- Como o trabalho é público e sem login, liberamos o papel "anon" (o visitante).
-- ----------------------------------------------------------------------------
alter table public.personagens enable row level security;

grant select, insert, update, delete on public.personagens to anon;

drop policy if exists "anon pode consultar" on public.personagens;
create policy "anon pode consultar" on public.personagens
  for select to anon using (true);

drop policy if exists "anon pode inserir" on public.personagens;
create policy "anon pode inserir" on public.personagens
  for insert to anon with check (true);

drop policy if exists "anon pode alterar" on public.personagens;
create policy "anon pode alterar" on public.personagens
  for update to anon using (true) with check (true);

drop policy if exists "anon pode excluir" on public.personagens;
create policy "anon pode excluir" on public.personagens
  for delete to anon using (true);

-- ----------------------------------------------------------------------------
-- Alguns registros de exemplo (só entram se a tabela estiver vazia)
-- ----------------------------------------------------------------------------
insert into public.personagens (nome, jogo_estreia, funcao, status, popularidade, descricao)
select * from (values
  ('Jill Valentine',  'Resident Evil',   'Protagonista', 'Vivo',   9,  'Integrante da equipe S.T.A.R.S. e especialista em destravar portas.'),
  ('Chris Redfield',  'Resident Evil',   'Protagonista', 'Vivo',   9,  'Agente da S.T.A.R.S. que depois passa a combater o bioterrorismo.'),
  ('Leon S. Kennedy', 'Resident Evil 2', 'Protagonista', 'Vivo',   10, 'Policial novato em seu primeiro dia em Raccoon City.'),
  ('Ada Wong',        'Resident Evil 2', 'Aliado',       'Vivo',   8,  'Espiã de motivações misteriosas que cruza o caminho de Leon.'),
  ('Albert Wesker',   'Resident Evil',   'Vilão',        'Morto',  9,  'Ex-capitão da S.T.A.R.S. ligado à Umbrella Corporation.'),
  ('Nemesis',         'Resident Evil 3: Nemesis', 'Criatura', 'Morto', 8, 'Arma biológica que persegue os integrantes da S.T.A.R.S.')
) as exemplo(nome, jogo_estreia, funcao, status, popularidade, descricao)
where not exists (select 1 from public.personagens);
