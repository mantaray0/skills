# Interface text

The reader is in the middle of something. Text on a screen helps with the next step or goes.

Text belongs in the project's message files where it has them, in every language the product ships. Look up how the product already names the thing.

| Element | Form | Instead of | Write |
| --- | --- | --- | --- |
| Button | verb and object, the same words as the result | OK, Submit, Absenden | Create project, Projekt anlegen |
| Link | the destination | click here, mehr erfahren | Read the pricing guide |
| Heading | what is here, five words at most | Manage your team's members | Members |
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
