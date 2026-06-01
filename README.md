# CodeAlpha Language Translation Tool

A simple web-based language translation tool created for CodeAlpha Artificial Intelligence Task 1.

## Features

- Enter text and translate it between Indian languages
- Select source and target languages
- Uses Google Translate
- Copy translated text to clipboard
- Listen to translated text using browser text-to-speech
- Swap selected languages
- Light and dark theme
- Responsive interface for desktop and mobile screens

## Technologies Used

- HTML
- CSS
- JavaScript
- Google Translate
- Web Speech API

## How to Run

1. Download or clone this repository.
2. Open `index.html` in a web browser.
3. Enter text, choose languages, and click `Translate`.

Internet access is required because translations are fetched from Google Translate.

## Project Structure

```text
CodeAlpha_Language_Translation_Tool/
  index.html
  styles.css
  script.js
  README.md
```

## API Used

The app sends the entered text and selected language pair to:

```text
https://translate.googleapis.com/translate_a/single
```

The translated response is displayed clearly on the screen.
