import { Chart, ChartTypeRegistry } from "chart.js";

import SettingsItemOverrideComponent from "src/ui/obsidian-ui-components/content-container/settings-page/statistics-page/settings-item-override-component";

/**
 * Represents a chart component.
 *
 * @class ChartComponent
 * @extends {SettingsItemOverrideComponent}
 */
export default class ChartComponent extends SettingsItemOverrideComponent {
    private canvasContainerEl: HTMLDivElement;
    private canvasEl: HTMLCanvasElement;
    private summaryEl: HTMLDivElement;
    private chart: Chart;

    private type: keyof ChartTypeRegistry;
    private isDestroyed = false;
    private themeObserver: MutationObserver | null = null;

    constructor(
        parentContainerEl: HTMLElement,
        canvasId: string,
        summaryId: string,
        type: keyof ChartTypeRegistry,
        title: string,
        subtitle: string,
        labels: string[],
        data: number[],
        summary: string,
        seriesTitle = "",
        xAxisTitle = "",
        yAxisTitle = "",
    ) {
        super(parentContainerEl);
        this.type = type;
        this.containerEl.addClass("sr-chart-container");
        this.canvasContainerEl = this.containerEl.createDiv();
        this.canvasContainerEl.addClass("sr-chart-canvas-container");
        this.canvasEl = this.canvasContainerEl.createEl("canvas");
        this.canvasEl.id = canvasId;
        this.summaryEl = this.containerEl.createDiv();
        this.summaryEl.id = summaryId;

        const { textColor, mutedColor, gridColor, backgroundPrimary } = this.readThemeColors();

        Chart.defaults.color = textColor;

        let scales = {};
        let backgroundColor = ["#2196f3"];

        if (type !== "pie") {
            scales = {
                x: {
                    title: {
                        display: xAxisTitle !== "",
                        text: xAxisTitle,
                        color: textColor,
                    },
                    ticks: {
                        color: mutedColor,
                    },
                    grid: {
                        color: gridColor,
                    },
                },
                y: {
                    title: {
                        display: yAxisTitle !== "",
                        text: yAxisTitle,
                        color: textColor,
                    },
                    ticks: {
                        color: mutedColor,
                    },
                    grid: {
                        color: gridColor,
                    },
                },
            };
        } else {
            backgroundColor = ["#2196f3", "#4caf50", "green"];
        }

        const shouldFilter = canvasId === "forecastChart" || canvasId === "intervalsChart";

        const statsChart = new Chart(this.canvasEl, {
            type,
            data: {
                labels: shouldFilter ? labels.slice(0, 31) : labels,
                datasets: [
                    {
                        label: seriesTitle,
                        backgroundColor,
                        borderColor: type === "pie" ? backgroundPrimary : undefined,
                        data: shouldFilter ? data.slice(0, 31) : data,
                        borderRadius: 4,
                    },
                ],
            },
            options: {
                scales,
                plugins: {
                    title: {
                        display: title !== "",
                        text: title,
                        font: {
                            size: 22,
                        },
                        color: textColor,
                    },
                    subtitle: {
                        display: subtitle !== "",
                        text: subtitle,
                        font: {
                            size: 16,
                            style: "italic",
                        },
                        color: textColor,
                        padding: { top: 0, bottom: 24 },
                    },
                    legend: {
                        display: false,
                    },
                },
                aspectRatio: 2,
                responsive: true,
                animation: {
                    duration: 0,
                },
            },
        });

        if (shouldFilter) {
            const chartPeriodEl = this.canvasEl.ownerDocument.getElementById(
                "sr-chart-period",
            ) as HTMLSelectElement | null;
            chartPeriodEl?.addEventListener("change", () => {
                let filteredLabels, filteredData;
                const chartPeriod = chartPeriodEl.value;
                if (chartPeriod === "month") {
                    filteredLabels = labels.slice(0, 31);
                    filteredData = data.slice(0, 31);
                } else if (chartPeriod === "quarter") {
                    filteredLabels = labels.slice(0, 91);
                    filteredData = data.slice(0, 91);
                } else if (chartPeriod === "year") {
                    filteredLabels = labels.slice(0, 366);
                    filteredData = data.slice(0, 366);
                } else {
                    filteredLabels = labels;
                    filteredData = data;
                }

                statsChart.data.labels = filteredLabels;
                statsChart.data.datasets[0] = {
                    ...statsChart.data.datasets[0],
                    label: seriesTitle,
                    backgroundColor,
                    data: filteredData,
                };
                statsChart.update();
            });
        }

        this.summaryEl.setText(summary);
        this.summaryEl.setCssProps({
            "text-align": canvasId === "cardTypesChart" ? "right" : "center",
        });
        this.chart = statsChart;

        const doc = this.canvasEl.ownerDocument;
        const win = doc.defaultView ?? activeWindow;
        const scheduleThemeUpdate = () => {
            win.requestAnimationFrame(() => {
                if (!this.isDestroyed) {
                    this.updateThemeColors();
                }
            });
        };

        scheduleThemeUpdate();
        if (doc.body && typeof MutationObserver !== "undefined") {
            this.themeObserver = new MutationObserver(scheduleThemeUpdate);
            this.themeObserver.observe(doc.body, {
                attributes: true,
                attributeFilter: ["class"],
            });
        }
    }

    private readThemeColors(): {
        textColor: string;
        mutedColor: string;
        gridColor: string;
        backgroundPrimary: string;
    } {
        const doc = this.canvasEl.ownerDocument;
        const win = doc.defaultView ?? activeWindow;
        const containerStyle = win.getComputedStyle(this.containerEl);
        const canvasContainerStyle = win.getComputedStyle(this.canvasContainerEl);
        const textColor = containerStyle.color;
        const mutedColor = canvasContainerStyle.color || textColor;
        const gridColor = containerStyle.borderTopColor;
        const backgroundPrimary = containerStyle.outlineColor;
        return { textColor, mutedColor, gridColor, backgroundPrimary };
    }

    public updateThemeColors(): void {
        if (this.isDestroyed || !this.chart) return;

        const { textColor, mutedColor, gridColor, backgroundPrimary } = this.readThemeColors();
        Chart.defaults.color = textColor;

        if (this.chart.options.plugins?.title) {
            this.chart.options.plugins.title.color = textColor;
        }
        if (this.chart.options.plugins?.subtitle) {
            this.chart.options.plugins.subtitle.color = textColor;
        }

        if (this.type !== "pie" && this.chart.options.scales) {
            const xScale = this.chart.options.scales.x;
            const yScale = this.chart.options.scales.y;
            if (xScale) {
                if ("title" in xScale && xScale.title) xScale.title.color = textColor;
                if (xScale.ticks) xScale.ticks.color = mutedColor;
                if (xScale.grid) xScale.grid.color = gridColor;
            }
            if (yScale) {
                if ("title" in yScale && yScale.title) yScale.title.color = textColor;
                if (yScale.ticks) yScale.ticks.color = mutedColor;
                if (yScale.grid) yScale.grid.color = gridColor;
            }
        } else if (this.type === "pie" && this.chart.data.datasets[0]) {
            this.chart.data.datasets[0].borderColor = backgroundPrimary;
        }

        this.chart.update("none");
    }

    public destroy(): void {
        this.isDestroyed = true;
        if (this.themeObserver) {
            this.themeObserver.disconnect();
            this.themeObserver = null;
        }
        if (this.chart) this.chart.destroy();
        this.containerEl.empty();
    }
}
