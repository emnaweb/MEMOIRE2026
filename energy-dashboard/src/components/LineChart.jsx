import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    Tooltip,
    ResponsiveContainer
} from "recharts";

const data = [

    { name: "Mon", value: 400 },
    { name: "Tue", value: 300 },
    { name: "Wed", value: 600 },
    { name: "Thu", value: 200 },
    { name: "Fri", value: 700 }

];

export default function EnergyChart() {

    return (

        <ResponsiveContainer
            width="100%"
            height={300}
        >

            <LineChart data={data}>

                <XAxis dataKey="name" />

                <YAxis />

                <Tooltip />

                <Line
                    type="monotone"
                    dataKey="value"
                />

            </LineChart>

        </ResponsiveContainer>

    );

}