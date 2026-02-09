import * as vscode from "vscode"

const DEFAULT_LABEL_FORMAT = "{index}/{total}"

let decorationType: vscode.TextEditorDecorationType | undefined
let currentLabelFormat = DEFAULT_LABEL_FORMAT

const getLabelFormat = (): string => {
    const config = vscode.workspace.getConfiguration("multiCursorCount")
    const customFormat = config
        .get<string>("labelFormat")
        ?.replace(/\r?\n/g, "")
        .trim()

    return customFormat || DEFAULT_LABEL_FORMAT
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

export const activate = (context: vscode.ExtensionContext): void => {
    currentLabelFormat = getLabelFormat()
    decorationType = vscode.window.createTextEditorDecorationType({
        before: {
            color: new vscode.ThemeColor("editorHoverWidget.foreground"),
            backgroundColor: new vscode.ThemeColor(
                "editorHoverWidget.background",
            ),
            textDecoration:
                "none; position: absolute; transform: translateX(2px); font-size: 0.375em; line-height: 1; padding: 2px; border-radius: 4px; border: 1px solid var(--vscode-editorHoverWidget-border);",
        },
        rangeBehavior: vscode.DecorationRangeBehavior.ClosedClosed,
    })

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
            if (!event.affectsConfiguration("multiCursorCount.labelFormat")) {
                return
            }

            currentLabelFormat = getLabelFormat()
            updateDecorations(vscode.window.activeTextEditor)
        },
    )

    context.subscriptions.push(
        selectionDisposable,
        editorDisposable,
        configurationDisposable,
        decorationType,
    )

    updateDecorations(vscode.window.activeTextEditor)
}

export const deactivate = (): void => {
    // No-op.
}
