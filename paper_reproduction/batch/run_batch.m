function run_batch(task,njobs)

if ischar(task), task = str2double(task); end
if ischar(njobs), njobs = str2double(njobs); end

obs = matfile('inputs/ssts.mat');
idx = obs.idx;
dates = obs.dates;
n_grid = numel(idx);
assert(isequal(dates(:)',datenum(1982,1,1):datenum(2022,12,31)));
assert(isequal(size(obs,'ssts'),[n_grid 14975]));

if task == 0
    collect_results(idx);
    return
end

modes = matfile('inputs/lim_obs.mat');
load('inputs/modal.mat','basis','pc');
assert(isequal(size(modes,'lim_obs'),[n_grid 492]));
assert(isequal(size(basis),[n_grid 20]) && isequal(size(pc),[20 60000]));

for g = task:njobs:n_grid
    file = sprintf('results/site%04d.mat',g);
    if isfile(file), continue; end

    sst_here = obs.ssts(g,:);
    lim_obs = modes.lim_obs(g,:);
    lim_syn = basis(g,:)*pc;

    checkpoint = [file '.part.mat'];
    [opt,rmse] = run_ensemble(sst_here,lim_obs,lim_syn,checkpoint);
    save([file '.tmp.mat'],'g','opt','rmse');
    movefile([file '.tmp.mat'],file,'f');
    if isfile(checkpoint), delete(checkpoint); end
end
end

function collect_results(idx)

baseline = [15 30 45];
widths = [1 3:4:91];
local_opt = nan(144*72,3);
rmse = nan(144*72,3,24);

for g = 1:numel(idx)
    data = load(sprintf('results/site%04d.mat',g));
    assert(data.g == g);
    local_opt(idx(g),:) = data.opt;
    rmse(idx(g),:,:) = data.rmse;
end

local_opt = reshape(local_opt,144,72,3);
rmse = reshape(rmse,144,72,3,24);
load('batch/maskl.mat','maskl');
[opt,global_rmse] = global_window(rmse,maskl);
save('optimal_window_results.mat','baseline','widths','rmse', ...
    'local_opt','global_rmse','opt');
fprintf('Optimal windows for 15, 30 and 45 years (days) %d %d %d\n',opt);
end
