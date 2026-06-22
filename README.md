# Freshcheck — Food Quality Detection System

A browser-based web app that classifies food freshness from an uploaded photo,
using a Teachable Machine image model running through TensorFlow.js.

## Project structure

```
food-quality-app/
├── index.html      ← page structure
├── style.css        ← visual design
├── script.js        ← upload handling + model prediction
└── model/           ← put your trained model files here (currently empty)
```

## Step 1 — Train your model (no coding, ~10 minutes)

We'll use **Teachable Machine**, a free tool by Google that trains a real
image-classification model entirely in your browser.

1. Go to **https://teachablemachine.withgoogle.com/train/image**
2. Choose **Standard image model**
3. Create at least two classes, for example:
   - `Fresh`
   - `Rotten`
   (You can make this more specific later, e.g. `Fresh Banana` / `Rotten Banana`,
   if you want a single-food-type demo.)
4. Add training images to each class. Two easy ways to get images:
   - **Webcam capture** — Teachable Machine lets you record images directly
     from your webcam right in the tool. Hold a fresh item up, capture ~25-30
     shots from different angles, then do the same with a spoiled/rotten item.
   - **Kaggle dataset** — search "Fruits fresh and rotten for classification"
     on kaggle.com, download a sample of images for each class, and upload
     them into Teachable Machine instead.
   Aim for at least 25–30 images per class — more is better, but this is
   enough for a working demo.
5. Click **Train Model** and wait — it trains locally in your browser.
6. Once training finishes, test it with the live webcam preview Teachable
   Machine gives you, just to sanity-check the predictions look right.

## Step 2 — Export the model

1. Click **Export Model**
2. Choose the **Tensorflow.js** tab
3. Choose **Download** (not the hosted/cloud link)
4. Click **Download my model** — this gives you a `.zip` file containing:
   - `model.json`
   - `metadata.json`
   - `weights.bin`

## Step 3 — Plug the model into the app

Unzip that download, and copy all three files directly into this project's
`model/` folder, so it looks like:

```
food-quality-app/
└── model/
    ├── model.json
    ├── metadata.json
    └── weights.bin
```

## Step 4 — Run the app

You don't need any installs beyond a code editor and a browser.

**In VS Code:**
1. Open the `food-quality-app` folder in VS Code (File → Open Folder)
2. Install the **Live Server** extension (search it in the Extensions panel)
3. Right-click `index.html` → **Open with Live Server**

This matters because the model files are loaded over a local server path —
double-clicking the HTML file directly (the `file://` protocol) will block
the model from loading in most browsers. Live Server avoids that.

## How it works

- `script.js` loads your trained model on page load using `tmImage.load()`
- When you drop or select an image, it's read locally — nothing is uploaded
  to any server
- A short scanning animation plays while the model classifies the image
- The top predicted class and its confidence score are shown in a gauge,
  styled green for "fresh" classes and coral for anything else

## Extending it

- Add more classes per food type for more specific results (e.g. separate
  models or classes for fruit vs. dairy vs. bread)
- Swap the gauge note text in `script.js` (`showResult` function) for more
  detailed, food-specific guidance
- If you outgrow Teachable Machine's accuracy, the same TensorFlow.js
  structure can later load a custom-trained model exported from Python/Keras
