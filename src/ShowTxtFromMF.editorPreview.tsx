import { ReactElement } from "react";

import { parseInlineStyle } from "@mendix/pluggable-widgets-tools";

import { BadgeSample, BadgeSampleProps } from "./components/BadgeSample";
import { TextInputSample } from "./components/TextInputSample";
import { ShowTxtFromMFPreviewProps } from "../typings/ShowTxtFromMFProps";

function parentInline(node?: HTMLElement | null): void {
    // Temporary fix, the web modeler add a containing div, to render inline we need to change it.
    if (node && node.parentElement && node.parentElement.parentElement) {
        node.parentElement.parentElement.style.display = "inline-block";
    }
}

function transformProps(props: ShowTxtFromMFPreviewProps): BadgeSampleProps {
    return {
        type: props.showtxtfrommfType,
        bootstrapStyle: props.bootstrapStyle,
        className: props.className,
        clickable: false,
        style: parseInlineStyle(props.style),
        defaultValue: props.showtxtfrommfValue ? props.showtxtfrommfValue : "",
        value: props.showtxtfrommfValue ? props.showtxtfrommfValue : "Text from data source"
    };
}

export function preview(props: ShowTxtFromMFPreviewProps): ReactElement {
    if (props.displayMode === "textbox") {
        return (
            <div ref={parentInline}>
                <TextInputSample
                    label={
                        props.showLabel && props.labelCaption && typeof props.labelCaption === "string"
                            ? props.labelCaption
                            : undefined
                    }
                    value="Text from data source / microflow"
                />
            </div>
        );
    }
    return (
        <div ref={parentInline}>
            <BadgeSample {...transformProps(props)}></BadgeSample>
        </div>
    );
}

export function getPreviewCss(): string {
    return require("./ui/ShowTxtFromMF.css");
}
