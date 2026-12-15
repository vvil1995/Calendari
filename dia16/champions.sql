begin;
create schema if not exists champions_private;
revoke all on schema champions_private from public, anon, authenticated;
grant usage on schema champions_private to authenticated;

create table if not exists champions_private.champions_rooms (
  code text primary key, host uuid not null, guest uuid, test boolean not null,
  rev integer not null default 0, match jsonb not null
);
create table if not exists champions_private.champions_progress (
  player uuid not null, test boolean not null, trophies integer[] not null default '{}',
  primary key (player,test)
);
create table if not exists champions_private.champions_results (
  room text not null references champions_private.champions_rooms(code), rev integer not null,
  game integer not null, winner integer not null, tie boolean not null,
  played_at timestamptz not null default now(), primary key(room,rev)
);
alter table champions_private.champions_rooms enable row level security;
alter table champions_private.champions_progress enable row level security;
alter table champions_private.champions_results enable row level security;
revoke all on all tables in schema champions_private from public, anon, authenticated;

create or replace function champions_private.champions_init(g integer)
returns jsonb language plpgsql set search_path = '' as $$
declare j jsonb := jsonb_build_object('game',g,'turn',floor(random()*2)::int,'winner',null);
  pack integer[];
begin
  case g
    when 0 then return j || jsonb_build_object('board',to_jsonb(array_fill(-1,array[42])),'line','[]'::jsonb);
    when 1 then return j || '{"piles":[1,3,5,7]}'::jsonb;
    when 2 then
      select array_agg(u*7+v order by random()) into pack from generate_series(0,6) u cross join generate_series(u,6) v;
      return j || jsonb_build_object('hands',jsonb_build_array(to_jsonb(pack[1:7]),to_jsonb(pack[8:14])),
        'pool',to_jsonb(pack[15:28]),'passes',0,'chain','[]'::jsonb);
    when 3 then return j || jsonb_build_object('edges',to_jsonb(array_fill(-1,array[60])),'boxes',to_jsonb(array_fill(-1,array[25])));
    else raise exception 'Joc incorrecte';
  end case;
end $$;

create or replace function champions_private.champions_domino(p jsonb)
returns jsonb language plpgsql immutable set search_path = '' as $$
declare list jsonb := '[]'; t int; left_end int; right_end int;
  hand jsonb := p->'hands'->((p->>'turn')::int);
begin
  left_end := (p->'chain'->0->>0)::int; right_end := (p->'chain'->-1->>1)::int;
  for t in select value::int from jsonb_array_elements_text(hand) loop
    if left_end in (t/7,t%7) then list := list || jsonb_build_object('id',t,'side','left'); end if;
    if right_end is null or right_end in (t/7,t%7) then list := list || jsonb_build_object('id',t,'side','right'); end if;
  end loop;
  if list = '[]' then return jsonb_build_array(jsonb_build_object('draw',jsonb_array_length(p->'pool')>0)); end if;
  return list;
end $$;

create or replace function champions_private.champions_step(p jsonb, m jsonb)
returns jsonb language plpgsql set search_path = '' as $$
declare g int := (p->>'game')::int; t int := (p->>'turn')::int; w int;
  q jsonb := jsonb_set(p,'{turn}',to_jsonb(1-t)); b jsonb; hand jsonb; pool jsonb; chain jsonb; oriented jsonb;
  index0 int; n int; pos int; x int; y int; dx int; dy int; span int; d int; xx int; yy int; k int;
  ar int[]; line int[]; edges int[]; a int; z int; own int; other int;
begin
  if p->>'winner' is not null then raise exception 'Partida acabada'; end if;
  case g
    when 0 then
      n := (m->>'col')::int; b := p->'board';
      if n is null or n not between 0 and 6 or (b->>n)::int<>-1 then raise exception 'Columna invàlida'; end if;
      pos := 35+n;
      while (b->>pos)::int<>-1 loop pos:=pos-7; end loop;
      b:=jsonb_set(b,array[pos::text],to_jsonb(t)); x:=pos%7; y:=pos/7;
      foreach ar slice 1 in array array[[1,0],[0,1],[1,1],[1,-1]] loop
        dx:=ar[1]; dy:=ar[2]; line:=array[pos];
        foreach d in array array[-1,1] loop
          for span in 1..6 loop
            xx:=x+dx*d*span; yy:=y+dy*d*span;
            exit when xx<0 or xx>6 or yy<0 or yy>5;
            k:=yy*7+xx; exit when (b->>k)::int<>t;
            if d=-1 then line:=array_prepend(k,line); else line:=array_append(line,k); end if;
          end loop;
        end loop;
        if cardinality(line)>=4 then w:=t; exit; end if;
      end loop;
      if w is null and not b @> '[-1]' then w:=-1; end if;
      q:=q||jsonb_build_object('board',b,'last',pos,'line',case when w=t then to_jsonb(line[1:4]) else '[]'::jsonb end);
    when 1 then
      index0:=(m->>'pile')::int; n:=(m->>'count')::int; b:=p->'piles';
      if index0 is null or index0 not between 0 and 3 or n is null or n<1 or n>(b->>index0)::int then raise exception 'Pila o quantitat invàlida'; end if;
      b:=jsonb_set(b,array[index0::text],to_jsonb((b->>index0)::int-n));
      if b='[0,0,0,0]' then w:=t; end if;
      q:=q||jsonb_build_object('piles',b,'last',index0);
    when 2 then
      if not exists(select 1 from jsonb_array_elements(champions_private.champions_domino(p)) as item(v) where v=m) then raise exception 'Jugada de dòmino invàlida'; end if;
      hand:=p->'hands'->t; pool:=p->'pool'; chain:=p->'chain';
      if m @> '{"draw":true}' then
        hand:=hand||jsonb_build_array(pool->-1); pool:=pool-(-1);
        q:=q||jsonb_build_object('turn',t,'pool',pool,'passes',0);
      elsif m @> '{"draw":false}' then
        n:=(p->>'passes')::int+1;
        q:=q||jsonb_build_object('passes',n);
        if n=2 then
          select sum((value::int)/7+(value::int)%7) into own from jsonb_array_elements_text(p->'hands'->0);
          select sum((value::int)/7+(value::int)%7) into other from jsonb_array_elements_text(p->'hands'->1);
          w:=case when own=other then -1 when own<other then 0 else 1 end;
        end if;
      else
        n:=(m->>'id')::int; a:=n/7; z:=n%7;
        if jsonb_array_length(chain)=0 then
          chain:=jsonb_build_array(jsonb_build_array(a,z));
        elsif m->>'side'='left' then
          oriented:=case when z=(chain->0->>0)::int then jsonb_build_array(a,z) else jsonb_build_array(z,a) end;
          chain:=jsonb_build_array(oriented)||chain;
        else
          oriented:=case when a=(chain->-1->>1)::int then jsonb_build_array(a,z) else jsonb_build_array(z,a) end;
          chain:=chain||jsonb_build_array(oriented);
        end if;
        select coalesce(jsonb_agg(v order by ord),'[]'::jsonb) into hand from jsonb_array_elements(hand) with ordinality h(v,ord) where v<>to_jsonb(n);
        q:=q||jsonb_build_object('chain',chain,'passes',0);
        if hand='[]' then w:=t; end if;
      end if;
      q:=jsonb_set(q,array['hands',t::text],hand);
    when 3 then
      n:=(m->>'edge')::int; b:=p->'edges';
      if n is null or n not between 0 and 59 or (b->>n)::int<>-1 then raise exception 'Línia invàlida'; end if;
      b:=jsonb_set(b,array[n::text],to_jsonb(t)); chain:=p->'boxes';
      for k in 0..24 loop
        x:=k%5; y:=k/5; edges:=array[5*y+x,5*(y+1)+x,30+6*y+x,31+6*y+x];
        if n=any(edges) and (chain->>k)::int=-1 and not exists(select 1 from unnest(edges) as edge where (b->>edge)::int=-1) then
          chain:=jsonb_set(chain,array[k::text],to_jsonb(t)); q:=jsonb_set(q,'{turn}',to_jsonb(t));
        end if;
      end loop;
      if not chain @> '[-1]' then
        select count(*) filter(where value='0'), count(*) filter(where value='1') into own,other from jsonb_array_elements_text(chain);
        w:=case when own=other then -1 when own>other then 0 else 1 end;
      end if;
      q:=q||jsonb_build_object('edges',b,'boxes',chain,'last',n);
  end case;
  return q||jsonb_build_object('winner',w);
end $$;

create or replace function champions_private.champions_next(m jsonb, replay boolean)
returns jsonb language plpgsql set search_path = '' as $$
declare p jsonb:=m->'position'; w int:=(p->>'winner')::int; r int:=(m->>'round')::int;
  a int:=(m->'score'->>0)::int; b int:=(m->'score'->>1)::int; d int:=(m->>'draws')::int;
begin
  if w is null or (m->>'done')::boolean then raise exception 'No es pot avançar'; end if;
  if replay then
    if w<>-1 then raise exception 'Només es pot repetir un empat'; end if;
    return m||jsonb_build_object('position',champions_private.champions_init((p->>'game')::int));
  end if;
  if m->>'game' is not null then return m||'{"done":true}'::jsonb; end if;
  if (m->>'tie')::boolean then return m||jsonb_build_object('done',true,'champion',w); end if;
  a:=a+case when w=0 then 1 else 0 end; b:=b+case when w=1 then 1 else 0 end;
  d:=d+case when w=-1 then 1 else 0 end;
  m:=m||jsonb_build_object('score',jsonb_build_array(a,b),'draws',d);
  if r<3 then return m||jsonb_build_object('round',r+1,'position',champions_private.champions_init(r+1)); end if;
  if a=2 and b=2 then return m||jsonb_build_object('tie',true,'position',champions_private.champions_init(0)); end if;
  return m||jsonb_build_object('done',true,'champion',case when a=b then -1 when a>b then 0 else 1 end);
end $$;

create or replace function champions_private.champions_dispatch(p_action text, p_payload jsonb, p_test boolean)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare actor_uid uuid:=auth.uid(); room champions_private.champions_rooms%rowtype;
  code0 text; m jsonb; p jsonb; seat int; g int; won int;
  trophies integer[]; hidden jsonb; history jsonb; tries int;
begin
  if actor_uid is null or p_test is null then raise exception 'Cal autenticar-se'; end if;
  if p_action='create' then
    g:=(p_payload->>'game')::int;
    if g is not null and g not between 0 and 3 then raise exception 'Joc incorrecte'; end if;
    m:=jsonb_build_object('mode','online','game',g,'position',champions_private.champions_init(coalesce(g,0)),
      'round',0,'score','[0,0]'::jsonb,'draws',0,'tie',false,'done',false);
    for tries in 1..4 loop
      code0:=upper(substr(replace(gen_random_uuid()::text,'-',''),1,8));
      insert into champions_private.champions_rooms(code,host,test,match) values(code0,actor_uid,p_test,m)
      on conflict do nothing returning * into room;
      exit when found;
    end loop;
    if room.code is null then raise exception 'No s’ha pogut crear la sala'; end if;
  else
    code0:=upper(p_payload->>'code');
    select * into room from champions_private.champions_rooms r where r.code=code0 and r.test=p_test for update;
    if room.code is null then raise exception 'Sala desconeguda'; end if;
    if p_action='join' and actor_uid<>room.host and room.guest is null then
      update champions_private.champions_rooms set guest=actor_uid,rev=rev+1 where code=code0 returning * into room;
    elsif actor_uid<>room.host and actor_uid is distinct from room.guest then
      raise exception 'No formes part d’aquesta sala';
    end if;
  end if;
  seat:=case when actor_uid=room.host then 0 else 1 end;
  if p_action in ('move','next','replay') then
    if room.guest is null then raise exception 'Espera el Víctor'; end if;
    if (p_payload->>'rev')::int is distinct from room.rev then raise exception 'La partida ha canviat'; end if;
    if (room.match->>'done')::boolean then raise exception 'Campionat acabat'; end if;
    p:=room.match->'position';
    if p_action='move' then
      if (p->>'turn')::int<>seat then raise exception 'No és el teu torn'; end if;
      p:=champions_private.champions_step(p,p_payload->'move');
      m:=jsonb_set(room.match,'{position}',p);
      won:=(p->>'winner')::int;
      if won is not null then
        g:=(p->>'game')::int;
        insert into champions_private.champions_results(room,rev,game,winner,tie)
          values(code0,room.rev+1,g,won,(m->>'tie')::boolean);
        if won=0 and not (m->>'tie')::boolean then
          insert into champions_private.champions_progress as progress(player,test,trophies) values(room.host,p_test,array[g])
          on conflict (player,test) do update set trophies=case when g=any(progress.trophies) then progress.trophies else array_append(progress.trophies,g) end;
        end if;
      end if;
    else
      if seat<>0 then raise exception 'La Patri ha de continuar el campionat'; end if;
      m:=champions_private.champions_next(room.match,p_action='replay');
    end if;
    update champions_private.champions_rooms set match=m,rev=rev+1 where code=code0 returning * into room;
  elsif p_action not in ('create','join','state') then
    raise exception 'Acció incorrecta';
  end if;
  m:=room.match; p:=m->'position';
  if (p->>'game')::int=2 then
    if (p->>'turn')::int=seat and p->>'winner' is null then
      p:=p||jsonb_build_object('moves',champions_private.champions_domino(p));
    else p:=p||'{"moves":[]}'::jsonb; end if;
    hidden:=to_jsonb(array_fill(null::integer,array[jsonb_array_length(p->'hands'->(1-seat))]));
    p:=jsonb_set(p,array['hands',(1-seat)::text],hidden);
    p:=jsonb_set(p,'{pool}',to_jsonb(array_fill(null::integer,array[jsonb_array_length(p->'pool')])));
    m:=jsonb_set(m,'{position}',p);
  end if;
  select progress.trophies into trophies from champions_private.champions_progress progress where progress.player=room.host and progress.test=p_test;
  select coalesce(jsonb_agg(to_jsonb(recent) order by recent.played_at desc),'[]'::jsonb) into history
    from (select result.room,result.rev,result.game,result.winner,result.tie,result.played_at
      from champions_private.champions_results result
      join champions_private.champions_rooms r on r.code=result.room
      where r.host=room.host and r.test=p_test and (seat=0 or r.code=room.code)
      order by result.played_at desc limit 80) recent;
  return jsonb_build_object('code',room.code,'rev',room.rev,'seat',seat,'ready',room.guest is not null,
    'match',m,'trophies',coalesce(trophies,'{}'::integer[]),'history',history);
end $$;

revoke all on all functions in schema champions_private from public, anon, authenticated;
grant execute on function champions_private.champions_dispatch(text,jsonb,boolean) to authenticated;
create or replace function public.champions_room(p_action text,p_payload jsonb,p_test boolean)
returns jsonb language sql security invoker set search_path = '' as $$
  select champions_private.champions_dispatch(p_action,p_payload,p_test)
$$;
revoke all on function public.champions_room(text,jsonb,boolean) from public, anon, authenticated;
grant execute on function public.champions_room(text,jsonb,boolean) to authenticated;
commit;
