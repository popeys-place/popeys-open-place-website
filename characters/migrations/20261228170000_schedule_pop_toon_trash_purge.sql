-- Run the seven-day Trash Bin purge automatically once per hour.
-- Supabase Cron is backed by pg_cron; install it in pg_catalog as recommended.
create extension if not exists pg_cron with schema pg_catalog;
grant usage on schema cron to postgres;
grant all privileges on all tables in schema cron to postgres;

do $$
declare v_job_id bigint;
begin
  select jobid into v_job_id from cron.job where jobname='pop-toon-trash-purge';
  if v_job_id is not null then
    perform cron.unschedule(v_job_id);
  end if;
  perform cron.schedule(
    'pop-toon-trash-purge',
    '0 * * * *',
    'select public.purge_expired_pop_toons();'
  );
end;
$$;
