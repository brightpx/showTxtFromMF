import { ReactElement, useCallback, useEffect, useId, useState } from "react";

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

// Module-level dedup state, shared by ALL instances of this widget and —
// crucially — SURVIVING REMOUNTS. When the surrounding Mendix data view
// refreshes it destroys and recreates this component, wiping every ref and
// useState value. With instance-level state each remount looked like a "first
// run" and fired the microflow again; the refresh triggered by the response
// caused another remount, producing an endless loop of identical XAS requests
// that cancel each other before their responses arrive (badge stays empty).
const lastRunByWidget = new Map<string, string>();
const pendingByWidget = new Map<string, boolean>();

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
        // Stable key for THIS widget placement across remounts: Mendix
        // injects friendlyId (e.g. "MyFirstModule.widget.ShowTxtFromMF4").
        const widgetKey = String(
            (props as unknown as { friendlyId?: string }).friendlyId ?? props.name
        );
        if (signature === lastRunByWidget.get(widgetKey)) {
            return;
        }
        // A previous identical call is still in flight; its callback will
        // render the result, so don't fire again.
        if (pendingByWidget.get(widgetKey)) {
            return;
        }
        lastRunByWidget.set(widgetKey, signature);
        pendingByWidget.set(widgetKey, true);
        // Mendix XAS request shape:
        // - Object parameter  -> { actionname, applyto: "selection", guids: [guid] }
        // - Primitive params  -> { actionname, applyto: "none", args: JSON.stringify({ name: value }) }
        //
        // IMPORTANT (verified live against Mendix 11): the runtime IGNORES
        // client-supplied primitive `args`. Every payload shape (string args,
        // object args, flat keys, "arguments" key, even omitting args
        // entirely) produces the SAME result as calling the microflow with an
        // empty parameter. Passing data reliably is therefore only possible
        // through an OBJECT parameter (guids). When an object parameter is
        // configured we always use the guids path; the args shape is kept
        // solely as a legacy fallback for older runtimes.
        const params: Record<string, unknown> =
            microflowParamObjectName && objectId
                ? { actionname: actionName, applyto: "selection", guids: [objectId] }
                : {
                      actionname: actionName,
                      applyto: "none",
                      args: JSON.stringify(microflowParamName ? { [microflowParamName]: paramValue } : {})
                  };
        if (process.env.NODE_ENV !== "production") {
            // eslint-disable-next-line no-console
            console.debug("[ShowTxtFromMF] mx.data.action params:", params);
        }
        // NOTE: results are applied even when this effect has already been
        // superseded (e.g. the refresh timer fired again mid-flight). With a
        // short refresh interval (e.g. 500ms) responses arrived AFTER the
        // cleanup ran, so gating on "cancelled" discarded every result and
        // left the badge permanently empty. React ignores setState on
        // unmounted components, so applying late results is safe.
        mx.data.action({
            params,
            callback: (result: unknown) => {
                pendingByWidget.set(widgetKey, false);
                setText(typeof result === "string" ? result : String(result ?? ""));
                setErrorText("");
            },
            error: (error: Error) => {
                pendingByWidget.set(widgetKey, false);
                setErrorText(error.message);
            }
        });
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
