import { useEffect, useState } from 'react';
import { DataGrid } from '@mui/x-data-grid';
import type { GridColDef } from '@mui/x-data-grid';
import { Paper } from '@mui/material';
import dayjs from 'dayjs';
import { fetchTrainingsWithCustomers } from '../services/api';
import type { TrainingWithCustomer } from '../types';

export default function TrainingList() {
  const [trainings, setTrainings] = useState<TrainingWithCustomer[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTrainings();
  }, []);

  const loadTrainings = async () => {
    try {
      setLoading(true);
      const data = await fetchTrainingsWithCustomers();
      setTrainings(data);
    } catch (error) {
      console.error('Error fetching trainings:', error);
    } finally {
      setLoading(false);
    }
  };

  const columns: GridColDef[] = [
    {
      field: 'date',
      headerName: 'Date',
      width: 180,
      valueFormatter: (value) => {
        return dayjs(value).format('DD.MM.YYYY HH:mm');
      },
    },
    { field: 'duration', headerName: 'Duration (min)', width: 130 },
    { field: 'activity', headerName: 'Activity', width: 150 },
    {
      field: 'customer',
      headerName: 'Customer',
      width: 200,
      valueGetter: (_value, row) => {
        return row.customer ? `${row.customer.firstname} ${row.customer.lastname}` : '';
      },
    },
  ];

  const rows = trainings;

  return (
    <Paper sx={{ height: 'calc(100vh - 64px)', width: '100%' }}>
      <DataGrid
        rows={rows}
        columns={columns}
        loading={loading}
        pageSizeOptions={[10, 25, 50]}
        initialState={{
          pagination: {
            paginationModel: { pageSize: 10 },
          },
        }}
        disableRowSelectionOnClick
      />
    </Paper>
  );
}
