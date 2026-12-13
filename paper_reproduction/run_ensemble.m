function [opt,rmse] = run_ensemble(sst_here,lim_obs,lim_syn,checkpoint)

nreal = 1000;
widths = [1 3:4:91];
scores = nan(3,length(widths),nreal);
last = 0;

if nargin < 4, checkpoint = ''; end
if ~isempty(checkpoint) && isfile(checkpoint)
    data = load(checkpoint);
    scores = data.scores;
    last = data.last;
    assert(isequal(size(scores),[3 length(widths) nreal]));
end

%% Shared remote component, different local realizations

for seed = last+1:nreal
    sst_syn = generate_sst(sst_here,lim_obs,lim_syn,seed);
    [~,~,scores(:,:,seed)] = optimal_window(sst_syn);

    if ~isempty(checkpoint) && mod(seed,25) == 0
        last = seed;
        save([checkpoint '.tmp.mat'],'scores','last');
        movefile([checkpoint '.tmp.mat'],checkpoint,'f');
    end
end

%% Ensemble RMSE

cutoff = quantile(scores,0.95,3);
scores(scores >= cutoff) = NaN;
rmse = sqrt(mean(scores,3,'omitnan')/(365*102));
[best,loc] = min(rmse,[],2,'omitnan');
opt = widths(loc);
opt(~isfinite(best)) = NaN;
end
