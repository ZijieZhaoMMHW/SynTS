function [opt,rmse,sse] = optimal_window(sst_syn)

%% Reference severity index

baseline = [15 30 45];
widths = [1 3:4:91];
sst = reshape(sst_syn,365,5000);
assert(all(isfinite(sst(:))));
sst_test = sst(:,201:302);

mean_true = mean(sst,2);
a90_true = quantile(sst - mean_true,0.90,2);
si_true = (sst_test - mean_true)./a90_true;

%% B-corrected severity index

sse = nan(length(baseline),length(widths));
for i = 1:length(baseline)
    % Start in year 2 so January windows can include December.
    center = (1:365) + 365*(1:baseline(i))';

    for j = 1:length(widths)
        h = (widths(j)-1)/2;
        idx = reshape(center,1,[]) + (-h:h)';
        idx = reshape(idx,[],365);

        sample = sst(idx);
        seas_mean = mean(sample,1)';
        anom = sample - seas_mean(mod(idx-1,365)+1);
        a90 = quantile(anom,0.90,1)';
        si = (sst_test - seas_mean)./a90;

        sse(i,j) = sum((si(:) - si_true(:)).^2,'omitnan');
    end
end

rmse = sqrt(sse/numel(sst_test));
[~,loc] = min(rmse,[],2);
opt = widths(loc);
end
