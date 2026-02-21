import { Pie, Bar } from 'react-chartjs-2';
import {
    Chart as ChartJS, ArcElement, Tooltip, Legend,
    CategoryScale, LinearScale, BarElement
} from 'chart.js';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement);

const COLORS = ['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444', '#06b6d4', '#ec4899'];

const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
        legend: {
            labels: { color: '#94a3b8', font: { size: 11 } }
        }
    }
};

const barOptions = {
    ...chartOptions,
    scales: {
        x: { ticks: { color: '#64748b' }, grid: { color: 'rgba(51,65,85,0.3)' } },
        y: { ticks: { color: '#64748b' }, grid: { color: 'rgba(51,65,85,0.3)' } }
    }
};

export default function AnalyticsCard({ title, data = [], type = 'pie' }) {
    if (!data || data.length === 0) {
        return (
            <div className="glass rounded-2xl p-5">
                <h3 className="text-slate-200 font-semibold text-sm mb-3">{title}</h3>
                <p className="text-slate-500 text-xs text-center py-8">No data available</p>
            </div>
        );
    }

    const labels = data.map(d => d._id || d.name || 'Unknown');
    const values = data.map(d => d.count || d.value || 0);
    const colors = labels.map((_, i) => COLORS[i % COLORS.length]);

    const chartData = {
        labels,
        datasets: [{
            data: values,
            backgroundColor: colors,
            borderColor: colors.map(c => c + '80'),
            borderWidth: 1,
        }]
    };

    return (
        <div className="glass rounded-2xl p-5">
            <h3 className="text-slate-200 font-semibold text-sm mb-4">{title}</h3>
            <div style={{ height: 200 }}>
                {type === 'pie' ? (
                    <Pie data={chartData} options={chartOptions} />
                ) : (
                    <Bar data={chartData} options={barOptions} />
                )}
            </div>
        </div>
    );
}
