import * as vscode from "vscode"

let decorationType: vscode.TextEditorDecorationType | undefined

function updateDecorations(editor: vscode.TextEditor | undefined): void {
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
                        contentText: `${index + 1}/${total}`,
                    },
                },
            }
        },
    )

    editor.setDecorations(decorationType, decorations)
}

export function activate(context: vscode.ExtensionContext): void {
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

    context.subscriptions.push(
        selectionDisposable,
        editorDisposable,
        decorationType,
    )

    updateDecorations(vscode.window.activeTextEditor)
}

export function deactivate(): void {
    // No-op.
}
