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
                    after: {
                        contentText: `(${index + 1}/${total})`,
                    },
                },
            }
        },
    )

    editor.setDecorations(decorationType, decorations)
}

export function activate(context: vscode.ExtensionContext): void {
    decorationType = vscode.window.createTextEditorDecorationType({
        after: {
            color: new vscode.ThemeColor("editorLineNumber.foreground"),
            margin: "0 0 0 0.2em",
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
