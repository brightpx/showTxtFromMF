/**
 * This file was generated from ShowTxtFromMF.xml
 * WARNING: All changes made to this file will be overwritten
 * @author Mendix Widgets Framework Team
 */
import { ActionValue, DynamicValue, EditableValue, ObjectItem } from "mendix";
import { Big } from "big.js";
import { CSSProperties } from "react";

export type SourceModeEnum = "dataSource" | "microflow";

export type DisplayModeEnum = "text" | "textbox";

export type BootstrapStyleEnum = "default" | "primary" | "success" | "info" | "inverse" | "warning" | "danger";

export type ShowtxtfrommfTypeEnum = "badge" | "label";

export interface ShowTxtFromMFContainerProps {
    name: string;
    class: string;
    style?: CSSProperties;
    tabIndex?: number;
    sourceMode: SourceModeEnum;
    textDataSource?: DynamicValue<ObjectItem>;
    valueAttribute?: EditableValue<string | Big>;
    textMicroflow: string;
    microflowParamObjectName: string;
    microflowParamName: string;
    microflowParamValue?: DynamicValue<string>;
    refreshInterval: number;
    showtxtfrommfValue: string;
    displayMode: DisplayModeEnum;
    showLabel: boolean;
    labelCaption?: DynamicValue<string>;
    bootstrapStyle: BootstrapStyleEnum;
    showtxtfrommfType: ShowtxtfrommfTypeEnum;
    onClickAction?: ActionValue;
}

export interface ShowTxtFromMFPreviewProps {
    /**
     * @deprecated Deprecated since version 9.18.0. Please use class property instead.
     */
    className: string;
    class: string;
    style: string;
    styleObject?: CSSProperties;
    readOnly: boolean;
    renderMode: "design" | "xray" | "structure";
    translate: (text: string) => string;
    sourceMode: SourceModeEnum;
    textDataSource: {} | { caption: string } | { type: string } | null;
    valueAttribute: string;
    textMicroflow: string;
    microflowParamObjectName: string;
    microflowParamName: string;
    microflowParamValue: string;
    refreshInterval: number | null;
    showtxtfrommfValue: string;
    displayMode: DisplayModeEnum;
    showLabel: boolean;
    labelCaption: string;
    bootstrapStyle: BootstrapStyleEnum;
    showtxtfrommfType: ShowtxtfrommfTypeEnum;
    onClickAction: {} | null;
}
