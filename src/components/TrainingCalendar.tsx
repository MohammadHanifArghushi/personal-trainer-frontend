import { useEffect, useState, useCallback } from 'react';
import { Calendar, dateFnsLocalizer, Views } from 'react-big-calendar';
import type { View } from 'react-big-calendar';
import { format, parse, startOfWeek, getDay } from 'date-fns';
import { enUS } from 'date-fns/locale/en-US';
import { Paper, Box, Typography } from '@mui/material';
import { fetchTrainingsWithCustomers } from '../services/api';
import type { TrainingWithCustomer } from '../types';
import 'react-big-calendar/lib/css/react-big-calendar.css';

const locales = {
  'en-US': enUS,
};

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek: () => startOfWeek(new Date(), { weekStartsOn: 0 }),
  getDay,
  locales,
});

interface CalendarEvent {
  id: number;
  title: string;
  start: Date;
  end: Date;
  resource?: TrainingWithCustomer;
}

export default function TrainingCalendar() {
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [currentView, setCurrentView] = useState<View>(Views.MONTH);

  useEffect(() => {
    loadTrainings();
  }, []);

  const loadTrainings = async () => {
    try {
      setLoading(true);
      const trainings = await fetchTrainingsWithCustomers();
      
      // filtering out trainings without customer data to avoid issues in calendar view
      const validTrainings = trainings.filter(training => training.customer !== null);
      
      const calendarEvents: CalendarEvent[] = validTrainings.map((training) => {
        const startDate = new Date(training.date);
        const endDate = new Date(startDate.getTime() + training.duration * 60000); // we have to get the duration in minutes
        
        return {
          id: training.id,
          title: `${training.activity} - ${training.customer.firstname} ${training.customer.lastname}`,
          start: startDate,
          end: endDate,
          resource: training,
        };
      });
      
      setEvents(calendarEvents);
    } catch (error) {
      console.error('Error loading trainings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleNavigate = useCallback((newDate: Date) => {
    setCurrentDate(newDate);
  }, []);

  const handleViewChange = useCallback((newView: View) => {
    setCurrentView(newView);
  }, []);

  const handleSelectEvent = useCallback((event: CalendarEvent) => {
    if (event.resource) {
      const training = event.resource;
      alert(
        `Training Details:\n\n` +
        `Activity: ${training.activity}\n` +
        `Customer: ${training.customer.firstname} ${training.customer.lastname}\n` +
        `Duration: ${training.duration} minutes\n` +
        `Date: ${format(new Date(training.date), 'dd.MM.yyyy HH:mm')}`
      );
    }
  }, []);

  return (
    <Box sx={{ height: 'calc(100vh - 64px)', width: '100%' }}>
      <Paper sx={{ height: '100%', width: '100%', borderRadius: 0 }}>
        {loading && (
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
            <Typography>Loading trainings...</Typography>
          </Box>
        )}
        {!loading && (
          <Calendar
            localizer={localizer}
            events={events}
            startAccessor="start"
            endAccessor="end"
            style={{ height: '100%' }}
            views={[Views.MONTH, Views.WEEK, Views.DAY]}
            view={currentView}
            onView={handleViewChange}
            date={currentDate}
            onNavigate={handleNavigate}
            onSelectEvent={handleSelectEvent}
            popup
            selectable
            toolbar
          />
        )}
      </Paper>
    </Box>
  );
}
