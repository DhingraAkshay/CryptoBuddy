import React from 'react';
import { LineChart, Line, ResponsiveContainer, YAxis } from 'recharts';

interface SparklineProps {
    data: number[];
    isPositive: boolean;
}

const Sparkline: React.FC<SparklineProps> = ({ data, isPositive }) => {
    // Format data for Recharts
    const chartData = data.map((val, index) => ({ i: index, pv: val }));
    const color = isPositive ? '#22c55e' : '#ef4444'; // Green-500 or Red-500

    return (
        <div className="h-10 w-28">
            <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                    <YAxis domain={['dataMin', 'dataMax']} hide={true} />
                    <Line
                        type="monotone"
                        dataKey="pv"
                        stroke={color}
                        strokeWidth={2}
                        dot={false}
                        isAnimationActive={false} // Performance
                    />
                </LineChart>
            </ResponsiveContainer>
        </div>
    );
};

export default Sparkline;
