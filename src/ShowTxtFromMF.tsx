import { ReactElement, useCallback, useEffect, useId, useRef, useState } from "react";

import { ShowTxtFromMFContainerProps } from "../typings/ShowTxtFromMFProps";
import { BadgeSample } from "./components/BadgeSample";
import { TextInputSample } from "./components/TextInputSample";
import "./ui/ShowTxtFromMF.css";

// Mendix 11 client API. mx.ui.action was removed in Mendix 11; microflows
// are executed through mx.data.action({ params, context, callback, error }).
interface MxDataLike {
    data?: {
        action?: (args: {
            params: Record<string, unknown>;
            origin?: string;
            callback?: (result: unknown) => void;
            error?: (error: Error) => void;
        }) => void;
    };
}

function getMx(): MxDataLike | undefined {
    return (window as unknown as { mx?: MxDataLike }).mx;
}

export function ShowTxtFromMF(props: ShowTxtFromMFContainerProps): ReactElement {
    const {
        showtxtfrommfType,
        showtxtfrommfValue,
        valueAttribute,
        onClickAction,
        style,
        bootstrapStyle,
        displayMode,
        showLabel,
        labelCaption,
        sourceMode,
        textMicroflow,
        microflowParamName,
        microflowParamValue,
        microflowParamObjectName,
        textDataSource,
        refreshInterval
    } = props;

    const [text, setText] = useState<string>("");
    const [errorText, setErrorText] = useState<string>("");
    // Incremented by the refresh timer below; changing it re-runs the
    // microflow effect even when all other inputs are unchanged.
    const [refreshTick, setRefreshTick] = useState<number>(0);
    // Signature of the last executed microflow call. ReferenceValue/DynamicValue
    // props are re-created on every render, so depending on their object
    // identity alone would re-trigger the effect endlessly and flood the
    // Mendix client action queue (freezing all popups). We compare actual
    // input values instead and skip the call when nothing changed.
    const lastRunSignatureRef = useRef<string>("");

    // Auto-refresh timer (microflow mode only). refreshInterval is in
    // milliseconds; 0 or a negative value disables the timer.
    useEffect(() => {
        if (sourceMode !== "microflow" || !refreshInterval || refreshInterval <= 0) {
            return;
        }
        const timerId = window.setInterval(() => setRefreshTick(tick => tick + 1), refreshInterval);
        return () => window.clearInterval(timerId);
    }, [sourceMode, refreshInterval]);

    // Mode "microflow": call the selected microflow/nanoflow (which returns a
    // String) via the Mendix client and show its return value.
    useEffect(() => {
        if (sourceMode !== "microflow") {
            return;
        }
        const actionName = typeof textMicroflow === "string" ? textMicroflow : "";
        if (!actionName) {
            return;
        }
        const mx = getMx();
        if (!mx || !mx.data || !mx.data.action) {
            // Defer to avoid synchronous setState inside the effect.
            setTimeout(() => setErrorText("Mendix client API (mx.data.action) is not available"), 0);
            return;
        }
        let cancelled = false;
        // Build the params object when a parameter name is configured.
        // The value expression is evaluated by the Mendix runtime and
        // exposed as a DynamicValue (string in the container props).
        const paramValue =
            microflowParamName && microflowParamValue && microflowParamValue.status === "available"
                ? String(microflowParamValue.value ?? "")
                : "";
        // Object parameter: the GUID of the object to pass is taken directly
        // from the data source value (textDataSource). We deliberately do NOT
        // use an `association` property here: in Mendix 11 an association
        // property waits for the selectable-objects data source to publish its
        // item list, which single-object sources (Context / association /
        // microflow returning one object) never do. That leaves the internal
        // firstLoadDone flag permanently false and blocks Mendix modal popups
        // from ever opening (isReadyToShow never fires).
        let objectId = "";
        if (microflowParamObjectName) {
            const dsAvailable = textDataSource && textDataSource.status === "available";
            objectId = dsAvailable ? textDataSource?.value?.id ?? "" : "";
            if (!objectId) {
                // The data source object is not available yet; skip calling
                // the microflow until it becomes available.
                return;
            }
        }
        // Skip the call when all inputs are unchanged since the last run.
        // refreshTick is part of the signature so each timer tick re-runs
        // the microflow even when nothing else changed.
        const signature = JSON.stringify([
            actionName,
            microflowParamName ?? "",
            paramValue,
            microflowParamObjectName ?? "",
            objectId,
            refreshTick
        ]);
        if (signature === lastRunSignatureRef.current) {
            return;
        }
        lastRunSignatureRef.current = signature;
        // Mendix 11 XAS request shape:
        // - Object parameter  -> { actionname, applyto: "selection", guids: [guid] }
        // - Primitive params  -> { actionname, args: JSON.stringify({ name: value }) }
        const params: Record<string, unknown> =
            objectId && !microflowParamName
                ? { actionname: actionName, applyto: "selection", guids: [objectId] }
                : {
                      actionname: actionName,
                      args: JSON.stringify({
                          ...(microflowParamName ? { [microflowParamName]: paramValue } : {}),
                          ...(objectId ? { [microflowParamObjectName]: objectId } : {})
                      })
                  };
        mx.data.action({
            params,
            callback: (result: unknown) => {
                if (!cancelled) {
                    setText(typeof result === "string" ? result : String(result ?? ""));
                    setErrorText("");
                }
            },
            error: (error: Error) => {
                if (!cancelled) {
                    setErrorText(error.message);
                }
            }
        });
        return () => {
            cancelled = true;
        };
    }, [
        sourceMode,
        textMicroflow,
        microflowParamName,
        microflowParamValue,
        microflowParamObjectName,
        textDataSource,
        refreshTick
    ]);

    const onClickHandler = useCallback(() => {
        if (onClickAction && onClickAction.canExecute) {
            onClickAction.execute();
        }
    }, [onClickAction]);

    const displayValue =
        sourceMode === "microflow"
            ? text || errorText
            : valueAttribute && valueAttribute.status === "available"
            ? valueAttribute.displayValue
            : "";

    const inputId = useId();

    if (displayMode === "textbox") {
        return (
            <TextInputSample
                id={inputId}
                labelId={inputId}
                label={showLabel && labelCaption && labelCaption.value ? labelCaption.value : undefined}
                className={props.class}
                style={style}
                value={displayValue || (showtxtfrommfValue ? showtxtfrommfValue : "")}
            />
        );
    }

    return (
        <BadgeSample
            type={showtxtfrommfType}
            bootstrapStyle={bootstrapStyle}
            className={props.class}
            clickable={!!onClickAction}
            defaultValue={showtxtfrommfValue ? showtxtfrommfValue : ""}
            onClickAction={onClickHandler}
            style={style}
            value={displayValue}
        />
    );
}
