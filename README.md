# Plant ID

![The Plant ID logo beside three app screens: Home, a scan that found a bird of paradise, and the Garden](docs/images/banner.webp)

<a href="https://plant-id-zeta-rose.vercel.app"><picture><source media="(max-width: 767px)" srcset="docs/images/view-prototype-small.svg"><img src="docs/images/view-prototype.svg" alt="View prototype" align="right"></picture></a>

Plant ID is a plant app I designed in Figma. This project is an exercise in turning that design into a working prototype. You take a photo of a plant, a mushroom or a sick leaf, and the app tells you what it might be and how to care for it. It runs in the browser, and your photos never leave your device.

[**Read the UX/UI case study on Behance**](https://www.behance.net/gallery/229387617/Plant-ID-UXUI-Case-Study)

<br clear="right">

> **This is a portfolio prototype.** The app can be wrong. Never use it to decide whether a plant or mushroom is safe to eat or touch.

## Watch the demo

https://github.com/user-attachments/assets/5535fcd7-a233-4164-b170-e2391d094c05

A two-minute walkthrough of what the app does and how it works, with voiceover and captions. [Transcript](docs/demo/demo.vtt)

## How to use it

1. **Look around.** Go through the four welcome cards or skip them. Choose **Try the demo account** to sign in with one tap, or **Not now** to go on without an account.
2. **Scan something.** Tap the green **Scan** button and use your camera or choose a photo. Pick a mode: **Identify**, **Multiple**, **Mushroom** or **Diagnose**.
3. **Check the answer.** Compare your plant with the reference photo, then open its page for light, water and toxicity notes.
4. **Keep it.** Choose **Add to Garden**, then set a reminder so you don't forget to water it.

## Features

| Feature                   | What you can do                                                                         |
| ------------------------- | --------------------------------------------------------------------------------------- |
| **Identify**              | Scan one photo, or up to three of the same plant for a better answer.                   |
| **Mushroom**              | See a possible match with the warning first and dangerous look-alikes named.            |
| **Diagnose**              | Find out if a leaf looks healthy or sick, what the problem might be and what to do.     |
| **Plant pages**           | Read care notes for 168 plants, including toxicity for people and pets.                 |
| **Categories and search** | Browse eleven categories, from Cacti & Succulents to Vegetables & Fruits.               |
| **Garden**                | Save your plants, name them and keep your diagnoses in one place.                       |
| **Care tools**            | Set reminders, measure the light in a room and work out how much to water.              |
| **Green Hub** (demo)      | Read tips and posts from fictional people, like, comment and share your own.            |
| **AI Bot** (demo)         | Ask about light, water, toxicity or a sick leaf. Answers come from the app's own notes. |

## Screenshots

| Welcome                                                                                         | Home                                                                            | Categories                                                                                       | Scan                                                                                        |
| ----------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------- |
| ![Welcome card: Identify Plants and Mushrooms from a Photo](docs/screenshots/onboarding.webp)   | ![Home with a daily tip, care tools and categories](docs/screenshots/home.webp) | ![Categories with photo covers](docs/screenshots/categories.webp)                                | ![Scan that found a bird of paradise, very likely match](docs/screenshots/scan-result.webp) |
| **Plant page**                                                                                  | **Garden**                                                                      | **Mushroom result**                                                                              | **Diagnose result**                                                                         |
| ![Monstera page with care labels and an Add to Garden button](docs/screenshots/plant-page.webp) | ![Garden with care tools and saved plants](docs/screenshots/garden.webp)        | ![Fly agaric marked Poisonous, with a warning at the top](docs/screenshots/mushroom-result.webp) | ![Tomato leaf with early blight](docs/screenshots/diagnose-result.webp)                     |
| **Green Hub**                                                                                   | **AI Bot**                                                                      | **Set reminder**                                                                                 | **Water calculator**                                                                        |
| ![Green Hub with a daily tip, blog posts and a feed](docs/screenshots/hub.webp)                 | ![AI Bot with suggested questions](docs/screenshots/ai-bot.webp)                | ![Set Reminder with plant, task, time and repeat](docs/screenshots/set-reminder.webp)            | ![Water calculator asking which plant to water](docs/screenshots/water-calculator.webp)     |

## From research to app

The design started with a survey of 150 people and five interviews about plant and mushroom apps. This is how the main findings shaped the prototype:

| What people said                                        | What the app does                                                                                                     |
| ------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| **70%** wanted an offline mode                          | After the first visit it opens without internet, and each scan mode works offline once you've used it.                |
| **55%** wanted detailed care instructions               | Every plant page has care notes, quick facts and toxicity.                                                            |
| **40%** were frustrated by wrong identifications        | Results say "Very likely match" or "Possible match", show a photo to compare, and say "not sure" instead of guessing. |
| **30%** disliked ads and upsells, **25%** the high cost | There are no ads, and every feature is free.                                                                          |
| **30%** wanted community Q&A                            | The Green Hub shows how that could work, as a demo.                                                                   |
| Interviews raised **mushroom safety**                   | The warning comes first and can't be closed. The app never says a mushroom is safe.                                   |

People also asked for an AR overlay (40%) and more languages (20%). Those aren't built yet.

The [case study](https://www.behance.net/gallery/229387617/Plant-ID-UXUI-Case-Study) has the full process: competitive audit, personas, empathy and journey maps, user flows, wireframes and the design system.

### What changed from the design

- **The weather on Home is a sample.** It always says 17°C, Istanbul, because live weather would need your location and an outside server.
- **The daily tips are about plant care.** My design showed a tip about chewing willow bark for pain, and the app shouldn't give medical advice.
- **No paywall.** The Figma design has premium screens. I left them out so visitors can try everything.
- **Mushrooms have their own scan mode**, so the safety warning is always there.
- **Accessibility is built in.** The target is WCAG 2.2 AA, with keyboard and screen reader support, large text and strong contrast.

## User flow

Most visits start with a photo. The care tools open straight from Home or the Garden, so you don't have to scan anything first.

```mermaid
flowchart TD
    Start(["Open the app"]) --> Welcome["Welcome cards"]
    Welcome --> Account["Demo account or Not now"]
    Account --> Home["Home"]

    Home --> Scan["Scan"]
    Home --> Browse["Search and categories"]
    Home --> Tools["Care tools"]
    Home --> More["Green Hub and AI Bot"]

    Scan --> Mode{"Pick a mode"}
    Mode --> Plant["Identify or Multiple"]
    Mode --> Mushroom["Mushroom"]
    Mode --> Diagnose["Diagnose"]

    Plant --> Sure{"Sure enough?"}
    Mushroom --> Sure
    Diagnose --> Sure
    Sure -->|"Yes"| Page["Plant page, mushroom page or diagnosis"]
    Sure -->|"No"| Retry["Not sure, try another photo"]
    Retry --> Scan

    Browse --> Page
    Page --> Garden["Garden"]
    Garden --> Tools
    Tools --> Care["Reminder, light or water"]
```

## How the tools work

### Scan

```mermaid
flowchart LR
    A["Photo"] --> B["Model on your device"]
    B --> C["Guesses with a score"]
    C --> D{"Score high enough?"}
    D -->|"Yes"| E["Name, match wording and a photo to compare"]
    D -->|"No"| F["Not sure, with a tip for the next photo"]
```

The four modes share this path, but each one has its own rules:

- **Identify** names a plant only when the model is at least 50% sure. You see words like "Very likely match" instead of a percentage.
- **Multiple** takes up to three photos of the same plant and combines them into one answer.
- **Mushroom** needs 80%, and even then it only says "Possible match". The warning is always at the top.
- **Diagnose** first decides if the leaf looks healthy or sick. Then it names the likely problem and lists what you can do.

### Care tools

| Tool                 | What it asks for                                     | What it does with that                                                                                                                                                             |
| -------------------- | ---------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Water calculator** | Plant, indoors or outdoors, humidity, heat, pot size | Works out the soil in the pot and how thirsty the plant is, then gives an amount and a number of days. Heat shortens the gap, and humid air stretches it.                          |
| **Light meter**      | Your camera                                          | Averages how bright the picture is and picks one of four levels, from low light to direct sun, with plants that suit it. Phone cameras adjust to the light, so it's a rough guide. |
| **Set reminder**     | Plant, task, time and how often                      | Shows what's due in the app. You can also add it to your phone's calendar. Mark it done and the next date counts from today.                                                       |

### Garden, AI Bot and Green Hub

- **Garden** saves your plants and diagnoses in the browser, so they're there when you come back.
- **AI Bot** isn't a chatbot model. It looks for a plant, a mushroom or a problem in your question and answers from the app's own notes.
- **Green Hub** is a demo of a plant community. The people are fictional, and anything you post stays on your device.

## How accurate it is

The app uses three openly licensed models as examples. This is how often each one was right on real photos:

| Mode                                                                                        | First guess | In the top three | Tested on                               |
| ------------------------------------------------------------------------------------------- | ----------- | ---------------- | --------------------------------------- |
| **Identify** ([Iris 9](https://huggingface.co/brunopaiva15/iris))                           | 67%         | 81%              | 4,649 photos, from the model's own page |
| **Mushroom** ([Fungi classifier](https://huggingface.co/mlgraham/species-classifier-fungi)) | 30%         | 48%              | 69 iNaturalist photos                   |
| **Diagnose** ([PlantVillage](https://huggingface.co/neghani/plantvillage-mobilenetv2))      | 34%         | 56%              | 236 PlantDoc photos                     |

Diagnose is better at telling healthy from sick leaves (86%), so it answers that first. It knows 14 garden crops, such as tomato and apple, but not houseplants.

## Privacy

Photos, scans, your Garden and the demo account stay in your browser. There is no tracking and no real sign-up, and passwords are never stored. Clearing your browser data removes everything.

## Run it locally

You need Node.js 22 or newer.

```sh
npm ci
npm run dev
```

Built with React, TypeScript and Vite. The models run in the browser with LiteRT.js. `npm run check` runs the code checks and tests, including accessibility.

## Credit

Designed and made by Hilal Yildirim ([Behance](https://www.behance.net/hilalyildirim) · [GitHub](https://github.com/Hilalys)). Photos, icons, fonts and models are listed with their authors and licenses in [CREDITS.md](docs/CREDITS.md).
