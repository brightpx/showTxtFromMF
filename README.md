# ShowTxtFromMF

A [Mendix](https://www.mendix.com/) pluggable widget that displays text from a **Data source** attribute or directly from the **return value of a Microflow / Nanoflow**.

Built for **Mendix 11** (React 19, pluggable widgets API).

## Features

- **Two source modes**
  - *Data source* — display an attribute (String, Enum, Integer, Decimal, Long) of the object returned by a data source (microflow / nanoflow / association / context).
  - *Microflow returns String* — call a microflow or nanoflow via `mx.data.action` and render its String return value.
- **Object & primitive parameters** — pass an object (GUID resolved from the data source) and/or a primitive value (Mendix expression) to the microflow.
- **Auto refresh** — optionally re-call the microflow every N milliseconds so the displayed value stays up to date.
- **Render modes** — badge / label with Bootstrap styling, or a read-only textbox with optional label.
- **On click action** — trigger any Mendix action when the widget is clicked.
- **Offline capable** and safe against repeated renders (deduplicates microflow calls when inputs are unchanged).

## Usage

1. Place **Show Txt From MF** on a page inside a data view / context.
2. Choose a **Source mode**:
   - `Data source` → set **Data source** and pick the **Attribute (path)** to display.
   - `Microflow returns String` → set **Microflow name** (fully qualified, e.g. `MyFirstModule.ACT_ConcatAddress`). The microflow must return a **String**.
3. *(Microflow mode)* Configure parameters:
   - **Object parameter name** — name of the microflow parameter receiving an object; its GUID comes from the **Data source**.
   - **Parameter name** + **Parameter value** — pass a primitive using a Mendix expression (e.g. `'Bangkok'`).
4. *(Optional)* Set **Refresh interval (ms)** (e.g. `5000`) to auto-refresh; `0` disables it.
5. *(Optional)* Configure **Default value**, render mode, styling and the **On click action**.

## Properties

| Property | Description |
| --- | --- |
| Source mode | Where the displayed text comes from: data source attribute or microflow return value |
| Data source | Object source used both to read the attribute and to resolve the GUID passed to the microflow |
| Attribute (path) | Attribute to display (data source mode) |
| Microflow name | Fully qualified microflow/nanoflow name returning a String (microflow mode) |
| Object parameter name | Microflow parameter receiving the object from the data source |
| Parameter name / Parameter value | Primitive parameter passed as a Mendix expression |
| Refresh interval (ms) | Auto re-call interval; `0` = only on input change |
| Default value | Placeholder shown while loading or when empty |
| Render mode | Text/badge or read-only textbox |
| Show label / Label caption | Optional label above the textbox |
| Style / Type | Bootstrap style (`default`, `primary`, `success`, …) and Badge/Label rendering |
| On click action | Action executed when the widget is clicked |

## Demo project

Coming soon.

## Issues, suggestions and feature requests

Please use the [GitHub issue tracker](../../issues).

## Development and contribution

1. Install NPM package dependencies:

   ```bash
   npm install
   ```

   If you use NPM v7.x.x (check with `npm -v`), run:

   ```bash
   npm install --legacy-peer-deps
   ```

2. Run `npm start` to watch for code changes. On every change:

   - the widget will be bundled;
   - the bundle will be included in a `dist` folder in the root directory of the project;
   - the bundle will be included in the `deployment` and `widgets` folder of the Mendix test project.

3. Other useful scripts:

   ```bash
   npm run dev        # dev server (web)
   npm run build      # production build
   npm run lint       # lint sources
   npm run release    # build the .mpk package
   ```

## License

Licensed under the [Apache License 2.0](LICENSE).
