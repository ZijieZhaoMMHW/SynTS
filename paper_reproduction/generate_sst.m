function sst_syn = generate_sst(sst_here, lim_obs, lim_syn, seed)

years_syn = 5000;
tnum_obs = datenum(1982,1,1):datenum(2022,12,31);
month_days = [31 28 31 30 31 30 31 31 30 31 30 31];

assert(numel(sst_here) == numel(tnum_obs));
assert(numel(lim_obs) == 41*12 && numel(lim_syn) == years_syn*12);

x_mode_obs = repelem(lim_obs(:),repmat(month_days',41,1));
x_mode_syn = repelem(lim_syn(:),repmat(month_days',years_syn,1));

sst_syn = gss_with_modes_fixed(sst_here(:),tnum_obs, ...
    x_mode_obs,x_mode_syn,seed,years_syn);
end
