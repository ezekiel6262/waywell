-- Cards copied from a clinic's own website carry the page and the day it was read.
alter table public.clinics add column address text check (char_length(address) <= 200);
alter table public.notices
  add column source_url text check (source_url ~ '^https://'),
  add column source_checked date,
  add constraint notices_source_dated check ((source_url is null) = (source_checked is null));
create unique index notices_source_idx on public.notices (clinic_id, visit_type, source_url) where source_url is not null;
