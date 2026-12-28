import React from "react";
import Chart from "react-apexcharts";
import type { ApexOptions } from "apexcharts";
import { formatCompactIDR, formatIDR } from "../../utils/formatCurrency";

const baseFont = "Outfit, sans-serif";

export const IncomeExpenseAreaChart: React.FC<{
  categories: string[];
  incomeSeries: number[];
  expenseSeries: number[];
  height?: number;
}> = ({ categories, incomeSeries, expenseSeries, height = 300 }) => {
  const options: ApexOptions = {
    chart: {
      type: "area",
      fontFamily: baseFont,
      toolbar: { show: false },
      zoom: { enabled: false },
    },
    colors: ["#12B76A", "#F04438"],
    dataLabels: { enabled: false },
    stroke: { curve: "smooth", width: 2.5 },
    fill: {
      type: "gradient",
      gradient: { shadeIntensity: 1, opacityFrom: 0.35, opacityTo: 0.05 },
    },
    xaxis: {
      categories,
      axisBorder: { show: false },
      axisTicks: { show: false },
      labels: { style: { colors: "#667085", fontSize: "12px" } },
    },
    yaxis: {
      labels: {
        style: { colors: "#667085", fontSize: "12px" },
        formatter: (val) => formatCompactIDR(val),
      },
    },
    tooltip: {
      y: { formatter: (val) => formatIDR(val) },
    },
    legend: { position: "top", horizontalAlign: "right" },
    grid: { borderColor: "#E4E7EC", strokeDashArray: 4 },
  };

  return (
    <Chart
      options={options}
      series={[
        { name: "Income", data: incomeSeries },
        { name: "Expense", data: expenseSeries },
      ]}
      type="area"
      height={height}
    />
  );
};

export const CashFlowBarChart: React.FC<{
  categories: string[];
  data: number[];
  seriesName?: string;
  height?: number;
}> = ({ categories, data, seriesName = "Net Cash Flow", height = 300 }) => {
  const options: ApexOptions = {
    chart: {
      type: "bar",
      fontFamily: baseFont,
      toolbar: { show: false },
    },
    plotOptions: {
      bar: {
        borderRadius: 6,
        columnWidth: "48%",
        colors: {
          ranges: [
            { from: -100_000_000_000, to: -1, color: "#F04438" },
            { from: 0, to: 100_000_000_000, color: "#465FFF" },
          ],
        },
      },
    },
    dataLabels: { enabled: false },
    xaxis: {
      categories,
      axisBorder: { show: false },
      axisTicks: { show: false },
      labels: { style: { colors: "#667085", fontSize: "12px" } },
    },
    yaxis: {
      labels: {
        style: { colors: "#667085", fontSize: "12px" },
        formatter: (val) => formatCompactIDR(val),
      },
    },
    tooltip: { y: { formatter: (val) => formatIDR(val) } },
    grid: { borderColor: "#E4E7EC", strokeDashArray: 4 },
  };

  return (
    <Chart
      options={options}
      series={[{ name: seriesName, data }]}
      type="bar"
      height={height}
    />
  );
};

export const CategoryDonutChart: React.FC<{
  labels: string[];
  series: number[];
  colors?: string[];
  height?: number;
}> = ({
  labels,
  series,
  colors = ["#465FFF", "#12B76A", "#FB6514", "#7A5AF8", "#0BA5EC", "#F04438", "#F79009"],
  height = 280,
}) => {
  const hasData = series.some((v) => v > 0);
  const safeLabels = hasData ? labels : ["Belum ada data"];
  const safeSeries = hasData ? series : [1];

  const options: ApexOptions = {
    chart: { type: "donut", fontFamily: baseFont },
    labels: safeLabels,
    colors: hasData ? colors : ["#E4E7EC"],
    legend: { position: "bottom", fontSize: "12px" },
    dataLabels: { enabled: false },
    plotOptions: {
      pie: {
        donut: {
          size: "68%",
          labels: {
            show: true,
            total: {
              show: true,
              label: "Total",
              formatter: () =>
                hasData ? formatCompactIDR(series.reduce((a, b) => a + b, 0)) : "Rp0",
            },
          },
        },
      },
    },
    tooltip: {
      y: { formatter: (val) => (hasData ? formatIDR(val) : "Rp0") },
    },
  };

  return <Chart options={options} series={safeSeries} type="donut" height={height} />;
};

export const NetWorthLineChart: React.FC<{
  categories: string[];
  series: number[];
  seriesName?: string;
  secondarySeries?: { name: string; data: number[] };
  height?: number;
}> = ({ categories, series, seriesName = "Net Worth", secondarySeries, height = 290 }) => {
  const options: ApexOptions = {
    chart: {
      type: "line",
      fontFamily: baseFont,
      toolbar: { show: false },
      zoom: { enabled: false },
    },
    colors: secondarySeries ? ["#12B76A", "#F04438"] : ["#465FFF"],
    stroke: { curve: "smooth", width: 3 },
    markers: { size: 4 },
    xaxis: {
      categories,
      axisBorder: { show: false },
      axisTicks: { show: false },
      labels: { style: { colors: "#667085", fontSize: "12px" } },
    },
    yaxis: {
      labels: {
        style: { colors: "#667085", fontSize: "12px" },
        formatter: (val) => formatCompactIDR(val),
      },
    },
    tooltip: { y: { formatter: (val) => formatIDR(val) } },
    legend: { position: "top", horizontalAlign: "right" },
    grid: { borderColor: "#E4E7EC", strokeDashArray: 4 },
  };

  const chartSeries = secondarySeries
    ? [
        { name: seriesName, data: series },
        { name: secondarySeries.name, data: secondarySeries.data },
      ]
    : [{ name: seriesName, data: series }];

  return <Chart options={options} series={chartSeries} type="line" height={height} />;
};

export const HorizontalBarChart: React.FC<{
  categories: string[];
  data: number[];
  seriesName?: string;
  color?: string;
  height?: number;
}> = ({
  categories,
  data,
  seriesName = "Total",
  color = "#F04438",
  height = 280,
}) => {
  const options: ApexOptions = {
    chart: {
      type: "bar",
      fontFamily: baseFont,
      toolbar: { show: false },
    },
    colors: [color],
    plotOptions: {
      bar: { horizontal: true, borderRadius: 6, barHeight: "55%" },
    },
    dataLabels: { enabled: false },
    xaxis: {
      categories,
      labels: {
        style: { colors: "#667085", fontSize: "12px" },
        formatter: (val) => formatCompactIDR(Number(val)),
      },
    },
    yaxis: {
      labels: { style: { colors: "#475467", fontSize: "12px" } },
    },
    tooltip: { y: { formatter: (val) => formatIDR(val) } },
    grid: { borderColor: "#E4E7EC", strokeDashArray: 4 },
  };

  return (
    <Chart
      options={options}
      series={[{ name: seriesName, data }]}
      type="bar"
      height={height}
    />
  );
};
