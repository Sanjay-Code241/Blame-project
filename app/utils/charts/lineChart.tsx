
import React, { useEffect, useState } from 'react';
import { Bar, Line, Chart } from 'react-chartjs-2';
import { CategoryScale, Chart as ChartJS, LinearScale } from 'chart.js/auto'
import { apiCall } from '../ApiProvider';

const ChartComponent = ({ trend }: { trend: string }) => {

    type plot = {
        data: number[]
        timeLabels: string[]
    }

    const [trends, setTrends] = useState<plot>()

    useEffect(() => {
        const t4 = (async () => {
            const res = await apiCall({ _type: 'GET', path: '/trends', query: { type: trend } })
            const newTrends: plot = { data: [], timeLabels: [] }
            if (trend == 'asset') {
                res.data.forEach((t: { Value: number, CreatedAt: string }) => {
                    newTrends.data.push(t.Value)
                    newTrends.timeLabels.push(new Date(t.CreatedAt).toISOString())
                })
            } else {
                res.data.forEach((t: { Asset: { Value: number, Qty: number, CreatedAt: string } }) => {
                    newTrends.data.push(t.Asset.Qty * t.Asset.Value)
                    newTrends.timeLabels.push(new Date(t.Asset.CreatedAt).toISOString())
                })
            }
            setTrends(newTrends)
        })()
    }, [])

    ChartJS.register(
        CategoryScale,
        LinearScale
    )

    return <Line
        data={{
            labels: trends?.timeLabels,
            datasets: [
                {
                    label: '',
                    data: trends?.data ?? [1, 2, 3],
                },
            ],
        }}
    />
};

export default ChartComponent;
