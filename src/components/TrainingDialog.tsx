import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  MenuItem,
  Stack,
} from '@mui/material';
import { LocalizationProvider, DateTimePicker } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs, { Dayjs } from 'dayjs';
import type { Customer } from '../types';

interface TrainingDialogProps {
  open: boolean;
  onClose: () => void;
  onSave: (training: { date: string; activity: string; duration: number; customer: string }) => void;
  customers: Customer[];
  selectedCustomer?: Customer | null;
}

export default function TrainingDialog({ open, onClose, onSave, customers, selectedCustomer }: TrainingDialogProps) {
  const [formData, setFormData] = useState({
    activity: '',
    duration: '',
    customerUrl: selectedCustomer?._links.self.href || '',
  });
  const [selectedDate, setSelectedDate] = useState<Dayjs | null>(dayjs());

  useEffect(() => {
    if (selectedCustomer) {
      setFormData((prev) => ({
        ...prev,
        customerUrl: selectedCustomer._links.self.href,
      }));
    }
  }, [selectedCustomer]);

  useEffect(() => {
    if (!open) {
      setFormData({
        activity: '',
        duration: '',
        customerUrl: selectedCustomer?._links.self.href || '',
      });
      setSelectedDate(dayjs());
    }
  }, [open, selectedCustomer]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = () => {
    if (selectedDate && formData.customerUrl) {
      onSave({
        date: selectedDate.toISOString(),
        activity: formData.activity,
        duration: Number(formData.duration),
        customer: formData.customerUrl,
      });
      onClose();
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>Add New Training</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ mt: 1 }}>
          <TextField
            select
            fullWidth
            label="Customer"
            name="customerUrl"
            value={formData.customerUrl}
            onChange={handleChange}
            required
          >
            {customers.map((customer) => (
              <MenuItem key={customer._links.self.href} value={customer._links.self.href}>
                {customer.firstname} {customer.lastname}
              </MenuItem>
            ))}
          </TextField>
          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <DateTimePicker
              label="Date and Time"
              value={selectedDate}
              onChange={(newValue) => setSelectedDate(newValue)}
              slotProps={{ textField: { fullWidth: true, required: true } }}
            />
          </LocalizationProvider>
          <TextField
            fullWidth
            label="Activity"
            name="activity"
            value={formData.activity}
            onChange={handleChange}
            required
          />
          <TextField
            fullWidth
            label="Duration (minutes)"
            name="duration"
            type="number"
            value={formData.duration}
            onChange={handleChange}
            required
          />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button onClick={handleSubmit} variant="contained" color="primary">
          Add
        </Button>
      </DialogActions>
    </Dialog>
  );
}
