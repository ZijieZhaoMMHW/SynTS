function [opt,global_rmse] = global_window(rmse,maskl)

widths = [1 3:4:91];
lat = -88.75:2.5:88.75;
a = 6378137;
b = 6356752;
radius2 = ((a^2*cosd(lat)).^2 + (b^2*sind(lat)).^2) ./ ...
          ((a*cosd(lat)).^2 + (b*sind(lat)).^2);
area = (maskl == 0).*(radius2.*cosd(lat));

global_rmse = nan(3,length(widths));
for i = 1:3
    for j = 1:length(widths)
        z = rmse(:,:,i,j);
        keep = isfinite(z) & area > 0;
        assert(any(keep(:)),'No valid ocean cells.');
        global_rmse(i,j) = sum(z(keep).*area(keep))/sum(area(keep));
    end
end

[~,loc] = min(global_rmse,[],2);
opt = widths(loc);
end
