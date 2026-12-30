# Gerald Juwah · Digital engineering and applied AI

[Open my portfolio](https://gejix.github.io/GeraldJuwah-Portfolio/) · [GitHub profile](https://github.com/Gejix) · [LinkedIn](https://www.linkedin.com/in/geraldjuwah/)

## Explore all 18 projects

[Machine learning](https://gejix.github.io/GeraldJuwah-Portfolio/#machine-learning) · [Data analysis](https://gejix.github.io/GeraldJuwah-Portfolio/#data-analysis) · [Development](https://gejix.github.io/GeraldJuwah-Portfolio/#development) · [Design](https://gejix.github.io/GeraldJuwah-Portfolio/#design) · [Marketing](https://gejix.github.io/GeraldJuwah-Portfolio/#marketing) · [Earlier work](https://gejix.github.io/GeraldJuwah-Portfolio/#archive)

My earlier studies include a Falcon 9 landing classifier, a support vector machine project and a guided decision tree exercise. The launch chart shows site counts in [Launch_dash.csv](https://github.com/Gejix/Applied-Data-Science-Capstone/blob/main/Launch_dash.csv).

[GoldFish](https://gejix.github.io/GoldFish/) · [Blue Oceania](https://gejix.github.io/SuperStore_BA/) · [Panorama to Cubemap](https://gejix.github.io/panorama-to-cubemap_multipleImage/)

## Browser editions

- [Todo App](https://gejix.github.io/GeraldJuwah-Portfolio/apps/todo.html) and [Note App](https://gejix.github.io/GeraldJuwah-Portfolio/apps/notes.html) use local browser storage. They do not sync across devices. Clearing site data removes the saved items. Both offer temporary use when storage is blocked. Use example content only.
- [Newsletter](https://gejix.github.io/GeraldJuwah-Portfolio/apps/newsletter.html) recreates the original Helix art sign-up. The preview validates the form in the browser. It collects no addresses and sends no mail.
- In Todo, select the list title to manage lists or see completed items. Select an item’s text to edit it. In Notes, search appears when you have a saved note.
- The artwork and repeating background come from the original [newsletter](assets/img/Newsletter.JPG) and [notes](assets/img/Note%20app.JPG) screenshots. Notes uses [McLaren](fonts/mclaren-licence.txt) and [Montserrat](fonts/montserrat-licence.txt).
- To enable email subscriptions, set the hostedSignup constant in [newsletter.js](apps/newsletter.js) to the public HTTPS link from the [Mailchimp hosted form](https://mailchimp.com/help/share-your-signup-form/) for the intended audience. This replaces the preview with a link to Mailchimp. Keep API keys and database connection strings out of client files.
- The [original Todo service](https://github.com/Gejix/todo-applist-helixartz) is separate. For cross-device sync, first update its Node runtime and isolate lists by user. An [Express service on Render](https://render.com/docs/deploy-node-express-app) can then host the server with MONGO_URL supplied through its environment.
- [Play the original game](https://gejix.github.io/GeraldJuwah-Portfolio/assets/Page/index.html) with arrow keys and Space, or the on-screen controls.

## Try the engineering tools

The separate [Engineering Notes RSS feed](https://gejix.github.io/GeraldJuwah-Portfolio/apps/feed.xml) retains all three articles and links each one to its demo.

These browser prototypes use fictional data. Open a demo, change an input and export the result. Each GitHub repository contains its model, training examples and tests.

| Demo | Source |
| --- | --- |
| [Engineering PDF Intelligence](demos/engineering-pdf-intelligence.html) · [Live demo](https://gejix.github.io/GeraldJuwah-Portfolio/demos/engineering-pdf-intelligence.html) | [GitHub](https://github.com/Gejix/engineering-pdf-intelligence) |
| [IFC Review](demos/ifc-review.html) · [Live demo](https://gejix.github.io/GeraldJuwah-Portfolio/demos/ifc-review.html) | [GitHub](https://github.com/Gejix/ifc-review) |
| [3D Clearance](demos/3d-clearance.html) · [Live demo](https://gejix.github.io/GeraldJuwah-Portfolio/demos/3d-clearance.html) | [GitHub](https://github.com/Gejix/3d-clearance) |
| [Pipe Stress Review](demos/pipe-stress-review.html) · [Live demo](https://gejix.github.io/GeraldJuwah-Portfolio/demos/pipe-stress-review.html) | [GitHub](https://github.com/Gejix/pipe-stress-review) |
| [PipeworkDiff](demos/pipework-diff.html) · [Live demo](https://gejix.github.io/GeraldJuwah-Portfolio/demos/pipework-diff.html) | [GitHub](https://github.com/Gejix/pipework-diff) |
| [Construction Forecasting](demos/construction-forecasting.html) · [Live demo](https://gejix.github.io/GeraldJuwah-Portfolio/demos/construction-forecasting.html) | [GitHub](https://github.com/Gejix/construction-forecasting) |

## Local preview

Run `python -m http.server 8000` in this folder. Open `http://localhost:8000`. No build step or API key is required.

To refresh a tool, rebuild it in the linked project, run its tests, then copy `docs/index.html` to the matching file in `demos/`. The original artwork, screenshots and portfolio game remain in `assets/`.
