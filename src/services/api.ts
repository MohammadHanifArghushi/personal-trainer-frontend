import axios from 'axios';
import type { CustomersResponse, TrainingsResponse, TrainingWithCustomer, Customer } from '../types';

const API_BASE_URL = 'https://customer-rest-service-frontend-personaltrainer.2.rahtiapp.fi/api';

// we can fetch all customers here
export const fetchCustomers = async (): Promise<Customer[]> => {
  const response = await axios.get<CustomersResponse>(`${API_BASE_URL}/customers`);
  return response.data._embedded.customers;
};

// here we only fetch all of trainings with customer info
export const fetchTrainingsWithCustomers = async (): Promise<TrainingWithCustomer[]> => {
  const response = await axios.get<TrainingWithCustomer[]>(`${API_BASE_URL}/gettrainings`);
  return response.data;
};

// here we fetch all trainings but witouth customer info
export const fetchTrainings = async () => {
  const response = await axios.get<TrainingsResponse>(`${API_BASE_URL}/trainings`);
  return response.data._embedded.trainings;
};


export const deleteCustomer = async (customerUrl: string): Promise<void> => {
  // first we will get all trainings for this customer and delete them
  // so we don't have trainings with null customer as it will casue issues to calender view
  try {
    const trainings = await fetchTrainingsWithCustomers();
    const customerTrainings = trainings.filter(training => 
      training.customer && training.customer.id === parseInt(customerUrl.split('/').pop() || '0')
    );
    
    // here we delete all trainings for this specific customer
    await Promise.all(
      customerTrainings.map(training => deleteTraining(training.id))
    );
  } catch (error) {
    console.error('Error deleting customer trainings:', error);
  }
  // and then at the end we delete the customer
  await axios.delete(customerUrl);
};


export const deleteTraining = async (trainingId: number): Promise<void> => {
  await axios.delete(`${API_BASE_URL}/trainings/${trainingId}`);
};


export const addCustomer = async (customer: Omit<Customer, '_links'>): Promise<Customer> => {
  const response = await axios.post<Customer>(`${API_BASE_URL}/customers`, customer, {
    headers: {
      'Content-Type': 'application/json',
    },
  });
  return response.data;
};


export const updateCustomer = async (customerUrl: string, customer: Omit<Customer, '_links'>): Promise<Customer> => {
  const response = await axios.put<Customer>(customerUrl, customer, {
    headers: {
      'Content-Type': 'application/json',
    },
  });
  return response.data;
};


export const addTraining = async (training: {
  date: string;
  activity: string;
  duration: number;
  customer: string;
}): Promise<void> => {
  await axios.post(`${API_BASE_URL}/trainings`, training, {
    headers: {
      'Content-Type': 'application/json',
    },
  });
};
