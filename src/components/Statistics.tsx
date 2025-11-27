import { useEffect, useState } from 'react';
import { Box, Paper, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { groupBy, sumBy } from 'lodash';
import { fetchTrainings } from '../services/api';

interface ChartData {
  activity: string;
  duration: number;
  percentage?: number;
  [key: string]: string | number | undefined;
}

const COLORS = ['blue', 'green', 'orange', 'red', 'purple', 'teal', 'yellow', 'pink'];

export default function Statistics() {
  const [chartData, setChartData] = useState<ChartData[]>([]);
  const [loading, setLoading] = useState(true);
  const [chartType, setChartType] = useState<'bar' | 'pie'>('bar');

  useEffect(() => {
    loadStatistics();
  }, []);

  const loadStatistics = async () => {
    try {
      setLoading(true);
      const data = await fetchTrainings();

      // grouping by activity and sum all of the durations
      const grouped = groupBy(data, 'activity');
      const stats: ChartData[] = Object.keys(grouped).map((activity) => ({
        activity,
        duration: sumBy(grouped[activity], 'duration'),
      }));

      // calculating percentages here
      const total = sumBy(stats, 'duration');
      const statsWithPercentage = stats.map((stat) => ({
        ...stat,
        percentage: parseFloat(((stat.duration / total) * 100).toFixed(1)),
      }));

      setChartData(statsWithPercentage);
    } catch (error) {
      console.error('Error loading statistics:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChartTypeChange = (_event: React.MouseEvent<HTMLElement>, newType: 'bar' | 'pie' | null) => {
    if (newType !== null) {
      setChartType(newType);
    }
  };

  return (
    <Box sx={{ p: 3, width: '100%', height: 'calc(100vh - 64px)' }}>
      <Paper sx={{ p: 3, height: '100%' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <ToggleButtonGroup
            value={chartType}
            exclusive
            onChange={handleChartTypeChange}
          >
            <ToggleButton value="bar">Bar Chart</ToggleButton>
            <ToggleButton value="pie">Pie Chart</ToggleButton>
          </ToggleButtonGroup>
        </Box>

        {!loading && chartData.length > 0 && (
          <Box sx={{ height: '80%' }}>
            <ResponsiveContainer width="100%" height="100%">
              {chartType === 'bar' ? (
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="activity" />
                  <YAxis label={{ value: 'Duration (min)', angle: -90, position: 'insideLeft' }} />
                  <Tooltip />
                  <Bar dataKey="duration" fill="blue" />
                </BarChart>
              ) : (
                <PieChart>
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    label={(entry: any) => `${entry.activity}: ${entry.percentage}%`}
                    outerRadius={150}
                    dataKey="duration"
                  >
                    {chartData.map((_entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: number) => `${value} minutes`} />
                </PieChart>
              )}
            </ResponsiveContainer>
          </Box>
        )}

        {!loading && chartData.length === 0 && (
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80%' }}>
            <Typography variant="h6" color="text.secondary">
              Sorry,no training data available
            </Typography>
          </Box>
        )}
      </Paper>
    </Box>
  );
}
