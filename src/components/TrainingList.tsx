import { useEffect, useState } from 'react';
import { DataGrid } from '@mui/x-data-grid';
import type { GridColDef } from '@mui/x-data-grid';
import { Paper, Button, Box, IconButton } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import dayjs from 'dayjs';
import { fetchTrainingsWithCustomers, fetchCustomers, addTraining, deleteTraining } from '../services/api';
import type { TrainingWithCustomer, Customer } from '../types';
import TrainingDialog from './TrainingDialog';
import ConfirmDialog from './ConfirmDialog';

export default function TrainingList() {
  const [trainings, setTrainings] = useState<TrainingWithCustomer[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [trainingToDelete, setTrainingToDelete] = useState<TrainingWithCustomer | null>(null);

  useEffect(() => {
    loadTrainings();
    loadCustomers();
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

  const loadCustomers = async () => {
    try {
      const data = await fetchCustomers();
      setCustomers(data);
    } catch (error) {
      console.error('Error fetching customers:', error);
    }
  };

  const handleAddTraining = () => {
    setDialogOpen(true);
  };

  const handleDeleteClick = (training: TrainingWithCustomer) => {
    setTrainingToDelete(training);
    setConfirmOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (trainingToDelete) {
      try {
        await deleteTraining(trainingToDelete.id);
        loadTrainings();
        setConfirmOpen(false);
        setTrainingToDelete(null);
      } catch (error) {
        console.error('Error deleting training:', error);
      }
    }
  };

  const handleSaveTraining = async (training: {
    date: string;
    activity: string;
    duration: number;
    customer: string;
  }) => {
    try {
      await addTraining(training);
      loadTrainings();
    } catch (error) {
      console.error('Error saving training:', error);
    }
  };

  const columns: GridColDef[] = [
    { field: 'activity', headerName: 'Activity', width: 150 },
    {
      field: 'date',
      headerName: 'Date',
      width: 180,
      valueFormatter: (value) => {
        return dayjs(value).format('DD.MM.YYYY HH:mm');
      },
    },
    { field: 'duration', headerName: 'Duration (min)', width: 130 },
    
    {
      field: 'customer',
      headerName: 'Customer',
      width: 200,
      valueGetter: (_value, row) => {
        return row.customer ? `${row.customer.firstname} ${row.customer.lastname}` : '';
      },
    },
    {
      field: 'actions',
      headerName: 'Actions',
      width: 100,
      sortable: false,
      filterable: false,
      renderCell: (params) => (
        <IconButton
          size="small"
          color="error"
          onClick={() => handleDeleteClick(params.row as TrainingWithCustomer)}
        >
          <DeleteIcon />
        </IconButton>
      ),
    },
  ];

  const rows = trainings;

  return (
    <>
      <Box sx={{ p: 2, backgroundColor: 'background.paper' }}>
        <Button variant="contained" startIcon={<AddIcon />} onClick={handleAddTraining}>
          Add Training
        </Button>
      </Box>
      <Paper sx={{ height: 'calc(100vh - 128px)', width: '100%', borderRadius: 0 }}>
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
      
      <TrainingDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        onSave={handleSaveTraining}
        customers={customers}
      />
      
      <ConfirmDialog
        open={confirmOpen}
        title="Delete Training"
        message={`Are you sure you want to delete this ${trainingToDelete?.activity} training?`}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setConfirmOpen(false)}
      />
    </>
  );
}
