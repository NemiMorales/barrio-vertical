-- Aplicar SOLO cuando Noemi diga que pase la versión con roles a producción.
-- La base es la misma para la vista previa y para barriovertical.cl.

-- 1. Cualquiera puede crear su cuenta con Google: sin perfil no ve ni hace nada.
--    Vender sigue pidiendo correo autorizado; comprar, el código del edificio (crear_mi_perfil).
create or replace function public.hook_solo_autorizados(event jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  return '{}'::jsonb;
end $$;

-- 2. Solo quien tiene perfil ve los puestos.
create or replace function privado.tiene_perfil() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.perfiles where id = auth.uid())
$$;
revoke all on function privado.tiene_perfil() from public, anon;
grant execute on function privado.tiene_perfil() to authenticated;

drop policy "Visitas ven vitrinas aprobadas" on public.vitrinas;
drop policy "Con sesión: aprobadas o la propia" on public.vitrinas;
create policy "Con perfil: aprobadas o la propia" on public.vitrinas for select to authenticated
  using ((aprobada and visible and privado.tiene_perfil()) or owner_id = (select auth.uid()));

drop policy "Visitas ven publicaciones aprobadas" on public.publicaciones;
drop policy "Con sesión: aprobadas o las propias" on public.publicaciones;
create policy "Con perfil: aprobadas o las propias" on public.publicaciones for select to authenticated
  using ((privado.vitrina_publica(vitrina_id) and privado.tiene_perfil()) or privado.es_duena(vitrina_id));

-- 3. /perfil pasa a ser una ruta de la página.
alter table public.vitrinas drop constraint vitrinas_slug_reservado;
alter table public.vitrinas add constraint vitrinas_slug_reservado
  check (slug <> all (array['panel','cuenta','perfil','vitrinear','entrar','privacidad','quiero-mi-vitrina','como-vender','admin','api']));
