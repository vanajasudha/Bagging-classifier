declare module 'react-plotly.js' {
    import * as React from 'react';

    interface PlotParams {
        data: any[];
        layout?: any;
        frames?: any[];
        config?: any;
        revision?: number;
        onInitialized?: (figure: any, graphDiv: HTMLElement) => void;
        onUpdate?: (figure: any, graphDiv: HTMLElement) => void;
        onPurge?: (figure: any, graphDiv: HTMLElement) => void;
        onError?: (err: any) => void;
        onRelayout?: (eventData: any) => void;
        onRestyle?: (eventData: any) => void;
        onRedraw?: () => void;
        onSelected?: (eventData: any) => void;
        onDeselect?: () => void;
        onHover?: (eventData: any) => void;
        onUnhover?: (eventData: any) => void;
        onClick?: (eventData: any) => void;
        onDoubleClick?: (eventData: any) => void;
        onAnimationInterrupt?: () => void;
        onAnimated?: () => void;
        onLegendClick?: (eventData: any) => boolean | void;
        onLegendDoubleClick?: (eventData: any) => boolean | void;
        onSliderChange?: (eventData: any) => void;
        onSliderStart?: (eventData: any) => void;
        onSliderEnd?: (eventData: any) => void;
        onBeforeExport?: () => void;
        onAfterExport?: () => void;
        onBeforePlot?: () => void;
        onAfterPlot?: () => void;
        onPlotlyClick?: (eventData: any) => void;
        onPlotlyHover?: (eventData: any) => void;
        onPlotlyUnhover?: (eventData: any) => void;
        onPlotlySelected?: (eventData: any) => void;
        onPlotlyDeselect?: () => void;
        onPlotlyDoubleClick?: (eventData: any) => void;
        onPlotlyRelayout?: (eventData: any) => void;
        onPlotlyRestyle?: (eventData: any) => void;
        onPlotlyRedraw?: () => void;
        onPlotlyAnimationInterrupt?: () => void;
        onPlotlyAnimated?: () => void;
        onPlotlyLegendClick?: (eventData: any) => boolean | void;
        onPlotlyLegendDoubleClick?: (eventData: any) => boolean | void;
        onPlotlySliderChange?: (eventData: any) => void;
        onPlotlySliderStart?: (eventData: any) => void;
        onPlotlySliderEnd?: (eventData: any) => void;
        onPlotlyBeforeExport?: () => void;
        onPlotlyAfterExport?: () => void;
        onPlotlyBeforePlot?: () => void;
        onPlotlyAfterPlot?: () => void;
        useResizeHandler?: boolean;
        style?: React.CSSProperties;
        className?: string;
        divId?: string;
    }

    const Plot: React.ComponentType<PlotParams>;
    export default Plot;
}