import React from 'react';
import { Card } from 'primereact/card';
import { Skeleton } from 'primereact/skeleton';

interface CongeStatsCardProps {
  title: string;
  value: number;
  icon: string;
  color: string;
  loading?: boolean;
  subtitle?: string;
  trend?: {
    value: number;
    isPositive: boolean;
  };
}

const CongeStatsCard: React.FC<CongeStatsCardProps> = ({
  title,
  value,
  icon,
  color,
  loading = false,
  subtitle,
  trend,
}) => {
  return (
    <Card className="shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <p className="text-muted-foreground text-sm font-medium mb-1">{title}</p>
          {loading ? (
            <Skeleton width="4rem" height="2rem" />
          ) : (
            <p className="text-3xl font-bold text-foreground">{value.toLocaleString()}</p>
          )}
          {subtitle && !loading && (
            <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>
          )}
          {trend && !loading && (
            <div className="flex items-center gap-1 mt-2">
              <i
                className={`pi ${trend.isPositive ? 'pi-arrow-up' : 'pi-arrow-down'} text-xs`}
                style={{ color: trend.isPositive ? '#10b981' : '#ef4444' }}
              />
              <span
                className="text-xs font-medium"
                style={{ color: trend.isPositive ? '#10b981' : '#ef4444' }}
              >
                {Math.abs(trend.value)}%
              </span>
            </div>
          )}
        </div>
        <div className={`w-14 h-14 rounded-lg ${color} flex items-center justify-center shrink-0`}>
          {loading ? (
            <Skeleton shape="circle" size="3rem" />
          ) : (
            <i className={`${icon} text-white text-2xl`} />
          )}
        </div>
      </div>
    </Card>
  );
};

export default CongeStatsCard;
