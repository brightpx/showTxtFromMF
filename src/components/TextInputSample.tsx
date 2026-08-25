import { ReactElement, CSSProperties } from "react";

export interface TextInputSampleProps {
    id?: string;
    className?: string;
    style?: CSSProperties;
    value: string;
    label?: string;
    labelId?: string;
}

/**
 * Renders a read-only text box with an optional label, using the same
 * markup/classes as a Mendix read-only text box.
 */
export function TextInputSample(props: TextInputSampleProps): ReactElement {
    const { id, className, style, value, label, labelId } = props;
    const input = (
        <div
            className={`mx-textbox form-group no-columns widget-showtxtfrommf-textbox ${className ?? ""}`}
            style={style}
        >
            <input
                id={id}
                type="text"
                className="form-control"
                readOnly
                aria-readonly="true"
                aria-labelledby={label && labelId ? `${labelId}-label` : undefined}
                value={value}
            />
        </div>
    );
    if (!label) {
        return input;
    }
    return (
        <div className={`form-group no-columns ${className ?? ""}`}>
            <label className="control-label" htmlFor={id} id={labelId ? `${labelId}-label` : undefined}>
                {label}
            </label>
            {input}
        </div>
    );
}
