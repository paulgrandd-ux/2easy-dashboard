import {
  RadarChart as RechartsRadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Legend,
  ResponsiveContainer,
} from 'recharts';

interface RadarConfig {
  dataKey: string;
  name: string;
  color: string;
  fillOpacity?: number;
}

interface RadarChartProps {
  data: any[];
  radars: RadarConfig[];
  height?: number;
}

export const RadarChart = ({ data, radars, height = 400 }: RadarChartProps) => {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <RechartsRadarChart data={data}>
        <PolarGrid stroke="#E5E7EB" />
        <PolarAngleAxis
          dataKey="category"
          style={{ fontSize: '12px', fill: '#6B7280' }}
        />
        <PolarRadiusAxis
          angle={90}
          domain={[0, 100]}
          style={{ fontSize: '10px', fill: '#9CA3AF' }}
        />
        {radars.map((radar) => (
          <Radar
            key={radar.dataKey}
            name={radar.name}
            dataKey={radar.dataKey}
            stroke={radar.color}
            fill={radar.color}
            fillOpacity={radar.fillOpacity || 0.3}
          />
        ))}
        <Legend
          wrapperStyle={{ fontSize: '12px' }}
          iconType="circle"
        />
      </RechartsRadarChart>
    </ResponsiveContainer>
  );
};
