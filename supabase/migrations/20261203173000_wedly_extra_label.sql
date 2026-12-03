update public.platform_plan_catalog
set label = 'WEDLY Extra', updated_at = now()
where code = 'plus' and label is distinct from 'WEDLY Extra';
