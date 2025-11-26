import { useEffect, useState } from 'react';
import { DataGrid } from '@mui/x-data-grid';
import type { GridColDef } from '@mui/x-data-grid';
import { Paper, Button, Box, IconButton } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import DownloadIcon from '@mui/icons-material/Download';
import { fetchCustomers, addCustomer, updateCustomer, deleteCustomer } from '../services/api';
import type { Customer } from '../types';
import CustomerDialog from './CustomerDialog';
import ConfirmDialog from './ConfirmDialog';

export default function CustomerList() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [customerToDelete, setCustomerToDelete] = useState<Customer | null>(null);

  useEffect(() => {
    loadCustomers();
  }, []);

  const loadCustomers = async () => {
    try {
      setLoading(true);
      const data = await fetchCustomers();
      setCustomers(data);
    } catch (error) {
      console.error('Error fetching customers:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddCustomer = () => {
    setSelectedCustomer(null);
    setDialogOpen(true);
  };

  const handleEditCustomer = (customer: Customer) => {
    setSelectedCustomer(customer);
    setDialogOpen(true);
  };

  const handleDeleteClick = (customer: Customer) => {
    setCustomerToDelete(customer);
    setConfirmOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (customerToDelete) {
      try {
        await deleteCustomer(customerToDelete._links.self.href);
        loadCustomers();
        setConfirmOpen(false);
        setCustomerToDelete(null);
      } catch (error) {
        console.error('Error deleting customer:', error);
      }
    }
  };

  const handleSaveCustomer = async (customer: Omit<Customer, '_links'>) => {
    try {
      if (selectedCustomer) {
        await updateCustomer(selectedCustomer._links.self.href, customer);
      } else {
        await addCustomer(customer);
      }
      loadCustomers();
    } catch (error) {
      console.error('Error saving customer:', error);
    }
  };

  const handleExportCSV = () => {
    // we are feltring out the links and buttons and keeping only customer data
    const csvData = customers.map(({ firstname, lastname, email, phone, streetaddress, postcode, city }) => ({
      'First Name': firstname,
      'Last Name': lastname,
      'Email': email,
      'Phone': phone,
      'Street Address': streetaddress,
      'Postcode': postcode,
      'City': city,
    }));

    // converting the data to comma separeated value (csv)
    const headers = Object.keys(csvData[0] || {});
    const csvContent = [
      headers.join(','),
      ...csvData.map((row) =>
        headers.map((header) => `"${row[header as keyof typeof row] || ''}"`).join(',')
      ),
    ].join('\n');

    // and here we have the download link for the csv file
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `customers ${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const columns: GridColDef[] = [
    { field: 'firstname', headerName: 'First Name', width: 150 },
    { field: 'lastname', headerName: 'Last Name', width: 150 },
    { field: 'email', headerName: 'Email', width: 200 },
    { field: 'phone', headerName: 'Phone', width: 150 },
    { field: 'streetaddress', headerName: 'Street Address', width: 200 },
    { field: 'postcode', headerName: 'Postcode', width: 120 },
    { field: 'city', headerName: 'City', width: 150 },
    {
      field: 'actions',
      headerName: 'Actions',
      width: 150,
      sortable: false,
      filterable: false,
      renderCell: (params) => (
        <Box>
          <IconButton
            size="small"
            sx={{ width: 50 }}
            color="primary"
            onClick={() => handleEditCustomer(params.row as Customer)}
          >
            <EditIcon />
          </IconButton>
          <IconButton
            size="small"
            sx={{ width: 50 }}
            color="error"
            onClick={() => handleDeleteClick(params.row as Customer)}
          >
            <DeleteIcon />
          </IconButton>
        </Box>
      ),
    },
  ];

  // below we will have unique id for each row 
  const rows = customers.map((customer) => ({
    id: customer._links.self.href,
    ...customer,
  }));

  return (
    <>
      <Box sx={{ p: 2, backgroundColor: 'background.paper', display: 'flex', gap: 2 }}>
        <Button variant="contained" startIcon={<AddIcon />} onClick={handleAddCustomer}>
          Add Customer
        </Button>
        <Button variant="outlined" startIcon={<DownloadIcon />} onClick={handleExportCSV}>
          Export to CSV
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
      
      <CustomerDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        onSave={handleSaveCustomer}
        customer={selectedCustomer}
      />
      
      <ConfirmDialog
        open={confirmOpen}
        title="Delete Customer"
        message={`Are you sure you want to delete ${customerToDelete?.firstname} ${customerToDelete?.lastname}?`}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setConfirmOpen(false)}
      />
    </>
  );
}
