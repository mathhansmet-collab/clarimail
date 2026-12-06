-- =====================================================================
--  Clarimail — base de données Supabase
--  À coller en une fois dans Supabase > SQL Editor > New query > Run.
--  Le script peut être relancé sans risque (il ne supprime rien).
-- =====================================================================

-- 1) CONTACTS : un fil par expéditeur ---------------------------------
create table if not exists public.contacts (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid not null references auth.users(id) on delete cascade,
  email            text not null,
  name             text,
  organisation     text,
  category         text check (category in ('Factures','Projets','Administratif','Banque','Personnel')),
  source           text check (source in ('gmail','outlook')),
  avatar           text,
  summary          text,
  keywords         text[] not null default '{}',
  message_count    int not null default 0,
  last_message_at  timestamptz,
  created_at       timestamptz not null default now(),
  unique (user_id, email)
);

-- Mise à jour v3 : catégorie corrigée à la main dans Clarimail (sans effet si déjà fait)
alter table public.contacts add column if not exists category_manual boolean not null default false;

-- 2) MESSAGES : chaque e-mail, déjà nettoyé par l'IA -------------------
create table if not exists public.messages (
  id                   uuid primary key default gen_random_uuid(),
  user_id              uuid not null references auth.users(id) on delete cascade,
  contact_id           uuid not null references public.contacts(id) on delete cascade,
  source               text check (source in ('gmail','outlook')),
  provider_message_id  text not null,
  thread_id            text,
  direction            text not null default 'in' check (direction in ('in','out')),
  subject              text,
  sent_at              timestamptz not null,
  body_clean           text,
  quoted_text          text,
  signature            text,
  summary              text,
  category             text,
  web_link             text,
  created_at           timestamptz not null default now(),
  unique (user_id, provider_message_id)
);
create index if not exists messages_contact_date on public.messages (contact_id, sent_at);

-- 3) DOCUMENTS : pièces jointes extraites (factures, devis…) -----------
create table if not exists public.documents (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references auth.users(id) on delete cascade,
  contact_id   uuid references public.contacts(id) on delete set null,
  message_id   uuid references public.messages(id) on delete cascade,
  file_name    text,
  file_kind    text not null default 'pdf' check (file_kind in ('pdf','image','autre')),
  doc_type     text not null default 'Autres' check (doc_type in ('Factures','Contrats','Devis','Reçus','Autres')),
  label        text,
  ai_summary   text,
  supplier     text,
  doc_date     date,
  amount_ttc   numeric(12,2),
  currency     text not null default 'EUR',
  doc_number   text,
  created_at   timestamptz not null default now()
);
create index if not exists documents_user_date on public.documents (user_id, doc_date desc);
-- Mise à jour v4 : chemin du fichier dans le stockage Supabase (aperçu des pièces jointes)
alter table public.documents add column if not exists storage_path text;

-- 4) ACTIONS : échéances repérées par l'IA (pour l'assistant) ----------
create table if not exists public.actions (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  contact_id  uuid references public.contacts(id) on delete cascade,
  message_id  uuid references public.messages(id) on delete cascade,
  due_date    date,
  text        text not null,
  done        boolean not null default false,
  created_at  timestamptz not null default now()
);

-- 5) SÉCURITÉ : chacun ne voit que ses propres données -----------------
-- Droits d'accès explicites (utile si « Grant API access to new tables » est décoché)
grant usage on schema public to authenticated, service_role;
grant select, update, delete on public.contacts, public.actions to authenticated;
grant select, delete on public.messages, public.documents to authenticated;
grant all on public.contacts, public.messages, public.documents, public.actions to service_role;
alter table public.contacts  enable row level security;
alter table public.messages  enable row level security;
alter table public.documents enable row level security;
alter table public.actions   enable row level security;

drop policy if exists "lecture perso" on public.contacts;
drop policy if exists "lecture perso" on public.messages;
drop policy if exists "lecture perso" on public.documents;
drop policy if exists "lecture perso" on public.actions;
drop policy if exists "modif perso"   on public.contacts;
drop policy if exists "modif perso"   on public.actions;
drop policy if exists "suppression perso" on public.contacts;
drop policy if exists "suppression perso" on public.messages;
drop policy if exists "suppression perso" on public.documents;
drop policy if exists "suppression perso" on public.actions;

create policy "lecture perso" on public.contacts  for select to authenticated using (user_id = auth.uid());
create policy "lecture perso" on public.messages  for select to authenticated using (user_id = auth.uid());
create policy "lecture perso" on public.documents for select to authenticated using (user_id = auth.uid());
create policy "lecture perso" on public.actions   for select to authenticated using (user_id = auth.uid());
create policy "modif perso"   on public.contacts  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "modif perso"   on public.actions   for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "suppression perso" on public.contacts  for delete to authenticated using (user_id = auth.uid());
create policy "suppression perso" on public.messages  for delete to authenticated using (user_id = auth.uid());
create policy "suppression perso" on public.documents for delete to authenticated using (user_id = auth.uid());
create policy "suppression perso" on public.actions   for delete to authenticated using (user_id = auth.uid());

-- 6) FONCTION D'IMPORT : n8n/Make l'appelle une fois par e-mail --------
--    Elle crée ou met à jour le contact, ajoute le message, les documents
--    et les échéances, et ignore les doublons.
create or replace function public.ingest_email(p jsonb)
returns jsonb
language plpgsql
set search_path = public
as $$
declare
  ia        jsonb := coalesce(p->'ia', '{}'::jsonb);
  v_user    uuid  := (p->>'user_id')::uuid;
  v_source  text  := p->>'source';
  v_sent    timestamptz := coalesce(nullif(p->>'sent_at','')::timestamptz, now());
  v_email   text  := lower(trim(coalesce(nullif(ia->'contact'->>'email',''), p->>'contact_email')));
  v_cat     text  := ia->>'categorie';
  v_contact uuid;
  v_message uuid;
  v_last    timestamptz;
  d jsonb; a jsonb;
  v_path    text;
begin
  if v_user is null then raise exception 'user_id manquant'; end if;
  if v_email is null or v_email = '' then raise exception 'adresse du contact manquante'; end if;

  if coalesce((ia->>'ignorer')::boolean, false) then
    return jsonb_build_object('statut', 'ignoré', 'raison', ia->>'raison_ignorer');
  end if;

  if v_cat not in ('Factures','Projets','Administratif','Banque','Personnel') then v_cat := null; end if;

  insert into contacts (user_id, email, name, organisation, source, avatar, keywords)
  values (
    v_user, v_email,
    nullif(ia->'contact'->>'nom', ''),
    nullif(ia->'contact'->>'organisation', ''),
    v_source,
    (array['bg-blue-600','bg-orange-500','bg-red-700','bg-slate-600','bg-teal-600','bg-pink-500','bg-violet-600','bg-emerald-600'])[1 + floor(random() * 8)::int],
    coalesce(array(select lower(x) from jsonb_array_elements_text(coalesce(ia->'mots_cles','[]'::jsonb)) x), '{}')
  )
  on conflict (user_id, email) do update set
    name         = coalesce(contacts.name, excluded.name),
    organisation = coalesce(excluded.organisation, contacts.organisation),
    source       = coalesce(contacts.source, excluded.source),
    keywords     = array(select distinct k from unnest(contacts.keywords || excluded.keywords) k limit 20)
  returning id, last_message_at into v_contact, v_last;

  insert into messages (user_id, contact_id, source, provider_message_id, thread_id, direction, subject,
                        sent_at, body_clean, quoted_text, signature, summary, category, web_link)
  values (v_user, v_contact, v_source, p->>'provider_message_id', nullif(p->>'thread_id',''),
          case when p->>'direction' = 'out' then 'out' else 'in' end,
          coalesce(nullif(ia->>'sujet',''), p->>'subject'), v_sent,
          ia->>'corps_nettoye', nullif(ia->>'citations_retirees',''), nullif(ia->>'signature_retiree',''),
          ia->>'resume_message', v_cat, nullif(p->>'web_link',''))
  on conflict (user_id, provider_message_id) do nothing
  returning id into v_message;

  if v_message is null then
    return jsonb_build_object('statut', 'doublon', 'contact_id', v_contact);
  end if;

  for d in select * from jsonb_array_elements(coalesce(ia->'documents', '[]'::jsonb)) loop
    -- Fichier enregistré par n8n dans le stockage (même nom de fichier)
    v_path := (select f->>'chemin' from jsonb_array_elements(coalesce(p->'fichiers', '[]'::jsonb)) f
               where regexp_replace(lower(f->>'nom'), '[^a-z0-9]', '', 'g')
                   = regexp_replace(lower(coalesce(d->>'nom_fichier', '')), '[^a-z0-9]', '', 'g')
                 and coalesce(d->>'nom_fichier', '') <> '' limit 1);
    -- Un seul fichier et un seul document : on les relie même si l'IA a abrégé le nom
    if v_path is null and jsonb_array_length(coalesce(p->'fichiers', '[]'::jsonb)) = 1
       and jsonb_array_length(coalesce(ia->'documents', '[]'::jsonb)) = 1 then
      v_path := p->'fichiers'->0->>'chemin';
    end if;
    insert into documents (user_id, contact_id, message_id, file_name, file_kind, doc_type, label, ai_summary,
                           supplier, doc_date, amount_ttc, currency, doc_number, storage_path)
    values (
      v_user, v_contact, v_message,
      nullif(d->>'nom_fichier',''),
      case when lower(coalesce(d->>'nom_fichier','')) ~ '\.(png|jpe?g|heic|webp|gif)$' then 'image'
           when lower(coalesce(d->>'nom_fichier','')) ~ '\.pdf$' then 'pdf' else 'autre' end,
      case d->>'type' when 'facture' then 'Factures' when 'contrat' then 'Contrats'
                      when 'devis' then 'Devis' when 'recu' then 'Reçus' else 'Autres' end,
      nullif(d->>'libelle',''), nullif(d->>'resume',''), nullif(d->>'fournisseur',''),
      case when d->>'date_document' ~ '^\d{4}-\d{2}-\d{2}$' then (d->>'date_document')::date else v_sent::date end,
      case when jsonb_typeof(d->'montant_ttc') = 'number' then (d->>'montant_ttc')::numeric
           when d->>'montant_ttc' ~ '^\s*\d[\d\s]*([.,]\d{1,2})?\s*€?\s*$'
             then replace(regexp_replace(d->>'montant_ttc', '[\s€]', '', 'g'), ',', '.')::numeric end,
      coalesce(nullif(d->>'devise',''), 'EUR'),
      nullif(d->>'numero',''),
      v_path
    );
  end loop;

  for a in select * from jsonb_array_elements(coalesce(ia->'actions', '[]'::jsonb)) loop
    if nullif(a->>'texte','') is not null then
      insert into actions (user_id, contact_id, message_id, due_date, text)
      values (v_user, v_contact, v_message,
              case when a->>'date' ~ '^\d{4}-\d{2}-\d{2}$' then (a->>'date')::date end,
              a->>'texte');
    end if;
  end loop;

  update contacts c set
    message_count   = (select count(*) from messages m where m.contact_id = v_contact),
    last_message_at = greatest(coalesce(v_last, v_sent), v_sent),
    summary         = case when v_sent >= coalesce(v_last, '-infinity'::timestamptz)
                           then coalesce(nullif(ia->>'resume_fil',''), c.summary) else c.summary end,
    category        = case when c.category_manual then c.category else
                        coalesce((select m.category from messages m
                                  where m.contact_id = v_contact and m.category is not null
                                  group by m.category order by count(*) desc, max(m.sent_at) desc limit 1),
                                 c.category) end
  where c.id = v_contact;

  return jsonb_build_object('statut', 'ok', 'contact_id', v_contact, 'message_id', v_message);
end;
$$;

-- Seul n8n/Make (avec la clé secrète) peut appeler l'import.
revoke execute on function public.ingest_email(jsonb) from public, anon, authenticated;
grant  execute on function public.ingest_email(jsonb) to service_role;

-- 7) SUPPRESSION : quand un mail est supprimé, le fil se met à jour
--    (et disparaît s'il n'a plus aucun message)
create or replace function public.after_message_delete()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update contacts c set
    message_count   = (select count(*) from messages m where m.contact_id = c.id),
    last_message_at = (select max(m.sent_at) from messages m where m.contact_id = c.id),
    summary         = coalesce((select m.summary from messages m where m.contact_id = c.id
                                order by m.sent_at desc limit 1), c.summary)
  where c.id = old.contact_id;
  delete from contacts c
  where c.id = old.contact_id and not exists (select 1 from messages m where m.contact_id = c.id);
  return null;
end;
$$;
revoke execute on function public.after_message_delete() from public, anon, authenticated;
drop trigger if exists messages_after_delete on public.messages;
create trigger messages_after_delete after delete on public.messages
  for each row execute function public.after_message_delete();

-- 8) STOCKAGE DES PIÈCES JOINTES : dossier privé, un sous-dossier par utilisateur
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('pieces-jointes', 'pieces-jointes', false, 20971520,
        array['application/pdf','image/png','image/jpeg','image/gif','image/webp'])
on conflict (id) do nothing;

drop policy if exists "pieces jointes lecture perso" on storage.objects;
drop policy if exists "pieces jointes suppression perso" on storage.objects;
create policy "pieces jointes lecture perso" on storage.objects for select to authenticated
  using (bucket_id = 'pieces-jointes' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "pieces jointes suppression perso" on storage.objects for delete to authenticated
  using (bucket_id = 'pieces-jointes' and (storage.foldername(name))[1] = auth.uid()::text);

-- 9) TEMPS RÉEL : l'interface se met à jour dès qu'un mail arrive -------
do $$ begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and tablename = 'messages') then
    alter publication supabase_realtime add table public.messages;
  end if;
end $$;
