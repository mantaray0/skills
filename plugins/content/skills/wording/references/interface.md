# Interface text

The reader is in the middle of something. Text on a screen helps with the next step or goes.

## Name the thing

A label, heading or description says exactly what is there or what happens, in the plainest words, as if for a table of contents.

| Describes a scene | Names the thing | German |
| --- | --- | --- |
| What comes in | Contents of the file | Inhalt der Datei |
| What stays behind | Not exported | Nicht exportiert |
| 3 things stay behind | 3 references are not exported | 3 Verweise werden nicht exportiert |
| Nothing stays behind. | All links and relations are exported. | Alle Links und Beziehungen werden exportiert. |
| With them / With its tasks | Also export | Außerdem exportieren |
| … always come along | … are always exported | … werden immer exportiert |
| Who is who? | Assign people | Personen zuordnen |
| Next to a link that goes | In the same line as a removed link | In derselben Zeile wie ein entfernter Link |
| Views not taken over | Views not imported | Nicht importierte Ansichten |
| 12 tasks are in. | 12 tasks were imported. | 12 Aufgaben wurden importiert. |

How to get there:

1. **Take the feature's verb** and use it in every form: export, exported, not exported. On an export screen nothing comes, goes, stays or travels.
2. **Name the object.** "3 references", never "3 things", "everything", "them" or "the rest".
3. **Pick the form by what the text is.** A group of things: a noun or a state ("Not exported"). Something to do: verb and object ("Assign people"). A result or a consequence: one plain sentence ("12 tasks were imported.").
4. **Statements, no questions** as headings or labels.
5. **Read it alone,** without the screen around it. If it is unclear what is meant, the noun or the verb is missing.
6. **Then shorten.** Drop words until the next one would cost the meaning. "Fields kept", not "Fields that will be kept"; „Gelöschte Felder“, not „Felder, die gelöscht werden“. A description that only repeats its label goes.

## Elements

Text belongs in the project's message files where it has them, in every language the product ships. Look up how the product already names the thing.

| Element | Form | Instead of | Write |
| --- | --- | --- | --- |
| Button | verb and object, the same words as the result | OK, Submit, Absenden | Create project, Projekt anlegen |
| Link | the destination | click here, mehr erfahren | Read the pricing guide |
| Heading, subheading | the name of what is below, five words at most | Manage your team's members | Members |
| Description under a heading or option | the consequence or limit the label cannot hold, one sentence | Decide what happens to old tasks | Done tasks are archived after 30 days. |
| Checkbox, switch | the state or action when it is on | Keep everyone in the loop | Notify members by email |
| Field label | the noun, always visible | Please enter your email | Email |
| Hint | only a rule nobody can guess | Your password | At least 12 characters |
| Placeholder | an example of the format, or nothing | Enter name | name@example.com |
| Empty state | what will be here, and how to add the first one | Nothing here yet! | No invoices. Create one to see it here. |
| Error | what happened, then what to do | Oops! Something went wrong | The file is larger than 10 MB. Choose a smaller one. |
| Destructive dialog | what is lost, for whom, and whether it can be undone | Are you sure? | Delete "Atlas"? Its 24 tasks are deleted for everyone. This cannot be undone. |
| Dialog buttons | the action by name | Yes / No | Delete project / Cancel |
| Success | the fact, short | Your changes have been saved successfully! | Saved |
| Loading | what is running | Please wait… | Importing 320 rows… |

- **An error never blames.** It names the field, the limit or the state, and stands next to its cause. A code or an id goes at the end, for support.
- **When there is no way out, say so,** and who can help.
- **No words from the code:** enum values, table names, "null", "invalid input".
- **The same action has the same name** in the button, the dialog, the message and the documentation.
- **Numbers and dates** go through the product's formatter. Plurals go through the message format, never "(s)" or "(en)".
- **Leave room.** German runs about a third longer than English. Check the longest language at the narrowest width.
- **Text for screen readers is text.** An icon button's name says the action: "Close dialog", not "X".
- **A text that explains the screen** points to a problem in the screen. Fix the label or the order first.

To clean up a finished screen, decoration and layout included, use the Skill tool with `content:unslop-ui`.
