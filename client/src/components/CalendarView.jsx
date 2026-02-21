import { Calendar, momentLocalizer } from 'react-big-calendar';
import moment from 'moment';
import 'react-big-calendar/lib/css/react-big-calendar.css';

const localizer = momentLocalizer(moment);

export default function CalendarView({ bookings = [] }) {
    const events = bookings
        .filter(b => b.status === 'Approved')
        .map(b => ({
            id: b._id || b.id,
            title: `${b.purpose}${b.resource ? ' — ' + b.resource.name : ''}`,
            start: new Date(b.startTime),
            end: new Date(b.endTime),
        }));

    return (
        <div className="glass rounded-2xl p-5">
            <h3 className="text-slate-200 font-semibold text-sm mb-4">My Calendar</h3>
            <div style={{ height: 400 }}>
                <Calendar
                    localizer={localizer}
                    events={events}
                    startAccessor="start"
                    endAccessor="end"
                    style={{ height: '100%' }}
                    views={['month', 'week', 'day']}
                    defaultView="month"
                />
            </div>
        </div>
    );
}
