import * as vscode from "vscode"

const DEFAULT_LABEL_FORMAT = "{index}/{total}"
const DEFAULT_LABEL_CSS =
    "none; position: absolute; transform: translateX(2px); font-size: 0.375em; line-height: 1; padding: 2px; border-radius: 4px; border: 1px solid var(--vscode-editorHoverWidget-border);"

let decorationType: vscode.TextEditorDecorationType | undefined
let currentLabelFormat = DEFAULT_LABEL_FORMAT
let currentLabelCss = DEFAULT_LABEL_CSS

const getLabelFormat = (): string => {
    const config = vscode.workspace.getConfiguration("multiCursorCount")
    const customFormat = config
        .get<string>("labelFormat")
        ?.replace(/\r?\n/g, "")
        .trim()

    return customFormat || DEFAULT_LABEL_FORMAT
}

const getLabelCss = (): string => {
    const config = vscode.workspace.getConfiguration("multiCursorCount")
    const customCss = config
        .get<string>("labelCss")
        ?.replace(/\r?\n/g, "")
        .trim()

    if (!customCss) {
        return DEFAULT_LABEL_CSS
    }

    return `${DEFAULT_LABEL_CSS} ${customCss}`
}

const formatLabel = (index: number, total: number, format: string): string => {
    return format
        .replace(/{index}/g, String(index))
        .replace(/{total}/g, String(total))
}

const updateDecorations = (editor: vscode.TextEditor | undefined): void => {
    if (!editor || !decorationType) {
        return
    }

    const selections = editor.selections
    const total = selections.length

    if (total <= 1) {
        editor.setDecorations(decorationType, [])
        return
    }

    const decorations: vscode.DecorationOptions[] = selections.map(
        (selection, index) => {
            const position = selection.active

            return {
                range: new vscode.Range(position, position),
                renderOptions: {
                    before: {
                        contentText: formatLabel(
                            index + 1,
                            total,
                            currentLabelFormat,
                        ),
                    },
                },
            }
        },
    )

    editor.setDecorations(decorationType, decorations)
}

const createDecorationType = (): vscode.TextEditorDecorationType => {
    return vscode.window.createTextEditorDecorationType({
        before: {
            color: new vscode.ThemeColor("editorHoverWidget.foreground"),
            backgroundColor: new vscode.ThemeColor(
                "editorHoverWidget.background",
            ),
            textDecoration: currentLabelCss,
        },
        rangeBehavior: vscode.DecorationRangeBehavior.ClosedClosed,
    })
}

const refreshDecorationType = (context: vscode.ExtensionContext): void => {
    decorationType?.dispose()
    decorationType = createDecorationType()
    context.subscriptions.push(decorationType)
}

export const activate = (context: vscode.ExtensionContext): void => {
    currentLabelFormat = getLabelFormat()
    currentLabelCss = getLabelCss()
    refreshDecorationType(context)

    const selectionDisposable = vscode.window.onDidChangeTextEditorSelection(
        (event) => {
            updateDecorations(event.textEditor)
        },
    )

    const editorDisposable = vscode.window.onDidChangeActiveTextEditor(
        (editor) => {
            updateDecorations(editor)
        },
    )

    const configurationDisposable = vscode.workspace.onDidChangeConfiguration(
        (event) => {
            const formatChanged = event.affectsConfiguration(
                "multiCursorCount.labelFormat",
            )
            const cssChanged = event.affectsConfiguration(
                "multiCursorCount.labelCss",
            )

            if (!formatChanged && !cssChanged) {
                return
            }

            if (formatChanged) {
                currentLabelFormat = getLabelFormat()
            }

            if (cssChanged) {
                currentLabelCss = getLabelCss()
                refreshDecorationType(context)
            }

            updateDecorations(vscode.window.activeTextEditor)
        },
    )

    context.subscriptions.push(
        selectionDisposable,
        editorDisposable,
        configurationDisposable,
    )

    updateDecorations(vscode.window.activeTextEditor)
}

export const deactivate = (): void => {
    // No-op.
}
