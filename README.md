# Quizmaster

Quizmaster is a lightweight, framework-free quiz application built for a college tech hackathon. It shows one question at a time, lets the user select one of four options, highlights the result in green or red, tracks score, and saves the final result in `localStorage`.

## Features

- One question at a time
- Four multiple-choice options per question
- Immediate correct and wrong feedback colors
- Score tracking across the full quiz
- 10-second timer per question with auto-submit on timeout
- Final result saved in browser `localStorage`
- No framework and no backend required

## Files

- `index.html` - page structure and UI layout
- `style.css` - responsive styling and visual theme
- `script.js` - quiz logic, timer behavior, scoring, and persistence

## Run Locally

1. Open `index.html` directly in a browser, or use a simple local static server.
2. Answer each question by selecting one option.
3. Click `Next` after feedback appears.
4. Use `Restart` or `Play again` to begin again.

## Notes

- Questions are currently hard-coded in `script.js`.
- The app stores only the final score/result in `localStorage`.
- The timer is set to 10 seconds per question.
