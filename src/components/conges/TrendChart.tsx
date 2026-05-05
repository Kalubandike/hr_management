import React from 'react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

interface TrendChartProps {
  data: any[];
  xKey: string;
  yKey: string;
  yKey2?: string;
  label1: string;
  label2?: string;
  type: 'line' | 'bar';
  height?: number;
}

const TrendChart: React.FC<TrendChartProps> = ({
  data,
  xKey,
  yKey,
  yKey2,
  label1,
  label2,
  type,
  height = 300,
}) => {
  // Custom tooltip
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-background border border-border rounded-lg shadow-lg p-3">
          <p className="font-semibold text-foreground mb-2">{label}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} className="text-sm" style={{ color: entry.color }}>
              {entry.name}: <span className="font-bold">{entry.value}</span>
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  // Empty state
  if (!data || data.length === 0) {
    return (
      <div
        className="flex items-center justify-center bg-muted rounded-lg"
        style={{ height: `${height}px` }}
      >
        <div className="text-center">
          <i className="pi pi-chart-line text-4xl text-muted-foreground mb-2" />
          <p className="text-muted-foreground">Aucune donnée disponible</p>
        </div>
      </div>
    );
  }

  const commonProps = {
    data,
    margin: { top: 5, right: 30, left: 20, bottom: 5 },
  };

  const xAxisProps = {
    dataKey: xKey,
    stroke: '#888888',
    fontSize: 12,
  };

  const yAxisProps = {
    stroke: '#888888',
    fontSize: 12,
  };

  const gridProps = {
    strokeDasharray: '3 3',
    stroke: '#e5e7eb',
  };

  const legendProps = {
    wrapperStyle: {
      paddingTop: '20px',
    },
  };

  if (type === 'line') {
    return (
      <ResponsiveContainer width="100%" height={height}>
        <LineChart {...commonProps}>
          <CartesianGrid {...gridProps} />
          <XAxis {...xAxisProps} />
          <YAxis {...yAxisProps} />
          <Tooltip content={<CustomTooltip />} />
          <Legend {...legendProps} />
          <Line
            type="monotone"
            dataKey={yKey}
            name={label1}
            stroke="#3b82f6"
            strokeWidth={2}
            dot={{ fill: '#3b82f6', r: 4 }}
            activeDot={{ r: 6 }}
          />
          {yKey2 && label2 && (
            <Line
              type="monotone"
              dataKey={yKey2}
              name={label2}
              stroke="#10b981"
              strokeWidth={2}
              dot={{ fill: '#10b981', r: 4 }}
              activeDot={{ r: 6 }}
            />
          )}
        </LineChart>
      </ResponsiveContainer>
    );
  }

  // Bar chart
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart {...commonProps}>
        <CartesianGrid {...gridProps} />
        <XAxis {...xAxisProps} />
        <YAxis {...yAxisProps} />
        <Tooltip content={<CustomTooltip />} />
        <Legend {...legendProps} />
        <Bar dataKey={yKey} name={label1} fill="#3b82f6" radius={[8, 8, 0, 0]} />
        {yKey2 && label2 && (
          <Bar dataKey={yKey2} name={label2} fill="#10b981" radius={[8, 8, 0, 0]} />
        )}
      </BarChart>
    </ResponsiveContainer>
  );
};

export default TrendChart;
